"use server";

import { revalidatePath } from "next/cache";
import { requireAgeVerifiedUser } from "@/lib/safety/guard";
import { AGE_DENIED_MESSAGE } from "@/lib/safety/age";
import { UUID_RE } from "@/lib/validation";
import { preflight } from "@/lib/providers/pipeline";
import { executeProvider } from "@/lib/providers/execute";
import { getProviderChain } from "@/lib/providers/registry";
import { ERROR_CODES, normalize, type ErrorCode } from "@/lib/providers/errors";
import { selectAgentRoute } from "@/lib/ai/orchestration/router";
import { logEvent } from "@/lib/providers/log";
import type { AgentConfig, AgentImage, AgentRequest, AgentResponse, ChatMessage } from "@/lib/ai/agents/types";
import { runMultiAgentResponse } from "@/lib/ai/orchestration/multi-agent";
import { sanitizeReply } from "@/lib/ai/agents/validate";
import { ProviderError } from "@/lib/providers/errors";
import { chatMessageCreditCost } from "@/lib/generation-costs";
import { createChatConversation, appendChatUserMessage, addPendingChatAssistant, completeChatAssistantMessage, failChatAssistantMessage, setChatMessageProvider } from "@/lib/chat-store";
import { enterChatWindow, releaseChatWindow, resolveWindowPlan } from "@/lib/chat-windows";
import { getCurrentSubscription } from "@/lib/subscription";
import { claimForSend, finishAttachments, loadPayload, type AttachmentRow } from "@/lib/attachments/service";
import { processAiGeneratedFiles } from "@/lib/attachments/process-ai-files";
import { parseImageIntent } from "@/lib/chat-image-intent";
import { generateChatImage } from "@/lib/chat-image";
import type { ChatActionState } from "@/modules/chat/types";
import { searchWebForChat } from "@/lib/web-search";

const GLADYS_CHAT_CONFIG: AgentConfig = {
  name: "GLADYS",
  description: "Assistante IA générale de GLADYS HUMAN AI.",
  objective: "Aider l'utilisateur à discuter, apprendre, créer, analyser et résoudre des problèmes.",
  role: "Tu es GLADYS, une assistante IA généraliste, fiable, claire et utile.",
  instructions: "Réponds dans la langue de l'utilisateur, par défaut en français. Adapte le niveau de détail à la demande. Pour le code, fournis des solutions précises et signale ce qui n'a pas été exécuté. N'invente jamais une recherche, une action ou une vérification. Ne prétends jamais avoir modifié un dépôt ou un fichier sans accès effectif.",
  domain: "Assistance générale, rédaction, explication, analyse et programmation.",
  personality: "friendly",
  personalityCustom: null,
  creativity: "medium",
  language: "fr",
};

const validateReply = (res: AgentResponse): AgentResponse => {
  if (res.status !== "completed") throw new ProviderError("GENERATION_FAILED", "reported_failed");
  const reply = sanitizeReply(res.reply);
  if (!reply) throw new ProviderError("RESULT_INVALID", "reply");
  return { ...res, reply };
};

