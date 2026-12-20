import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");
const logo = read("../src/components/ui/Logo.tsx");
const toggle = read("../src/components/shell/ThemeToggle.tsx");
const intro = read("../src/components/landing/GladysIntro.tsx");
const modules = read("../src/modules/registry.ts");
const cards = read("../src/components/ui/ModuleCard.tsx");
const css = read("../src/styles/globals.css");

assert.match(logo, /\/brand\/gladys-logo\.png/, "The official unchanged GLADYS PNG logo must remain in use.");
for (const [id, label, accent, soft] of [
  ["lavender", "Lavande", "#9062d9", "#f5efff"],
  ["mint", "Menthe", "#299b79", "#e9f8f1"],
  ["sky", "Ciel", "#438bd9", "#eaf4ff"],
]) {
  assert.ok(toggle.includes(`id:"${id}", label:"${label}"`) || toggle.includes(`id: "${id}", label: "${label}"`), `Theme toggle is missing ${label}.`);
  assert.ok(css.includes(`html.gladys-theme-${id}`), `Global styles are missing ${id}.`);
  assert.ok(css.includes(accent) && css.includes(soft), `Theme colors are missing for ${label}.`);
}
assert.match(toggle, /localStorage\.setItem\("gladys-theme"/, "Theme selection must persist on the device.");
assert.match(intro, /sessionStorage\.setItem\(INTRO_KEY, "1"\)/, "Introduction choice must persist for the session.");
assert.match(intro, /Passer l&apos;introduction/, "The introduction must provide a skip control.");
assert.match(modules, /GLADYS Code[\s\S]*GLADYS Audio[\s\S]*GLADYS Music[\s\S]*GLADYS Video[\s\S]*GLADYS Image[\s\S]*GLADYS Agents/, "All public capability labels must use GLADYS.");
assert.match(modules, /PDF, ZIP et RAR[\s\S]*Zero-Knowledge/, "File analysis and Zero-Knowledge privacy must be described.");
assert.doesNotMatch(cards, /mod-(?:tools|voice|video|image)\.jpg/, "Capability cards must not use saturated background photos.");
assert.match(css, /--gladys-page:\s*#F8FAFC/i, "The page background must be light.");
assert.match(css, /--gladys-border:\s*#E2E8F0/i, "Cards must use the requested border color.");
assert.match(css, /\.nx-composer/, "The conversation composer must be themed.");
assert.match(css, /\.nx-panel/, "The navigation panel must be themed.");

console.log("gladys-themes-contract: OK (official logo, three signature themes, intro, cards and light surfaces)");
