import "server-only";
import type { AgentProvider, AgentRequest, AgentResponse } from "@/lib/ai/agents/types";
import { ProviderError } from "@/lib/providers/errors";
import { providerFetchJson } from "@/lib/providers/http";
import { buildAgentMessages, MAX_TOKENS, TEMPERATURE } from "./shared";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const MAX_REPLY_CHARS = 400_000;

type GeminiPart = { text?: unknown };
type GeminiResponse = {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
};

// Gemini est le fournisseur secondaire du chat. Le prompt et les règles anti-hallucination
// sont partagés avec Groq ; les sources web sont injectées par le serveur avant l'appel.
export class GeminiAgent implements AgentProvider {
  readonly id = "gemini";
  constructor(private readonly apiKey: string, private readonly model = "gemini-2.5-flash") {}

  async sendMessage(req: AgentRequest, opts?: { signal?: AbortSignal }): Promise<AgentResponse> {
    const messages = buildAgentMessages(req);
    const system = messages.find(m => m.role === "system")?.content ?? "";
    const contents = messages
      .filter(m => m.role !== "system")
      .map(m => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const raw = await providerFetchJson(BASE + "/models/" + encodeURIComponent(this.model) + ":generateContent", {
      method: "POST",
      signal: opts?.signal,
      headers: { "x-goog-api-key": this.apiKey },
      body: {
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: {
          temperature: TEMPERATURE[req.agent.creativity],
          maxOutputTokens: MAX_TOKENS,
        },
      },
    });

    const response = raw as GeminiResponse | null;
    if (!response || typeof response !== "object") throw new ProviderError("RESULT_INVALID", "gemini_shape");
    if (response.promptFeedback?.blockReason) throw new ProviderError("CONTENT_BLOCKED", "gemini_prompt_blocked");
    const candidate = response.candidates?.[0];
    if (candidate?.finishReason === "MAX_TOKENS") throw new ProviderError("RESULT_INVALID", "gemini_truncated");
    const reply = candidate?.content?.parts
      ?.map(part => typeof part.text === "string" ? part.text : "")
      .join("")
      .trim();

    if (!reply || reply.length > MAX_REPLY_CHARS) {
      throw new ProviderError("RESULT_INVALID", "gemini_empty_or_huge");
    }
    if (candidate?.finishReason === "SAFETY") throw new ProviderError("CONTENT_BLOCKED", "gemini_safety");
    return { status: "completed", reply };
  }

  async healthCheck(opts?: { signal?: AbortSignal }): Promise<{ ok: boolean }> {
    const raw = await providerFetchJson(BASE + "/models", {
      method: "GET",
      signal: opts?.signal,
      headers: { "x-goog-api-key": this.apiKey },
    });
    const models = (raw as { models?: { name?: unknown }[] } | null)?.models;
    const expected = "models/" + this.model;
    return { ok: Array.isArray(models) && models.some(model => model.name === expected) };
  }
}
