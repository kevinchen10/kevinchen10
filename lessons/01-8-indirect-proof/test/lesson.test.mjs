import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const buildScript = join(here, '..', 'shared', 'build.mjs');
// build the lesson in a temp folder (no teacher's guide: that is built and tested elsewhere)
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'indirect-')), '01-8-indirect-proof'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const IDS = ['quote', 'doors', 'signs', 'rule', 'lamps', 'door-guess', 'try-rooms', 'sign-b', 'sign-a', 'need', 'idea', 'suppose', 'then', 'contradict', 'conclude', 'indirect', 'reductio',
  'doors-if', 'letters', 'direct', 'pattern', 'doors-ab', 'so-b', 'confess', 'tailor', 'tailor-joke', 'parts', 'assume', 'tailor-stop',
  'game', 'scoring', 'your-turn', 'suppose-18', 'need-11', 'eleven', 'packers', 'check-scores', 'resolve', 'resolve-guess', 'takeaway', 'teaser', 'teaser-ask'];
const RIGHT = { 'door-guess': 'B', 'your-turn': 'packers' };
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
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i); // never return the promise: a guess beat waits
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 25000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, box) => page.evaluate((b) => {
  const c = document.querySelector(`#${b} .cap`); if (!c) return 0;
  return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.getElementById(b)).lineHeight));
}, box);
async function guess(page, id, draft) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.equal(await nextLocked(page), true, `${id}: Continue starts locked`);
  await page.evaluate((d) => window.player.gate.widget.setDraft(d), draft);
  assert.equal(await nextLocked(page), false, `${id}: Continue opens after a guess`);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 40000 });
  await page.waitForTimeout(500);
}
const strokes = (page) => page.evaluate(() => [...document.querySelectorAll('#stage path, #stage circle')].map((e) => (e.getAttribute('stroke') || '').toLowerCase()));
const hudText = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.trim()).filter(Boolean));
const squash = (t) => String(t).replace(/\s+/g, '');
// tinted pieces in the subtitle: a run of tinted words in one color is one piece; each colored part of a formula is one piece
const tinted = (page) => page.evaluate(() => {
  const words = [...document.querySelectorAll('#caption .w')];
  let n = 0, run = null;
  const colors = [];
  for (const w of words) {
    const tex = [...w.querySelectorAll('.katex-html [style*="color"]')].filter((e) => !e.parentElement.closest('.katex-html [style*="color"]'));
    const t = w.querySelector('.tint');
    if (tex.length) { n += tex.length; colors.push(...tex.map((e) => e.style.color)); run = null; }
    else if (t) { if (run !== t.style.color) { n++; colors.push(t.style.color); } run = t.style.color; }
    else run = null;
  }
  return { n, colors };
});

test('the lesson is named Indirect Proof and starts with a mathematician’s quote', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Indirect Proof');
  assert.equal(await page.title(), 'Indirect Proof');
  assert.deepEqual(await page.evaluate(() => window.LESSON.beats.map((b) => b.id)), IDS);
  await page.waitForTimeout(6500);
  const t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /Reductio ad absurdum/);
  assert.match(t, /Hardy/);
  await ctx.close();
});

test('every beat has a full guide: learn, teach, ask, answer', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), 'duplicate id ' + b.id); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.length <= 135, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const bad = /\x6aacobs|\x68arold|exercise \d/i;
  for (const mode of ['learn', 'teach']) {
    const p = await open(LAPTOP, `?mode=${mode}`);
    const n = await p.page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(p.page, i); await settle(p.page); await p.page.waitForTimeout(100);
      assert.doesNotMatch(await p.page.evaluate(() => document.body.innerText), bad, `beat ${i} in ${mode} mode`);
    }
    const all = await p.page.evaluate(() => window.LESSON.beats.flatMap((b) => Object.values(b.guide)).concat(document.title));
    for (const s of all) assert.doesNotMatch(String(s), bad);
    await p.ctx.close();
  }
  const src = ['lesson.js', 'figures.js', 'guide.js', 'puzzles.js'].map((f) => readFileSync(join(here, 'src', f), 'utf8')).join('') + readFileSync(join(here, 'lesson.config.json'), 'utf8');
  assert.doesNotMatch(src, /\x6aacobs|\x68arold/i);
});

