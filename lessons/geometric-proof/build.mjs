// Assembles the lesson into one self-contained HTML file.
// Usage: node build.mjs            -> index.html (the lesson)
//        node build.mjs --fixture  -> test/fixture.html (player test fixture)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const fixture = process.argv.includes('--fixture');
const read = (p) => readFileSync(join(root, p), 'utf8');

const KEEP_FONTS = new Set([
  'Main-Regular', 'Main-Italic', 'Main-Bold', 'Math-Italic',
  'AMS-Regular', 'Size1-Regular', 'Size2-Regular',
]);

// Rewrite KaTeX's @font-face rules: kept fonts become woff2 data URIs, the rest are dropped.
function inlineKatexCss() {
  const css = read('vendor/katex/katex.min.css');
  return css.replace(/@font-face\{[^}]*\}/g, (rule) => {
    const m = rule.match(/url\(fonts\/KaTeX_([A-Za-z0-9-]+)\.woff2\)/);
    if (!m || !KEEP_FONTS.has(m[1])) return '';
    const b64 = readFileSync(join(root, 'vendor/katex/fonts', `KaTeX_${m[1]}.woff2`)).toString('base64');
    return rule.replace(/src:[^;}]*/, `src:url(data:font/woff2;base64,${b64}) format("woff2")`);
  });
}

const SCRIPTS = [
  'vendor/katex/katex.min.js',
  'src/geom.js',
  'src/engine.js',
  'src/glyphs.js',
  'src/widgets.js',
  'src/player.js',
  fixture ? 'test/fixture-lesson.js' : 'src/lesson.js',
  fixture ? null : 'src/lesson2.js',
  'src/main.js',
];

const safe = (js) => js.replace(/<\/script/gi, '<\\/script');
const scripts = SCRIPTS.filter((p) => p && existsSync(join(root, p)))
  .map((p) => `<script>/* ${p} */\n${safe(read(p))}\n</script>`)
  .join('\n');

const css = `<style>\n${inlineKatexCss()}\n${read('src/style.css')}\n</style>`;
const html = read('src/page.html')
  .replace('<!--CSS-->', () => css)
  .replace('<!--SCRIPTS-->', () => scripts);

const out = fixture ? join(root, 'test/fixture.html') : join(root, 'index.html');
writeFileSync(out, html);
console.log(`wrote ${out} (${(html.length / 1024).toFixed(0)} KB)`);
