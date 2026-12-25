import "server-only";
import { getProviderChain } from "@/lib/providers/registry";

export type AgentTaskClass = "quick" | "reasoning" | "vision";
export interface AgentRouteCandidate { id: string; supportsVision: boolean }

const COMPLEX_PATTERNS = [
  /\b(analyse|analyser|compare|comparaison|strategie|stratégie|planifier|architecture|debug|débog|raisonne|raisonnement|étape|etapes|étapes|complexe|approfondi|détaillé|recherche)\b/i,
  /\b(code|coder|programm|développe|développer|refactor|audit|conçois|construis|crée un projet)\b/i,
  /\b(plusieurs|coordonne|organise|synthèse|résume ces|à partir de ces)\b/i,
];
export function classifyAgentTask(message: string, hasImages = false): AgentTaskClass {
  if (hasImages) return "vision";
  return COMPLEX_PATTERNS.some((pattern) => pattern.test(message)) || message.length > 900 ? "reasoning" : "quick";
}
export function rankAgentProviderIds(candidates: AgentRouteCandidate[], task: AgentTaskClass): string[] {
  const eligible = candidates.filter((candidate) => task !== "vision" || candidate.supportsVision);
  const priority: Record<AgentTaskClass, string[]> = {
    quick: ["groq", "gemini", "openrouter", "cloudflare"],
    reasoning: ["gemini", "openrouter", "groq", "cloudflare"],
    vision: ["cloudflare", "gemini", "openrouter", "groq"],
  };
  return eligible.map((candidate, index) => ({ id: candidate.id, index })).sort((a, b) => {
    const aRank = priority[task].indexOf(a.id), bRank = priority[task].indexOf(b.id);
    return (aRank < 0 ? 999 : aRank) - (bRank < 0 ? 999 : bRank) || a.index - b.index;
  }).map(({ id }) => id);
}
export function selectAgentRoute(message: string, hasImages = false): { task: AgentTaskClass; routeId: string | null } {
  const task = classifyAgentTask(message, hasImages);
  const available = getProviderChain("agents").map(({ provider }) => ({ id: provider.id, supportsVision: provider.supportsVision === true }));
  return { task, routeId: rankAgentProviderIds(available, task)[0] ?? null };
}