test('teaching mode never shows a subtitle, and every beat shows a one-line direction', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    assert.equal(await page.evaluate(() => document.getElementById('caption').textContent.trim()), '', `beat ${i} shows subtitle text in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0, `beat ${i} has no direction`);
    assert.ok((await lines(page, 'direction')) <= 1, `beat ${i} direction wraps at 1093 px`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every reveal', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, 'caption')) <= limit, `${id} at ${vp.width}: ${await lines(page, 'caption')} lines`);
      const t = await tinted(page);
      assert.ok(t.n <= 3, `${id}: ${t.n} tinted pieces in one caption (a rainbow)`);
      assert.ok(!t.colors.some((c) => /131, 193, 103|252, 98, 85/.test(c)), `${id}: a caption tint uses green or red`);
      if (RIGHT[id]) {
        await page.evaluate((d) => window.player.gate.widget.setDraft(d), RIGHT[id]);
        await page.evaluate(() => document.getElementById('next').click());
        await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 40000 });
        await page.waitForTimeout(200);
        assert.ok((await lines(page, 'caption')) <= limit, `${id} at ${vp.width}: ${await lines(page, 'caption')} lines after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('every after-reveal caption fits for each wrong answer', async () => {
  const cases = [['door-guess', 'A'], ['your-turn', 'bears']];
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const [id, d] of cases) {
      const { ctx, page } = await open(vp, '?mode=learn');
      await guess(page, id, d);
      const n = await lines(page, 'caption');
      assert.ok(n <= limit, `${id} ${d} at ${vp.width}: ${n} lines: ${await text(page, '#caption')}`);
      await ctx.close();
    }
  }
});

test('the doors: lamps start unknown; tapping A shows both signs true and a zigzag, tapping B shows one true', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'try-rooms'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 25000 });
  assert.equal(await nextLocked(page), true);
  const lamps = () => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.trim()).filter((t) => ['true', 'false', '?'].includes(t)));
  assert.deepEqual((await lamps()).sort(), ['?', '?']);
  await page.click('[data-door="A"]');
  await page.waitForTimeout(1800);
  assert.deepEqual(await lamps(), ['true', 'true']);
  assert.ok((await hudText(page)).includes('Both true: breaks the rule.'));
  assert.equal(await nextLocked(page), true, 'one door tried is not enough');
  await page.click('[data-door="B"]');
  await page.waitForTimeout(1800);
  assert.deepEqual(await lamps(), ['false', 'true']);
  assert.ok((await hudText(page)).includes('One true, one false: fits.'));
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /Only B fits/);
  await ctx.close();
});

test('the scene is built one piece at a time: signs, then the rule, then the lamps', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return hudText(page); };
  let t = await at('signs');
  assert.ok(t.some((x) => x.includes('a lady is in this room')), 'the signs are up');
  assert.ok(!t.includes('One sign is true. The other is false.'), 'the rule waits for its own step');
  assert.ok(!t.includes('?'), 'the lamps wait for their own step');
  t = await at('rule');
  assert.ok(t.includes('One sign is true. The other is false.'));
  assert.ok(!t.includes('?'));
  t = await at('lamps');
  assert.deepEqual(t.filter((x) => x === '?'), ['?', '?']);
  await ctx.close();
});

test('the reasons: sign B is true wherever the lady is; the lady behind A makes both signs true', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const lamps = () => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.trim()).filter((t) => ['true', 'false', '?'].includes(t)));
  await goTo(page, await idx(page, 'sign-b'));
  await settle(page); await page.waitForTimeout(500);
  assert.deepEqual(await lamps(), ['?', 'true']);
  await goTo(page, await idx(page, 'sign-a'));
  await settle(page); await page.waitForTimeout(500);
  assert.deepEqual(await lamps(), ['true', 'true']);
  assert.ok((await hudText(page)).includes('Both true: breaks the rule.'));
  await ctx.close();
});

