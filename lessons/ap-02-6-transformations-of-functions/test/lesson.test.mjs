// "Transformations of Functions" in the browser, on a laptop (1093 x 530, mouse) and a phone held sideways (844 x 390, touch):
// the beats and their guides, the explore and guess beats, the reveals' geometry, and a rebuilt beat's camera.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS } from '../../shared/test/helpers.mjs';
import { textClear } from './text-clear.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ap026l-')), 'ap-02-6-transformations-of-functions'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const BEATS = 24;
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q = '?mode=learn') {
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const caption = (page) => page.evaluate(() => document.getElementById('caption').textContent.replace(/[\s​⁠]+/g, ' ').trim());
const camOf = (page) => page.evaluate(() => { const c = window.scene.cam; return { cx: c.cx, cy: c.cy, s: c.s }; });
async function at(vp, id) {
  const o = await open(vp);
  await goTo(o.page, await idx(o.page, id));
  await settle(o.page);
  return o;
}
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
// the screen points of the curves drawn in one color, from their paths
const curvePts = (page, color) => page.evaluate((c) => [...document.querySelectorAll('[data-ap="curve"]')]
  .filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c.toLowerCase() && +(e.getAttribute('opacity') ?? 1) > 0)
  .flatMap((e) => { const n = (e.getAttribute('d') || '').match(/-?\d*\.?\d+(e-?\d+)?/g) || []; const out = []; for (let i = 0; i + 1 < n.length; i += 2) out.push([+n[i], +n[i + 1]]); return out; }), color);

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP);
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats[0].id, 'quote');
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `two beats are called ${b.id}`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d/i);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Transformations of Functions');
  assert.equal(await page.title(), 'Transformations of Functions');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "up" keeps Continue locked until the copy has been up 2 and down 1`, async () => {
    const { ctx, page, errors } = await at(vp, 'up');
    assert.equal(await nextLocked(page), true);
    assert.match(await page.evaluate(() => document.body.innerText), /○ up 2\s+○ down 1/);
    await dragWorld(page, [0, 0], [0, 2]);
    assert.equal(await nextLocked(page), true, 'one target is not enough');
    assert.match(await page.evaluate(() => document.body.innerText), /● up 2\s+○ down 1/);
    await dragWorld(page, [0, 2], [0, -1]);
    assert.equal(await nextLocked(page), false);
    assert.match(await page.evaluate(() => document.body.innerText), /● up 2\s+● down 1/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`${name}: on "right-reveal" the blue copy's vertex is (2, 0), within half a pixel`, async () => {
    const { ctx, page, errors } = await at(vp, 'right-reveal');
    const pts = await curvePts(page, '#58C4DD');
    assert.ok(pts.length > 20, `${pts.length} points`);
    const low = pts.reduce((m, p) => (p[1] > m[1] ? p : m));
    const v = await page.evaluate(() => window.scene.cam.toScreen([2, 0]));
    assert.ok(Math.hypot(low[0] - v[0], low[1] - v[1]) <= 0.5, `vertex at ${low}, (2, 0) at ${v}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`${name}: on "both" a drag to (−2, 1) is right and a drag to (2, 1) is wrong`, async () => {
    for (const [to, re] of [[[-2, 1], /^Right/], [[2, 1], /^Not quite/]]) {
      const { ctx, page, errors } = await at(vp, 'both');
      assert.equal(await nextLocked(page), true, 'nothing placed yet');
      await dragWorld(page, [2, 3], to);
      await finishGuess(page);
      assert.match(await caption(page), re, `dragged to ${to}`);
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  });

  test(`${name}: a rebuilt "up" frames the camera again after a pan (Review Focus 5)`, async () => {
    const { ctx, page, errors } = await at(vp, 'up');
    const fit = await camOf(page);
    await dragWorld(page, [-3, 5], [-1.5, 4]);
    const moved = await camOf(page);
    assert.ok(Math.abs(moved.cx - fit.cx) > 0.5, 'the drag panned the plane');
    const i = await idx(page, 'up');
    await page.evaluate((k) => { window.player.goTo(k - 1); }, i); await settle(page);
    await page.evaluate((k) => { window.player.goTo(k); }, i); await settle(page);
    const back = await camOf(page);
    for (const k of ['cx', 'cy', 's']) assert.ok(Math.abs(back[k] - fit[k]) < 1e-9, `${k}: ${back[k]} vs ${fit[k]}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; typing keeps the beat; a typed right answer opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  assert.equal(await nextLocked(page), true);
  await page.click('.ap-ans-in');
  await page.keyboard.type('2 x');
  for (const k of ['ArrowLeft', 'ArrowRight', 'Space', 'Backspace', 'Backspace', 'Backspace', 'Backspace']) await page.keyboard.press(k);
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i, 'the keys stayed in the box');
  await page.keyboard.type('x');
  await page.keyboard.press('Enter');
  assert.equal(await nextLocked(page), true, 'x is wrong');
  assert.match(await page.evaluate(() => document.querySelector('.ap-msg').textContent), /✗/);
  await page.fill('.ap-ans-in', '');
  await page.keyboard.type('2-sqrt(x+3)');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i, 'Enter judged; it did not move on');
  assert.match(await page.evaluate(() => document.querySelector('.ap-msg').textContent), /✓/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// I2: an upright phone, the real subtitle: a wrong answer's two-line hint must not push the keypad under the subtitle (learning)
// or off the screen (teaching, where Show answer is the last row)
for (const [vpName, mode] of [['phone', 'learn'], ['phone', 'teach'], ['phone360', 'learn'], ['phone360', 'teach']]) {
  test(`${vpName} upright (${mode}): "your-turn" after a two-line hint keeps every key on screen and clear of the subtitle`, async () => {
    const o = await open(VIEWPORTS[vpName], `?mode=${mode}`);
    await goTo(o.page, await idx(o.page, 'your-turn'));
    await settle(o.page);
    for (const k of ['2', '−', '√', 'x', '−', '3', ')', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
    await o.page.waitForTimeout(150);
    const r = await o.page.evaluate((m) => {
      const say = document.querySelector('.ap-ans .ap-say');
      const band = m === 'teach' ? document.getElementById('direction') : document.querySelector('#caption .cap');
      const b = band && band.textContent.trim() ? band.getBoundingClientRect() : null;
      const keys = [...document.querySelectorAll('.ap-keys .k')].map((k) => { const q = k.getBoundingClientRect(); return { key: k.dataset.key, top: q.top, bottom: q.bottom, left: q.left, right: q.right }; });
      return { lines: say ? say.getClientRects().length : 0, vh: innerHeight, band: b && { top: b.top, bottom: b.bottom, left: b.left, right: b.right }, keys };
    }, mode);
    assert.ok(r.lines >= 2, `the hint wraps (${r.lines})`);
    for (const k of r.keys) {
      assert.ok(k.top >= 0 && k.bottom <= r.vh + 0.5, `key ${k.key} off screen: ${k.top}..${k.bottom} of ${r.vh}`);
      if (r.band) assert.ok(k.bottom <= r.band.top + 0.5 || k.top >= r.band.bottom || k.right <= r.band.left || k.left >= r.band.right, `key ${k.key} (${k.top}..${k.bottom}) under the ${mode === 'teach' ? 'direction line' : 'subtitle'} (${r.band.top}..${r.band.bottom})`);
    }
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('phone sideways: "your-turn" by the keypad: 2 − √ x + 3 ) and Check', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['2', '−', '√', 'x', '+', '3', ')', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => document.querySelector('.ap-ans-in').value), '2−√(x+3)');
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const [pick, ok] of [['m1', true], ['m2', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'a cross'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'mystery-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const marks = await page.evaluate(() => {
      const on = (c) => [...document.querySelectorAll('svg *')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && getComputedStyle(e).opacity !== '0' && +(e.getAttribute('opacity') ?? 1) > 0).length;
      return { right: on('#83c167'), wrong: on('#fc6255') };
    });
    if (ok) assert.ok(marks.right > 0 && marks.wrong === 0, JSON.stringify(marks));
    else assert.ok(marks.wrong > 0 && marks.right === 0, JSON.stringify(marks));
    assert.match(await caption(page), ok ? /^You picked .*: right/ : /^You picked /);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: on "order-reveal" the wrong order's top is (1, −6) and the right order's (1, 3), within half a pixel`, async () => {
    const { ctx, page, errors } = await at(vp, 'order-reveal');
    for (const [order, p] of [['wrong', [1, -6]], ['right', [1, 3]]]) {
      const pts = await page.evaluate((o) => { const e = document.querySelector(`[data-ap="curve"][data-order="${o}"]`); const n = (e.getAttribute('d') || '').match(/-?\d*\.?\d+(e-?\d+)?/g) || []; const out = []; for (let i = 0; i + 1 < n.length; i += 2) out.push([+n[i], +n[i + 1]]); return out; }, order);
      assert.ok(pts.length > 20, `${order}: ${pts.length} points`);
      const top = pts.reduce((m, q) => (q[1] < m[1] ? q : m));
      const v = await page.evaluate((w) => window.scene.cam.toScreen(w), p);
      assert.ok(Math.hypot(top[0] - v[0], top[1] - v[1]) <= 0.5, `${order}: top at ${top}, (${p}) at ${v}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// an upright phone, both modes: at every beat, no label (curve names, formulas, answer boxes) sits under the Back or Continue
// zone, not even a sliver (measured by the glyphs' own text boxes, as check.mjs's layout warnings do, but in teaching mode too
// and with no 10% allowance), so every label stays readable and no tap lands on one; and no curve runs through the formula
// at the top left (its box against the curves' on-screen paths, sampled every 2 px); and no text (labels, the plane's numbers,
// box words) sits on other text, past its box or cut by a box or plate, or under a drawn line (text-clear.mjs). Allowed: a
// strike or cancel mark through its words, and a card's words past its frame (the kit's to fix).
const CLEAR_ALLOW = [/ x ap=(strike|cancel)$/, /" past \[box\] by /];
for (const [vpName, mode] of [['phone', 'learn'], ['phone', 'teach'], ['phone360', 'learn'], ['phone360', 'teach']]) {
  test(`${vpName} upright (${mode}): at every beat the labels are clear of the Back and Continue zones, other text and lines`, async () => {
    const o = await open(VIEWPORTS[vpName], `?mode=${mode}`);
    const all = [];
    const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    for (let i = 1; i < ids.length; i++) {
      const id = ids[i];
      await goTo(o.page, i);
      await settle(o.page);
      await o.page.waitForTimeout(300);
      const hits = await o.page.evaluate(() => {
        const out = [];
        const zones = ['#back', '#next'].map((s) => document.querySelector(s)).filter((e) => e && e.getClientRects().length).map((e) => [e.id, e.getBoundingClientRect()]);
        const opacity = (el) => { let a = 1; for (let e = el; e && e.id !== 'labels'; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; a *= +cs.opacity; } return a; };
        for (const el of document.querySelectorAll('#labels .lbl')) {
          if (opacity(el) < 0.15) continue;
          const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let n = walk.nextNode(); n; n = walk.nextNode()) {
            if (!n.textContent.trim()) continue;
            const r = document.createRange(); r.selectNodeContents(n);
            for (const q of r.getClientRects()) for (const [z, b] of zones) {
              const w = Math.min(q.right, b.right) - Math.max(q.left, b.left), h = Math.min(q.bottom, b.bottom) - Math.max(q.top, b.top);
              if (w > 0.5 && h > 0.5) out.push(`"${el.textContent.replace(/[\u200b\u2061\s]+/g, '')}" under #${z} (${w.toFixed(1)} x ${h.toFixed(1)} px)`);
            }
          }
        }
        return [...new Set(out)];
      });
      all.push(...hits.map((x) => `${id}: ${x}`));
      const through = await o.page.evaluate(() => {
        const out = [];
        const shown = (el, stop) => { let a = 1; for (let e = el; e && e !== stop; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; a *= +cs.opacity; } return a; };
        const eqs = [...document.querySelectorAll('#labels .lbl.ap-eq')].filter((e) => e.textContent.trim() && shown(e, document.getElementById('labels')) > 0.15);
        const curves = [...document.querySelectorAll('[data-ap="curve"]')].filter((c) => +(c.getAttribute('opacity') ?? 1) > 0.05 && shown(c, document.body) > 0.05);
        for (const q of eqs) {
          const b = q.getBoundingClientRect();
          for (const c of curves) {
            const m = c.getScreenCTM(), L = c.getTotalLength();
            let n = 0;
            for (let t = 0; t <= L; t += 2) { const p = c.getPointAtLength(t), x = m.a * p.x + m.c * p.y + m.e, y = m.b * p.x + m.d * p.y + m.f; if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) n++; }
            if (n) out.push(`the ${c.getAttribute('stroke')} curve runs through the formula "${q.textContent.replace(/[\u200b\u2061\s]+/g, '')}" (${n} points)`);
          }
        }
        return out;
      });
      all.push(...through.map((x) => `${id}: ${x}`));
      all.push(...(await textClear(o.page, { allow: CLEAR_ALLOW })).map((x) => `${id}: ${x}`));
    }
    assert.deepEqual(all, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// every screen, both modes: on "teaser" each label (the new curve's formula and the two curves' names) stays clear of the axis
// lines, of the axes' numbers and of the other labels (glyph boxes, 1 px of slack)
for (const vpName of ['laptop125', 'laptop150', 'phoneSide', 'phone', 'phone360']) for (const mode of ['learn', 'teach']) {
  test(`${vpName} (${mode}): on "teaser" the labels are clear of the axes, their numbers and each other`, async () => {
    const o = await open(VIEWPORTS[vpName], `?mode=${mode}`);
    await goTo(o.page, await idx(o.page, 'teaser'));
    await settle(o.page);
    await o.page.waitForTimeout(300);
    const bad = await o.page.evaluate(() => {
      const out = [];
      const boxes = (el) => { const rs = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 0.5 && q.height > 0.5) rs.push(q); } return rs; };
      const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
      const name = (el) => el.textContent.replace(/[\u200b\u2061\s]+/g, '');
      const labs = [...document.querySelectorAll('#labels .lbl')].filter((e) => e.textContent.trim() && +getComputedStyle(e).opacity > 0.15);
      const o0 = window.scene.cam.toScreen([0, 0]);
      const axes = [{ left: -1e4, right: 1e4, top: o0[1] - 1, bottom: o0[1] + 1, what: 'the x-axis' }, { left: o0[0] - 1, right: o0[0] + 1, top: -1e4, bottom: 1e4, what: 'the y-axis' }];
      const nums = [...document.querySelectorAll('[data-ap="num"]')].filter((t) => t.textContent.trim() && getComputedStyle(t).display !== 'none').map((t) => Object.assign(t.getBoundingClientRect().toJSON(), { what: `the number ${t.textContent.trim()}` }));
      labs.forEach((L, i) => {
        const mine = boxes(L);
        for (const q of mine) for (const z of [...axes, ...nums]) if (hit(q, z)) out.push(`"${name(L)}" on ${z.what}`);
        labs.forEach((M, j) => { if (j > i) for (const q of mine) for (const r of boxes(M)) if (hit(q, r)) out.push(`"${name(L)}" on "${name(M)}"`); });
      });
      return [...new Set(out)];
    });
    assert.deepEqual(bad, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}
