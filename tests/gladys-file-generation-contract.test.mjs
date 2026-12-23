import assert from "node:assert/strict";
import { buildAgentMessages } from "../src/lib/ai/providers/agents/shared.ts";
import { extractFileRequests } from "../src/lib/attachments/ai-file-protocol.ts";

const agent = {
  name: "GLADYS", description: "", objective: "Aider", role: "Assistante générale", instructions: "", domain: "",
  personality: "friendly", personalityCustom: null, creativity: "medium", language: "fr",
};
const messages = buildAgentMessages({ agent, conversation: [], message: "Crée-moi un PDF", context: { localTimeContext: "Heure locale testée : Lomé, 12:00." } });
assert.match(messages[0].content, /CAPACITÉS DE CRÉATION DE FICHIERS/);
assert.match(messages[0].content, /kind: pdf/);
assert.match(messages.at(-1).content, /<gladys_local_time>/);
assert.match(messages.at(-1).content, /Lomé, 12:00/);

const parsed = extractFileRequests("Voici le document.\n\n```noxia-file\nkind: pdf\nname: rapport.pdf\ntitle: Rapport GLADYS\n---\nRésumé du projet.\nDeuxième paragraphe.\n```");
assert.equal(parsed.requests.length, 1);
assert.equal(parsed.requests[0].kind, "pdf");
assert.equal(parsed.requests[0].name, "rapport.pdf");
assert.deepEqual(parsed.requests[0].lines, ["Résumé du projet.", "Deuxième paragraphe."]);
assert.match(parsed.cleaned, /NOXIA_FILE_PENDING:0/);
console.log("GLADYS file generation: prompt, protocol parser and trusted clock context OK");