test('the proof is written one link per step before it is named', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const boxes = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return squash(await page.evaluate(() => document.body.innerText)); };
  let t = await boxes('suppose');
  assert.ok(t.includes(squash('Suppose the lady is not in room B.')));
  assert.ok(!t.includes(squash('Then she is in room A.')), 'one link at a time');
  t = await boxes('then');
  assert.ok(t.includes(squash('Then both signs are true.')) && !t.includes(squash('This contradicts the rule')));
  t = await boxes('contradict');
  assert.ok(t.includes(squash('This contradicts the rule: one sign is false.')) && !t.includes(squash('So the lady is in room B.')));
  assert.match(await text(page, '#caption'), /contradiction/);
  t = await boxes('indirect');
  assert.match(await text(page, '#caption'), /indirect proof/);
  await ctx.close();
});

test('the proof chain: suppose is periwinkle and struck out, the contradiction is a zigzag, the conclusion gold', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'conclude'));
  await settle(page);
  await page.waitForTimeout(500);
  const s = await strokes(page);
  assert.ok(s.includes('#8c93f5'), 'periwinkle frame');
  assert.ok(s.includes('#f0ac5f'), 'gold frame');
  const t = squash(await page.evaluate(() => document.body.innerText));
  for (const x of ['Suppose the lady is not in room B.', 'Then she is in room A.', 'Then both signs are true.', 'This contradicts the rule: one sign is false.', 'So the lady is in room B.']) assert.ok(t.includes(squash(x)), x);
  await ctx.close();
});

test('tailor: a worked step with no tap; the then-part turns into the periwinkle supposition and the hypothesis stays', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'assume'));
  await settle(page);
  assert.equal(await page.evaluate(() => document.body.dataset.mode), 'done', 'no question to answer');
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt]').length), 0, 'no answer boxes');
  assert.match(await text(page, '#caption'), /flips the then-part/);
  await page.waitForTimeout(500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('Suppose the tailor does not sew the pants first.')) && t.includes(squash('The tailor still wants to make the coat last.')));
  const s = await strokes(page);
  assert.equal(s.filter((c) => /fc6255|83c167/i.test(c)).length, 0, 'no red cross or green check: nothing is judged');
  await ctx.close();
});

test('your turn: the tempting wrong answer (the Bears) gets its own explanation and a red cross', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await guess(page, 'your-turn', 'bears');
    const cap = await text(page, '#caption');
    assert.match(cap, /^Not quite\./);
    assert.match(cap, /Bears 18 needs 11 more after their 7/);
    await page.waitForTimeout(1500);
    const s = await strokes(page);
    assert.equal(s.filter((c) => /fc6255/i.test(c)).length, 1, 'one red cross beside the wrong pick');
    assert.equal(s.filter((c) => /83c167/i.test(c)).length, 0);
    assert.ok(s.some((c) => /ffff00/i.test(c)) && s.some((c) => /58c4dd/i.test(c)));
    await ctx.close();
  }
  const r = await open(LAPTOP, '?mode=learn');
  await guess(r.page, 'your-turn', 'packers');
  assert.match(await text(r.page, '#caption'), /^Right\./);
  await r.page.waitForTimeout(500);
  assert.equal((await strokes(r.page)).filter((c) => /83c167/i.test(c)).length, 1, 'one green check');
  await r.ctx.close();
});