export async function sendHomeMessageAction(conversationId: string | null, message: string, attachmentIds: string[] = []): Promise<ChatActionState> {
  const err = (message: string, id?: string): ChatActionState => ({ status: "error", message, conversationId: id });
  const gate = await requireAgeVerifiedUser();
  if (!gate.ok) return err(AGE_DENIED_MESSAGE);
  const { supabase, user } = gate;

  if (conversationId !== null && !UUID_RE.test(conversationId)) return err("Conversation introuvable.");
  const text = String(message ?? "").trim();
  if (!text) return err("Écris un message.");
  if (text.length > 4000) return err("Ton message est trop long (4 000 caractères maximum).");

  const ids = Array.isArray(attachmentIds) ? attachmentIds.filter((x): x is string => typeof x === "string" && UUID_RE.test(x)) : [];
  if (!Array.isArray(attachmentIds) || ids.length !== attachmentIds.length) return err("Pièce jointe invalide.");
  const claim = await claimForSend(user.id, ids);
  if (!claim.ok) return err(claim.message);
  const attached: AttachmentRow[] = claim.rows;
  const cost = chatMessageCreditCost(attached.map(a => a.kind));

  const pre = await preflight("agents", {
    supabase,
    userId: user.id,
    prompt: text,
    context: ["GLADYS HUMAN AI", ...attached.map(a => a.original_name)].join("\n"),
    cost,
  });
  if (!pre.ok) return { status: pre.kind, message: pre.message };

  let convId = conversationId;
  if (convId) {
    const { data } = await supabase.from("chat_conversations").select("id,status").eq("id", convId).eq("user_id", user.id).maybeSingle<{ id: string; status: string }>();
    if (!data) return err("Conversation introuvable.");
    if (data.status !== "active") return err("Cette discussion est archivée. Rouvre une nouvelle discussion pour continuer.", convId);
  } else {
    convId = await createChatConversation(user.id, text);
    if (!convId) return err("Impossible de créer la discussion. Vérifie que la migration du chat GLADYS est appliquée.");
  }

  const { data: past } = await supabase.from("chat_messages").select("role,content").eq("conversation_id", convId).eq("user_id", user.id).eq("status", "completed").order("seq", { ascending: false }).limit(40);
  const history: ChatMessage[] = (past ?? []).reverse().map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content) }));

  const win = await enterChatWindow(user.id, resolveWindowPlan(await getCurrentSubscription(supabase, user.id)), cost);
  if (!win.ok) return err(win.message, convId);
  const releaseWindow = () => releaseChatWindow(user.id, win.windowId, cost);

  const savedText = attached.length ? `${text}\n\n📎 Pièce(s) jointe(s) : ${attached.map(a => a.original_name).join(", ")}` : text;
  const userMessageId = await appendChatUserMessage(convId, user.id, savedText);
  if (!userMessageId) {
    await releaseWindow();
    return err("Impossible d'enregistrer ton message.", convId);
  }

  const admission = await addPendingChatAssistant(convId, user.id, "pending", cost);
  if (!admission.id) {
    await releaseWindow();
    return err(admission.error === "INSUFFICIENT_CREDITS" ? "Crédits insuffisants. Choisis un abonnement pour continuer." : "Impossible d'enregistrer la réponse. Aucun crédit n'a été débité.", convId);
  }
  const assistantId = admission.id;
  logEvent("generation_started", { module: "agents", generationId: assistantId });

  const imageIntent = attached.length ? null : parseImageIntent(text);
  if (imageIntent) {
    const img = await generateChatImage({ supabase, userId: user.id, intent: imageIntent });
    if (!img.ok) {
      await failChatAssistantMessage(assistantId, img.message);
      await releaseWindow();
      return err(img.message, convId);
    }
    await setChatMessageProvider(assistantId, "image");
    const done = await completeChatAssistantMessage(assistantId, img.reply, cost);
    if (!done.ok) {
      await failChatAssistantMessage(assistantId, "Erreur d'enregistrement.");
      await releaseWindow();
      return err("Erreur d'enregistrement de la réponse.", convId);
    }
    revalidatePath("/dashboard");
    return { status: "success", conversationId: convId };
  }

  let images: AgentImage[] = [];
  let attachmentContext: string | undefined;
  if (attached.length) {
    const loaded = await loadPayload(attached);
    if (!loaded.ok) {
      await failChatAssistantMessage(assistantId, loaded.message);
      await releaseWindow();
      await finishAttachments(user.id, attached, userMessageId, "chat_message_id");
      return err(`${loaded.message} Aucun crédit n'a été débité.`, convId);
    }
    images = loaded.payload.images;
    attachmentContext = loaded.payload.archiveDigest ?? undefined;
  }

  const webSearch = await searchWebForChat(text);

  const route = selectAgentRoute(text, images.length > 0);
  const agentRequest: AgentRequest = {
    agent: GLADYS_CHAT_CONFIG,
    conversation: history,
    message: text,
    images,
    attachmentContext,
    context: { authenticatedUserId: user.id, ...(webSearch.context ? { webSearch: webSearch.context, webSearchPerformed: true } : { webSearchPerformed: webSearch.attempted }) },
  };

  // Les tâches complexes sans pièce jointe peuvent mobiliser deux fournisseurs gratuits configurés.
  // OpenRouter est volontairement exclu de cette orchestration pour éviter tout coût inattendu.
  const freeAgentProviderIds = route.task === "reasoning" && attached.length === 0
    ? getProviderChain("agents").map(({ provider }) => provider.id).filter((id) => id === "groq" || id === "gemini")
    : [];
  let coordinated: Awaited<ReturnType<typeof runMultiAgentResponse>> = null;
  if (freeAgentProviderIds.length >= 2) {
    try {
      coordinated = await runMultiAgentResponse({
        request: agentRequest,
        providerIds: freeAgentProviderIds,
        synthesisProviderId: route.routeId && freeAgentProviderIds.some((id) => id === route.routeId) ? route.routeId : freeAgentProviderIds[0],
        call: async (providerId, specialistRequest, taskSignal) => {
          const result = await executeProvider("agents", (provider, providerSignal) => {
            return provider.sendMessage(specialistRequest, { signal: AbortSignal.any([taskSignal, providerSignal]) });
          }, validateReply, { onlyId: providerId, generationId: assistantId });
          if (!result.ok) throw new Error("PROVIDER_FAILURE:" + result.error.code);
          if (result.value.status !== "completed") throw new Error("PROVIDER_FAILURE:GENERATION_FAILED");
          return result.value.reply;
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const code = message.startsWith("MULTI_AGENT_FATAL:") ? message.slice("MULTI_AGENT_FATAL:".length) : "";
      const safeCode = (ERROR_CODES as readonly string[]).includes(code) ? code as ErrorCode : "GENERATION_FAILED";
      const failure = new ProviderError(safeCode, "multi_agent_execution");
      await failChatAssistantMessage(assistantId, failure.message);
      await releaseWindow();
      await finishAttachments(user.id, attached, userMessageId, "chat_message_id");
      return err(normalize(failure).message, convId);
    }
  }

  const run = coordinated
    ? {
        ok: true as const,
        value: { status: "completed" as const, reply: coordinated.reply, metadata: { orchestrated: true, specialistProviders: coordinated.specialistProviderIds } },
        providerId: coordinated.providerId,
        attempts: 3,
      }
    : await executeProvider("agents", (provider, signal) => {
        if (images.length && !provider.supportsVision) throw new ProviderError("PROVIDER_UNAVAILABLE", "no_vision");
        return provider.sendMessage(agentRequest, { signal });
      }, validateReply, { routeId: route.routeId, generationId: assistantId });

  if (!run.ok) {
    const message = images.length ? "L'analyse d'image est momentanément indisponible." : run.error.message;
    await failChatAssistantMessage(assistantId, message);
    await releaseWindow();
    await finishAttachments(user.id, attached, userMessageId, "chat_message_id");
    return err(`${message} Aucun crédit n'a été débité.`, convId);
  }

  await setChatMessageProvider(assistantId, run.providerId);
  let reply = run.value.status === "completed" ? run.value.reply : "";
  if (reply) {
    try { reply = await processAiGeneratedFiles(user.id, reply); } catch { /* garde la réponse texte si le fichier ne peut pas être créé */ }
  }
  const done = await completeChatAssistantMessage(assistantId, reply, cost);
  await finishAttachments(user.id, attached, userMessageId, "chat_message_id");
  if (!done.ok) {
    await releaseWindow();
    await failChatAssistantMessage(assistantId, "Erreur d'enregistrement.");
    return err("Erreur d'enregistrement de la réponse. Aucun crédit n'a été débité.", convId);
  }

  logEvent("generation_completed", { module: "agents", generationId: assistantId, provider: run.providerId });
  revalidatePath("/dashboard");
  return { status: "success", conversationId: convId };
}
