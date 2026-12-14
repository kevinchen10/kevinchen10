// Assembles a lesson into one self-contained HTML file (and its teacher's guide).
// Usage: node build.mjs <lessonDir>
//   <lessonDir>/lesson.config.json = { "title": string, "scripts": [paths relative to lessonDir],
//                                      "guide": { "scripts": [...] } | null, "course": "ap" (optional) }
// Writes <lessonDir>/index.html, and <lessonDir>/guide.html when "guide" is set.
// guide.html loads KaTeX and the shared engine files (not the player), then the lesson's own "scripts",
// then "guide.scripts" after them (without repeats), so the lesson's beats exist when the guide runs.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename, dirname, join, resolve } from 'node:path';

const shared = dirname(fileURLToPath(import.meta.url));
const readShared = (p) => readFileSync(join(shared, p), 'utf8');

const KEEP_FONTS = new Set([
  'Main-Regular', 'Main-Italic', 'Main-Bold', 'Math-Italic',
  'AMS-Regular', 'Size1-Regular', 'Size2-Regular',
]);
const NEWSREADER = [['normal', '400', 'newsreader-latin-400-normal.woff2'], ['normal', '500', 'newsreader-latin-500-normal.woff2'], ['italic', '400', 'newsreader-latin-400-italic.woff2']];

const b64 = (path) => readFileSync(path).toString('base64');

// Rewrite KaTeX's @font-face rules: kept fonts become woff2 data URIs, the rest are dropped.
function inlineKatexCss() {
  const css = readShared('vendor/katex/katex.min.css');
  return css.replace(/@font-face\{[^}]*\}/g, (rule) => {
    const m = rule.match(/url\(fonts\/KaTeX_([A-Za-z0-9-]+)\.woff2\)/);
    if (!m || !KEEP_FONTS.has(m[1])) return '';
    return rule.replace(/src:[^;}]*/, `src:url(data:font/woff2;base64,${b64(join(shared, 'vendor/katex/fonts', `KaTeX_${m[1]}.woff2`))}) format("woff2")`);
  });
}
function newsreaderCss() {
  return NEWSREADER.map(([st, w, f]) =>
    `@font-face{font-family:"Newsreader";font-style:${st};font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b64(join(shared, 'vendor/fonts', f))}) format("woff2")}`).join('\n');
}

const safe = (js) => js.replace(/<\/script/gi, '<\\/script');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tag = (name, src) => `<script>/* ${name} */\n${safe(src)}\n</script>`;

const SHARED_SCRIPTS = ['vendor/katex/katex.min.js', 'src/geom.js', 'src/engine.js', 'src/glyphs.js', 'src/keys.js', 'src/widgets.js', 'src/options.js', 'src/connect.js', 'src/proof.js', 'src/logic.js', 'src/numberline.js', 'src/angles.js', 'src/ch4.js', 'src/ch5.js', 'src/ch7.js', 'src/ch8.js', 'src/ch9.js', 'src/ch10.js', 'src/ch12.js', 'src/ch13.js', 'src/ch14.js', 'src/ch17.js', 'src/quote.js', 'src/summary.js', 'src/player.js'];

const GUIDE_SCRIPTS = ['vendor/katex/katex.min.js', 'src/geom.js', 'src/engine.js', 'src/glyphs.js', 'src/keys.js', 'src/widgets.js', 'src/options.js', 'src/connect.js', 'src/proof.js', 'src/logic.js', 'src/numberline.js', 'src/angles.js', 'src/ch4.js', 'src/ch5.js', 'src/ch7.js', 'src/ch8.js', 'src/ch9.js', 'src/ch10.js', 'src/ch12.js', 'src/ch13.js', 'src/ch14.js', 'src/ch17.js', 'src/quote.js', 'src/guide-render.js'];

// A course's own shared scripts, inlined right after ch17.js in the lesson and its guide, and its own stylesheets, appended
// to the lesson's style block after style.css. A lesson with no "course" gets none, so Geometry's built pages stay exactly
// as they were.
const COURSE_SCRIPTS = {
  ap: ['src/ap-expr.js', 'src/ap-plot.js', 'src/ap-plane.js', 'src/ap-line.js', 'src/ap-sym.js', 'src/ap-area.js', 'src/ap-answer.js'],
};
const COURSE_STYLES = {
  ap: ['src/ap.css'],
};
function withCourse(list, course) {
  if (course == null) return list;
  const extra = COURSE_SCRIPTS[course];
  if (!extra) throw new Error(`unknown course "${course}" in lesson.config.json (known: ${Object.keys(COURSE_SCRIPTS).join(', ')})`);
  const i = list.indexOf('src/ch17.js') + 1;
  return [...list.slice(0, i), ...extra, ...list.slice(i)];
}