test('the football proof: 7 + ? = 18 becomes ? = 18 − 7 = 11, the hops skip 11, then the contradiction and the filled board', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(400); return squash((await hudText(page)).join('|')); };
    let t = await at('suppose-18');
    assert.ok(t.includes(squash('Suppose the Bears scored 18.')));
    assert.ok(t.includes('7+?=18'), 'the supposition as an equation');
    assert.ok(!t.includes('11'), 'the 11 waits for its own step');
    t = await at('need-11');
    assert.ok(t.includes('?=18−7=11'), 'the 7 has crossed over');
    assert.ok(!t.includes('7+?=18'));
    await at('eleven');
    // filled dots: 0, 6, 7, 12, 13, 14; the dashed periwinkle ring at 11 stays hollow
    const dots = await page.evaluate(() => [...document.querySelectorAll('#stage circle')].map((c) => ({ fill: (c.getAttribute('fill') || c.style.fill || '').toLowerCase(), stroke: (c.getAttribute('stroke') || c.style.stroke || '').toLowerCase(), dash: c.getAttribute('stroke-dasharray') || c.style.strokeDasharray || '' })));
    assert.equal(dots.filter((d) => /#ffffff|rgb\(255, 255, 255\)/.test(d.fill)).length, 6, 'six totals reached');
    assert.equal(dots.filter((d) => /8c93f5|140, 147, 245/.test(d.stroke) && d.dash).length, 1, 'one dashed ring at 11');
    t = await at('packers');
    const all = squash((await hudText(page)).join(''));
    assert.ok(all.includes(squash('But 6s and 7s can’t make 11.')) && t.includes(squash('So the Packers scored 18.')));
    // the 11 of the contradiction line is periwinkle, as in the equation and on the strip
    const eleven = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() === '11').map((l) => getComputedStyle(l).color));
    assert.ok(eleven.length >= 2 && eleven.every((c) => /140, 147, 245/.test(c)), `every 11 is periwinkle: ${eleven}`);
    const h = await hudText(page);
    assert.ok(h.includes('13') && h.includes('18'), 'the scoreboard is filled in');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the hook comes back on the proof’s conclusion: no door opens, door B gets a blue frame, sign A gray and sign B white', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.ok((await hudText(page)).includes('So the lady is in room B.'), 'the proof’s own conclusion is on screen');
  assert.match(await text(page, '#caption'), /never says which door/);
  await goTo(page, await idx(page, 'resolve-guess'));
  await settle(page);
  await page.waitForTimeout(1500);
  const s = await strokes(page);
  assert.ok(s.includes('#58c4dd'), 'blue frame on the right door');
  assert.ok(s.some((c) => /ffff00/.test(c)), 'the learner’s door keeps its yellow frame');
  const lamps = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.trim()).filter((t) => ['true', 'false'].includes(t)));
  assert.deepEqual(lamps, ['false', 'true']);
  await ctx.close();
});

test('the takeaway states the three steps on screen, just before the teaser', async () => {
  const ids = IDS;
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1);
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  for (const x of ['Suppose the opposite of what you want to prove.', 'Reason step by step until you reach a contradiction: a clash with something you know.', 'So the supposition is false, and what you wanted is true.']) assert.ok(t.includes(squash(x)), x);
  await ctx.close();
});

test('the teaser names the next lesson in teaching mode only, and teases its opening without answering it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  assert.match(await text(page, '#direction'), /Next: A Deductive System\./);
  const learn = await open(LAPTOP, '?mode=learn');
  await goTo(learn.page, await idx(learn.page, 'teaser'));
  await settle(learn.page);
  const body = await learn.page.evaluate(() => document.body.innerText);
  assert.doesNotMatch(body, /A Deductive System/);
  assert.doesNotMatch(body, /sorprendere|meravigliare/, 'the next lesson’s own guess (the Italian dictionary) is not shown');
  const h = await hudText(learn.page);
  for (const w of ['ecology', 'cycle', 'circle', '?']) assert.ok(h.includes(w), `the trail shows ${w}`);
  assert.match(await text(learn.page, '#caption'), /Where does the trail of definitions end\?/);
  const g = await learn.page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  for (const id of ['teaser', 'teaser-ask']) assert.doesNotMatch(Object.values(g[id]).join(' '), /in circles|waits on the other/, `${id} leaves the question open`);
  await learn.ctx.close();
  await ctx.close();
});

