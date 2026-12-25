import test from "node:test";
import assert from "node:assert/strict";
import { GroqAgent } from "../src/lib/ai/providers/agents/groq.ts";

const agentRequest = {
  agent: {
    name: "GLADYS", description: "Assistant", objective: "Help", role: "Assistant",
    instructions: "Be accurate.", domain: "General", personality: "friendly",
    personalityCustom: null, creativity: "medium", language: "en",
  },
  conversation: [],
  message: "What are the latest AI news today?",
  context: { authenticatedUserId: "authenticated-user-1" },
};

function jsonResponse(value) {
  return new Response(JSON.stringify(value), { status: 200, headers: { "content-type": "application/json" } });
}

test("Groq executes one allowlisted web search and returns the final answer", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.includes("/chat/completions")) {
      const body = JSON.parse(init.body);
      calls.push({ url, body });
      if (calls.length === 1) {
        return jsonResponse({ choices: [{ finish_reason: "tool_calls", message: {
          content: null,
          tool_calls: [{ id: "call_search_1", type: "function", function: {
            name: "web_search", arguments: JSON.stringify({ query: "latest AI news today" }),
          } }],
        } }] });
      }
      return jsonResponse({ choices: [{ finish_reason: "stop", message: { content: "Here is the verified summary." } }] });
    }
    if (url.includes("api.tavily.com/search")) {
      return jsonResponse({ results: [{ title: "AI News", url: "https://example.com/ai-news", content: "A recent AI development.", published_date: "2026-12-25" }] });
    }
    throw new Error("Unexpected outbound URL: " + url);
  };
  try {
    const result = await new GroqAgent("test-key").sendMessage(agentRequest);
    assert.deepEqual(result, { status: "completed", reply: "Here is the verified summary." });
    assert.equal(calls.length, 2);
    assert.equal(calls[0].body.tools[0].function.name, "web_search");
    assert.equal(calls[1].body.messages.at(-1).role, "tool");
    assert.match(calls[1].body.messages.at(-1).content, /AI News/);
    assert.match(calls[1].body.messages.at(-1).content, /A recent AI development/);
    assert.equal(calls[1].body.parallel_tool_calls, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Groq does not execute an unknown tool proposed by the model", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init) => {
    const body = JSON.parse(init.body);
    calls.push(body);
    if (calls.length === 1) {
      return jsonResponse({ choices: [{ finish_reason: "tool_calls", message: {
        content: null,
        tool_calls: [{ id: "call_unknown_1", type: "function", function: {
          name: "shell_exec", arguments: JSON.stringify({ command: "whoami" }),
        } }],
      } }] });
    }
    return jsonResponse({ choices: [{ finish_reason: "stop", message: { content: "I cannot run that operation." } }] });
  };
  try {
    const result = await new GroqAgent("test-key").sendMessage(agentRequest);
    assert.equal(result.status, "completed");
    assert.equal(calls.length, 2);
    assert.match(calls[1].messages.at(-1).content, /TOOL_NOT_FOUND/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Groq rejects malformed tool arguments instead of executing them", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_input, init) => {
    const body = JSON.parse(init.body);
    assert.equal(body.messages.at(-1).role, "user");
    return jsonResponse({ choices: [{ finish_reason: "tool_calls", message: {
      content: null,
      tool_calls: [{ id: "call_bad_1", type: "function", function: { name: "web_search", arguments: "{bad json" } }],
    } }] });
  };
  try {
    await assert.rejects(
      () => new GroqAgent("test-key").sendMessage(agentRequest),
      error => error?.code === "RESULT_INVALID",
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test("Groq skips duplicate web search and uses the sources already fetched by chat preflight", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ url: String(input), body: JSON.parse(init.body) });
    return jsonResponse({ choices: [{ finish_reason: "stop", message: { content: "Here is the answer based on the supplied sources." } }] });
  };
  try {
    const result = await new GroqAgent("test-key").sendMessage({
      ...agentRequest,
      context: {
        authenticatedUserId: "authenticated-user-1",
        webSearchPerformed: true,
        webSearch: "SOURCES WEB TROUVÉES EN DIRECT: [1] Example",
      },
    });
    assert.equal(result.status, "completed");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].body.tool_choice, "none");
    assert.equal(calls[0].body.tools, undefined);
    assert.match(calls[0].body.messages.at(-1).content, /SOURCES WEB TROUVÉES EN DIRECT/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test("Groq keeps web search available when chat preflight returned no usable sources", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ url: String(input), body: JSON.parse(init.body) });
    return jsonResponse({ choices: [{ finish_reason: "stop", message: { content: "I could not verify current sources." } }] });
  };
  try {
    const result = await new GroqAgent("test-key").sendMessage({
      ...agentRequest,
      context: {
        authenticatedUserId: "authenticated-user-1",
        webSearchPerformed: false,
      },
    });
    assert.equal(result.status, "completed");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].body.tool_choice, "auto");
    assert.equal(calls[0].body.tools[0].function.name, "web_search");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
