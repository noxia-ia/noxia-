/**
 * GLADYS CORE — allowlisted tool execution boundary.
 * The model can propose a tool ID and JSON input, but never supplies executable code.
 * Handlers are registered by trusted server code and receive the authenticated user context.
 */
export type ToolPermission = "read" | "write";
export type ToolRisk = "low" | "high";
export interface ToolContext { userId: string; signal: AbortSignal }
export interface ToolDefinition<I = unknown, O = unknown> {
  id: string;
  permission: ToolPermission;
  risk: ToolRisk;
  timeoutMs?: number;
  validate(input: unknown): input is I;
  execute(input: I, context: ToolContext): Promise<O>;
}
export type ToolRegistry = ReadonlyMap<string, ToolDefinition>;
export type ToolExecutionResult =
  | { ok: true; toolId: string; output: unknown }
  | { ok: false; code: "TOOL_NOT_FOUND" | "INVALID_INPUT" | "APPROVAL_REQUIRED" | "TOOL_TIMEOUT" | "TOOL_ABORTED" | "TOOL_FAILED" | "INVALID_OUTPUT" };

export const MAX_TOOL_INPUT_BYTES = 16_384;
export const MAX_TOOL_OUTPUT_BYTES = 32_768;
const DEFAULT_TOOL_TIMEOUT_MS = 15_000;
const MAX_TOOL_TIMEOUT_MS = 60_000;

function jsonBytes(value: unknown): number | null {
  try {
    const json = JSON.stringify(value);
    return typeof json === "string" ? new TextEncoder().encode(json).byteLength : null;
  } catch { return null; }
}
function isSafeJson(value: unknown): boolean {
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(isSafeJson);
  if (typeof value === "object") {
    const proto = Object.getPrototypeOf(value);
    return (proto === Object.prototype || proto === null) &&
      Object.entries(value as Record<string, unknown>).every(([key, item]) =>
        key !== "__proto__" && key !== "constructor" && key !== "prototype" && isSafeJson(item));
  }
  return false;
}

/** Reject malformed or duplicate tool IDs at trusted registration time. */
export function createToolRegistry(definitions: ToolDefinition[]): ToolRegistry {
  const registry = new Map<string, ToolDefinition>();
  for (const definition of definitions) {
    if (!/^[a-z][a-z0-9_.-]{0,63}$/.test(definition.id) || registry.has(definition.id)) {
      throw new Error("Invalid or duplicate tool ID.");
    }
    if (definition.permission !== "read" && definition.permission !== "write") throw new Error("Invalid tool permission.");
    if (definition.risk !== "low" && definition.risk !== "high") throw new Error("Invalid tool risk.");
    const timeout = definition.timeoutMs ?? DEFAULT_TOOL_TIMEOUT_MS;
    if (!Number.isInteger(timeout) || timeout < 100 || timeout > MAX_TOOL_TIMEOUT_MS) throw new Error("Invalid tool timeout.");
    registry.set(definition.id, definition);
  }
  return registry;
}

/**
 * Approval is supplied by trusted application state, never inferred from model output.
 * Every tool is explicit allowlist code; write/high-risk tools stop before execution without approval.
 */
export async function executeRegisteredTool(args: {
  registry: ToolRegistry;
  toolId: string;
  input: unknown;
  userId: string;
  approved?: boolean;
  signal?: AbortSignal;
}): Promise<ToolExecutionResult> {
  const tool = args.registry.get(args.toolId);
  if (!tool) return { ok: false, code: "TOOL_NOT_FOUND" };
  if (!args.userId || typeof args.userId !== "string") return { ok: false, code: "INVALID_INPUT" };
  const inputBytes = jsonBytes(args.input);
  let validInput = false;
  try { validInput = inputBytes !== null && inputBytes <= MAX_TOOL_INPUT_BYTES && isSafeJson(args.input) && tool.validate(args.input); }
  catch { validInput = false; }
  if (!validInput) return { ok: false, code: "INVALID_INPUT" };
  if ((tool.permission === "write" || tool.risk === "high") && args.approved !== true) {
    return { ok: false, code: "APPROVAL_REQUIRED" };
  }

  if (args.signal?.aborted) return { ok: false, code: "TOOL_ABORTED" };
  const controller = new AbortController();
  const toolSignal = args.signal ? AbortSignal.any([controller.signal, args.signal]) : controller.signal;
  let onParentAbort: (() => void) | undefined;
  const parentAbort = args.signal ? new Promise<never>((_, reject) => {
    onParentAbort = () => reject(new Error("TOOL_ABORTED"));
    args.signal!.addEventListener("abort", onParentAbort, { once: true });
  }) : new Promise<never>(() => {});
  const timeoutMs = tool.timeoutMs ?? DEFAULT_TOOL_TIMEOUT_MS;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error("TOOL_TIMEOUT"));
      }, timeoutMs);
    });
    const output = await Promise.race([
      tool.execute(args.input, { userId: args.userId, signal: toolSignal }),
      timeout,
      parentAbort,
    ]);
    if (!isSafeJson(output) || (jsonBytes(output) ?? Infinity) > MAX_TOOL_OUTPUT_BYTES) {
      return { ok: false, code: "INVALID_OUTPUT" };
    }
    return { ok: true, toolId: tool.id, output };
  } catch (error) {
    return { ok: false, code: error instanceof Error && error.message === "TOOL_TIMEOUT" ? "TOOL_TIMEOUT" : error instanceof Error && error.message === "TOOL_ABORTED" ? "TOOL_ABORTED" : "TOOL_FAILED" };
  } finally {
    if (timer) clearTimeout(timer);
    if (args.signal && onParentAbort) args.signal.removeEventListener("abort", onParentAbort);
  }
}
