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
//      layouts/zoom.js, fonts/, play/ (the daily game, as built: version 2 at play/, the original game,
//      version 1, at play/v1/), and learn/<dir>/index.html and
//      guide.html for each ready lesson, each given a small "QuantL" link back to its chapter;
//   3b. gives every page a Content-Security-Policy (a meta tag in the page, and a header) and writes the
//      hosting config for it and the other security and caching headers: _headers, vercel.json and
//      dist/SECURITY-HEADERS.md, outside the publish root (tools/check-security.mjs tests them);
//   4. makes sure dist/ is in the repository's .gitignore;
//   5. audits dist/quantl with tools/audit-dist.mjs and fails (exit 1) if it finds anything.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { readAdsConfig, adsTxt, adPolicy, LEARN_HEADER_ADS, isLooser, loaderize } from './ads-build.mjs';
import { nextLessons, nextAttrs } from './next-lesson.mjs';

const HOME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const LESSONS = path.resolve(HOME, '..');
const REPO = path.resolve(LESSONS, '..');
const OUT = path.join(REPO, 'dist/quantl');
const PG = path.join(HOME, 'playground');
const SKIP = new Set(['geometric-proof', 'shared', 'home']);
const args = new Set(process.argv.slice(2));
// the ads (docs/superpowers/specs/2026-12-13-ads-design.md): off until site/ads.json names a publisher;
// --ads <file> reads another config (the tests use tools/fixtures/ads-test.json)
const adsArg = process.argv.indexOf('--ads');
const ADS_CONFIG = adsArg > 0 ? path.resolve(process.argv[adsArg + 1] || '') : path.join(HOME, 'site/ads.json');
const ADS = readAdsConfig(fs.readFileSync(ADS_CONFIG, 'utf8'));
const ADS_HOME = ADS.on && !!(ADS.slots.home || ADS.slots.game), ADS_GUIDE = ADS.on && !!(ADS.slots.guide || ADS.slots.guideMid || ADS.slots.guideRail);
// the game's ads put it in a frame: play/index.html becomes a shell around play/game.html (see below)
const ADS_GAME = ADS.on && !!(ADS.slots.gameRail || ADS.slots.gameStrip);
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
// (the tooling comment goes first: it names ../playground/ too, so the path rewrite would hide it)
const page = fs.readFileSync(path.join(HOME, 'site/index.html'), 'utf8')
  .replace(/\s*<!-- Paths under \.\.\/playground\/[\s\S]*?-->/, '')
  .replace(/\.\.\/playground\//g, '');
if (/<!--/.test(page)) throw new Error('index.html: an HTML comment would ship; drop it or strip it here');
fs.writeFileSync(path.join(OUT, 'index.html'), page);
copy(path.join(HOME, 'site/site.js'), path.join(OUT, 'site.js'));
// the turn card (phones held upright ask to be turned sideways): the home loads it, and every lesson (below)
for (const f of ['turn.js', 'turn.css']) copy(path.join(HOME, 'site', f), path.join(OUT, f));
// the site's icon as files at the root (tools/make-icons.mjs makes them from site/favicon.svg): Google's search
// results can't show an icon given as a data: URL, and browsers ask for /favicon.ico on pages that name none
const ICON_FILES = ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png'];
for (const f of ICON_FILES) copy(path.join(HOME, 'site', f), path.join(OUT, f));
for (const f of ['course.js', 'thumbs.js', 'core/quantl.js', 'core/wordmark-data.js', 'layouts/zoom.js']) copy(path.join(PG, f), path.join(OUT, f));
for (const f of fs.readdirSync(path.join(PG, 'fonts'))) copy(path.join(PG, 'fonts', f), path.join(OUT, 'fonts', f));
// every file the page asks for must be there
for (const m of page.matchAll(/(?:src|href)="([^"#:]+)"/g)) if (!fs.existsSync(path.join(OUT, m[1]))) throw new Error(`index.html needs ${m[1]}, which is missing`);
for (const m of page.matchAll(/url\(([^):]+)\)/g)) if (!fs.existsSync(path.join(OUT, m[1]))) throw new Error(`index.html needs ${m[1]}, which is missing`);

// Cache busting. The site's own scripts, stylesheets and fonts keep their names across publishes, and a CDN
// may keep them longer than our Cache-Control says (Cloudflare's Browser Cache TTL serves .js with
// max-age=14400 whatever _headers asks), so a new page could run an old script for hours. So every page
// asks for each such file with a hash of its content in the query (site.js?v=3f2a9c01de), and a new
// page (always revalidated) always loads the files it was built with. Files whose names already carry
// a hash (the lessons' core/shared/<hash>.js, the legal pages' play/assets/<name>-<hash>.css, a
// guide's g-<hash>.js) are left as they are. tools/check-security.mjs checks every page for this.
const vq = rel => '?v=' + crypto.createHash('sha256').update(fs.readFileSync(path.join(OUT, rel))).digest('hex').slice(0, 10);
const HASHED_NAME = /^(core\/shared\/[0-9a-f]{16}|play\/assets\/[^/]+-[A-Za-z0-9_-]{8}|learn\/[^/]+\/g-[0-9a-f]{8})\.(js|css|woff2?)$/;
function versionRefs(html, rel) {
  const dir = path.posix.dirname(rel);
  const fix = url => {
    if (/^([a-z][a-z0-9+.-]*:|\/\/|#|\$)/i.test(url) || url.includes('?')) return url;
    const target = path.posix.normalize(path.posix.join(dir, url));
    if (target.startsWith('..') || HASHED_NAME.test(target)) return url;
    if (!fs.existsSync(path.join(OUT, target))) throw new Error(`${rel} loads ${url}, which is missing`);
    return url + vq(target);
  };
  const attr = (tag, name) => tag.replace(new RegExp(`(\\s${name}=)(["'])([^"']+)\\2`, 'i'), (m, a, q, u) => a + q + fix(u) + q);
  return html
    .replace(/<script\b[^>]*>/gi, tag => attr(tag, 'src'))
    .replace(/<link\b[^>]*>/gi, tag => /\srel=["']?(stylesheet|preload|modulepreload|icon|apple-touch-icon)\b/i.test(tag) ? attr(tag, 'href') : tag)
    .replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, css, b) => a + css.replace(/url\((["']?)([^)"']+)\1\)/g, (mm, q, u) => `url(${q}${fix(u)}${q})`) + b);
}
const pageV = versionRefs(page, 'index.html');
fs.writeFileSync(path.join(OUT, 'index.html'), pageV);

// the ads, when configured: ads.txt, ads.js (the config, then site/ads.js), and the home's scripts put
// behind one hashed loader, which the strict ad policy ('strict-dynamic') needs (see ads-build.mjs)
if (ADS.on) {
  fs.writeFileSync(path.join(OUT, 'ads.txt'), adsTxt(ADS));
  const conf = { client: ADS.publisher, slots: ADS.slots, privacyEffective: ADS.privacyEffective };
  fs.writeFileSync(path.join(OUT, 'ads.js'), `window.QUANTL_ADS = ${JSON.stringify(conf)};\n` + fs.readFileSync(path.join(HOME, 'site/ads.js'), 'utf8'));
}
if (ADS_HOME) fs.writeFileSync(path.join(OUT, 'index.html'), loaderize(pageV, { adsSrc: 'ads.js' + vq('ads.js'), adsAttrs: { 'data-page': 'home' }, adsBefore: 'site.js' }).html);
fs.writeFileSync(path.join(OUT, '..', 'ads-build.json'), JSON.stringify(ADS.on ? { on: true, home: ADS_HOME, guide: ADS_GUIDE, game: ADS_GAME } : { on: false }) + '\n');

// the daily game, exactly as built: version 2 (the Daily) at play/, version 1 (the original game, with its music) at play/v1/.
// Both games share play/'s legal pages; version 1 links to them one level up.
if (!fs.existsSync(path.join(HOME, 'play/index.html'))) throw new Error('lessons/home/play/ has no index.html: copy the built game there');
if (!fs.existsSync(path.join(HOME, 'play/v1/index.html'))) throw new Error('lessons/home/play/v1/ has no index.html: the original game (version 1) belongs there');
copyDir(path.join(HOME, 'play'), path.join(OUT, 'play'));
// The game's own "QuantL" button only goes back to the game's start screen, so a player had no way
// from the game to the lessons. Two ways back to the home's Learn view are added here (the game itself
// is left exactly as built), one at each screen size:
//   - wider than 640px: in the top bar, a "Learn" link after "QuantL No. 51", in the type of that
//     "No. 51", so it is there while the puzzle is played too (the bar's right side, the sound button
//     and the clock, stays clear);
//   - 640px and narrower (phones): the bar has no room (the link would push "QuantL" or the clock off
//     the screen), so the start screen gets a "Learn" button beside "More", in the game's own button
//     style (a <button> of its .ghost kind, with its drawn border, which navigates when pressed). The
//     game's "QuantL" button leads back to that start screen from anywhere in the game.
// The game draws both by script, so a small script adds them once they exist, and again if the game
// draws them anew.
{
  const file = path.join(OUT, 'play/index.html');
  let html = fs.readFileSync(file, 'utf8');
  if (!html.includes('</head>') || !html.includes('</body>') || !html.includes('<header class="hud">') || !html.includes('class="brand"')
    || !html.includes('home-block') || !html.includes('<div class="home-row one">')) throw new Error('play/index.html: the game has changed shape; update the Learn link in build-site.mjs');
  const css = `<style id="quantl-learn-css">
#quantl-learn{margin-left:14px;font-size:16px;color:var(--grey);text-decoration:none;transition:color .3s var(--ease);-webkit-tap-highlight-color:transparent}
#quantl-learn:hover{color:var(--blue)}
#quantl-learn:focus-visible{outline:1px solid var(--grey);outline-offset:4px}
@media (max-width:640px){#quantl-learn{display:none}.home-row.one:has(>#quantl-learn-btn){grid-template-columns:1fr 1fr}}
@media (min-width:641px){#quantl-learn-btn{display:none}}
</style>`;
  const js = `<script id="quantl-learn-js">(function () {
  var LEARN = '../#/learn';
  var add = function () {
    var b = document.querySelector('header.hud .brand');
    if (b && !document.getElementById('quantl-learn')) {
      var a = document.createElement('a');
      a.id = 'quantl-learn'; a.href = LEARN; a.textContent = 'Learn';${ADS_GAME ? "\n      a.target = '_top';" : ''}
      a.setAttribute('aria-label', 'Learn: the QuantL lessons');
      b.appendChild(a);
    }
    var row = document.querySelector('.home-block > .home-row');
    if (row && !document.getElementById('quantl-learn-btn')) {
      var k = document.createElement('button');
      k.id = 'quantl-learn-btn'; k.type = 'button'; k.className = 'ghost';
      k.innerHTML = 'Learn<svg class="bf" aria-hidden="true"><rect width="100%" height="100%" pathLength="1"/></svg>';
      k.setAttribute('aria-label', 'Learn: the QuantL lessons');
      k.addEventListener('click', function () { ${ADS_GAME ? 'top.location.href = new URL(LEARN, location.href).href' : 'location.href = LEARN'}; });
      row.appendChild(k);
    }${ADS_GAME ? `
    // in the shell's frame, every link opens in the whole window (the game has none of its own pages: its
    // links are the terms and the privacy policy, which may not be framed)
    var links = document.querySelectorAll('a[href]:not([target])');
    for (var i = 0; i < links.length; i++) links[i].target = '_top';` : ''}
  };
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();</script>`;
  html = html.replace('</head>', () => `${css}\n</head>`).replace('</body>', () => `${js}\n</body>`);
  fs.writeFileSync(file, html);
  if (ADS_GAME) {
    // The game's ads (docs/superpowers/specs/2026-12-13-ads-design.md, "How the game gets its window"): the game
    // moves to play/game.html as it is, and play/index.html becomes a black shell that frames it, with the
    // ads beside it (ads.js, data-page="game"). The shell's own script sets the frame going even when ads.js
    // is blocked, and gives the frame the keys. The game reads no query or hash, so none is passed on.
    fs.renameSync(file, path.join(OUT, 'play/game.html'));
    const title = (html.match(/<title>[^<]*<\/title>/) || [])[0], icon = (html.match(/<link rel="icon"[^>]*>/) || [])[0];
    if (!title || !icon) throw new Error('play/index.html: no <title> or icon to copy into the game shell');
    const shell = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${title}
${icon}
<style>
html,body{margin:0;height:100%;background:#000;overflow:hidden}
#qg-frame{position:fixed;left:0;top:0;width:100%;height:100%;border:0;display:block;background:#000}
</style>
</head>
<body>
<iframe id="qg-frame" title="${title.replace(/<\/?title>/g, '')}"></iframe>
<script>(function () {
  var f = document.getElementById('qg-frame');
  f.src = 'game.html';
  f.addEventListener('load', function () {
    try { f.contentWindow.focus(); } catch (e) { /* not the game */ }
  });
  var s = document.createElement('script');
  s.setAttribute('data-page', 'game'); s.async = false; s.src = '../ads.js${vq('ads.js')}';
  document.body.appendChild(s);
})();</script>
</body>
</html>
`;
    fs.writeFileSync(file, shell);
    // X-Frame-Options leaves /* (see the header rules), and an address no file matches gets only /*'s headers.
    // Without a root 404.html, Cloudflare Pages answers such an address with the home, ads and all, which
    // any site could then frame. So unknown addresses get this page: no ads, no scripts, a link home.
    fs.writeFileSync(path.join(OUT, '404.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0e0e0e">
<title>Page not found · QuantL</title>
${icon}
<style>
html,body{margin:0;min-height:100%;background:#0e0e0e;color:#ddd;font:18px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:32rem;margin:0 auto;padding:22vh 16px 0;text-align:center}
h1{font-size:1.6rem;font-weight:600;color:#fff;margin:0 0 .5rem}
a{color:#58C4DD}
</style>
</head>
<body>
<main>
<h1>This page isn't here.</h1>
<p>The address may be mistyped, or the page has moved.</p>
<p><a href="/">Go to QuantL</a></p>
</main>
</body>
</html>
`);
  }
}

// Version 1 (play/v1/, the original game) gets the Learn link it had, in its own shape: the same link in its top
// bar wider than 640px, and on phones a "Learn" button beside "More" on its start screen.
// Version 1 is never framed and carries no ads, so its links stay in the window as they are.
{
  const file = path.join(OUT, 'play/v1/index.html');
  let html = fs.readFileSync(file, 'utf8');
  if (!html.includes('</head>') || !html.includes('</body>') || !html.includes('"hud"') || !html.includes('home-row')) throw new Error('play/v1/index.html: the game has changed shape; update its Learn link in build-site.mjs');
  const css = `<style id="quantl-learn-css">
#quantl-learn{margin-left:14px;font-size:16px;color:var(--grey);text-decoration:none;transition:color .3s var(--ease);-webkit-tap-highlight-color:transparent}
#quantl-learn:hover{color:var(--blue)}
#quantl-learn:focus-visible{outline:1px solid var(--grey);outline-offset:4px}
@media (max-width:640px){#quantl-learn{display:none}}
@media (min-width:641px){#quantl-learn-btn{display:none}.home-block>.home-row{grid-template-columns:1fr}}
</style>`;
  const js = `<script id="quantl-learn-js">(function () {
  var LEARN = '../../#/learn';
  var add = function () {
    var b = document.querySelector('header.hud .brand');
    if (b && !document.getElementById('quantl-learn')) {
      var a = document.createElement('a');
      a.id = 'quantl-learn'; a.href = LEARN; a.textContent = 'Learn';
      a.setAttribute('aria-label', 'Learn: the QuantL lessons');
      b.appendChild(a);
    }
    var row = document.querySelector('.home-block > .home-row');
    if (row && !document.getElementById('quantl-learn-btn')) {
      var k = document.createElement('button');
      k.id = 'quantl-learn-btn'; k.type = 'button'; k.className = 'ghost'; k.textContent = 'Learn';
      k.setAttribute('aria-label', 'Learn: the QuantL lessons');
      k.addEventListener('click', function () { location.href = LEARN; });
      row.appendChild(k);
    }
  };
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();</script>`;
  // and its end screen gets a simulated rank and "Play again for practice" (home/site/v1-rank.js, inline so the page's CSP hashes it)
  const rankCss = `<style id="quantl-v1-rank-css">\n${fs.readFileSync(path.join(HOME, 'site/v1-rank.css'), 'utf8').trim()}\n</style>`;
  const rankJs = `<script id="quantl-v1-rank-js">\n${fs.readFileSync(path.join(HOME, 'site/v1-rank.js'), 'utf8').trim()}\n</script>`;
  if (/<\/script/i.test(rankJs.slice(8, -9)) || /<\/style/i.test(rankCss.slice(7, -8))) throw new Error('site/v1-rank.*: a closing tag inside would end the inline block');
  if (!html.includes('id="primary"') || !html.includes('id="controls"') || !html.includes('`Copy result`') || !html.includes('quantl:day:') || !html.includes('`reset`'))
    throw new Error('play/v1/index.html: the game has changed shape; check site/v1-rank.js (its end screen, its save and ?reset)');
  html = html.replace('</head>', () => `${css}\n${rankCss}\n</head>`).replace('</body>', () => `${js}\n${rankJs}\n</body>`);
  fs.writeFileSync(file, html);
}

// The privacy page (the game's, copied as built) says "no ads". With ads on, its wording is changed here.
if (ADS.on) {
  const file = path.join(OUT, 'play/privacy.html');
  let html = fs.readFileSync(file, 'utf8');
  const when = new Date(ADS.privacyEffective + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const edits = [
    [/<p class="updated">Effective [^<]+<\/p>/, `<p class="updated">Effective ${when}</p>`],
    ['<p><strong>The short version.</strong> QuantL has no accounts, no ads, no tracking cookies and no analytics.</p>',
      "<p><strong>The short version.</strong> QuantL has no accounts, no tracking cookies of its own and no analytics. The home page, the daily game (version 2) and the teacher's guides show ads from Google; the lessons and version 1 of the game never do.</p>"],
    ["<h2>4. What we don't do</h2>",
      "<h2>4. Ads, and what we don't do</h2>\n      <p>The home page, the daily game (version 2) and the teacher's guides show ads from Google. The lessons and version 1 of the game never show ads, and neither the home page nor the game shows any while a device is in Teach mode. Google chooses ads from the content of the page, not from your browsing, with one exception: on a teacher's guide opened in Teach mode, Google may personalize ads, but never for people it knows are under 18. Google may use cookies or similar storage to limit how often an ad repeats, to measure ads and to prevent fraud. Visitors in the European Economic Area, the UK and Switzerland are asked for consent first. Learn how Google uses information from sites that use its services at <a href=\"https://policies.google.com/technologies/partner-sites\">policies.google.com/technologies/partner-sites</a>, and control personalized ads at <a href=\"https://adssettings.google.com\">adssettings.google.com</a>.</p>"],
    ["<li>We don't use advertising, tracking cookies, third-party analytics or social-media trackers.</li>",
      "<li>We don't use tracking cookies of our own, analytics or social-media trackers.</li>"],
  ];
  for (const [from, to] of edits) {
    const n = typeof from === 'string' ? html.split(from).length - 1 : (html.match(new RegExp(from.source, 'g')) || []).length;
    if (n !== 1) throw new Error(`play/privacy.html has changed shape (${n} matches for ${String(from).slice(0, 60)}): update the ads wording in build-site.mjs`);
    html = html.replace(from, () => to);
  }
  fs.writeFileSync(file, html);
}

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
// the turn card (home/site/turn.js, turn.css): a lesson on an upright phone asks to be turned sideways. Not in the guides.
const TURN_HEAD = '<link rel="stylesheet" href="../../turn.css">';
const TURN_BODY = '<script src="../../turn.js" data-turn="lesson" defer></script>';
const linkHTML = n => {
  if (!Number.isInteger(n) || n < 0) throw new Error(`course.js: chapter number ${JSON.stringify(n)} is not a whole number`);
  return `<a id="quantl-home" href="../../#/learn/geometry/${n}" aria-label="QuantL: back to the lessons">QuantL</a>`;
};
const built = [], pages = [], NEXT = nextLessons(COURSE);
for (const ch of COURSE.chapters) {
  for (const l of ch.lessons) {
    if (l.status !== 'ready') continue;
    const src = path.join(LESSONS, l.dir);
    let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
    if (!html.includes('<div id="app">') || !html.includes('</head>')) throw new Error(`${l.dir}/index.html: the player's page has changed shape; update the QuantL link in build-site.mjs`);
    if (!html.includes('</body>')) throw new Error(`${l.dir}/index.html: no </body>; update the turn card in build-site.mjs`);
    html = html.replace('</head>', () => `${LINK_CSS}\n${TURN_HEAD}\n</head>`).replace('<div id="app">', () => `<div id="app"${nextAttrs(NEXT.get(l.dir))}>\n  ${linkHTML(ch.n)}`)
      .replace('</body>', () => `${TURN_BODY}\n</body>`);
    fs.mkdirSync(path.join(OUT, 'learn', l.dir), { recursive: true });
    pages.push({ file: path.join(OUT, 'learn', l.dir, 'index.html'), html });
    if (fs.existsSync(path.join(src, 'guide.html'))) pages.push({ file: path.join(OUT, 'learn', l.dir, 'guide.html'), html: fs.readFileSync(path.join(src, 'guide.html'), 'utf8') });
    built.push(l.dir);
  }
}
// Every lesson and guide is built as one file that inlines the same shared code (KaTeX, its fonts, the
// engine, the chapter widgets): about 1.4 MB a page, 300 MB for the course. On the site, each inline
// <script> or <style> that two or more pages share, and that is big enough to matter, moves to one file
// in core/shared/ named by its hash, which every page loads in the same place. Scripts with src run in
// document order like the inline ones they replace, and a stylesheet link blocks rendering like a
// <style>, so the pages behave as before. What only one page has (its lesson.js) stays inline.
const SHARED_MIN = 4096;
const BLOCK = /<(script|style)>([\s\S]*?)<\/\1>/g;
const count = new Map();
for (const p of pages) for (const k of new Set([...p.html.matchAll(BLOCK)].filter(m => m[2].length >= SHARED_MIN).map(m => m[1] + '\0' + m[2]))) count.set(k, (count.get(k) || 0) + 1);
const sharedName = new Map();
for (const [k, n] of count) {
  if (n < 3) continue; // a lesson's own scripts are in its two pages (lesson and guide): those stay inline
  const [tag, body] = k.split('\0');
  const name = `core/shared/${crypto.createHash('sha256').update(body, 'utf8').digest('hex').slice(0, 16)}.${tag === 'script' ? 'js' : 'css'}`;
  fs.mkdirSync(path.join(OUT, 'core/shared'), { recursive: true });
  fs.writeFileSync(path.join(OUT, name), body);
  sharedName.set(k, name);
}
for (const p of pages) {
  const html = p.html.replace(BLOCK, (all, tag, body) => {
    const name = sharedName.get(tag + '\0' + body);
    if (!name) return all;
    return tag === 'script' ? `<script src="../../${name}"></script>` : `<link rel="stylesheet" href="../../${name}">`;
  });
  fs.writeFileSync(p.file, html);
}
console.log(`shared code: ${sharedName.size} files in core/shared/`);
// the guides' ads: a slot after the guide, and every script behind one hashed loader (their own inline
// scripts become files beside them: g-<hash>.js), as on the home
if (ADS_GUIDE) {
  // an inline script every guide has (too small for the shared pass above) goes to core/shared/ once, not into each folder
  const guides = pages.filter(p => p.file.endsWith('guide.html'));
  const JS = /<script>([\s\S]*?)<\/script>/g, seenIn = new Map();
  for (const p of guides) for (const body of new Set([...fs.readFileSync(p.file, 'utf8').matchAll(JS)].map(m => m[1]))) seenIn.set(body, (seenIn.get(body) || 0) + 1);
  for (const p of guides) {
    let html = fs.readFileSync(p.file, 'utf8').replace(JS, (all, body) => {
      if (seenIn.get(body) < 2) return all;
      const name = `core/shared/${crypto.createHash('sha256').update(body, 'utf8').digest('hex').slice(0, 16)}.js`;
      if (!fs.existsSync(path.join(OUT, name))) { fs.mkdirSync(path.join(OUT, 'core/shared'), { recursive: true }); fs.writeFileSync(path.join(OUT, name), body); }
      return `<script src="../../${name}"></script>`;
    });
    if (!html.includes('<main id="guide"></main>')) throw new Error(`${p.file}: no <main id="guide"></main> to put the ad slot after`);
    html = html.replace('<main id="guide"></main>', () => '<main id="guide"></main>\n<div class="qa-slot" data-slot="guide" hidden></div>');
    const out = loaderize(html, { extractInline: true, ownPrefix: 'g-', adsSrc: '../../ads.js' + vq('ads.js'), adsAttrs: { 'data-page': 'guide' } });
    for (const f of out.files) fs.writeFileSync(path.join(path.dirname(p.file), f.name), f.body);
    fs.writeFileSync(p.file, out.html);
  }
}

/* ---------- 3b. security headers ---------- */
// A Content-Security-Policy per page type, as tight as each page allows, plus the usual hardening and
// caching headers. The site is static and makes no requests to other origins, so no policy names one.
// They are written three ways (see dist/SECURITY-HEADERS.md, written below, for which host reads which):
//   _headers      Netlify and Cloudflare Pages
//   vercel.json   Vercel
//   <meta http-equiv="Content-Security-Policy"> in every page, for hosts with no header control
//                 (GitHub Pages); meta can't carry frame-ancestors, so it is left out there.
// Inline <script> and <style> elements are allowed by their sha256 hashes, computed here from the
// pages as written, so a page and its policy always come from the same build.
// tools/check-security.mjs tests all of it in a browser.
const sha256 = s => `'sha256-${crypto.createHash('sha256').update(s.replace(/\r\n?/g, '\n'), 'utf8').digest('base64')}'`;
const uniq = a => [...new Set(a)];
// the inline scripts and styles of a page, and whether it loads scripts or stylesheets from files
function inlineBlocks(html) {
  const out = { scripts: [], styles: [], scriptFiles: false, styleFiles: /<link\b[^>]*\brel=["']?stylesheet/i.test(html) };
  const re = /<!--|<(script|style)\b([^>]*)>/gi;
  for (let m; (m = re.exec(html));) {
    if (m[0] === '<!--') { const end = html.indexOf('-->', m.index + 4); re.lastIndex = end < 0 ? html.length : end + 3; continue; }
    // (not html.toLowerCase().indexOf: lowercasing can change a string's length, and so its offsets)
    const tag = m[1].toLowerCase(), attrs = m[2], end = new RegExp(`</${tag}`, 'gi');
    end.lastIndex = re.lastIndex;
    const close = end.exec(html)?.index;
    if (close === undefined) throw new Error(`unclosed <${tag}>`);
    const body = html.slice(re.lastIndex, close);
    re.lastIndex = close;
    if (tag === 'style') { out.styles.push(body); continue; }
    if (/\bsrc\s*=/i.test(attrs)) { out.scriptFiles = true; continue; }
    const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    if (!type || /^(module|text\/javascript|application\/javascript)$/i.test(type)) out.scripts.push(body); // not data blocks
  }
  return out;
}
// layouts/zoom.js adds its own <style> at run time (its CSS constant): allow that by its hash too
function zoomCss() {
  const src = fs.readFileSync(path.join(OUT, 'layouts/zoom.js'), 'utf8');
  const a = src.indexOf('(() => {'), b = src.indexOf('const CSS = `');
  if (a < 0 || b < 0) throw new Error('layouts/zoom.js has changed shape: update zoomCss() in build-site.mjs');
  let i = b + 'const CSS = `'.length;
  for (; i < src.length && src[i] !== '`'; i++) {
    if (src[i] === '\\') i++;
    else if (src[i] === '$' && src[i + 1] === '{') { for (let depth = 0; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}' && --depth === 0) break; } }
  }
  // the constants before it (KEY, BLUE, EASE) and the template itself, evaluated with nothing else around
  const css = vm.runInNewContext(src.slice(a + '(() => {'.length, i + 1) + ';CSS', {}, { timeout: 1000 });
  if (typeof css !== 'string' || !css.includes('.ly-zoom')) throw new Error('layouts/zoom.js: could not read its CSS');
  return css;
}
// What each kind of page needs beyond its own inline code, all found by tools/check-security.mjs:
//   styleAttr  style="" attributes in markup. katex.renderToString() writes them (struts, heights,
//              offsets) and the result goes in by innerHTML: lesson captions (shared player.js) and
//              the guides' math (shared guide-render.js). The home's progress bars (layouts/zoom.js,
//              <i style="width:..">) and the game's markup set them too. CSSOM (el.style.x = ..)
//              and katex.render() need nothing; only markup and setAttribute('style') do.
//   font       home: its KaTeX woff2 files; lessons and the game: KaTeX fonts inlined as data: URLs;
//              the game's legal pages: their stylesheet's woff2 files.
//   img        the home's, the game's and the legal pages' icon is a file of the site's ('self'; favicon.ico,
//              favicon.svg, apple-touch-icon.png, at the root), and the home's
//              lesson thumbnails are data: JPEGs; a lesson's summary cards show data: JPEG stills,
//              and guides share the lessons' /learn/* header rule, so both allow data: images.
//   (version 1 of the game, play/v1/, fetches nothing: its Monthly Teasers and their music were taken out. It
//              loads its fonts from data: URLs with new FontFace(arrayBuffer), which no directive governs.)
const PAGE_TYPES = {
  home: { styleAttr: true, font: ["'self'"], img: ["'self'", 'data:'], extraStyles: () => [zoomCss()] },
  game: { styleAttr: true, font: ['data:'], img: ["'self'", 'data:'] },
  // the game in the shell's frame (ads on): the game's policy, framed by the site itself only
  framedGame: { styleAttr: true, font: ['data:'], img: ["'self'", 'data:'], framedBy: "'self'" },
  // version 1, the original game (play/v1/): its own policy, as it had at play/; never framed, no ads
  gameV1: { styleAttr: true, img: ["'self'", 'data:'] },
  gameShell: {},
  notFound: { img: ['data:'] },
  legal: { font: ["'self'"], img: ["'self'", 'data:'] },
  lesson: { styleAttr: true, font: ['data:'], img: ['data:'] },
  guide: { styleAttr: true, font: ['data:'], img: ['data:'] },
};
const pageType = rel => rel === 'index.html' ? 'home' : rel === '404.html' && ADS_GAME ? 'notFound' : rel === 'play/index.html' ? (ADS_GAME ? 'gameShell' : 'game')
  : rel === 'play/game.html' && ADS_GAME ? 'framedGame' : rel === 'play/v1/index.html' ? 'gameV1' : rel.startsWith('play/v1/') ? null : rel.startsWith('play/') ? 'legal'
  : /^learn\/[^/]+\/index\.html$/.test(rel) ? 'lesson' : /^learn\/[^/]+\/guide\.html$/.test(rel) ? 'guide' : null;
// the policy as a list of directives; `header` adds what only a header can carry
const isAdType = type => (type === 'home' && ADS_HOME) || (type === 'guide' && ADS_GUIDE) || type === 'gameShell';
function policy(type, html) {
  const t = PAGE_TYPES[type], b = inlineBlocks(html);
  if (isAdType(type)) return adPolicy(uniq(b.scripts.map(sha256)));
  const scripts = [...(b.scriptFiles ? ["'self'"] : []), ...uniq(b.scripts.map(sha256))];
  const styles = [...(b.styleFiles ? ["'self'"] : []), ...uniq([...b.styles, ...(t.extraStyles?.() || [])].map(sha256))];
  const d = [["default-src", "'none'"]];
  if (scripts.length) d.push(['script-src', ...scripts]);
  if (t.styleAttr) {
    // Elements by hash (style-src-elem), attributes inline (style-src-attr). Browsers too old for those
    // two (before Chrome 75, Firefox 108, Safari 15.4) fall back to style-src, which allows inline
    // styles so that KaTeX still lays out there: ignored by every browser that has the split.
    d.push(['style-src', ...(b.styleFiles ? ["'self'"] : []), "'unsafe-inline'"], ['style-src-elem', ...styles], ['style-src-attr', "'unsafe-inline'"]);
  } else if (styles.length) d.push(['style-src', ...styles]);
  for (const k of ['font', 'img', 'connect', 'media']) if (t[k]) d.push([`${k}-src`, ...t[k]]);
  d.push(['base-uri', "'none'"], ['form-action', "'none'"], ['object-src', "'none'"]);
  return { meta: [...d, ['upgrade-insecure-requests']], header: [...d, ['frame-ancestors', t.framedBy || "'none'"], ['upgrade-insecure-requests']] };
}
const cspText = dirs => dirs.map(d => d.join(' ')).join('; ');
const htmlFiles = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? htmlFiles(path.join(dir, e.name)) : e.name.endsWith('.html') ? [path.join(dir, e.name)] : []);

const HTML_CACHE = 'public, max-age=0, must-revalidate';
const SECURITY = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  // accelerometer and gyroscope are the site's own: the turn card on a phone follows its tilt (deviceorientation needs both).
  // Every other feature, the compass (magnetometer) included, is off for every page and every frame.
  'Permissions-Policy': ['browsing-topics', 'camera', 'display-capture', 'encrypted-media', 'fullscreen', 'gamepad', 'geolocation',
    'hid', 'identity-credentials-get', 'idle-detection', 'local-fonts', 'magnetometer', 'microphone', 'midi', 'otp-credentials', 'payment', 'picture-in-picture',
    'publickey-credentials-create', 'publickey-credentials-get', 'screen-wake-lock', 'serial', 'storage-access', 'usb', 'window-management', 'xr-spatial-tracking']
    .map(f => `${f}=()`).concat('accelerometer=(self)', 'gyroscope=(self)', 'clipboard-write=(self)').join(', '),
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
};
// header rules: [path, headers]. A path is exact, or ends in * for everything under it. No two rules
// may match one path and set the same header: Netlify and Cloudflare join such values with commas,
// which for a CSP would enforce both policies at once. So the CSPs and cache lifetimes go on
// separate, exact paths, and only the headers every file shares go on /*.
// With the game framed (ADS_GAME), play/game.html alone takes X-Frame-Options: SAMEORIGIN, and one header can't
// come from two rules: so X-Frame-Options moves off /* onto every other rule, as DENY.
const { 'X-Frame-Options': _xfo, ...SECURITY_REST } = SECURITY;
const xfo = v => (ADS_GAME ? { 'X-Frame-Options': v } : {});
const rules = [['/*', ADS_GAME ? SECURITY_REST : SECURITY]];
const cspPages = [];
// Cloudflare Pages reads at most 100 rules, and a rule per page would need two for each of the 216 lessons
// and guides. So those share one rule, /learn/*: each page's own policy with its script and style-element
// hashes widened to 'unsafe-inline'. The page's meta CSP keeps the hashes, and a browser enforces both
// policies, so an inline script still runs only if its hash is listed (the build puts the meta tag before
// anything that loads). The home, the game and the legal pages keep exact rules of their own.
const SHARED_RULE = { lesson: '/learn/*', guide: '/learn/*' };
const sharedCsp = new Map();
const widen = dirs => dirs.map(([k, ...v]) => k === 'script-src' || k === 'style-src-elem'
  ? [k, ...uniq([...v.filter(s => !s.startsWith("'sha256-")), "'unsafe-inline'"])] : [k, ...v]);
// every page that carried the icon as a data: SVG links the icon files instead (relative, so versionRefs can hash them)
const iconLinks = rel => {
  const up = '../'.repeat(rel.split('/').length - 1);
  return `<link rel="icon" href="${up}favicon.ico" sizes="48x48"><link rel="icon" href="${up}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}apple-touch-icon.png">`;
};
// every page asks for the site's own files by content (see versionRefs above), before its CSP is worked out
for (const file of htmlFiles(OUT)) {
  const rel = path.relative(OUT, file).split(path.sep).join('/'), html = fs.readFileSync(file, 'utf8');
  const out = versionRefs(html.replace(/<link rel="icon" href="data:image\/svg\+xml,[^"]*"\s*\/?>/g, () => iconLinks(rel)), rel);
  if (/<link[^>]*rel="icon"[^>]*href="data:/.test(out)) throw new Error(`${rel}: an icon is still a data: URL`);
  if (out !== html) fs.writeFileSync(file, out);
}
for (const file of htmlFiles(OUT).sort()) {
  const rel = path.relative(OUT, file).split(path.sep).join('/');
  const type = pageType(rel);
  if (!type) throw new Error(`${rel}: no CSP page type for it; add one to pageType() in build-site.mjs`);
  let html = fs.readFileSync(file, 'utf8');
  if (/http-equiv=["']?content-security-policy/i.test(html)) throw new Error(`${rel} already has a CSP meta tag`);
  const p = policy(type, html);
  // first in <head>, after the charset (which must stay in the first 1024 bytes), so it covers everything after it
  const meta = `<meta http-equiv="Content-Security-Policy" content="${cspText(p.meta)}">\n<meta name="referrer" content="same-origin">`;
  const charset = html.match(/<meta charset=["']?[\w-]+["']?\s*\/?>/i);
  if (charset) html = html.replace(charset[0], m => `${m}\n${meta}`);
  else if (/<head>/i.test(html)) html = html.replace(/<head>/i, m => `${m}\n${meta}`);
  else throw new Error(`${rel} has no <head>`);
  if (/<(script|style|link)\b/i.test(html.slice(0, html.indexOf(meta)))) throw new Error(`${rel}: something loads before the CSP meta tag`);
  fs.writeFileSync(file, html);
  cspPages.push({ rel, type, csp: p.header });
  if (SHARED_RULE[type] && ADS_GUIDE) {
    // with the guides' ads on, lessons and guides differ, so the shared rule is one looser than every page under it
    if (!isLooser(LEARN_HEADER_ADS, p.meta)) throw new Error(`${rel}: the shared ${SHARED_RULE[type]} header is not looser than its policy`);
    sharedCsp.set(SHARED_RULE[type], cspText(LEARN_HEADER_ADS));
    continue;
  }
  if (SHARED_RULE[type]) {
    // one rule for all of them (below): the same policy with the hashes widened, which must come out the same for every page
    const text = cspText(widen(p.header));
    const prev = sharedCsp.get(SHARED_RULE[type]);
    if (prev !== undefined && prev !== text) throw new Error(`${rel}: its widened header CSP differs from the other pages under ${SHARED_RULE[type]}:\n  ${text}\n  ${prev}`);
    sharedCsp.set(SHARED_RULE[type], text);
    continue;
  }
  const headers = { 'Content-Security-Policy': cspText(p.header), 'Cache-Control': HTML_CACHE, ...xfo(type === 'framedGame' ? 'SAMEORIGIN' : 'DENY') };
  // the URLs the page is served at: hosts differ on index.html and on dropping .html (Cloudflare
  // Pages redirects foo.html to foo and dir/index.html to dir/)
  const urls = rel.endsWith('index.html') ? ['/' + rel.slice(0, -'index.html'.length), '/' + rel] : ['/' + rel, '/' + rel.slice(0, -'.html'.length)];
  for (const u of urls) rules.push([u, headers]);
}
for (const [p, csp] of sharedCsp) rules.push([p, { 'Content-Security-Policy': csp, 'Cache-Control': HTML_CACHE, ...xfo('DENY') }]);
// caching: the legal pages' assets (play/assets: their stylesheet and its fonts) carry content hashes; everything else keeps its name across changes
const cacheRules = [
  ['/play/assets/*', 'public, max-age=31536000, immutable'],
  // the icon files: pages ask for them by content, but Google and browsers also ask for the plain names
  ...ICON_FILES.map(f => ['/' + f, 'public, max-age=86400']),
  ['/fonts/*', 'public, max-age=604800'],
  // plain names that change with the pages: always revalidate, so a page never runs older code
  ...['/site.js', '/course.js', '/thumbs.js', '/core/*', '/layouts/*', ...(ADS.on ? ['/ads.js', '/ads.txt'] : [])].map(p => [p, HTML_CACHE]),
];
for (const [p, v] of cacheRules) rules.push([p, { 'Cache-Control': v, ...xfo('DENY') }]);
// no rule may set a header another matching rule sets (see above)
const matches = (rule, url) => rule.endsWith('*') ? url.startsWith(rule.slice(0, -1)) : url === rule;
for (const [a, ha] of rules) for (const [b, hb] of rules) {
  if (a === b) continue;
  const probe = a.endsWith('*') ? a.slice(0, -1) + 'x' : a;
  if (matches(b, probe)) for (const k of Object.keys(ha)) if (k in hb) throw new Error(`header rules ${a} and ${b} both set ${k}`);
}
fs.writeFileSync(path.join(OUT, '_headers'), '# Netlify and Cloudflare Pages. Written by lessons/home/tools/build-site.mjs: edit that, not this.\n# See dist/SECURITY-HEADERS.md.\n\n'
  + rules.map(([p, h]) => `${p}\n${Object.entries(h).map(([k, v]) => `  ${k}: ${v}`).join('\n')}`).join('\n\n') + '\n');
// Vercel: the same rules; its sources are path-to-regexp patterns, so * becomes (.*) and dots are escaped
const vercelSource = p => p === '/' ? '/' : p.replace(/\/$/, '').replace(/\./g, '\\.').replace(/\*$/, '(.*)');
const seen = new Set();
const vercel = { headers: rules.flatMap(([p, h]) => {
  const source = vercelSource(p);
  if (seen.has(source)) return []; // dir/ and dir name one source on Vercel
  seen.add(source);
  return [{ source, headers: Object.entries(h).map(([key, value]) => ({ key, value })) }];
}) };
fs.writeFileSync(path.join(OUT, 'vercel.json'), JSON.stringify(vercel, null, 2) + '\n');
// Cloudflare Pages takes at most 100 rules and 2,000 characters a line
const longest = Math.max(...fs.readFileSync(path.join(OUT, '_headers'), 'utf8').split('\n').map(l => l.length));
if (rules.length > 100 || longest > 2000) throw new Error(`_headers: ${rules.length} rules, longest line ${longest} chars: over Cloudflare Pages' limits (100 rules, 2,000 chars)`);
console.log(`_headers: ${rules.length} rules, longest line ${longest} chars (Cloudflare Pages allows 100 and 2,000)`);
const sample = type => cspPages.find(p => p.type === type);
// the notes go beside the publish root, not in it: nothing on the site links to them
const NOTES = path.join(OUT, '..', 'SECURITY-HEADERS.md');
fs.writeFileSync(NOTES, `# Security headers

For the site in \`quantl/\` next to this file.

Written by \`lessons/home/tools/build-site.mjs\` on every build; tested by \`lessons/home/tools/check-security.mjs\`.
The policies allow inline scripts and styles by their sha256 hashes, so these files belong to this
build: deploy them with the pages they were built with, never on their own.

| Host | What applies |
| --- | --- |
| Netlify | \`_headers\` (all headers, per path) + the meta tags |
| Cloudflare Pages | \`_headers\` (all headers, per path) + the meta tags |
| Vercel | \`vercel.json\` (deploy \`dist/quantl\` as the project root, or copy its \`headers\` into the project's own vercel.json) + the meta tags |
| GitHub Pages, or any host with no header control | only the \`<meta http-equiv="Content-Security-Policy">\` and \`<meta name="referrer">\` in each page |
| Anything else (nginx, S3 + CloudFront, ...) | translate \`_headers\` path by path; the meta tags apply as they are |

Every page carries its CSP twice, as a header and as a meta tag. A browser enforces both, and they are
the same policy except that the header adds \`frame-ancestors 'none'\`.

## What the meta tags can't do (GitHub Pages)

A meta CSP can't carry \`frame-ancestors\`, and these headers have no meta form at all, so on a host
with no header control the site goes without:

- \`frame-ancestors 'none'\` and \`X-Frame-Options: DENY\`: any site could frame the pages (clickjacking);
- \`Strict-Transport-Security\` (GitHub Pages sends its own when "Enforce HTTPS" is on);
- \`X-Content-Type-Options: nosniff\`, \`Permissions-Policy\`, \`Cross-Origin-Opener-Policy\`, \`Cross-Origin-Resource-Policy\`;
- the cache lifetimes below (GitHub Pages caches everything for 10 minutes).

\`Referrer-Policy\` is covered by \`<meta name="referrer" content="same-origin">\`.

## Headers on every file (\`/*\`)

${Object.entries(SECURITY).map(([k, v]) => `- \`${k}: ${v}\``).join('\n')}

\`includeSubDomains\` in HSTS covers every subdomain of the domain the site is served from: drop it if
any of them must stay on plain HTTP. \`preload\` is left for the owner to add.

## Cache-Control

- HTML pages, \`site.js\`, \`course.js\`, \`thumbs.js\`, \`core/\`, \`layouts/\`: \`${HTML_CACHE}\` (their names don't change when they do)
${cacheRules.filter(([, v]) => v !== HTML_CACHE).map(([p, v]) => `- \`${p}\`: \`${v}\``).join('\n')}

## Content-Security-Policy, by page type

${['home', 'game', 'gameV1', 'legal', 'lesson', 'guide'].map(t => sample(t) && `- **${t}** (e.g. \`${sample(t).rel}\`):\n  \`${cspText(sample(t).csp.map(d => d.length > 4 && d[1].startsWith("'sha256-") ? [d[0], `<${d.length - 1} hashes>`] : d.map(s => s.startsWith("'sha256-") ? "'sha256-...'" : s)))}\``).filter(Boolean).join('\n')}

Each page's own hashes are in \`_headers\` and in its meta tag. Why each source is there:

- \`script-src\`: the home loads its scripts from files (\`'self'\`); lessons and guides load the code they
  share from \`core/shared/\` (\`'self'\`) and keep their own inline, allowed by hash; the game is a single
  file whose inline scripts are allowed by hash. No page needs \`'unsafe-inline'\` or \`'unsafe-eval'\`,
  except the pages with ads (see Ads below), where those two are fallbacks a modern browser ignores.
- \`style-src-elem\`: inline \`<style>\` elements by hash, including the one layouts/zoom.js adds at run
  time; the KaTeX stylesheet lessons and guides share (\`core/shared/\`) and the legal pages' stylesheet
  file (\`'self'\`).
- \`style-src-attr 'unsafe-inline'\` (home, game, lessons, guides): \`style=""\` attributes in markup.
  katex.renderToString() writes them and its output goes in by innerHTML (lesson captions, the guides'
  math, the game); the home's progress bars are \`<i style="width:..">\`. Hashes can't cover these
  values, which change with the content. Attributes can't load anything (\`img-src\`/\`font-src\` stay
  tight), so the risk left is restyling the page.
- \`style-src 'unsafe-inline'\`: only a fallback for browsers without the -elem/-attr split (before
  Chrome 75, Firefox 108, Safari 15.4); every browser that has the split ignores it.
- \`font-src\`: the home and legal pages' KaTeX woff2 files (\`'self'\`); the lessons' and the game's
  KaTeX fonts are inlined as \`data:\`.
- \`img-src 'self'\` (home, game, legal pages): the icon files (\`favicon.ico\`, \`favicon.svg\`,
  \`apple-touch-icon.png\`).
- \`img-src data:\`: the home's data: JPEG
  thumbnails, and the data: JPEG stills on a lesson's summary cards (guides share the lessons' rule).
- Version 1 of the game (\`play/v1/\`) fetches nothing, so it has no \`connect-src\`. It loads its fonts
  from \`data:\` URLs with \`new FontFace(arrayBuffer)\`, which no directive governs, so it has no \`font-src\`.

## Host notes

- Netlify and Cloudflare join the values of a header set by two matching rules with a comma, which for
  a CSP would enforce both. So each CSP and cache lifetime sits on its own exact path, and the build
  refuses rules that overlap on a header.
- The home, the game and the legal pages each have two paths in \`_headers\` (\`dir/\` and \`dir/index.html\`;
  \`page.html\` and \`page\`), because hosts differ on which of them they serve.
- Cloudflare Pages reads at most 100 rules (each line at most 2,000 characters): this build uses
  ${rules.length}, and fails if it goes over. To stay under, the lessons and guides share one rule,
  \`/learn/*\`: their own policy with the script and style-element hashes widened to \`'unsafe-inline'\`
  (and frame-ancestors). Each page's meta CSP keeps the hashes, and a browser enforces both policies,
  so an inline script still runs only if its hash is listed. A scanner that reads only the headers
  will report \`'unsafe-inline'\` for those pages.
- A URL that matches no page rule still gets the \`/*\` headers and the page's meta CSP.

## Ads

${ADS.on ? `Ads are **on** in this build (publisher \`${ADS.publisher}\`, from \`lessons/home/site/ads.json\` or \`--ads\`).

- **Which pages:** ${[ADS_HOME && 'the home (\`index.html\`: the chapter and course views, and the landing view once the day\'s game is done; none in Teach mode)', ADS_GUIDE && 'every teacher\'s guide (\`learn/*/guide.html\`)', ADS_GAME && 'the daily game\'s shell (\`play/index.html\`; none in Teach mode)'].filter(Boolean).join('; ')}. Lessons, ${ADS_GAME ? 'the framed game itself (\`play/game.html\`)' : 'the game'}, version 1 of the game (\`play/v1/\`) and the legal pages
  carry no ad code and make no request to another host. \`ads.txt\` at the root names the publisher.
- **Ad units** (one AdSense display unit per slot ID in \`ads.json\`; a slot left \`null\` shows nothing):
${[['home', 'the home\'s chapter and course views', '728×90, or 320×100 on a phone'], ['game', 'the home\'s landing view after the game', '728×90 or 320×100'],
  ['guide', 'the end of each guide', '728×90, or 300×250 when narrow'], ['guideMid', 'the middle of each guide', '728×90, or 300×250 when narrow'],
  ['guideRail', 'the guide\'s side rail', '160×600, or 300×600 from 1700 px'], ['gameRail', 'the game\'s two side rails, one ad each', '160×600, or 300×600 from 1600 px'],
  ['gameStrip', 'the game\'s phone strip', '320×50']].map(([k, where, size]) => `  - \`${k}\`: ${where}; ${size}. ${ADS.slots[k] ? `Slot \`${ADS.slots[k]}\`.` : 'Off.'}`).join('\n')}
- **Policy on an ad page:** \`script-src <hashes> 'strict-dynamic' 'unsafe-eval' 'unsafe-inline' https:;
  object-src 'none'; base-uri 'none'; form-action 'none'\` (the header adds \`frame-ancestors 'none'\`),
  with no \`default-src\`, so Google's script can load its own frames, images and styles. One hashed
  inline loader inserts the page's scripts in order; \`'strict-dynamic'\` passes trust from it to them and
  on to what Google's script loads. A browser that understands \`'strict-dynamic'\` ignores
  \`'unsafe-inline'\` and \`https:\`; they are there only for older ones.
- **Why hashes, not a nonce:** Google's own instructions name a nonce, which needs a server to make a
  new one for every response. This site is static, so the loader's hash stands in for the nonce. If
  Google's script ever fails under it, the ads go blank and the pages still work.
- **Why \`/learn/*\` is looser than its pages:** ${ADS_GUIDE ? `the lessons and guides share one header rule (see Host notes), and a
  guide's script-src now needs \`'unsafe-eval'\` and \`https:\`, so the shared header is
  \`${cspText(LEARN_HEADER_ADS)}\`. Each page's meta CSP is
  the tight one, and a browser enforces both, so a lesson still allows only what its meta tag lists. The
  build refuses to write a shared header that is not looser than every page under it.` : 'it isn\'t: guide ads are off, so the shared rule is unchanged.'}
- **Ads are generic** (non-personalized) everywhere except a guide opened while the site is in Teach
  mode. The privacy policy (\`play/privacy.html\`) says so, with its effective date.
${ADS_GAME ? `- **The game's frame:** \`play/index.html\` is a black shell that frames the game, now \`play/game.html\`
  (AdSense doesn't allow ads inside a frame, so the ads sit in the shell, a top-level page). The shell has
  the ad policy above. \`play/game.html\` keeps the game's own policy, with no ad hosts, and is the one page
  that may be framed, by the site itself only: \`frame-ancestors 'self'\` and \`X-Frame-Options: SAMEORIGIN\`.
  One header can't come from two rules, so \`X-Frame-Options\` moves off \`/*\` and onto every other rule as
  \`DENY\` (so it is missing from the list of \`/*\` headers above). An address no file matches gets only \`/*\`'s headers,
  so the build adds a root \`404.html\` (no ads, no scripts, a link home): without it, Cloudflare Pages would
  answer such an address with the home and its ads, with nothing to stop another site framing it. The shell sets the frame going itself,
  so the game still works when \`ads.js\` is blocked; links that leave the game open in the whole window.
` : ''}
**The owner's launch check, on quantl.net with the real publisher ID:** open (1) the landing view after
finishing today's game, (2) chapter 9, (3) any teacher's guide${ADS_GAME ? ', and (4) the daily game on a laptop at least 1100 px wide and on a phone' : ''}. In each, a real ad should show
under its "Advertisement" label, and the browser console should show no Content Security Policy
errors. If the ads stay blank or the console reports CSP violations from Google's scripts, the next step
is the nonce approach (a Cloudflare Pages Function that makes a nonce per response; spec
\`docs/superpowers/specs/2026-12-13-ads-design.md\`, approach 2).` : `Ads are **off** in this build: \`lessons/home/site/ads.json\` has no publisher, so no page carries ad code
and every policy above is as tight as it was. To turn ads on, set the publisher and slot IDs there (or
build with \`--ads <file>\`); this section then describes the ad pages, their policy and the launch check.`}
`);
log(`security: CSP for ${cspPages.length} pages; wrote _headers (${rules.length} rules), vercel.json, ${path.relative(process.cwd(), NOTES)}`);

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

/* ---------- 5. audit what would ship ---------- */
// fails the build on anything that must never be public; unfilled placeholders (the game's
// [CONTACT EMAIL]) are warnings until the owner gives an address
const audit = spawnSync(process.execPath, [path.join(HOME, 'tools/audit-dist.mjs'), OUT, '--warn-placeholders'], { stdio: 'inherit' });
if (audit.status !== 0) { console.error(`audit-dist.mjs failed (exit ${audit.status}): do not publish this build`); process.exitCode = 1; }
else log(`serve:   cd ${path.relative(process.cwd(), OUT) || OUT} && python3 -m http.server 8080`);
