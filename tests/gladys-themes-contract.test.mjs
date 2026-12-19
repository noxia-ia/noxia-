import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");
const logo = read("../src/components/ui/Logo.tsx");
const toggle = read("../src/components/shell/ThemeToggle.tsx");
const sync = read("../src/components/settings/ThemeSync.tsx");
const preferences = read("../src/components/settings/PreferencesForm.tsx");
const css = read("../src/styles/globals.css");

assert.match(logo, /gladys-human-ai\.svg/, "The official GLADYS HUMAN AI logo must remain in use.");
for (const theme of ["lavender", "mint", "sky"]) {
  assert.ok(toggle.includes(`"${theme}"`), `Theme toggle is missing ${theme}.`);
  assert.ok(sync.includes(`"${theme}"`), `Theme sync is missing ${theme}.`);
  assert.ok(preferences.includes(`id: "${theme}"`), `Settings selector is missing ${theme}.`);
  assert.ok(css.includes(`html.gladys-theme-${theme}`), `Global styles are missing ${theme}.`);
}
assert.match(toggle, /localStorage\.setItem\("gladys-theme"/, "Theme selection must persist on the device.");
assert.match(preferences, /aria-pressed=\{gladysTheme === item\.id\}/, "Theme selection must be accessible.");
assert.match(css, /\.nx-composer/, "The conversation composer must be themed.");
assert.match(css, /\.nx-panel/, "The navigation panel must be themed.");
assert.match(css, /bg-noxia-night/, "Settings and other dashboard surfaces must support light themes.");

console.log("gladys-themes-contract: OK (official logo, three themes, persistence, accessibility and surfaces)");
