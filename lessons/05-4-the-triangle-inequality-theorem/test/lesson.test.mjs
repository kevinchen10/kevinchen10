import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch5l4-')), '05-4-the-triangle-inequality-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
// the caption without KaTeX's hidden MathML copy, all white space removed (KaTeX spaces relations with margins, not spaces)
const capS = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.replace(/\s+/g, '').replace(/∘/g, '°'); }); // KaTeX draws ^\circ as ∘
// guide text without its $ signs and TeX commands, as a reader sees it
const plain = (s) => s.replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+ ?/g, '').replace(/[{}]/g, '');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// make any guess at all on the current beat
async function anyGuess(page) { await page.locator('[data-opt]').first().click(); }
async function guessOn(vp, id, act, o) {
  o = o || await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  assert.equal(await nextLocked(o.page), true, `${id} is locked until a guess`);
  await act(o.page);
  assert.equal(await nextLocked(o.page), false, `${id} unlocks after the guess`);
  await finishGuess(o.page);
  return o;
}
// drag from one world point to another, as a learner would with a mouse
async function dragWorld(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => {
    const r = window.scene.svg.getBoundingClientRect(), s = (w) => { const v = window.scene.cam.toScreen(w); return [v[0] + r.left, v[1] + r.top]; };
    return [s(p), s(q)];
  }, [from, to]);
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const labelsText = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, '').replace(/∘/g, '°'); }));



