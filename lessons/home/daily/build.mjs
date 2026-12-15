// Builds QuantL Daily from src/ into two single-file pages:
//   dist/playground.html  the playground: the game with its lab (simulated server, other players, tests)
//   dist/site.html        the site's game: solo, no lab; also written to ../play/index.html, which the
//                         site build (../tools/build-site.mjs) copies to play/ as the daily game
//   node build.mjs            (add --no-install to leave ../play/index.html alone)
import fs from 'node:fs';
import path from 'node:path';
const HERE = path.dirname(new URL(import.meta.url).pathname), SRC = path.join(HERE, 'src'), PG = path.join(HERE, '../playground');
const read = p => fs.readFileSync(p, 'utf8'), b64 = p => fs.readFileSync(p).toString('base64');
const js = p => read(p).replace(/<\/script/gi, '<\\/script');
function fill(s, k, v) { const m = `/*@${k}@*/`; if (s.split(m).length !== 2) throw new Error('marker ' + k); return s.split(m).join(v); }
function common(s) {
  s = s.replace('__CARD__', b64(path.join(SRC, 'card.wav')))
    .replace('__FONT_R__', b64(path.join(PG, 'fonts/KaTeX_Main-Regular.woff2'))).replace('__FONT_I__', b64(path.join(PG, 'fonts/KaTeX_Main-Italic.woff2')));
  for (const [k, p] of [['WORDMARK', path.join(PG, 'core/wordmark-data.js')], ['QUANTL', path.join(PG, 'core/quantl.js')], ['AUDIO', path.join(SRC, 'audio.js')],
    ['SOLVER', path.join(SRC, 'solver.js')], ['SERVER', path.join(SRC, 'server.js')]]) s = fill(s, k, js(p));
  return s;
}
const src = read(path.join(SRC, 'daily.src.html'));
fs.mkdirSync(path.join(HERE, 'dist'), { recursive: true });

// the playground: everything, the solo code left out
let pg = common(fill(src, 'SOLO', '')).replace('/*@SITE@*/', '');
fs.writeFileSync(path.join(HERE, 'dist/playground.html'), pg);

// the site: no lab, SITE on, the solo server with the schedule, and a whole document
let site = src.replace(/<!--@LAB\{-->[\s\S]*?<!--\}LAB@-->/, '');
if (site.includes('id="lab"')) throw new Error('the lab is still in the site build');
site = site.replace('const SITE=false;/*@SITE@*/', 'const SITE=true;');
if (!site.includes('const SITE=true;')) throw new Error('SITE flag');
const sched = read(path.join(SRC, 'schedule.json')).replace(/\s+/g, '');
site = fill(site, 'SOLO', js(path.join(SRC, 'solo.js')).replace('/*@SCHEDULE@*/null', sched));
site = common(site);
const cut = site.indexOf('</style>') + '</style>'.length;
let head = site.slice(0, cut), body = site.slice(cut);
head = head.replace(/<title>[^<]*<\/title>/, '').replace(/<meta name="claude:[^>]*>\n?/g, '');
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230e0e0e'/%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%2358C4DD' stroke-width='2.5'/%3E%3Cpath d='M16 6 A10 10 0 0 1 26 16' fill='none' stroke='%23FFFF00' stroke-width='2.5'/%3E%3C/svg%3E";
site = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>QuantL: The Daily Math Game</title>
<meta name="description" content="A new math puzzle every day: make the target from four number cards with + − × ÷.">
<link rel="icon" href="${ICON}">
${head.trim()}
</head>
<body>
${body.trim()}
</body>
</html>
`;
for (const m of ['__CARD__', '__FONT_', '/*@']) if (site.includes(m)) throw new Error('unfilled ' + m);
fs.writeFileSync(path.join(HERE, 'dist/site.html'), site);
if (!process.argv.includes('--no-install')) fs.writeFileSync(path.join(HERE, '../play/index.html'), site);
console.log('playground', pg.length, 'bytes; site', site.length, 'bytes' + (process.argv.includes('--no-install') ? '' : ', installed at play/index.html'));
