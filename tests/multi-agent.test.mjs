import test from "node:test";
import assert from "node:assert/strict";
import { runMultiAgentResponse } from "../src/lib/ai/orchestration/multi-agent.ts";

const request = {
  agent: {
    name: "GLADYS", description: "", objective: "Répondre utilement", role: "Assistante générale",
    instructions: "Reste fiable.", domain: "", personality: "friendly", personalityCustom: null,
    creativity: "medium", language: "fr",
  },
  conversation: [{ role: "user", content: "Contexte antérieur" }],
  message: "Compare deux architectures et recommande une solution.",
  context: { authenticatedUserId: "server-user-id", webSearchPerformed: false },
};

test("runs two different free-tier specialists in parallel and synthesizes their outputs", async () => {
  const calls = [];
  const result = await runMultiAgentResponse({
    request,
    providerIds: ["groq", "gemini", "openrouter"],
    synthesisProviderId: "gemini",
    async call(providerId, specialistRequest, signal) {
      calls.push({ providerId, message: specialistRequest.message, signalAborted: signal.aborted });
      if (specialistRequest.agent.name.includes("Analyste")) return "Analyse: architecture modulaire.";
      if (specialistRequest.agent.name.includes("Vérificatrice")) return "Contrôle: prévoir la reprise sur erreur.";
      return "Recommandation synthétisée.";
    },
  });
  assert.equal(result.reply, "Recommandation synthétisée.");
  assert.equal(result.providerId, "gemini");
  assert.deepEqual(result.specialistProviderIds, ["groq", "gemini"]);
  assert.equal(calls.length, 3);
  assert.notEqual(calls[0].providerId, calls[1].providerId);
  assert.match(calls[2].message, /RAPPORT_ANALYSE/);
  assert.match(calls[2].message, /RAPPORT_CONTROLE_CRITIQUE/);
});

test("does not orchestrate when two approved free-tier providers are unavailable", async () => {
  let calls = 0;
  const result = await runMultiAgentResponse({
    request,
    providerIds: ["openrouter", "cloudflare"],
    synthesisProviderId: "openrouter",
    async call() { calls++; return "unused"; },
  });
  assert.equal(result, null);
  assert.equal(calls, 0);
});

test("does not orchestrate without authenticated server context", async () => {
  let calls = 0;
  const result = await runMultiAgentResponse({
    request: { ...request, context: {} },
    providerIds: ["groq", "gemini"],
    synthesisProviderId: "gemini",
    async call() { calls++; return "unused"; },
  });
  assert.equal(result, null);
  assert.equal(calls, 0);
});

test("fails closed when a provider reports a non-fallback safety or admission error", async () => {
  await assert.rejects(() => runMultiAgentResponse({
    request,
    providerIds: ["groq", "gemini"],
    synthesisProviderId: "gemini",
    async call() { throw new Error("PROVIDER_FAILURE:CONTENT_BLOCKED"); },
  }), /MULTI_AGENT_FATAL:CONTENT_BLOCKED/);
});

test("accepts bounded UTF-8 synthesis output larger than the former byte cap", async () => {
  const longUnicodeReply = "😀".repeat(7000);
  const result = await runMultiAgentResponse({
    request,
    providerIds: ["groq", "gemini"],
    synthesisProviderId: "gemini",
    async call(_providerId, specialistRequest) {
      if (specialistRequest.agent.name.includes("Analyste")) return "Analyse courte.";
      if (specialistRequest.agent.name.includes("Vérificatrice")) return "Contrôle court.";
      return longUnicodeReply;
    },
  });
  assert.equal(result.reply, longUnicodeReply);
});


test("passes the complete available conversation history to every multi-agent stage", async () => {
  const conversation = Array.from({ length: 50 }, (_, index) => ({
    role: index % 2 === 0 ? "user" : "assistant",
    content: `Message historique ${index + 1}`,
  }));
  const received = [];
  const result = await runMultiAgentResponse({
    request: { ...request, conversation },
    providerIds: ["groq", "gemini"],
    synthesisProviderId: "gemini",
    async call(_providerId, specialistRequest) {
      received.push(specialistRequest.conversation);
      if (specialistRequest.agent.name.includes("Analyste")) return "Analyse courte.";
      if (specialistRequest.agent.name.includes("Vérificatrice")) return "Contrôle court.";
      return "Synthèse finale.";
    },
  });
  assert.equal(result.reply, "Synthèse finale.");
  assert.equal(received.length, 3);
  for (const history of received) {
    assert.equal(history.length, 50);
    assert.equal(history[0].content, "Message historique 1");
    assert.equal(history[49].content, "Message historique 50");
  }
  assert.equal(conversation.length, 50, "the orchestration must not mutate the caller history");
});
