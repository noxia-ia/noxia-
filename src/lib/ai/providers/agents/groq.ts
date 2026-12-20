import "server-only";
import type { AgentProvider, AgentRequest, AgentResponse } from "@/lib/ai/agents/types";
import { ProviderError } from "@/lib/providers/errors";
import { providerFetchJson } from "@/lib/providers/http";
import { buildAgentMessages, MAX_TOKENS, TEMPERATURE } from "./shared";

const BASE = "https://api.groq.com/openai/v1";
const MODEL = "openai/gpt-oss-120b";
const MAX_REPLY_CHARS = 400_000;

type GroqMessage = { role: "system" | "user" | "assistant"; content: string };

// Fournisseur du chat GLADYS. Le modèle est volontairement fixé à un modèle du Free Plan.
// Aucun basculement vers un fournisseur payant n'est configuré.
export class GroqAgent implements AgentProvider {
  readonly id = "groq";

  constructor(private readonly apiKey: string) {}

  async sendMessage(req: AgentRequest, opts?: { signal?: AbortSignal }): Promise<AgentResponse> {
    const raw = await providerFetchJson(`${BASE}/chat/completions`, {
      method: "POST",
      signal: opts?.signal,
      headers: { Authorization: `Bearer ${this.apiKey}` },
      body: {
        model: MODEL,
        messages: buildAgentMessages(req) as GroqMessage[],
        temperature: TEMPERATURE[req.agent.creativity],
        max_completion_tokens: MAX_TOKENS,
        reasoning_effort: "medium",
        stream: false,
      },
    });

    const response = raw as {
      choices?: { message?: { content?: unknown }; finish_reason?: unknown }[];
      error?: unknown;
    } | null;
    if (!response || typeof response !== "object") throw new ProviderError("RESULT_INVALID", "groq_shape");
    if (response.error) throw new ProviderError("PROVIDER_UNAVAILABLE", "groq_error_in_body");

    const reply = response.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim() || reply.length > MAX_REPLY_CHARS) {
      throw new ProviderError("RESULT_INVALID", "groq_empty_or_huge");
    }
    return { status: "completed", reply: reply.trim() };
  }

  // Vérification de la clé sans génération : GET /models ne consomme aucun crédit de génération.
  async healthCheck(opts?: { signal?: AbortSignal }): Promise<{ ok: boolean }> {
    const raw = await providerFetchJson(`${BASE}/models`, {
      method: "GET",
      signal: opts?.signal,
      headers: { Authorization: `Bearer ${this.apiKey}` },
    });
    const models = (raw as { data?: { id?: unknown }[] } | null)?.data;
    return { ok: Array.isArray(models) && models.some(model => model.id === MODEL) };
  }
}
