// Builds the QuantL website into dist/quantl/ (at the repository root): a static, self-contained site.
//   node lessons/home/tools/build-site.mjs            build everything
//   node lessons/home/tools/build-site.mjs --no-lessons   skip rebuilding the lessons (use their current index.html)
// Then serve it, e.g.: cd dist/quantl && python3 -m http.server 8080
//
// Steps:
//   1. builds every lesson folder under lessons/ (not geometric-proof, shared or home) with
//      lessons/shared/build.mjs, retrying one that fails (it may be mid-edit) and otherwise keeping
//      its previous build, if any;
//   2. regenerates home/playground/course.js and thumbs.js (tools/course-data.mjs); a lesson with no
//      built index.html is listed there as coming soon;
//   3. writes dist/quantl/: index.html and site.js (from home/site/), course.js, thumbs.js, core/,
//      layouts/zoom.js, fonts/, play/ (the daily game, as built), and learn/<dir>/index.html and
//      guide.html for each ready lesson, each given a small "QuantL" link back to its chapter;
//   4. makes sure dist/ is in the repository's .gitignore.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const HOME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const LESSONS = path.resolve(HOME, '..');
const REPO = path.resolve(LESSONS, '..');
const OUT = path.join(REPO, 'dist/quantl');
const PG = path.join(HOME, 'playground');
const SKIP = new Set(['geometric-proof', 'shared', 'home']);
const args = new Set(process.argv.slice(2));
const log = (...a) => console.log(...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 1. the lessons ---------- */
const lessonDirs = fs.readdirSync(LESSONS, { withFileTypes: true })
  .filter(d => d.isDirectory() && !SKIP.has(d.name) && !d.name.startsWith('.') && fs.existsSync(path.join(LESSONS, d.name, 'lesson.config.json')))
  .map(d => d.name).sort();
const failed = [];
if (!args.has('--no-lessons')) {
  for (const dir of lessonDirs) {
    let ok = false, last = '';
    for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
      try {
        execFileSync(process.execPath, [path.join(LESSONS, 'shared/build.mjs'), path.join(LESSONS, dir)], { stdio: 'pipe' });
        ok = true;
      } catch (e) {
        last = String(e.stderr || e.message).trim().split('\n').slice(-3).join(' | ');
        if (attempt < 3) await sleep(5000); // the lesson may be mid-edit: give it a moment
      }
    }
    if (ok) log(`built  ${dir}`);
    else {
      failed.push(dir);
      const old = fs.existsSync(path.join(LESSONS, dir, 'index.html'));
      console.warn(`FAILED ${dir}: ${last}\n       ${old ? 'using its previous build' : 'no previous build: it shows as coming soon'}`);
    }
  }
}

/* ---------- 2. course data and thumbnails ---------- */
execFileSync(process.execPath, [path.join(HOME, 'tools/course-data.mjs')], { stdio: 'inherit' });
// course.js is plain script: `window.COURSE = {...};`
const COURSE = JSON.parse(fs.readFileSync(path.join(PG, 'course.js'), 'utf8').replace(/^window\.COURSE = /, '').replace(/;\s*$/, ''));

