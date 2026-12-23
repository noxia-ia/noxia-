import assert from "node:assert/strict";
import { formatLomeLocalTime, searchWebForChat, shouldSearchWeb } from "../src/lib/web-search.ts";

const question = "Il est quelle heure à Lomé ?";
assert.equal(shouldSearchWeb(question), false, "a local clock question must not use stale web snippets");
const result = await searchWebForChat(question);
assert.equal(result.attempted, false, "the local clock must not be reported as a web search");
assert.equal(result.context, null);
assert.match(result.localTimeContext ?? "", /Africa\\/Lome/);
assert.match(formatLomeLocalTime(new Date("2026-12-23T12:00:00.000Z")), /12:00:00/);
console.log("Lomé clock: deterministic Africa/Lome time, no web search");
