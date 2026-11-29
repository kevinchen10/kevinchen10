// Fail if a color, font name or palette class appears outside app/theme.css.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = ["app", "components"];
const skip = new Set(["app/theme.css"]);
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
  [/\b(Arial|Helvetica|Roboto|Inter|Segoe UI|Georgia|Times New Roman)\b/, "font name"],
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
        if (re.test(line)) {
          console.error(`${file}:${i + 1}: ${what}: ${line.trim()}`);
          bad++;
        }
      }
    });
  }
}
if (bad) {
  console.error(`lint:theme found ${bad} problem(s). Put theme values in app/theme.css.`);
  process.exit(1);
}
console.log("lint:theme ok");