test('a resize keeps the picture (replay is exact)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'packers'));
  await settle(page);
  await page.waitForTimeout(800);
  const before = (await hudText(page)).sort().join('|');
  assert.ok(before.includes('So the Packers scored 18.'));
  await page.setViewportSize({ width: 1280, height: 630 });
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  assert.equal((await hudText(page)).sort().join('|'), before);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every question beat says to press the arrow after tapping, and the blue frame is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  for (const id of ['door-guess', 'your-turn']) assert.match(g[id].learn, /arrow/, `${id} mentions the arrow`);
  for (const id of ['door-guess', 'your-turn']) assert.match(g[id].teach, /arrow/, `${id} direction mentions the arrow`);
  assert.match(g['resolve-guess'].learn, /blue frame/);
  assert.match(g['resolve-guess'].learn, /without opening a door/);
  // the learn line is what a right pick shows on screen
  await goTo(page, await idx(page, 'resolve-guess')); await settle(page);
  assert.equal(await text(page, '#caption'), g['resolve-guess'].learn.replace(/\*/g, ''));
  await ctx.close();
});

test('try-rooms: after one door the caption explains the zigzag and the tick and asks for the other door', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'try-rooms'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 25000 });
  await page.click('[data-door="B"]');
  await page.waitForTimeout(1800);
  const cap = await text(page, '#caption');
  assert.match(cap, /zigzag/); assert.match(cap, /tick/); assert.match(cap, /other door/);
  assert.equal(await nextLocked(page), true);
  await ctx.close();
});

test('the doors result is written as an if-then sentence before a and b appear', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'doors-if')); await settle(page); await page.waitForTimeout(300);
  let t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('If the king’s rule holds, then the lady is in room B.')));
  assert.ok(!t.includes(squash('= the if-part, the hypothesis')));
  await goTo(page, await idx(page, 'letters')); await settle(page); await page.waitForTimeout(300);
  t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('= the if-part, the hypothesis')) && t.includes(squash('= the then-part, the conclusion')));
  await ctx.close();
});

test('before the doors proof supposes anything, the lesson says a proof can only reason and asks how door A was ruled out', async () => {
  assert.ok(IDS.indexOf('need') < IDS.indexOf('idea') && IDS.indexOf('idea') === IDS.indexOf('suppose') - 1 && IDS.indexOf('sign-a') === IDS.indexOf('need') - 1);
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g.need.learn, /can’t peek/);
  assert.match(g.need.learn, /only reason from the two signs and the king’s rule/);
  assert.doesNotMatch(g.need.learn + g.need.ask + g.need.answer, /direct proof|which sign is false|nothing to start/);
  assert.match(g.suppose.learn, /the opposite/);
  assert.match(g.idea.learn, /How did we do that\?/);
  await goTo(page, await idx(page, 'idea')); await settle(page); await page.waitForTimeout(300);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(!t.includes(squash('Suppose the lady is not in room B.')), 'the idea beat does not give the supposition away');
  assert.deepEqual((await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.trim()).filter((x) => ['true', 'false', '?'].includes(x)))), ['?', '?'], 'the doors are shut again and the lamps unknown');
  // the supposition's words are periwinkle in the caption once its box is on screen
  await goTo(page, await idx(page, 'suppose')); await settle(page);
  assert.ok((await tinted(page)).colors.some((c) => /140, 147, 245/.test(c)), 'the supposition is tinted periwinkle');
  await ctx.close();
});

test('the tailor example says it stops after step 1, and the football check shows 13 and 18 can be made', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g['tailor-stop'].learn, /only step 1/);
  assert.doesNotMatch(g['tailor-stop'].learn, /drill/);
  assert.match(g['tailor-joke'].learn, /coat comes last/);
  assert.match(g["check-scores"].learn, /\(6 \+ 6\) = 18/);
  assert.match(g['scoring'].learn, /In this game/);
  await ctx.close();
});
