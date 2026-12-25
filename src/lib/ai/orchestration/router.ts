import "server-only";
import { getProviderChain } from "@/lib/providers/registry";
import { classifyAgentTask, rankAgentProviderIds, type AgentTaskClass } from "./router-policy";
export type { AgentTaskClass } from "./router-policy";
/** Only providers already configured, enabled and complete can be selected. */
export function selectAgentRoute(message: string, hasImages = false): { task: AgentTaskClass; routeId: string | null } {
  const task = classifyAgentTask(message, hasImages);
  const available = getProviderChain("agents").map(({ provider }) => ({ id: provider.id, supportsVision: provider.supportsVision === true }));
  return { task, routeId: rankAgentProviderIds(available, task)[0] ?? null };
}
