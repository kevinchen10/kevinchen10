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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch5l3-')), '05-3-triangle-side-and-angle-inequalities'); // the quote is looked up by folder name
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
const plain = (s) => s.replace(/\u00a0/g, ' ').replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+ ?/g, '').replace(/[{}]/g, '');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// make any guess at all on the current beat
async function anyGuess(page) {
  await page.locator('[data-opt]').first().click();
}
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


const N = 38;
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
  assert.equal(beats[1].id, 'portrait');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Triangle Side and Angle Inequalities');
  assert.equal(await page.title(), 'Triangle Side and Angle Inequalities');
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
  const PICKS = { 'centered-angles': ['gt', 'eq', 'lt'], 'near-angles': ['a', 'b', 'eq'], 'exterior-guess': ['ext', 'rem', 'neither'], 'less-case': ['lt', 'eq', 'gt'], 'your-turn': ['ru', 'um', 'rm'] };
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

test('the portrait from above: EA = EB = 5 and 53° each when centered; 5.8 and 2.3, 22° and 75° near B', async () => {
  let o = await guessOn(LAPTOP, 'centered-angles', (p) => p.locator('[data-opt="eq"]').click());
  let t = (await labelsText(o.page)).join('|');
  for (const s of ['EA=5', 'EB=5', '∡A=53°', '∡B=53°']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.match(await capS(o.page), /IsoscelesTriangleTheorem/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'near-angles', (p) => p.locator('[data-opt="a"]').click());
  t = (await labelsText(o.page)).join('|');
  for (const s of ['EA=5.8', 'EB=2.3', '∡A=22°', '∡B=75°']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.match(await capS(o.page), /thesmallone/);
  assert.match(await capS(o.page), /oppositethelongerside,EA/);
  await o.ctx.close();
});

test('moving the eye: Continue stays locked until the eye has been near A and near B', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-eye'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2.4, -2.2], [-2.4, -2.2]);
  assert.match(await page.evaluate(() => document.body.innerText), /places tried: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  let t = (await labelsText(page)).join('|');
  assert.ok(t.includes('EA=2.3') && t.includes('EB=5.8'), t);
  await dragWorld(page, [-2.4, -2.2], [2.4, -2.2]);
  assert.match(await page.evaluate(() => document.body.innerText), /places tried: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await capS(page), /thelongersidefacesthelargerangle/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: ∠2 is an exterior angle of △ADB, and a seven-step table', async () => {
  let o = await guessOn(LAPTOP, 'exterior-guess', (p) => p.locator('[data-opt="rem"]').click());
  assert.match(await capS(o.page), /∠2isn’tinside△ADB/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'exterior-guess', (p) => p.locator('[data-opt="ext"]').click());
  assert.match(await capS(o.page), /ExteriorAngleTheoremgives∡2>∡B/);
  await goTo(o.page, await idx(o.page, 'proof-table')); await settle(o.page);
  assert.equal(await o.page.evaluate(() => new Set([...document.querySelectorAll('[data-row]')].map((e) => e.dataset.row)).size), 7);
  const t = await o.page.evaluate(() => document.body.innerText);
  for (const s of ['Ruler Postulate', 'Isosceles Triangle Theorem', 'Betweenness of Rays Theorem', 'Whole greater than its part', 'Substitution (steps 2 and 4)', 'Exterior Angle Theorem', 'Transitive property (steps 5 and 6)']) assert.ok(t.includes(s), s);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the converse: BC < AC would give ∡CAB < ∡B; picking the given gets its own explanation', async () => {
  let o = await guessOn(LAPTOP, 'less-case', (p) => p.locator('[data-opt="gt"]').click());
  assert.match(await capS(o.page), /That’swhatweweregiven,notwhatfollows/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'less-case', (p) => p.locator('[data-opt="lt"]').click());
  assert.match(await capS(o.page), /Anothercontradiction/);
  await o.ctx.close();
});

test('your turn: the tempting RM gets its own explanation and a cross; RU a check', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="rm"]').click());
  const t = await capS(o.page);
  assert.match(t, /∠Misthelargest,butRMtouchesM:itisn’toppositeit/);
  assert.match(t, /RU,thelongest/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  assert.ok((await labelsText(o.page)).some((s) => s.includes('∡R=50°') && s.includes('∡U=30°') && s.includes('∡M=100°')));
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="ru"]').click());
  assert.match(await capS(o.page), /Right\.∠Misthelargestangle/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#83c167') || document.getElementById('hud').innerHTML.includes('rgb(131, 193, 103)')), 'a green check marks the right pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="um"]').click());
  assert.match(await capS(o.page), /UMtouchesM/);
  await o.ctx.close();
});

test('first-timer order: each thing is shown before it is named or asked about', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  const chain = ['portrait', 'edge', 'overhead', 'sight-lines', 'opposite', 'centered', 'centered-angles', 'near-edge', 'near-angles', 'drag-eye', 'pattern', 'theorem',
    'proof-figure', 'goal', 'need', 'idea', 'swing', 'isosceles', 'part', 'swap', 'exterior-guess', 'chain', 'proof-table', 'converse', 'confess', 'converse-idea', 'three-cases',
    'suppose', 'equal-case', 'less-case', 'only-one', 'your-turn', 'your-turn-why',
    'resolve', 'resolve-view', 'takeaway', 'teaser'];
  for (let i = 1; i < chain.length; i++) before(chain[i - 1], chain[i]);
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(plain(g.confess.learn), /^I have to confess: I called the converse true without proving it/);
  // new words are defined where they first appear
  assert.match(g.opposite.learn, /The side \*opposite\* an angle doesn’t touch its corner; its name is the other two letters/);
  assert.match(g.centered.learn, /two equal sides is called \*isosceles\*/);
  assert.match(g.converse.learn, /Swap the if and then parts to get its \*converse\*/);
  // the answers are not given before they are asked
  const upTo = (id) => page.evaluate((x) => { const bs = window.LESSON.beats; const k = bs.findIndex((b) => b.id === x); return JSON.stringify(bs.slice(0, k + 1).map((b) => b.guide.learn)); }, id);
  assert.doesNotMatch(await upTo('centered-angles'), /53|Isosceles Triangle/);
  assert.doesNotMatch(await upTo('near-angles'), /75|22°|larger angle|bigger angle/);
  assert.doesNotMatch(await upTo('your-turn').then((s) => s.replace(/Which side must be the longest\?.*$/, '')), /RU is|RU, the/);
  await ctx.close();
});

test('a takeaway beat states the theorems on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve-view');
  assert.equal(ids[i - 2], 'resolve');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['doesn’t touch its corner', 'Unequal Sides Theorem: if two sides of a triangle are unequal, the larger angle is opposite the longer side.', 'Unequal Angles Theorem: if two angles of a triangle are unequal, the longer side is opposite the larger angle.', 'the longest side faces the largest angle', 'Isosceles Triangle Theorem']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the indirect proof states its goal and its assumption; the letter rule comes with the first opposite sides; RUM is obtuse', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(plain(g['three-cases'].learn), /Prove BC > AC\. By the three possibilities property, exactly one of these is true/);
  assert.match(g['converse-idea'].learn, /only goes from sides to angles/);
  assert.match(g.portrait.learn, /^A stand-in for a famous portrait/);
  assert.match(plain(g.suppose.learn), /^Suppose BC > AC is false\. Then BC = AC or BC < AC/);
  assert.match(g.suppose.ask, /assumption/);
  assert.match(g['only-one'].learn, /Suppose the opposite, reach a contradiction: an \*indirect proof\*/);
  assert.match(g.opposite.teach, /EB: no A in its name/);
  assert.match(g['your-turn-why'].learn, /RUM is an obtuse triangle/);
  await goTo(page, await idx(page, 'three-cases')); await settle(page);
  await page.waitForTimeout(300);
  const t = (await labelsText(page)).join('|');
  for (const s of ['Given:∡CAB>∡B', 'Prove:BC>AC', 'BC>AC', 'BC=AC', 'BC<AC']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone the three case notes do not overlap, and the RUM angles are a readable size', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'three-cases')); await settle(page);
  await page.waitForTimeout(300);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => {
    const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
    const r = e.getBoundingClientRect(); return { t: c.textContent.replace(/\s/g, ''), x0: r.left, x1: r.right };
  }).filter((b) => /^BC[<=>]AC$/.test(b.t)));
  assert.equal(boxes.length, 3, JSON.stringify(boxes));
  boxes.sort((a, b) => a.x0 - b.x0);
  for (let i = 1; i < 3; i++) assert.ok(boxes[i].x0 >= boxes[i - 1].x1 + 4, `case notes overlap: ${JSON.stringify(boxes)}`);
  await goTo(page, await idx(page, 'your-turn')); await settle(page);
  await page.waitForTimeout(300);
  const h = await page.evaluate(() => {
    const e = [...document.querySelectorAll('.lbl')].find((x) => x.textContent.includes('100'));
    return e ? parseFloat(getComputedStyle(e).fontSize) : 0;
  });
  assert.ok(h >= 15.5, `the RUM angles are ${h} px on a phone`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof line is rewritten in place (∡CAB > ∡1, > ∡2, > ∡B), and the captions carry the figure colors', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return (await labelsText(page)).join('|'); };
  let t = await at('part');
  assert.ok(t.includes('∡CAB>∡1') && !t.includes('∡CAB=∡1+∡3'), t);
  t = await at('swap');
  assert.ok(t.includes('∡CAB>∡2') && !t.includes('∡CAB>∡1'), t);
  t = await at('chain');
  assert.ok(t.includes('Prove:∡CAB>∡B') && t.split('|').includes('∡CAB>∡B') && !t.split('|').includes('∡CAB>∡2'), t);
  const cap = () => page.evaluate(() => document.querySelector('#caption').innerHTML.toLowerCase());
  const has = (h, hex, rgb) => h.includes(hex) || h.includes(rgb);
  await at('proof-figure');
  let h = await cap();
  assert.ok(has(h, '#f0ac5f', 'rgb(240, 172, 95)') && has(h, '#8c93f5', 'rgb(140, 147, 245)'), 'BC gold and AC periwinkle in the words');
  await at('goal');
  h = await cap();
  assert.ok(has(h, '#5cd0b3', 'rgb(92, 208, 179)') && has(h, '#ee8fc6', 'rgb(238, 143, 198)'), '∠CAB teal and ∠B pink in the words');
  // near edge B the arcs are gray until the guess, so the question names the angles in white
  await goTo(page, await idx(page, 'near-angles')); await settle(page);
  h = await cap();
  assert.ok(!has(h, '#ee8fc6', 'rgb(238, 143, 198)') && !has(h, '#5cd0b3', 'rgb(92, 208, 179)'), 'the gray angles are not colored before the guess');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the construction is motivated before it is built, and the teaser asks the next lesson’s own question', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g.need.learn, /the Isosceles Triangle Theorem, works only with two equal sides/);
  assert.match(g.idea.learn, /\?/);
  assert.doesNotMatch(g.idea.learn + g.need.learn, /compass|\bD\b/);
  assert.match(g.swing.learn, /^Copy CA onto the longer side/);
  await goTo(page, await idx(page, 'need')); await settle(page);
  assert.match(await page.evaluate(() => document.body.innerText), /Isosceles Triangle Theorem: equal sides face equal angles/);
  assert.match(plain(g.teaser.learn), /8 feet from where it started\? 12 feet\?/);
  assert.doesNotMatch(g.teaser.learn, /10 feet/);
  assert.doesNotMatch(g.teaser.answer, /\b2 feet/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
