import assert from "node:assert/strict";
import fs from "node:fs";

const wrangler = fs.readFileSync("wrangler.jsonc", "utf8");
const occurrences = (text, pattern) => [...text.matchAll(pattern)].length;

// The primary and secondary remain Groq and Gemini; Cloudflare is the final
// fallback in both production and preview configuration. OpenRouter is not
// selected automatically because it may introduce paid usage.
assert.equal(occurrences(wrangler, /"AGENT_PROVIDER": "groq"/g), 2);
assert.equal(occurrences(wrangler, /"AGENT_PROVIDER_SECONDARY": "gemini"/g), 2);
assert.equal(occurrences(wrangler, /"AGENT_PROVIDER_FALLBACK": "cloudflare"/g), 2);
assert.equal(occurrences(wrangler, /"CLOUDFLARE_MODEL_AGENT": "@cf\/zai-org\/glm-4\.7-flash"/g), 2);
assert.ok(!/"AGENT_PROVIDER_FALLBACK": "openrouter"/.test(wrangler));
assert.ok(/"STORAGE_PROVIDER": "r2"/.test(wrangler), "R2 storage must remain unchanged");

const config = fs.readFileSync("src/lib/providers/config.ts", "utf8");
assert.match(config, /agents: "GLADYS AGENTS"/);
assert.doesNotMatch(config, /NOXIA (?:CODE|IMAGE|VIDEO|AUDIO|MUSIC|AGENTS)/);

console.log("agent-cloudflare-fallback: OK (production + preview, free fallback, R2 and GLADYS labels)");
