import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { isValidChatMessageCost } from "@/lib/generation-costs";

export type ChatAdmission = {
  id: string | null;
  error?: "INSUFFICIENT_CREDITS" | "ERROR";
};

/** Creates a GLADYS conversation without creating or selecting an agent. */
export async function createChatConversation(userId: string, firstMessage = ""): Promise<string | null> {
  const title = firstMessage.trim().slice(0, 100);
  const { data, error } = await createAdminClient()
    .from("chat_conversations")
    .insert({
      user_id: userId,
      title,
      last_message: firstMessage.trim().slice(0, 120),
    })
    .select("id")
    .single<{ id: string }>();
  return error || !data ? null : data.id;
}

/** Appends a user message through a service-only RPC that serializes message ordering. */
export async function appendChatUserMessage(
  conversationId: string,
  userId: string,
  content: string,
): Promise<string | null> {
  const { data, error } = await createAdminClient().rpc("append_chat_user_message", {
    p_conversation_id: conversationId,
    p_user_id: userId,
    p_content: content,
  });
  return error || typeof data !== "string" ? null : data;
}

/** Reserves credits and creates the pending assistant row in one database transaction. */
export async function addPendingChatAssistant(
  conversationId: string,
  userId: string,
  provider: string,
  credits: number,
): Promise<ChatAdmission> {
  if (!isValidChatMessageCost(credits)) return { id: null, error: "ERROR" };
  try {
    const { data, error } = await createAdminClient().rpc("create_pending_chat_message_atomic", {
      p_conversation_id: conversationId,
      p_user_id: userId,
      p_provider: provider,
      p_credits: credits,
    });
    if (!error && typeof data === "string") return { id: data };
    return {
      id: null,
      error: String(error?.message ?? "").includes("insufficient_credits")
        ? "INSUFFICIENT_CREDITS"
        : "ERROR",
    };
  } catch {
    return { id: null, error: "ERROR" };
  }
}

/** Finalizes the validated assistant response and refunds any unused reservation atomically. */
export async function completeChatAssistantMessage(
  id: string,
  content: string,
  credits: number,
): Promise<{ ok: true } | { ok: false; insufficient: boolean }> {
  if (!isValidChatMessageCost(credits)) return { ok: false, insufficient: false };
  const { error } = await createAdminClient().rpc("finalize_chat_message", {
    p_message_id: id,
    p_status: "completed",
    p_content: content,
    p_credits: credits,
  });
  return error
    ? { ok: false, insufficient: error.message.includes("insufficient_credits") }
    : { ok: true };
}

export async function failChatAssistantMessage(id: string, message: string): Promise<void> {
  await createAdminClient().rpc("finalize_chat_message", {
    p_message_id: id,
    p_status: "failed",
    p_error: message,
  });
}

export async function setChatMessageProvider(id: string, providerId: string): Promise<void> {
  await createAdminClient()
    .from("chat_messages")
    .update({ provider: providerId })
    .eq("id", id)
    .eq("status", "pending");
}
