// Fail if a color, font name or palette class appears outside app/theme.css,
// or if app/theme.css is missing a token that the Tailwind map or globals.css uses.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const THEME = process.env.THEME_FILE ?? "app/theme.css"; // THEME_FILE: check a replacement theme first
const USERS = ["app/theme-map.css", "app/globals.css"]; // files that read the theme tokens

const roots = ["app", "components"];
const skip = new Set(["app/theme.css"]);
const fontLoaders = new Set(["app/layout.tsx"]); // the one file that names the fonts it loads
const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const rules = [
  [/#[0-9a-fA-F]{3,8}\b/, "hex color"],
  [/\b(rgba?|hsla?|oklch|oklab|lab|lch)\(/, "color function"],
  [new RegExp(`\\b[a-z]+-(${palette})-[0-9]{2,3}\\b`), "Tailwind palette class"],
  [/\b(bg|text|border)-(white|black)\b/, "Tailwind white/black class"],
  [/-\[[^\]]*[0-9.]+(px|rem|em|vh|vw|%)[^\]]*\]/, "arbitrary value with a length"],
  [/\bshadow-\[/, "arbitrary shadow value"],
  [/\b(min-[hw]|max-[hw])-11\b/, "spacing stand-in for the touch minimum"],
  [/style=\{\{[^}]*[0-9.]+(px|rem|em)\b/, "raw length in style prop"],
  [/font-family\s*:/, "font-family outside theme.css"],
  [/\b(Arial|Helvetica|Roboto|Inter|Segoe UI|Georgia|Times New Roman|Geist)\b/, "font name"],
  [/\b(fontSize|rx|ry)=\{\s*[0-9]/, "SVG size literal (use a chart class from globals.css)"],
];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(tsx?|css|mjs|jsx?)$/.test(name)) yield p;
  }
}

let bad = 0;
for (const root of roots) {
  for (const file of walk(root)) {
    if (skip.has(file)) continue;
    readFileSync(file, "utf8").split("\n").forEach((line, i) => {
      for (const [re, what] of rules) {
        if (re.test(line) && !(what === "font name" && fontLoaders.has(file))) {
          console.error(`${file}:${i + 1}: ${what}: ${line.trim()}`);
          bad++;
        }
      }
    });
  }
}
// Every token that the map and globals.css read must be set in the theme file.
const theme = readFileSync(THEME, "utf8");
const defined = new Set([...theme.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
const header = theme.match(/^\s*\/\*[\s\S]*?\*\//)?.[0] ?? "";
for (const file of USERS) {
  const text = readFileSync(file, "utf8");
  const own = new Set([...text.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1])); // names this file defines
  for (const name of new Set([...text.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]))) {
    if (own.has(name)) continue;
    if (!defined.has(name)) {
      console.error(`${THEME}: token ${name} is missing (${file} uses it)`);
      bad++;
    } else if (!header.includes(name)) {
      console.error(`${THEME}: token ${name} is not in the "Required tokens" list at the top`);
      bad++;
    }
  }
}
if (/@theme\b/.test(theme.replace(/\/\*[\s\S]*?\*\//g, ""))) {
  console.error(`${THEME}: has @theme. The Tailwind map belongs in app/theme-map.css, so that ${THEME} holds values only`);
  bad++;
}

if (bad) {
  console.error(`lint:theme found ${bad} problem(s). Put theme values in app/theme.css.`);
  process.exit(1);
}
console.log("lint:theme ok");
