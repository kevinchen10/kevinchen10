// Color-linked captions (root.LESSON.tint and ctx.tint in src/player.js): the matcher in Node against the real KaTeX, then
// the player in a browser on the fixture in test/fixture-tint, at 1093 x 530 and 360 x 740. The fixtures are built into a
// temporary folder. Set TINT_SHOTS=<dir> to also save screenshots of tinted captions.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync, readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
const require = createRequire(import.meta.url);
const katex = require('../vendor/katex/katex.min.js');

// player.js in a sandbox: only its pure caption functions are used here
const sandbox = { window: {}, katex, console };
vm.runInNewContext(readFileSync(join(root, 'src/player.js'), 'utf8'), sandbox);
const P = sandbox.window.P;

// captionHTML as it was before tints existed: lessons without `tint` must render exactly this
function referenceCaptionHTML(text) {
  const parts = String(text).split(/(\$[^$]+\$)/);
  let html = '';
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    if (part[0] === '$' && part.length > 1 && part[part.length - 1] === '$') {
      let m;
      try { m = katex.renderToString(part.slice(1, -1), { throwOnError: false }); } catch (e) { m = part; }
      // punctuation right after a formula joins the formula's word behind a word joiner (U+2060)
      const p = parts[i + 1] && /^[.,;:!?)\]’”]+/.exec(parts[i + 1]);
      if (p) { m += '\u2060' + p[0]; parts[i + 1] = parts[i + 1].slice(p[0].length); }
      html += `<span class="w">${m}</span>`;
    } else {
      for (const seg of part.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
        if (!seg) continue;
        let tag = null, body = seg;
        if (/^\*\*[^*]+\*\*$/.test(seg)) { tag = 'b'; body = seg.slice(2, -2); }
        else if (/^\*[^*]+\*$/.test(seg)) { tag = 'i'; body = seg.slice(1, -1); }
        for (const tok of body.split(/(\s+)/)) {
          if (!tok) continue;
          if (/^\s+$/.test(tok)) html += ' ';
          else html += `<span class="w">${tag ? `<${tag}>${tok}</${tag}>` : tok}</span>`;
        }
      }
    }
  }
  return `<span class="cap">${html}</span>`;
}
// every string literal with a space in the lessons' sources: captions, directions, feedback and more
function corpus() {
  const out = new Set();
  const lessons = join(root, '..');
  for (const d of readdirSync(lessons)) {
    const src = join(lessons, d, 'src');
    if (d === 'shared' || !existsSync(src)) continue;
    for (const f of readdirSync(src).filter((x) => x.endsWith('.js'))) {
      const js = readFileSync(join(src, f), 'utf8');
      for (const m of js.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
        if (!/\s/.test(m[1]) || m[1].length < 8) continue;
        try { out.add(Function(`return '${m[1]}'`)()); } catch (e) { /* not a plain string */ }
      }
    }
  }
  return [...out];
}

const tex = (s, list) => P.tint.tex(s, P.tint.compile(list));
const TEAL = '#5cd0b3', GOLD = '#f0ac5f', PINK = '#ee8fc6';

