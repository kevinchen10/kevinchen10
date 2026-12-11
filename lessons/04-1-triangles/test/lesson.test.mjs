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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l1-')), '04-1-triangles'); // the quote is looked up by folder name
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const shown = (page) => page.evaluate(() => document.body.innerText);
async function drag(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => [window.scene.cam.toScreen(p), window.scene.cam.toScreen(q)], [from, to]);
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await page.mouse.move(b[0], b[1], { steps: 4 });
  await page.mouse.up();
}
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(200);
}
async function tapParts(page, ids) { for (const id of ids) { await page.locator(`[data-part="${id}"]`).first().click(); await page.waitForTimeout(100); } }
const NEED2 = []; // no guess beat asks for two parts any more

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 39);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'solid');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Triangles');
  assert.equal(await page.title(), 'Triangles');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide))), re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await shown(page), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line at 1093 px (two on a phone)', async () => {
  for (const [vp, limit] of [[LAPTOP, 1], [PHONE, 2]]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i); await settle(page);
      assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
      assert.ok((await text(page, '#direction')).length > 0);
      assert.ok((await lines(page, '#direction')) <= limit, `beat ${i} direction wraps at ${vp.width}`);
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
        // every wrong answer gets its own caption: try each option, or a wrong part
        const opts = await page.$$eval('[data-opt]', (els) => els.map((e) => e.dataset.opt));
        const parts = await page.$$eval('[data-part]', (els) => [...new Set(els.map((e) => e.dataset.part))]);
        const tries = opts.length ? opts.map((o) => async (p) => p.locator(`[data-opt="${o}"]`).first().click())
          : (NEED2.includes(id) ? [[parts[0], parts[1]], [parts[1], parts[2]], [parts[0], parts[2]]] : parts.map((x) => [x])).map((ps) => (p) => tapParts(p, ps));
        for (let k = 0; k < tries.length; k++) {
          if (k > 0) { await goTo(page, i); await settle(page); await page.waitForTimeout(150); }
          await tries[k](page);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after try ${k}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the side opposite ∠A: each wrong side gets its own reason, BC gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'opp-guess');
  for (const [part, re] of [['AB', /AB.*starts at A/], ['CA', /CA.*ends at A/], ['BC', /Yes: .*BC.* does not touch A/]]) {
    await goTo(page, i); await settle(page);
    assert.equal(await nextLocked(page), true);
    await tapParts(page, [part]);
    assert.equal(await nextLocked(page), false);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
  }
  await ctx.close();
});

test('the lesson\'s own numbers: △ABC 6.5, 4.9, 5.6; △FEB 43.5°, 20.8°, 115.7°; the three recipes', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'scalene')); await settle(page); await page.waitForTimeout(200);
  let t = await shown(page);
  for (const s of ['6.5', '4.9', '5.6']) assert.ok(t.includes(s), `shows ${s}`);
  await goTo(page, await idx(page, 'kind-guess')); await settle(page); await page.waitForTimeout(200);
  t = await shown(page);
  for (const s of ['43.5', '20.8', '115.7']) assert.ok(t.includes(s), `shows ${s}`);
  await goTo(page, await idx(page, 'recipes')); await settle(page); await page.waitForTimeout(200);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['△OCT', '△NOV', '△DEC', '∡O=60', '∡T=95', 'OT=3cm', 'NV=3cm', 'VO=3cm', '∡D=95', 'DC=3cm', '∡C=60']) assert.ok(t.includes(s), `shows ${s}`);
  await goTo(page, await idx(page, 'two-words')); await settle(page); await page.waitForTimeout(200);
  t = await shown(page);
  for (const s of ['2.8', '5.3']) assert.ok(t.includes(s), `two-words shows △FEB's side ${s}`);
  await goTo(page, await idx(page, 'kind-guess')); await settle(page);
  await page.locator('[data-opt="acute"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /acute needs every angle acute/);
  await ctx.close();
});

