import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const shared = await readFile(new URL("../src/lib/ai/providers/agents/shared.ts", import.meta.url), "utf8");
const groq = await readFile(new URL("../src/lib/ai/providers/agents/groq.ts", import.meta.url), "utf8");

assert.match(shared, /CONTINUITÉ ET RAISONNEMENT/);
assert.match(shared, /Quand l'utilisateur dit « continue », effectue l'étape suivante logique/);
assert.match(shared, /conserve les objectifs, choix validés, contraintes/);
assert.match(shared, /Résous les références courtes/);
assert.match(groq, /slice\(-50\)/);
assert.match(groq, /reasoning_effort: "medium"/);

console.log("conversation continuity contract: ok");