const N = 31;
test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, N);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(plain(b.g.learn).length <= 150, `${b.id} learn is ${plain(b.g.learn).length} characters`);
      assert.ok(plain(b.g.teach).length <= 55, `${b.id} teach is ${plain(b.g.teach).length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'frogs');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Triangle Inequality Theorem');
  assert.equal(await page.title(), 'The Triangle Inequality Theorem');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; US spelling', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // the source's names, kept out of the code
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  assert.doesNotMatch(guide, /colour|grey|centre|metre|labelled/i);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    const t = await page.evaluate(() => document.body.innerText);
    assert.doesNotMatch(t, re, `beat ${i}`);
    assert.doesNotMatch(t, /colour|grey|centre|metre|labelled/i, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle; every direction is one line on a laptop, at most two on a phone', async () => {
  for (const [vp, limit] of [[LAPTOP, 1], [PHONE, 2]]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i); await settle(page);
      assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
      assert.ok((await text(page, '#direction')).length > 0);
      assert.ok((await lines(page, '#direction')) <= limit, `beat ${i} direction wraps at ${vp.width}: ${await text(page, '#direction')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (m === 'asking') {
        await anyGuess(page);
        await finishGuess(page);
        assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('every after-guess caption fits, one pick at a time, on a laptop and a phone', async () => {
  const PICKS = { eight: ['yes', 'no'], twelve: ['yes', 'no'], 'which-side': ['ad', 'ac', 'cant'], 'your-turn': ['yes', 'no'], angles: ['yes', 'no'] };
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const o = await open(vp, '?mode=learn');
    for (const [id, ids] of Object.entries(PICKS)) {
      for (const pk of ids) {
        await guessOn(vp, id, (p) => p.locator(`[data-opt="${pk}"]`).click(), o);
        assert.ok((await lines(o.page, '#caption')) <= limit, `${id}/${pk} at ${vp.width}: ${await text(o.page, '#caption')}`);
      }
    }
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('the frog: d = 9.4 ft after the two jumps, 8 ft after the eight guess, 10 ft straight on', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'two-jumps')); await settle(page);
  let t = (await labelsText(page)).join('|');
  for (const s of ['d=9.4ft', '4ft', '6ft']) assert.ok(t.includes(s), `${s} in ${t}`);
  await ctx.close();
  let o = await guessOn(LAPTOP, 'eight', (p) => p.locator('[data-opt="no"]').click());
  t = (await labelsText(o.page)).join('|');
  assert.ok(t.includes('d=8ft'), t);
  assert.match(await capS(o.page), /^Itcan\./);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'twelve', (p) => p.locator('[data-opt="yes"]').click());
  t = (await labelsText(o.page)).join('|');
  assert.ok(t.includes('d=10ft'), t);
  for (const s of ['|8|', '|10|', '|12|']) assert.ok(`|${t}|`.includes(s), `${s} on the tape in ${t}`);
  assert.ok(!`|${t}|`.includes('|2|'), `the tape marks no 2 ft: ${t}`);
  assert.match(await capS(o.page), /^No:12ftistoofar\.Evenjumpingstraighton,itgetsonly4\+6=10ftaway\.$/);
  assert.deepEqual(errors, []);
  await o.ctx.close();
});

test('straight on: the jumps lie on one line and d = 4 + 6 becomes d = 10', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'no-turn')); await settle(page);
  await page.waitForTimeout(300);
  const t = await labelsText(page);
  assert.ok(t.includes('d=10') && t.includes('d=10ft'), t.join('|'));
  assert.ok(!t.includes('d=4+6'), 'the sum has turned into 10');
  assert.match(await capS(page), /notriangle\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('turning the jump: Continue stays locked until it has gone straight on and turned wide; d never passes 10 and the comparison follows', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'swing-jump'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  assert.ok((await labelsText(page)).includes('8<4+6'), 'the live comparison starts at 8 ft');
  await dragWorld(page, [5.5, 5.809], [10.5, 0]);
  assert.match(await page.evaluate(() => document.body.innerText), /directions tried: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  let t = await labelsText(page);
  assert.ok(t.includes('d=10ft') && t.includes('10=4+6'), t.join('|'));
  await dragWorld(page, [10, 0], [-0.6, 3.86]);
  assert.match(await page.evaluate(() => document.body.innerText), /directions tried: 2 of 2/);
  t = await labelsText(page);
  const d = Number(t.find((x) => /^d=[\d.]+ft$/.test(x)).slice(2, -2));
  assert.ok(d < 6 && t.includes(`${d}<4+6`), t.join('|'));
  assert.equal(await nextLocked(page), false);
  assert.match(await capS(page), /Straighton,d=4\+6=10ftexactly\.Everyturn,smallorwide,landsthefrogcloserthan10ft/);
  // the jump turns at most 150°: dragging straight back stops short, so d never shows 2 ft
  await dragWorld(page, [-0.6, 3.86], [-2.5, 0.05]);
  t = await labelsText(page);
  assert.ok(!t.includes('d=2ft') && t.includes('d=3.2ft'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('moving equations: each rewritten line ends as the step it states', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200); return labelsText(page); };
  let t = await at('turned');
  assert.ok(t.includes('d<4+6') && !t.some((x) => /^8<4\+6$/.test(x)), t.join('|'));
  t = await at('straight-path');
  assert.ok(t.includes('AD=AB+BC') && !t.includes('AD=AB+BD') && t.includes('BD=BC'), t.join('|'));
  t = await at('part');
  assert.ok(t.includes('∡ACD>∡1') && !t.includes('∡ACD=∡3+∡1'), t.join('|'));
  t = await at('swap');
  assert.ok(t.includes('∡ACD>∡2') && !t.includes('∡ACD>∡1') && t.includes('∡1=∡2'), t.join('|'));
  await ctx.close();
  const o = await guessOn(LAPTOP, 'which-side', (p) => p.locator('[data-opt="ad"]').click());
  await goTo(o.page, await idx(o.page, 'done')); await settle(o.page); await o.page.waitForTimeout(200);
  t = await labelsText(o.page);
  assert.ok(t.includes('AB+BC>AC') && t.includes('Prove:AB+BC>AC') && !t.includes('AD>AC'), t.join('|'));
  assert.deepEqual(errors, []);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('captions take the colors of what they name: the jumps, d, the sides and the angles; never more than three', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  // the tinted symbols of the caption, in order: the player wraps each word in a span, and KaTeX colors glyphs one by one,
  // so a run of colored pieces of one color in neighboring words or neighboring glyphs is one symbol
  const PIECES = () => {
    const sel = '.tint, .katex-html [style*="color"]';
    const out = [];
    let last = null;
    for (const w of document.querySelectorAll('#caption .w')) {
      const parts = [...w.querySelectorAll(sel)].filter((e) => !e.parentElement.closest(sel));
      if (!parts.length) { last = null; continue; }
      for (const e of parts) {
        const c = getComputedStyle(e).color, t = e.textContent.replace(/\s+/g, ' ').trim();
        if (last && last.c === c && (last.w !== w || last.e.nextElementSibling === e)) { last.t += ' ' + t; last.w = w; last.e = e; continue; }
        last = { c, t, w, e };
        out.push(last);
      }
    }
    return out.map((p) => [p.t, p.c]);
  };
  const tints = async (id) => { await goTo(page, await idx(page, id)); await settle(page); return page.evaluate(PIECES); };
  const has = (list, word, rgb) => list.some(([w, c]) => w.includes(word) && c === rgb);
  let l = await tints('two-jumps');
  assert.ok(has(l, '4 ft', 'rgb(240, 172, 95)') && has(l, '6 ft', 'rgb(238, 143, 198)') && has(l, 'd', 'rgb(92, 208, 179)'), JSON.stringify(l));
  l = await tints('proof-figure');
  assert.ok(has(l, 'AB', 'rgb(240, 172, 95)') && has(l, 'BC', 'rgb(238, 143, 198)') && has(l, 'AC', 'rgb(92, 208, 179)'), JSON.stringify(l));
  // the 4 and the 6 of a sum take their jumps' colors, beside d
  for (const id of ['no-turn', 'turned', 'resolve']) {
    l = await tints(id);
    assert.ok(has(l, '4', 'rgb(240, 172, 95)') && has(l, '6', 'rgb(238, 143, 198)') && has(l, 'd', 'rgb(92, 208, 179)'), `${id}: ${JSON.stringify(l)}`);
  }
  // a rainbow is a defect: no caption tints more than three symbols (a symbol named twice, like d in words and in d < 4 + 6, is one)
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const k = new Set((await page.evaluate(PIECES)).map(([w, c]) => `${w}|${c}`)).size;
    const id = await page.evaluate(() => document.body.dataset.beatId);
    assert.ok(k <= 3, `${id} tints ${k} symbols`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: AD faces the larger angle; picking AC gets its own explanation; a seven-step table', async () => {
  let o = await guessOn(LAPTOP, 'which-side', (p) => p.locator('[data-opt="ac"]').click());
  assert.match(await capS(o.page), /^ACfacesthesmallerangle,∠2/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'which-side', (p) => p.locator('[data-opt="ad"]').click());
  assert.match(await capS(o.page), /UnequalAnglesTheorem/);
  assert.ok((await labelsText(o.page)).some((s) => s === 'AD>AC'));
  await goTo(o.page, await idx(o.page, 'proof-table')); await settle(o.page);
  assert.equal(await o.page.evaluate(() => new Set([...document.querySelectorAll('[data-row]')].map((e) => e.dataset.row)).size), 7);
  const t = await o.page.evaluate(() => document.body.innerText);
  for (const s of ['Ruler Postulate', 'Isosceles Triangle Theorem', 'whole greater than its part', 'Substitution (steps 2 and 3)', 'Unequal Angles Theorem', 'Betweenness of Points Theorem', 'Substitution (steps 1, 5 and 6)']) assert.ok(t.includes(s), s);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('your turn: the tempting “8 + 2 > 5” gets its own explanation and a cross; the arcs miss by 1 cm', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="yes"]').click());
  const t = await capS(o.page);
  assert.match(t, /^8\+2>5istrue,buteverypairmustpass\.2\+5=7islessthan8/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  for (const s of ['KE=8cm', 'KN=2cm', 'EN=5cm']) assert.ok((await labelsText(o.page)).join('|').includes(s), s);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="no"]').click());
  assert.match(await capS(o.page), /^Right\.2\+5=7,lessthan8/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#83c167') || document.getElementById('hud').innerHTML.includes('rgb(131, 193, 103)')), 'a green check marks the right pick');
  await goTo(o.page, await idx(o.page, 'your-turn-why')); await settle(o.page);
  const lt = (await labelsText(o.page)).join('|');
  assert.ok(lt.includes('1cm') && lt.includes('2+5<8'), lt);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('angles: triangle RUM shows 50° + 30° = 80° < 100°', async () => {
  const o = await guessOn(LAPTOP, 'angles', (p) => p.locator('[data-opt="yes"]').click());
  assert.match(await capS(o.page), /^Notforangles/);
  const t = (await labelsText(o.page)).join('|');
  for (const s of ['50°', '30°', '100°', '50°+30°=80°<100°']) assert.ok(t.includes(s), `${s} in ${t}`);
  await o.ctx.close();
});

test('first-timer order, the confession, and no answer given before it is asked', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const chain = ['quote', 'frogs', 'two-jumps', 'eight', 'twelve', 'no-turn', 'swing-jump', 'turned', 'detour', 'theorem', 'proof-figure', 'bent', 'straighten',
    'swing', 'straight-path', 'join', 'isosceles', 'part', 'swap', 'which-side', 'done', 'proof-table', 'confess', 'other-two', 'your-turn', 'your-turn-why',
    'quick-test', 'angles', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, chain);
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g.confess.learn, /^I have to confess: the theorem says any two sides, but we proved it for only one pair/);
  assert.equal(ids.filter((id) => /I have to confess/.test(g[id].learn || '')).length, 1);
  assert.match(g['two-jumps'].learn, /distance from S is called d/);
  assert.match(g.theorem.learn, /\*Triangle Inequality Theorem\*/);
  // the turn is free in the guesses; the explore asks for what it reveals; the bound holds only with a triangle
  assert.match(g.eight.learn, /may turn any amount/);
  assert.match(g['swing-jump'].learn, /past straight up\. Can d go past 10 ft\?$/);
  assert.match(g['no-turn'].learn, /no triangle\.$/);
  // the construction is discovered, not announced: why the obvious route fails, the idea as a question, then the steps
  assert.match(g.bent.learn, /Unequal Angles Theorem.*not one side/);
  assert.match(g.straighten.learn, /\?$/);
  assert.match(g.join.learn, /AD faces the angle at C and AC faces the angle at D: we must compare those two angles/);
  // the lesson stays with the opening question: no smallest distance, no 2-to-10 band
  assert.doesNotMatch(JSON.stringify(ids.map((x) => g[x].learn)), /\b2 ft|d > 2|straight back/);
  assert.match(g.detour.learn, /opening quote calls this obvious even to an ass, a donkey\.$/);
  assert.doesNotMatch(g.detour.learn, /food/);
  // a postulate or theorem is named where it is used
  assert.match(g.swing.learn, /BD = BC \(Ruler Postulate\)/);
  assert.match(g.part.learn, /Betweenness of Rays Theorem/);
  // no answer before the live figure: the twelve feedback stops at straight on
  assert.doesNotMatch(JSON.stringify(g.twelve), /closer/);
  assert.doesNotMatch(g.isosceles.learn, /base angles/);
  assert.doesNotMatch(g.teaser.learn, /wherever/);
  const upTo = (id) => JSON.stringify(ids.slice(0, ids.indexOf(id) + 1).map((x) => g[x].learn));
  assert.doesNotMatch(upTo('eight'), /8 ft away|exactly 8 ft from the start\b(?!.*\?)/);
  assert.doesNotMatch(upTo('twelve'), /10 ft|4 \+ 6/);
  assert.doesNotMatch(upTo('which-side'), /AD > AC|AD is longer/);
  assert.doesNotMatch(upTo('your-turn'), /2 \+ 5|1 cm/);
  assert.doesNotMatch(upTo('angles'), /80°|100°/);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['Triangle Inequality Theorem: in any triangle, any two sides together are longer than the third side.', 'shorter than any path that bends', 'the two shortest add up to more than the longest', 'lie flat on one line', 'it fails for angles']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the hook is resolved: d < 4 + 6 becomes d < 10, with the jump at 8 ft and 12 on the tape', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve')); await settle(page);
  const t = await labelsText(page);
  assert.ok(t.includes('d<10') && t.includes('d=8ft') && t.includes('12') && !t.includes('d<4+6'), t.join('|'));
  assert.match(await capS(page), /8ftfits,12ftnever,and10ftonlystraighton\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('straight on, d drops below the tape with its name centered under it; the laptop frames the jumps in the middle', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const where = () => page.evaluate(() => {
    const r = window.scene.svg.getBoundingClientRect(), s = (w) => window.scene.cam.toScreen(w);
    const d = [...document.querySelectorAll('.lbl')].find((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, '') === 'd'; });
    const b = d.getBoundingClientRect();
    return { dx: b.left + b.width / 2 - r.left, dy: b.top + b.height / 2 - r.top, x5: s([5, 0])[0], y0: s([0, 0])[1], xS: s([0, 0])[0], xF: s([8.6, 3.86])[0], w: r.width };
  });
  await goTo(page, await idx(page, 'two-jumps')); await settle(page);
  let p = await where();
  const mid = (p.xS + p.xF) / 2;
  assert.ok(Math.abs(mid - p.w / 2) < 0.08 * p.w, `the jumps sit near the middle (${mid} of ${p.w})`);
  await goTo(page, await idx(page, 'no-turn')); await settle(page);
  p = await where();
  assert.ok(p.dy > p.y0 + 40, `d's name sits under the tape's numbers (${p.dy} vs the tape at ${p.y0})`);
  assert.ok(Math.abs(p.dx - p.x5) < 6, `d's name is centered under S to F (${p.dx} vs ${p.x5})`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone the top view frames the jumps alone until the tape comes in, then widens to show 12 on the tape', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const span = () => page.evaluate(() => { const c = window.scene.cam, r = window.scene.svg.getBoundingClientRect(); return [c.toScreen([0, 0])[0], c.toScreen([12, 0])[0], r.width, c.s]; });
  await goTo(page, await idx(page, 'two-jumps')); await settle(page);
  const s1 = (await span())[3];
  await goTo(page, await idx(page, 'no-turn')); await settle(page);
  const [x0, x12b, w2, s2] = await span();
  assert.ok(x0 > 0 && x12b < w2, `the tape from 0 to 12 is on screen (${x0}, ${x12b} of ${w2})`);
  assert.ok(s1 > 1.2 * s2, `the jumps alone are framed larger (${s1} vs ${s2})`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