test('your turn: the tempting △OCT and △NOV gets its own explanation and a cross, then the next step lays △NOV on △OCT', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="oct-nov"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /share a 60° angle and a 3 cm side/);
  assert.match(t, /third part/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  // the question how to check a match, then the tracing of △DEC, then the step that lays △NOV on △OCT explains the
  // tempting pick in its own words
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids.slice(i + 1, i + 4), ['how-check', 'trace', 'your-turn-why']);
  for (let k = 1; k <= 3; k++) {
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction((x) => +document.body.dataset.beat === x, i + k);
    await settle(page);
  }
  assert.match(await text(page, '#caption'), /third part is a 95° angle; △NOV.s is another 3 cm side/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="oct-dec"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes\. Each has a 3 cm side with a 60° angle at one end and a 95° angle at the other/);
  await b.ctx.close();
});

test('the explore: an all-acute drag finds nothing; an obtuse angle, then a right angle, unlock Continue', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'explore-angles'));
  assert.equal(await settle(page), 'exploring');
  await drag(page, [0.8, 2.6], [0.5, 3.5]);
  await page.waitForTimeout(200);
  assert.equal(await nextLocked(page), true);
  assert.match(await shown(page), /Found 0 of 2/);
  await drag(page, [0.5, 3.5], [-3.5, 1.2]);
  await page.waitForTimeout(200);
  assert.match(await shown(page), /Found 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await drag(page, [-3.5, 1.2], [-2.9, 2.5]); // snaps onto the right angle at A
  await page.waitForTimeout(200);
  assert.match(await shown(page), /Found 2 of 2/);
  assert.match(await shown(page), /\b90\s*[°∘]/);
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order and the confession: isosceles is first said as two, then corrected to at least two', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('sides', 'opp-guess'); before('opposite', 'opp-guess'); before('included-angle', 'any-shape'); before('isosceles', 'iso-guess');
  before('iso-guess', 'confess'); before('side-defs', 'rev-guess'); before('angle-kinds', 'explore-angles');
  // △FEB is named by its angles as a guess, before the definitions reveal why
  before('explore-angles', 'kind-guess'); before('kind-guess', 'angle-defs'); before('acute-all', 'two-words');
  before('pairs', 'any-shape'); before('how-check', 'trace'); before('recipes', 'your-turn');
  // one practice beat only: the your-turn on the three recipes
  assert.deepEqual(ids.filter((x) => /^(feb|feb-opp|jan|may)$/.test(x)), []);
  assert.equal(ids.filter((x) => /your-turn$/.test(x)).length, 1);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g.confess.learn, /^I have to confess/);
  assert.match(g.confess.learn, /at least\* two/);
  const all = JSON.stringify(Object.values(g));
  assert.equal((all.match(/I have to confess/g) || []).length, 1);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  await goTo(page, ids.indexOf('confess')); await settle(page); await page.waitForTimeout(200);
  assert.match((await shown(page)).replace(/\s+/g, ' '), /at least/);
  await ctx.close();
});

test('a takeaway beat states the parts and the names on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = (await shown(page)).replace(/\s+/g, ' ');
  assert.match(t, /six parts: three sides and three angles/);
  assert.match(t, /scalene \(no equal sides\), isosceles \(at least two\) or equilateral/);
  assert.match(t, /acute \(every angle acute\), right \(one right angle\) or obtuse \(one obtuse angle\)/);
  assert.equal(await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'teaser').guide.teach), 'Next: Congruent Polygons');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('review fixes: the small triangles are named, your turn keeps its cue, and on a phone △NOV on △OCT is shown large', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'side-defs')); await settle(page); await page.waitForTimeout(200);
  const t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['△ABC', '△DEF', '△GHI']) assert.ok(t.includes(s), `side-defs names ${s}`);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g['your-turn'].learn, /^Your turn: /);
  assert.match(g['your-turn'].learn, /“No two match” below, then the › arrow/);
  assert.doesNotMatch(g['your-turn'].learn, /^Your turn\. Two of these/);
  assert.match(g['angle-defs'].learn, /every angle is acute/);
  assert.deepEqual(errors, []);
  await ctx.close();
  const p = await open(PHONE, '?mode=learn');
  const scaleAt = async (id) => { await goTo(p.page, await idx(p.page, id)); await settle(p.page); await p.page.waitForTimeout(200); return p.page.evaluate(() => window.scene.cam.s); };
  const sTurn = await scaleAt('your-turn');
  // the tracing of △DEC lands on △OCT close up, too
  for (const id of ['how-check', 'trace']) { const sx = await scaleAt(id); assert.ok(sx > 1.6 * sTurn, `${id} grows the figures on a phone: ${sTurn} -> ${sx}`); }
  const sWhy = await scaleAt('your-turn-why');
  assert.equal(await p.page.locator('[data-opt]:visible').count(), 0, 'the option boxes are gone on a phone in your-turn-why');
  assert.ok(sWhy > 1.6 * sTurn, `the figures grow on a phone: ${sTurn} -> ${sWhy}`);
  const sParts = await scaleAt('three-parts');
  assert.ok(Math.abs(sParts - sTurn) / sTurn < 0.2, 'three-parts shows the whole row again');
  assert.deepEqual(p.errors, []);
  await p.ctx.close();
});

