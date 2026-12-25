import test from "node:test";
import assert from "node:assert/strict";
import { classifyAgentTask, rankAgentProviderIds } from "../src/lib/ai/orchestration/router-policy.ts";
const candidates = [
  { id: "groq", supportsVision: false }, { id: "gemini", supportsVision: false },
  { id: "openrouter", supportsVision: false }, { id: "cloudflare", supportsVision: true },
];
test("classifies image, reasoning and quick requests", () => {
  assert.equal(classifyAgentTask("Bonjour"), "quick");
  assert.equal(classifyAgentTask("Analyse et compare cette architecture"), "reasoning");
  assert.equal(classifyAgentTask("Que vois-tu ?", true), "vision");
});
test("prioritizes only configured candidates and preserves fallbacks", () => {
  assert.deepEqual(rankAgentProviderIds(candidates, "quick"), ["groq", "gemini", "openrouter", "cloudflare"]);
  assert.deepEqual(rankAgentProviderIds(candidates, "reasoning"), ["gemini", "openrouter", "groq", "cloudflare"]);
});
test("vision requests exclude providers without explicit vision support", () => {
  assert.deepEqual(rankAgentProviderIds(candidates, "vision"), ["cloudflare"]);
  assert.deepEqual(rankAgentProviderIds(candidates.slice(0, 3), "vision"), []);
});
test("unknown configured providers remain available after known preferences", () => {
  assert.deepEqual(rankAgentProviderIds([{ id: "custom", supportsVision: false }, candidates[0]], "quick"), ["groq", "custom"]);
});
