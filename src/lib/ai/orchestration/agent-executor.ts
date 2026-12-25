import {
  validateProposedPlan,
  type ProposedTask,
} from "./plan.ts";

export interface AgentTaskContext {
  userId: string;
  dependencies: Readonly<Record<string, unknown>>;
  signal: AbortSignal;
}
export interface AgentTaskHandler {
  kind: string;
  execute(task: ProposedTask, context: AgentTaskContext): Promise<unknown>;
}
export interface AgentPlanResult {
  status: "completed" | "approval_required" | "failed";
  outputs: Record<string, unknown>;
  failedTaskId?: string;
  reason?: string;
}
export const MAX_AGENT_PARALLELISM = 3;
const MAX_AGENT_OUTPUT_BYTES = 80_000;
const DEFAULT_TASK_TIMEOUT_MS = 30_000;

function safeJson(value: unknown): boolean {
  try {
    const json = JSON.stringify(value);
    if (typeof json !== "string" || new TextEncoder().encode(json).byteLength > MAX_AGENT_OUTPUT_BYTES) return false;
    const visit = (item: unknown): boolean => {
      if (item === null || typeof item === "string" || typeof item === "boolean") return true;
      if (typeof item === "number") return Number.isFinite(item);
      if (Array.isArray(item)) return item.every(visit);
      if (typeof item === "object") {
        const proto = Object.getPrototypeOf(item);
        return (proto === Object.prototype || proto === null) &&
          Object.entries(item as Record<string, unknown>).every(([key, child]) =>
            !["__proto__", "constructor", "prototype"].includes(key) && visit(child));
      }
      return false;
    };
    return visit(value);
  } catch { return false; }
}

/**
 * Executes a validated task DAG in bounded parallel waves (server-side orchestration primitive).
 * The caller must pass approval from trusted server-side state, not from model output.
 * Each task kind is an explicit handler; unknown kinds fail closed.
 */
export async function executeAgentPlan(args: {
  plan: unknown;
  handlers: ReadonlyMap<string, AgentTaskHandler>;
  userId: string;
  approvalConfirmed?: boolean;
  concurrency?: number;
  timeoutMs?: number;
}): Promise<AgentPlanResult> {
  const validated = validateProposedPlan(args.plan);
  if (!validated.ok) return { status: "failed", outputs: {}, reason: validated.reason };
  if (validated.requiresApproval && args.approvalConfirmed !== true) {
    return { status: "approval_required", outputs: {}, reason: "This plan contains write or high-risk tasks." };
  }
  if (!args.userId || typeof args.userId !== "string") {
    return { status: "failed", outputs: {}, reason: "Authenticated user context is required." };
  }
  const concurrency = args.concurrency ?? MAX_AGENT_PARALLELISM;
  const timeoutMs = args.timeoutMs ?? DEFAULT_TASK_TIMEOUT_MS;
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > MAX_AGENT_PARALLELISM ||
      !Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 120_000) {
    return { status: "failed", outputs: {}, reason: "Execution limits are invalid." };
  }
  const handlers = new Map<string, AgentTaskHandler>();
  for (const handler of args.handlers.values()) {
    if (!/^[a-z][a-z0-9_-]{0,39}$/.test(handler.kind) || handlers.has(handler.kind)) {
      return { status: "failed", outputs: {}, reason: "Agent handler registry is invalid." };
    }
    handlers.set(handler.kind, handler);
  }
  const missing = validated.plan.tasks.find((task) => !handlers.has(task.kind));
  if (missing) return { status: "failed", outputs: {}, failedTaskId: missing.id, reason: "No trusted handler is registered for this task kind." };

  const outputs: Record<string, unknown> = Object.create(null);
  for (const wave of validated.waves) {
    for (let start = 0; start < wave.length; start += concurrency) {
      const batch = wave.slice(start, start + concurrency);
      const settled = await Promise.all(batch.map(async (id) => {
        const task = validated.plan.tasks.find((item) => item.id === id)!;
        const handler = handlers.get(task.kind)!;
        const dependencies: Record<string, unknown> = Object.create(null);
        for (const dependencyId of task.dependsOn) dependencies[dependencyId] = outputs[dependencyId];
        const controller = new AbortController();
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
              controller.abort();
              reject(new Error("TASK_TIMEOUT"));
            }, timeoutMs);
          });
          const output = await Promise.race([
            handler.execute(task, { userId: args.userId, dependencies, signal: controller.signal }),
            timeout,
          ]);
          if (!safeJson(output)) throw new Error("TASK_OUTPUT_INVALID");
          return { id, ok: true as const, output };
        } catch (error) {
          return { id, ok: false as const, reason: error instanceof Error ? error.message : "TASK_FAILED" };
        } finally {
          if (timer) clearTimeout(timer);
        }
      }));
      for (const result of settled) {
        if (!result.ok) {
          return { status: "failed", outputs, failedTaskId: result.id, reason: result.reason };
        }
        outputs[result.id] = result.output;
      }
    }
  }
  return { status: "completed", outputs };
}