// The opening quote of a lesson comes from quotes.json, keyed by the lesson's folder name.
// (A lesson.config.json may carry its own "quote" object instead; the test fixtures do.)
function quoteFor(dir, cfg) {
  const name = basename(dir);
  const file = join(shared, 'quotes.json');
  const all = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const q = cfg.quote || all[name];
  if (!q || typeof q.text !== 'string' || !q.text.trim() || typeof q.who !== 'string' || !q.who.trim()) {
    throw new Error(`no opening quote for lesson "${name}": add an entry { text, who, source, attributed } to lessons/shared/quotes.json`);
  }
  // keep "</script>" and line separators from ending the inline script early
  const json = JSON.stringify(q).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return tag('quotes.json', `window.LESSON_QUOTE = ${json};`);
}

export function build(lessonDirArg) {
  const dir = resolve(lessonDirArg);
  const cfgPath = join(dir, 'lesson.config.json');
  if (!existsSync(cfgPath)) throw new Error(`no lesson.config.json in ${dir}`);
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
  const lessonScripts = (list) => (list || []).map((p) => {
    const full = join(dir, p);
    if (!existsSync(full)) throw new Error(`script not found: ${p}`);
    return tag(p, readFileSync(full, 'utf8'));
  });
  const written = [];
  const lessonShared = withCourse(SHARED_SCRIPTS, cfg.course), guideShared = withCourse(GUIDE_SCRIPTS, cfg.course);
  // check the guide's files first, so a missing one never leaves a half-built lesson behind
  if (cfg.guide) {
    for (const f of ['src/guide-page.html', 'src/guide.css', 'src/guide-render.js']) {
      if (!existsSync(join(shared, f))) throw new Error(`${f} is missing (the guide page is added with the teacher's guide)`);
    }
  }

  // the lesson
  const quote = quoteFor(dir, cfg); // fail before writing anything when the lesson has no quote
  const scripts = [
    quote,
    ...lessonShared.map((p) => tag(p, readShared(p))),
    ...lessonScripts(cfg.scripts),
    tag('src/main.js', readShared('src/main.js')),
  ].join('\n');
  const courseCss = cfg.course == null ? '' : (COURSE_STYLES[cfg.course] || []).map((p) => `\n${readShared(p)}`).join('');
  const css = `<style>\n${inlineKatexCss()}\n${newsreaderCss()}\n${readShared('src/style.css')}${courseCss}\n</style>`;
  const hasGuide = !!cfg.guide;
  let html = readShared('src/page.html')
    .replace(/<!--TITLE-->/g, () => esc(cfg.title))
    .replace('<!--CSS-->', () => css)
    .replace('<!--SCRIPTS-->', () => scripts);
  if (hasGuide) html = html.replace('id="guide-link" href="guide.html" hidden', 'id="guide-link" href="guide.html"');
  writeFileSync(join(dir, 'index.html'), html);
  written.push(['index.html', html.length]);

  // the teacher's guide: built from the same beats the lesson uses
  if (hasGuide) {
    // the guide loads the same libraries as the lesson (but not the player), so the lesson's own script can be reused to read its beats
    const gscripts = [
      quote,
      ...guideShared.map((p) => tag(p, readShared(p))),
      // the lesson's own scripts come first (the beats need them to load), then the guide's, without repeats
      ...lessonScripts([...new Set([...(cfg.scripts || []), ...(cfg.guide.scripts || [])])]),
    ].join('\n');
    const gcss = `<style>\n${inlineKatexCss()}\n${newsreaderCss()}\n${readShared('src/guide.css')}\n</style>`;
    const g = readShared('src/guide-page.html')
      .replace(/<!--TITLE-->/g, () => esc(cfg.title))
      .replace('<!--CSS-->', () => gcss)
      .replace('<!--SCRIPTS-->', () => gscripts);
    writeFileSync(join(dir, 'guide.html'), g);
    written.push(['guide.html', g.length]);
  }
  return written.map(([n, len]) => `wrote ${join(dir, n)} (${(len / 1024).toFixed(0)} KB)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node build.mjs <lessonDir>'); process.exit(1); }
  for (const line of build(dir)) console.log(line);
}