test('no tint: every caption of every lesson renders byte for byte as before', () => {
  const all = corpus();
  assert.ok(all.length > 1000, `a real corpus (${all.length} strings)`);
  for (const s of all) {
    const ref = referenceCaptionHTML(s);
    assert.equal(P.captionHTML(s), ref, s);
    assert.equal(P.tint.captionHTML(s, []), ref, s);
  }
  // with a tint that matches nothing, a caption without HTML characters keeps exactly the same markup
  const none = P.tint.compile([['QQZZ', '#123456']]);
  for (const s of all.filter((x) => !/[&<>"]/.test(x))) assert.equal(P.tint.captionHTML(s, none), referenceCaptionHTML(s), s);
});

test('a period or comma right after a formula stays on its line: it joins the formula behind a word joiner', () => {
  const h = P.captionHTML('so $x = 36$. Then $y$, and $z$ end');
  assert.ok(h.includes('\u2060.</span>'), h);
  assert.ok(h.includes('\u2060,</span>'), h);
  assert.ok(!/<span class="w">[.,]<\/span>/.test(h), 'no word that is only punctuation');
  assert.ok(!h.includes('\u2060</span>') && h.endsWith('<span class="w">end</span></span>'), h);
});

test('TeX: whole tokens only, inside \\overline too; commands, \\textcolor bodies and longer names are left alone', () => {
  const L = [['\\angle C', TEAL], ['AB', GOLD], ['C', PINK]];
  assert.equal(tex('\\angle C + \\angle CB + \\angle CBD', L), `\\textcolor{${TEAL}}{\\angle C} + \\angle CB + \\angle CBD`);
  assert.equal(tex('\\overline{AB} \\ne \\overline{ABC}', L), `\\overline{\\textcolor{${GOLD}}{AB}} \\ne \\overline{ABC}`);
  assert.equal(tex('\\measuredangle C = 40', L), `\\measuredangle {\\textcolor{${PINK}}{C}} = 40`, 'C alone; \\measuredangle is not \\angle');
  assert.equal(tex('\\textcolor{#ffff00}{\\angle C} = \\angle C', L), `\\textcolor{#ffff00}{\\angle C} = \\textcolor{${TEAL}}{\\angle C}`, 'the author\'s color wins');
  assert.equal(tex('x_C^{AB}', L), `x_{\\textcolor{${PINK}}{C}}^{\\textcolor{${GOLD}}{AB}}`, 'scripts get braces');
  assert.equal(tex('\\angle CAB', L), '\\angle CAB');
  assert.equal(tex('\\text{side AB}', L), `\\text{side \\textcolor{${GOLD}}{AB}}`);
  assert.equal(tex('\\begin{aligned}C&=AB\\end{aligned}', [['aligned', GOLD], ['C', PINK]]), `\\begin{aligned}\\textcolor{${PINK}}{C}&=AB\\end{aligned}`, 'never an environment name');
  assert.equal(tex('\\angle C', [['angle', GOLD]]), '\\angle C', 'never part of a command');
  // whitespace in a pattern matches any whitespace
  assert.equal(tex('\\angle   C', L), `\\textcolor{${TEAL}}{\\angle   C}`);
  // every tinted formula still parses
  for (const s of ['\\angle C', '\\overline{AB}', 'x_C^{AB}', '\\frac{C}{AB}', '\\vec C', '\\sqrt AB']) katex.renderToString(tex(s, L), { throwOnError: true });
});

test('plain words: whole word, case-sensitive, longest pattern wins, italics and bold kept, nothing injected', () => {
  const L = P.tint.compile([['AB', GOLD], ['C', PINK], ['\\angle C', TEAL], ['point C', '#8f9ff0']]);
  const html = P.tint.captionHTML('AB, ABC, ab, C. The point C. *AB* and **AB** $\\angle C$', L);
  const tinted = [...html.matchAll(/<span class="tint" style="color:(#[0-9a-f]+)">([^<]*)<\/span>/g)].map((m) => [m[2], m[1]]);
  assert.deepEqual(tinted, [['AB', GOLD], ['C', PINK], ['point', '#8f9ff0'], ['C', '#8f9ff0'], ['AB', GOLD], ['AB', GOLD]]);
  assert.match(html, /<i><span class="tint" style="color:#f0ac5f">AB<\/span><\/i>/);
  assert.match(html, /<b><span class="tint" style="color:#f0ac5f">AB<\/span><\/b>/);
  assert.match(html, /<span class="w"><span class="tint" style="color:#f0ac5f">AB<\/span>,<\/span>/, 'punctuation stays outside the color');
  assert.match(html, /color:#5cd0b3;">∠<\/span>/, 'the TeX part is tinted too');
  // caption text is escaped once tints are on
  const bad = P.tint.captionHTML('<img src=x onerror=alert(1)> & "AB"', L);
  assert.doesNotMatch(bad, /<img/);
  assert.match(bad, /&lt;img/);
  assert.match(bad, /&amp;/);
  assert.match(bad, /&quot;<span class="tint" style="color:#f0ac5f">AB<\/span>&quot;/);
  // scope: 'tex' entries color formulas only, 'text' entries plain words only
  const S = P.tint.compile([['AB', GOLD, 'tex'], ['C', PINK, 'text']]);
  const sc = P.tint.captionHTML('AB C $\\overline{AB} + C$', S);
  assert.doesNotMatch(sc, /class="tint" style="color:#f0ac5f"/);
  assert.match(sc, /class="tint" style="color:#ee8fc6">C</);
  assert.match(sc, /color:#f0ac5f;">A/);
  assert.doesNotMatch(sc, /color:#ee8fc6;">C/);
});

test('entries: green and red are refused, colors and patterns are checked', () => {
  for (const c of ['#83C167', '#83c167', '#FC6255', '#fc6255']) assert.match(P.tint.check(['AB', c]), /green and red/);
  assert.match(P.tint.check(['AB', 'url(x)']), /not a color/);
  assert.match(P.tint.check(['AB', '#12345']), /not a color/);
  assert.match(P.tint.check(['', '#123456']), /non-empty/);
  assert.match(P.tint.check('AB'), /\[pattern, color\]/);
  assert.match(P.tint.check(['AB', '#123456', 'both']), /scope/);
  assert.deepEqual({ ...P.tint.check(['AB', '#ABC']) }, { pattern: 'AB', color: '#aabbcc', scope: null });
  assert.deepEqual({ ...P.tint.check(['AB', null]) }, { pattern: 'AB', remove: true });
});

// ---------------------------------------------------------------- the browser
const VPS = ['laptop125', 'phone360'];
let browser, dir, plainDir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'tint-fixture-'));
  cpSync(join(root, 'test/fixture-tint'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  plainDir = mkdtempSync(join(tmpdir(), 'tint-plain-'));
  cpSync(join(root, 'test/fixture'), plainDir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), plainDir], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => {
  if (browser) await browser.close();
  for (const d of [dir, plainDir]) if (d) rmSync(d, { recursive: true, force: true });
});

async function open(vpName, mode = 'learn', folder = dir) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(folder, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player && document.body.dataset.mode === 'done', null, { timeout: 20000 });
  return { ctx, page, errors };
}
const go = async (page, i) => {
  await page.evaluate((k) => player.goTo(k), i);
  await page.waitForFunction((k) => +document.body.dataset.beat === k && document.body.dataset.mode === 'done', i, { timeout: 20000 });
};
// the colored runs of text as a reader sees them: [text, color] for every stretch not in the element's own color
const runs = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s);
  const base = getComputedStyle(el).color;
  const out = [];
  let cur = null;
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    if (n.parentElement.closest('.katex-mathml')) continue;
    const t = n.data.replace(/​/g, '');
    if (!t) continue;
    const c = getComputedStyle(n.parentElement).color;
    if (c === base) { cur = null; continue; }
    if (cur && cur[1] === c) cur[0] += t; else out.push((cur = [t, c]));
  }
  return out;
}, sel);
const rgb = (h) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')})`;
const shots = process.env.TINT_SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

