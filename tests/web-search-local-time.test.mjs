import assert from "node:assert/strict";
import { formatLomeLocalTime, searchWebForChat, shouldSearchWeb } from "../src/lib/web-search.ts";

const question = "Il est quelle heure à Lomé ?";
assert.equal(shouldSearchWeb(question), false, "a local clock question must not use stale web snippets");
assert.equal(shouldSearchWeb("Donne-moi les résultats sportifs du jour"), true, "plural sports results must trigger live search");
assert.equal(shouldSearchWeb("Quelles sont les actualités mondiales ?"), true, "plural current-news questions must trigger live search");
const result = await searchWebForChat(question);
assert.equal(result.attempted, false, "the local clock must not be reported as a web search");
assert.equal(result.context, null);
assert.match(result.localTimeContext ?? "", /Africa/);
assert.match(formatLomeLocalTime(new Date("2026-12-23T12:00:00.000Z")), /12:00:00/);

const originalFetch = globalThis.fetch;
const previousKey = process.env.TAVILY_API_KEY;
let searchCalls = 0;
process.env.TAVILY_API_KEY = "TEST_ONLY_NOT_A_REAL_KEY";
globalThis.fetch = async (url) => {
  searchCalls++;
  if (String(url).includes("api.tavily.com")) {
    return new Response(JSON.stringify({ error: { code: "unauthorized" } }), { status: 401, headers: { "Content-Type": "application/json" } });
  }
  return new Response('<a class="result__a" href="https://example.com/world-news">World news</a><a class="result__snippet">Verified fallback excerpt.</a>', { status: 200 });
};
try {
  const fallback = await searchWebForChat("Quelles sont les actualités mondiales aujourd'hui ?");
  assert.equal(searchCalls, 2, "DuckDuckGo should run when Tavily rejects its key");
  assert.match(fallback.context ?? "", /World news/);
  assert.match(fallback.context ?? "", /https:\/\/example.com\/world-news/);
} finally {
  globalThis.fetch = originalFetch;
  if (previousKey === undefined) delete process.env.TAVILY_API_KEY;
  else process.env.TAVILY_API_KEY = previousKey;
}
console.log("Lomé clock: deterministic Africa/Lome time, no web search");
