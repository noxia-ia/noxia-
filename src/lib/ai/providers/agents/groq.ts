import "server-only";
import type { AgentProvider, AgentRequest, AgentResponse } from "@/lib/ai/agents/types";
import { ProviderError } from "@/lib/providers/errors";
import { providerFetchJson } from "@/lib/providers/http";
import { createToolRegistry, executeRegisteredTool, type ToolDefinition } from "@/lib/ai/orchestration/tool-engine";
import { searchWebForChat } from "@/lib/web-search";
import { buildAgentMessages, MAX_TOKENS, TEMPERATURE } from "./shared";

const BASE = "https://api.groq.com/openai/v1";
const MODEL = "openai/gpt-oss-20b";
const MAX_REPLY_CHARS = 400_000;
const MAX_TOOL_ROUNDS = 2;
const MAX_TOOL_QUERY_CHARS = 700;

type GroqToolCall = { id?: unknown; type?: unknown; function?: { name?: unknown; arguments?: unknown } };
type GroqMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[];
  tool_call_id?: string;
};
type GroqResponse = {
  choices?: { message?: { content?: unknown; tool_calls?: GroqToolCall[] }; finish_reason?: unknown }[];
  error?: unknown;
};

const searchTool: ToolDefinition<{ query: string }, { context: string; attempted: boolean }> = {
  id: "web.search",
  permission: "read",
  risk: "low",
  timeoutMs: 15_000,
  validate(input): input is { query: string } {
    return !!input && typeof input === "object" && !Array.isArray(input) &&
      typeof (input as { query?: unknown }).query === "string" &&
      (input as { query: string }).query.trim().length >= 4 &&
      (input as { query: string }).query.length <= MAX_TOOL_QUERY_CHARS;
  },
  async execute(input, context) {
    if (!context.userId) throw new Error("AUTHENTICATED_USER_REQUIRED");
    const result = await searchWebForChat(input.query, context.signal);
    return { context: result.context ?? "Aucune source exploitable n'a été trouvée.", attempted: result.attempted };
  },
};
const toolRegistry = createToolRegistry([searchTool]);
const TOOL_DEFINITIONS = [{
  type: "function",
  function: {
    name: "web_search",
    description: "Recherche des informations récentes sur le Web. À utiliser pour les faits actuels, les actualités, les horaires, les prix ou lorsque des sources sont nécessaires. Ne prétends pas avoir vérifié sans lire le résultat.",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: { query: { type: "string", minLength: 4, maxLength: MAX_TOOL_QUERY_CHARS, description: "Question ou requête de recherche précise." } },
      required: ["query"],
    },
  },
}] as const;

function parseToolArguments(value: unknown): unknown | null {
  if (typeof value !== "string" || value.length > 4_000) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch { return null; }
}

// Fournisseur Groq avec appels d'outils locaux strictement allowlistés.
// Le modèle propose uniquement un identifiant et du JSON : le serveur valide et exécute le handler.
export class GroqAgent implements AgentProvider {
  readonly id = "groq";
  constructor(private readonly apiKey: string) {}

  async sendMessage(req: AgentRequest, opts?: { signal?: AbortSignal }): Promise<AgentResponse> {
    const all = buildAgentMessages(req) as GroqMessage[];
    const system = all[0];
    const recent = all.slice(1).slice(-50);
    let budget = 32_000;
    const compact: GroqMessage[] = [];
    for (const item of recent.reverse()) {
      if (typeof item.content !== "string" || item.content.length > budget) continue;
      compact.unshift(item);
      budget -= item.content.length;
    }
    const messages: GroqMessage[] = [system, ...compact];
    const userId = typeof req.context?.authenticatedUserId === "string" ? req.context.authenticatedUserId : "";

    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      const raw = await providerFetchJson(`${BASE}/chat/completions`, {
        method: "POST",
        signal: opts?.signal,
        headers: { Authorization: `Bearer ${this.apiKey}` },
        body: {
          model: MODEL,
          messages,
          ...(round < MAX_TOOL_ROUNDS && req.context?.webSearchPerformed !== true ? { tools: TOOL_DEFINITIONS, tool_choice: "auto" } : { tool_choice: "none" }),
          temperature: TEMPERATURE[req.agent.creativity],
          max_completion_tokens: MAX_TOKENS,
          reasoning_effort: "medium",
          include_reasoning: false,
          parallel_tool_calls: false,
          stream: false,
        },
      });
      const response = raw as GroqResponse | null;
      if (!response || typeof response !== "object") throw new ProviderError("RESULT_INVALID", "groq_shape");
      if (response.error) throw new ProviderError("PROVIDER_UNAVAILABLE", "groq_error_in_body");
      const choice = response.choices?.[0];
      const message = choice?.message;
      if (!message) throw new ProviderError("RESULT_INVALID", "groq_missing_message");
      const calls = Array.isArray(message.tool_calls) ? message.tool_calls : [];
      if (calls.length) {
        // GPT-OSS 20B ne doit pas exécuter plusieurs outils en parallèle : rejet explicite.
        if (calls.length !== 1 || round >= MAX_TOOL_ROUNDS) throw new ProviderError("RESULT_INVALID", "groq_tool_call_limit");
        const call = calls[0];
        const id = typeof call.id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(call.id) ? call.id : "";
        const name = call.function?.name;
        const input = parseToolArguments(call.function?.arguments);
        if (!id || call.type !== "function" || typeof name !== "string" || !input) {
          throw new ProviderError("RESULT_INVALID", "groq_tool_call_invalid");
        }
        messages.push({
          role: "assistant",
          content: typeof message.content === "string" ? message.content : null,
          tool_calls: [{ id, type: "function", function: { name, arguments: call.function!.arguments as string } }],
        });
        const result = await executeRegisteredTool({
          registry: toolRegistry,
          toolId: name === "web_search" ? "web.search" : name,
          input,
          userId,
          approved: false,
          signal: opts?.signal,
        });
        messages.push({
          role: "tool",
          tool_call_id: id,
          content: result.ok ? JSON.stringify(result.output) : JSON.stringify({ error: result.code }),
        });
        continue;
      }
      if (choice.finish_reason === "length") throw new ProviderError("RESULT_INVALID", "groq_truncated");
      const reply = message.content;
      if (typeof reply !== "string" || !reply.trim() || reply.length > MAX_REPLY_CHARS) {
        throw new ProviderError("RESULT_INVALID", "groq_empty_or_huge");
      }
      return { status: "completed", reply: reply.trim() };
    }
    throw new ProviderError("RESULT_INVALID", "groq_tool_round_limit");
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