for (const vp of VPS) {
  test(`learning mode: exactly the intended tokens are colored, and they follow the beats (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp);
    const words = await page.evaluate(() => document.querySelectorAll('#caption .w').length);
    assert.ok(words > 20);
    assert.deepEqual(await runs(page, '#caption'), [
      ['∠C', rgb(TEAL)], ['C', rgb(PINK)], ['AB', rgb(GOLD)], ['AB', rgb(GOLD)], ['AB', rgb(GOLD)], ['∠C', 'rgb(255, 255, 0)'],
    ]);
    assert.equal(await page.evaluate(() => !!document.querySelector('#caption i .tint')), true, '*AB* is italic and tinted');
    if (shots) { await page.waitForTimeout(1600); await page.screenshot({ path: join(shots, `tint-caption-${vp}.png`) }); }
    // beat 1 adds BC
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => +document.body.dataset.beat === 1 && document.body.dataset.mode === 'done');
    assert.deepEqual(await runs(page, '#caption'), [['BC', rgb('#8f9ff0')], ['AB', rgb(GOLD)], ['BC', rgb('#8f9ff0')]]);
    if (shots) { await page.waitForTimeout(1200); await page.screenshot({ path: join(shots, `tint-caption-more-${vp}.png`) }); }
    // beat 2 changes AB and removes BC
    await go(page, 2);
    assert.deepEqual(await runs(page, '#caption'), [['AB', rgb('#c59ff0')]]);
    // back to beat 1: the tints of beat 2 do not leak back
    await page.evaluate(() => document.getElementById('back').click());
    await page.waitForFunction(() => +document.body.dataset.beat === 1 && document.body.dataset.mode === 'done');
    assert.deepEqual(await runs(page, '#caption'), [['BC', rgb('#8f9ff0')], ['AB', rgb(GOLD)], ['BC', rgb('#8f9ff0')]]);
    // straight to beat 0 and to beat 2 (instant replay of the beats before)
    await go(page, 0);
    assert.deepEqual((await runs(page, '#caption')).map((r) => r[0]), ['∠C', 'C', 'AB', 'AB', 'AB', '∠C']);
    await go(page, 2);
    assert.deepEqual(await runs(page, '#caption'), [['AB', rgb('#c59ff0')]]);
    // beat 3: green and red are refused with an error, the other entry works, ctx.say feedback is tinted, HTML stays text
    await go(page, 3);
    assert.deepEqual(await runs(page, '#caption'), [['AB', rgb('#c59ff0')], ['∠C', rgb(TEAL)]]);
    const first = await page.evaluate(() => P.tint.captionHTML('XY and YZ stay white, ZW is colored.', player.tintList()));
    assert.match(first, /class="tint" style="color:#ab12cd">ZW</);
    assert.doesNotMatch(first, /tint[^>]*>(XY|YZ)</);
    const refused = errors.filter((e) => /green and red/.test(e));
    assert.equal(refused.length, 3, `three refusals (XY, YZ, UV), each once: ${refused.join(' | ')}`);
    assert.deepEqual(errors.filter((e) => !/green and red/.test(e)), []);
    await ctx.close();
  });

  test(`the first caption of beat 3 keeps HTML as text (${vp})`, async () => {
    const { ctx, page } = await open(vp);
    await page.evaluate(() => { player.goTo(3); }); // not awaited: the beat replaces this caption after a second
    await page.waitForFunction(() => +document.body.dataset.beat === 3 && /not bold/.test(document.getElementById('caption').textContent), null, { timeout: 20000 });
    const r = await page.evaluate(() => ({ b: !!document.querySelector('#caption b'), img: !!document.querySelector('#caption img'), pwned: !!window.__pwned, text: document.getElementById('caption').textContent }));
    assert.equal(r.b, false); assert.equal(r.img, false); assert.equal(r.pwned, false);
    assert.match(r.text, /<b>not bold<\/b> <img src=x onerror="window.__pwned=1"> & "quoted" AB/);
    assert.deepEqual(await runs(page, '#caption'), [['ZW', rgb('#ab12cd')], ['AB', rgb('#c59ff0')]]);
    await ctx.close();
  });

  test(`teaching mode: directions are tinted, and a mode switch keeps the tints of the beat (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp, 'teach');
    assert.deepEqual(await runs(page, '#direction'), [['∠C', rgb(TEAL)], ['AB', rgb(GOLD)]]);
    await go(page, 1);
    assert.deepEqual(await runs(page, '#direction'), [['BC', rgb('#8f9ff0')], ['AB', rgb(GOLD)]]);
    if (shots) { await page.waitForTimeout(1200); await page.screenshot({ path: join(shots, `tint-direction-${vp}.png`) }); }
    // switch to learning mode at beat 2 and back: the beat replays and its own tints are used
    await go(page, 2);
    await page.evaluate(() => player.toggleMode());
    await page.waitForFunction(() => document.body.dataset.lessonMode === 'learn' && document.body.dataset.mode === 'done' && /changes/.test(document.getElementById('caption').textContent));
    assert.deepEqual(await runs(page, '#caption'), [['AB', rgb('#c59ff0')]]);
    await page.evaluate(() => player.toggleMode());
    await page.waitForFunction(() => document.body.dataset.lessonMode === 'teach' && document.body.dataset.mode === 'done' && /AB and BC/.test(document.getElementById('direction').textContent));
    assert.deepEqual(await runs(page, '#direction'), [['AB', rgb('#c59ff0')]]);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`a lesson without tint renders its captions exactly as before (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp, 'learn', plainDir);
    const ref = referenceCaptionHTML.toString();
    const same = await page.evaluate((src) => {
      const refFn = new Function(`return (${src})`)();
      return { now: document.getElementById('caption').innerHTML, ref: refFn('beat one: a line draws on'), tint: player.tintList().length };
    }, ref);
    assert.equal(same.tint, 0);
    // the words are the same markup; the player only adds its fade classes and delays to each word
    const strip = (h) => h.replace(/ class="w on"/g, ' class="w"').replace(/ style="[^"]*"/g, '');
    assert.equal(strip(same.now), same.ref);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
