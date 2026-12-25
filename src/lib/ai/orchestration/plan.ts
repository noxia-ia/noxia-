/**
 * GLADYS CORE — validation and scheduling primitives for bounded task plans.
 *
 * This module deliberately does not execute tools or call models. Plans are untrusted
 * proposals: validate them here before a future server-side executor can act on them.
 */
export type TaskPermission = "read" | "write";
export type TaskRisk = "low" | "high";
export interface ProposedTask {
  id: string;
  title: string;
  kind: string;
  dependsOn: string[];
  permission: TaskPermission;
  risk: TaskRisk;
}
export interface ProposedPlan {
  version: 1;
  tasks: ProposedTask[];
}
export type PlanValidation =
  | { ok: true; plan: ProposedPlan; waves: string[][]; requiresApproval: boolean }
  | { ok: false; reason: string };

export const MAX_PLAN_TASKS = 8;
const ID_RE = /^[a-z][a-z0-9_-]{0,39}$/;
const KIND_RE = /^[a-z][a-z0-9_-]{0,39}$/;

/**
 * Validate a model-produced plan as hostile input. Unknown fields are ignored by
 * copying only the supported contract; no tool name, URL, code, or arguments execute here.
 */
export function validateProposedPlan(input: unknown): PlanValidation {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, reason: "Plan must be an object." };
  }
  const raw = input as Record<string, unknown>;
  if (raw.version !== 1 || !Array.isArray(raw.tasks)) {
    return { ok: false, reason: "Unsupported plan version or missing tasks." };
  }
  if (raw.tasks.length < 1 || raw.tasks.length > MAX_PLAN_TASKS) {
    return { ok: false, reason: `A plan must contain between 1 and ${MAX_PLAN_TASKS} tasks.` };
  }

  const tasks: ProposedTask[] = [];
  const ids = new Set<string>();
  for (const item of raw.tasks) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { ok: false, reason: "Each task must be an object." };
    }
    const t = item as Record<string, unknown>;
    if (typeof t.id !== "string" || !ID_RE.test(t.id) || ids.has(t.id)) {
      return { ok: false, reason: "Task IDs must be unique, lowercase identifiers." };
    }
    if (typeof t.title !== "string" || !t.title.trim() || t.title.length > 160) {
      return { ok: false, reason: "Each task needs a title of at most 160 characters." };
    }
    if (typeof t.kind !== "string" || !KIND_RE.test(t.kind)) {
      return { ok: false, reason: "Task kind is invalid." };
    }
    if (!Array.isArray(t.dependsOn) || t.dependsOn.some((d) => typeof d !== "string" || !ID_RE.test(d))) {
      return { ok: false, reason: "Task dependencies must be identifier arrays." };
    }
    if (t.permission !== "read" && t.permission !== "write") {
      return { ok: false, reason: "Task permission must be read or write." };
    }
    if (t.risk !== "low" && t.risk !== "high") {
      return { ok: false, reason: "Task risk must be low or high." };
    }
    ids.add(t.id);
    tasks.push({
      id: t.id,
      title: t.title.trim(),
      kind: t.kind,
      dependsOn: [...new Set(t.dependsOn as string[])],
      permission: t.permission,
      risk: t.risk,
    });
  }

  for (const task of tasks) {
    if (task.dependsOn.includes(task.id)) {
      return { ok: false, reason: `Task "${task.id}" cannot depend on itself.` };
    }
    if (task.dependsOn.some((dependency) => !ids.has(dependency))) {
      return { ok: false, reason: `Task "${task.id}" has an unknown dependency.` };
    }
  }

  const waves = buildExecutionWaves(tasks);
  if (!waves) return { ok: false, reason: "Task dependencies contain a cycle." };
  return {
    ok: true,
    plan: { version: 1, tasks },
    waves,
    requiresApproval: tasks.some((task) => task.permission === "write" || task.risk === "high"),
  };
}

/** Return topological waves. Tasks in one wave have no dependency on one another. */
export function buildExecutionWaves(tasks: ProposedTask[]): string[][] | null {
  const remaining = new Map(tasks.map((task) => [task.id, new Set(task.dependsOn)]));
  const completed = new Set<string>();
  const waves: string[][] = [];
  while (remaining.size > 0) {
    const ready = [...remaining.entries()]
      .filter(([, dependencies]) => [...dependencies].every((id) => completed.has(id)))
      .map(([id]) => id)
      .sort();
    if (ready.length === 0) return null;
    waves.push(ready);
    for (const id of ready) {
      completed.add(id);
      remaining.delete(id);
    }
  }
  return waves;
}
