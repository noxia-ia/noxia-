import assert from "node:assert/strict";
import fs from "node:fs";
import { extractFileRequests, injectDownloadLinks } from "../src/lib/attachments/ai-file-protocol.ts";

const read = path => fs.readFileSync(path, "utf8");

const pdfReply = [
  "Voici le document demandé.",
  "```gladys-file",
  "kind: pdf",
  "name: resultat.pdf",
  "title: Résultats sportifs",
  "---",
  "Résumé des résultats.",
  "Match 1 : équipe A - équipe B.",
  "```",
].join("\n");
const parsedPdf = extractFileRequests(pdfReply);
assert.equal(parsedPdf.requests.length, 1);
assert.equal(parsedPdf.requests[0].kind, "pdf");
assert.equal(parsedPdf.requests[0].name, "resultat.pdf");
assert.equal(parsedPdf.requests[0].title, "Résultats sportifs");
assert.deepEqual(parsedPdf.requests[0].lines, ["Résumé des résultats.", "Match 1 : équipe A - équipe B."]);
assert.match(parsedPdf.cleaned, /GLADYS_FILE_PENDING:0/);

const legacyReply = "```noxia-file\nkind: pdf\nname: ancien.pdf\n---\nAncien contenu\n```";
assert.equal(extractFileRequests(legacyReply).requests.length, 1, "l'ancien format reste accepté pendant la transition");
const linked = injectDownloadLinks(parsedPdf.cleaned, [{ index: 0, ok: true, name: "resultat.pdf", downloadPath: "/api/chat/generated?id=123" }]);
assert.match(linked, /\[resultat\.pdf\]\(\/api\/chat\/generated\?id=123\)/);
assert.ok(!linked.includes("GLADYS_FILE_PENDING"));

const shared = read("src/lib/ai/providers/agents/shared.ts");
assert.match(shared, /FILE_REQUEST_TERMS/);
assert.match(shared, /FILE_OUTPUT_PROTOCOL/);
assert.match(shared, /gladys-file/);
assert.match(shared, /Ne réponds jamais que tu ne peux pas créer ou fournir de fichier/);

const processor = read("src/lib/attachments/process-ai-files.ts");
assert.match(processor, /generateAndStore/);
assert.match(processor, /i >= 2/);
assert.match(processor, /Deux fichiers maximum/);

const web = read("src/lib/web-search.ts");
assert.match(web, /getLocalDateTimeContext/);
assert.match(web, /Africa\/Lome/);
assert.match(web, /sportif/);
assert.match(web, /dans le monde/);

const chat = read("src/app/dashboard/chat-actions.ts");
assert.match(chat, /webSearchPerformed: webSearch\.attempted/);
assert.match(chat, /imageCorrection/);
assert.match(chat, /previousImageIntent/);

const pdf = read("src/lib/attachments/generate.ts");
assert.match(pdf, /\[title, "", \.\.\.lines\]/);
assert.match(pdf, /normalize\("NFKD"\)/);
assert.match(pdf, /normalized\.split\(\/\\s\+\//);

console.log("ok — GLADYS chat capabilities, downloadable PDF protocol, local time and web-search routing");
