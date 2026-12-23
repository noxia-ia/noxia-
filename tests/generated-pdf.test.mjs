import assert from "node:assert/strict";
import { buildSimplePdf } from "../src/lib/attachments/pdf-writer.ts";

const bytes = buildSimplePdf("Rapport de GLADYS", [
  "Lomé, Togo : déjà vérifié.",
  "Économie, français, cœur, Noël et qualité.",
  "Une phrase avec des guillemets « français » et un tiret — spécial.",
]);
assert.ok(bytes instanceof Uint8Array);
assert.equal(new TextDecoder("latin1").decode(bytes.slice(0, 8)), "%PDF-1.4");
const pdf = Buffer.from(bytes).toString("latin1");
assert.match(pdf, /Rapport de GLADYS/);
assert.match(pdf, /Lomé, Togo/);
assert.match(pdf, /Économie, français/);
assert.match(pdf, /WinAnsiEncoding/);
assert.match(pdf, /xref\\n/);
assert.match(pdf, /%%EOF/);
console.log("generated PDF: title, French accents, WinAnsi encoding and PDF structure OK");