test('caption colors follow the figure: a lit part is named in its color, never more than three per caption', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  // the tinted tokens of a beat's caption and direction, with the tints in force at that beat
  const tinted = () => page.evaluate(() => {
    const list = window.player.tintList(), b = window.LESSON.beats[window.player.i];
    const out = {};
    for (const key of ['learn', 'teach']) {
      const src = (b.guide && b.guide[key]) || '', got = new Set();
      src.replace(/\$([^$]+)\$/g, (m, tex) => { for (const x of window.P.tint.tex(tex, list).matchAll(/\\textcolor\{([^}]*)\}\{([^}]*)\}/g)) got.add(`${x[2]} ${x[1]}`); return ''; });
      const html = window.P.tint.captionHTML(src.replace(/\$[^$]+\$/g, ' '), list);
      // the caption wraps each word on its own, so a tinted phrase ("3 cm") comes as neighboring tinted words: join them
      let prev = null;
      for (const x of html.matchAll(/<span class="tint" style="color:([^"]*)">([^<]*)<\/span>/g)) {
        const gap = prev ? html.slice(prev.end, x.index).replace(/<[^>]*>/g, '') : null;
        if (prev && prev.color === x[1] && /^\s+$/.test(gap)) prev.text += ' ' + x[2];
        else { if (prev) got.add(`${prev.text} ${prev.color}`); prev = { text: x[2], color: x[1] }; }
        prev.end = x.index + x[0].length;
      }
      if (prev) got.add(`${prev.text} ${prev.color}`);
      out[key] = [...got].sort();
    }
    return out;
  });
  const teal = '#5cd0b3', violet = '#8c93f5', pink = '#ee8fc6', gold = '#f0ac5f';
  const expect = {
    'included-side': [`AB ${violet}`, `∠A ${teal}`, `∠B ${teal}`],
    'included-angle': [`AB ${violet}`, `CA ${violet}`, `∠A ${teal}`],
    opposite: [`AB ${violet}`, `∠C ${teal}`],
    'opp-guess': [`∠A ${teal}`],
    'any-shape': [`BC ${violet}`, `∠A ${teal}`],
    scalene: [],
    legs: [`DE ${gold}`, `EF ${gold}`],
    'right-parts': [`MA ${pink}`, `MY ${violet}`, `YA ${violet}`],
    'your-turn-why': [`3 cm ${gold}`, `60° ${teal}`],
  };
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    const t = await tinted();
    for (const key of ['learn', 'teach']) assert.ok(t[key].length <= 3, `${ids[i]} ${key} tints ${t[key].join(', ')}`);
    if (expect[ids[i]]) assert.deepEqual(t.learn, expect[ids[i]].sort(), ids[i]);
  }
  // the recipes' feedback names all three quantities in their card colors
  const yt = await page.evaluate(() => window.P.tint.captionHTML('a 3 cm side with a 60° angle at one end and a 95° angle', window.player.tintList()));
  for (const c of ['#f0ac5f', '#5cd0b3', '#c08ce8']) assert.ok(yt.includes(`color:${c}`), `the your-turn feedback shows ${c}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