/* ---------- 3. the site ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
const copyDir = (from, to) => fs.cpSync(from, to, { recursive: true });

// the page: the source loads the shared home files from ../playground/; here they sit beside it
const page = fs.readFileSync(path.join(HOME, 'site/index.html'), 'utf8')
  .replace(/\.\.\/playground\//g, '')
  .replace(/\s*<!-- Paths under \.\.\/playground\/[\s\S]*?-->/, '');
fs.writeFileSync(path.join(OUT, 'index.html'), page);
copy(path.join(HOME, 'site/site.js'), path.join(OUT, 'site.js'));
for (const f of ['course.js', 'thumbs.js', 'core/quantl.js', 'core/wordmark-data.js', 'layouts/zoom.js']) copy(path.join(PG, f), path.join(OUT, f));
for (const f of fs.readdirSync(path.join(PG, 'fonts'))) copy(path.join(PG, 'fonts', f), path.join(OUT, 'fonts', f));
// every file the page asks for must be there
for (const m of page.matchAll(/(?:src|href)="([^"#:]+)"/g)) if (!fs.existsSync(path.join(OUT, m[1]))) throw new Error(`index.html needs ${m[1]}, which is missing`);
for (const m of page.matchAll(/url\(([^):]+)\)/g)) if (!fs.existsSync(path.join(OUT, m[1]))) throw new Error(`index.html needs ${m[1]}, which is missing`);

// the daily game, exactly as built
if (!fs.existsSync(path.join(HOME, 'play/index.html'))) throw new Error('lessons/home/play/ has no index.html: copy the built game there');
copyDir(path.join(HOME, 'play'), path.join(OUT, 'play'));

// the lessons: one folder each, with a link back to the home's view of its chapter. The player has
// no way home of its own, so the link is added here, beside the mode label in the top-right corner,
// in the mode label's own type (the lesson sources and lessons/shared are left alone).
const LINK_CSS = `<style id="quantl-home-css">
#quantl-home{position:absolute;top:10px;right:calc(var(--zone) + 8px);z-index:21;width:68px;min-height:32px;display:inline-flex;align-items:center;justify-content:center;padding:0;
  font-family:var(--text-serif);font-size:15px;letter-spacing:.02em;color:var(--muted);text-decoration:none;-webkit-tap-highlight-color:transparent}
#quantl-home:hover{color:var(--text)}
#quantl-home:focus-visible{outline:2px solid var(--text);outline-offset:0}
#mode-label{right:calc(var(--zone) + 8px + 68px)}
@media (max-width: 699px){#quantl-home{right:calc(var(--zone) + 4px)}#mode-label{right:calc(var(--zone) + 4px + 68px)}}
</style>`;
const linkHTML = n => `<a id="quantl-home" href="../../#/learn/geometry/${n}" aria-label="QuantL: back to the lessons">QuantL</a>`;
const built = [];
for (const ch of COURSE.chapters) {
  for (const l of ch.lessons) {
    if (l.status !== 'ready') continue;
    const src = path.join(LESSONS, l.dir);
    let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
    if (!html.includes('<div id="app">') || !html.includes('</head>')) throw new Error(`${l.dir}/index.html: the player's page has changed shape; update the QuantL link in build-site.mjs`);
    html = html.replace('</head>', () => `${LINK_CSS}\n</head>`).replace('<div id="app">', () => `<div id="app">\n  ${linkHTML(ch.n)}`);
    fs.mkdirSync(path.join(OUT, 'learn', l.dir), { recursive: true });
    fs.writeFileSync(path.join(OUT, 'learn', l.dir, 'index.html'), html);
    if (fs.existsSync(path.join(src, 'guide.html'))) copy(path.join(src, 'guide.html'), path.join(OUT, 'learn', l.dir, 'guide.html'));
    built.push(l.dir);
  }
}

/* ---------- 4. keep the build out of git ---------- */
const gi = path.join(REPO, '.gitignore');
const giText = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
if (!giText.split(/\r?\n/).some(line => /^\/?dist\/?$/.test(line.trim()))) {
  fs.writeFileSync(gi, giText + (giText && !giText.endsWith('\n') ? '\n' : '') + 'dist/\n');
  log('added dist/ to .gitignore');
}

/* ---------- report ---------- */
const coming = COURSE.chapters.flatMap(c => c.lessons).filter(l => l.status !== 'ready').map(l => l.dir);
const size = p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).reduce((s, f) => s + size(path.join(p, f)), 0) : fs.statSync(p).size;
log(`\nwrote ${path.relative(process.cwd(), OUT) || OUT} (${(size(OUT) / 1048576).toFixed(1)} MB)`);
log(`lessons: ${built.length} ready${coming.length ? `, ${coming.length} coming soon (${coming.join(', ')})` : ''}`);
if (failed.length) { console.warn(`lessons that failed to build: ${failed.join(', ')}`); process.exitCode = 1; }
log(`serve:   cd ${path.relative(process.cwd(), OUT) || OUT} && python3 -m http.server 8080`);
