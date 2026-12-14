// AP.plane, AP.curve, AP.formTex, AP.pan and AP.keepKeys (src/ap-plane.js): formTex in Node, then the live plane in a
// browser on the fixture in test/fixture-ap, driven with real mouse, wheel, keys and touch (CDP) on a laptop (1093 x 530) and a
// phone held sideways (844 x 390, which lays the lesson out 530 px tall). The fixture is built into a temporary folder.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
const require = createRequire(import.meta.url);
require('../src/ap-expr.js');
require('../src/ap-plot.js');
const AP = require('../src/ap-plane.js');

// ---------------------------------------------------------------- formTex (Node)
const G = '#F0AC5F', K = '#EE8FC6';
const sq = (u, bare) => (bare ? `${u}^2` : `(${u})^2`);
const c = (col, s) => `\\textcolor{${col}}{${s}}`;
test('AP.formTex writes the simplest form, each part in the color of what it controls', () => {
  assert.equal(AP.formTex(sq, {}), 'x^2');
  assert.equal(AP.formTex(sq, { k: 2 }), `x^2 + ${c(K, '2')}`);
  assert.equal(AP.formTex(sq, { h: 2 }), `(x − ${c(G, '2')})^2`);
  assert.equal(AP.formTex(sq, { h: -2, k: 1 }), `(x + ${c(G, '2')})^2 + ${c(K, '1')}`);
  assert.equal(AP.formTex(sq, { a: -1 }), `${c(K, '−')}x^2`);
  assert.equal(AP.formTex(sq, { a: -2, h: 1, k: 3 }), `${c(K, '−2')}(x − ${c(G, '1')})^2 + ${c(K, '3')}`);
  assert.equal(AP.formTex(sq, { b: 2 }), `(${c(G, '2')}x)^2`);
  assert.equal(AP.formTex(sq, { k: -3 }), `x^2 − ${c(K, '3')}`);
  assert.equal(AP.formTex(sq, { a: 0.5 }), `${c(K, '\\tfrac{1}{2}')}x^2`);
  assert.equal(AP.formTex(sq, { b: 2, h: 1 }), `(${c(G, '2')}(x − ${c(G, '1')}))^2`);
  assert.equal(AP.formTex((u) => `\\sqrt{${u}}`, { h: -3 }), `\\sqrt{x + ${c(G, '3')}}`);
  assert.equal(AP.formTex(sq, { k: 2 }, { colors: { k: '#FFFFFF' } }), `x^2 + ${c('#FFFFFF', '2')}`);
});

// ---------------------------------------------------------------- browser
const BEAT = { plane: 0, tween: 1, input: 2, recip: 3, handle: 6, boxes: 7 };
const VPS = ['laptop125', 'phoneSide'];
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ap-fixture-'));
  cpSync(join(root, 'test/fixture-ap'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });

async function open(vpName, beat = 0) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + '?mode=learn');
  await page.waitForFunction(() => window.player, null, { timeout: 60000 });
  await page.waitForTimeout(600); // a sideways phone widens its layout viewport, and the player rebuilds
  await goto(page, beat);
  return { ctx, page, errors, touch: !!vp.hasTouch };
}
async function goto(page, i) {
  await page.evaluate((k) => player.goTo(k), i);
  await page.waitForFunction((k) => +document.body.dataset.beat === k && document.body.dataset.mode === 'done', i, { timeout: 20000 });
  await page.waitForTimeout(150);
}
const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
// a world point in the page's layout px (what getBoundingClientRect and input events use, on a scaled sideways phone too)
const client = (page, p) => page.evaluate((q) => { const r = scene.svg.getBoundingClientRect(), s = scene.cam.toScreen(q); return [r.left + s[0], r.top + s[1]]; }, p);
const toInput = async (page, xy) => xy;
const cam = (page) => page.evaluate(() => ({ cx: scene.cam.cx, cy: scene.cam.cy, s: scene.cam.s }));
const beatIdx = (page) => page.evaluate(() => +document.body.dataset.beat);

// one touch gesture: a list of [type, points] sent through the browser's own input pipeline, in one CDP session
async function touch(ctx, page, steps) {
  const cdp = await ctx.newCDPSession(page);
  for (const [type, pts] of steps) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
  await cdp.detach();
}
// a drag in layout px, by mouse or by one finger
async function drag(o, from, to, steps = 8) {
  const a = await toInput(o.page, from), b = await toInput(o.page, to);
  if (o.touch) {
    const g = [['touchStart', [a]]];
    for (let i = 1; i <= steps; i++) g.push(['touchMove', [[a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps]]]);
    g.push(['touchEnd', []]);
    await touch(o.ctx, o.page, g);
  } else {
    await o.page.mouse.move(a[0], a[1]); await o.page.mouse.down();
    await o.page.mouse.move(b[0], b[1], { steps }); await o.page.mouse.up();
  }
  await frames(o.page);
}
// the drawn grid's vertical lines, as screen x (layout px), sorted
const gridXs = (page) => page.evaluate(() => {
  const d = document.querySelector('[data-ap="grid"]').getAttribute('d') || '';
  const xs = [...d.matchAll(/M\s*(-?[\d.]+)[ ,](-?[\d.]+)\s*V/g)].map((m) => +m[1]);
  return xs.sort((a, b) => a - b);
});
const gaps = (xs) => xs.slice(1).map((x, i) => x - xs[i]);

for (const vp of VPS) {
  test(`AP.plane: grid lines re-space as the view zooms out ×10, 48 to 130 px apart (${vp})`, async () => {
    const o = await open(vp, BEAT.plane);
    const s0 = (await cam(o.page)).s;
    for (const k of [1, 0.6, 0.3, 0.1]) {
      await o.page.evaluate((f) => { const c = scene.cam; c.s = f; scene.requestRender(); }, s0 * k);
      await frames(o.page);
      const g = gaps(await gridXs(o.page));
      assert.ok(g.length >= 2, `zoom ${k}: ${g.length} gaps`);
      for (const d of g) assert.ok(d >= 48 - 0.6 && d <= 130, `zoom ${k}: gap ${d.toFixed(1)} px`);
    }
    // numbers are gray, 0 is never written, and the axes are white
    const nums = await o.page.evaluate(() => [...document.querySelectorAll('[data-ap="num"]')].map((e) => ({ t: e.textContent, c: getComputedStyle(e).color })));
    assert.ok(nums.length > 4);
    assert.ok(nums.every((n) => n.c === 'rgb(136, 136, 136)'), 'gray numbers');
    assert.ok(!nums.some((n) => n.t === '0'), '0 is not written');
    assert.equal(await o.page.evaluate(() => document.querySelector('[data-ap="axes"]').getAttribute('stroke').toLowerCase()), '#ffffff');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.pan: a wheel zooms about the cursor; no scroll, same beat (${vp})`, async () => {
    const o = await open(vp, BEAT.plane);
    const at = await client(o.page, [1, 2]);
    const s0 = (await cam(o.page)).s;
    const p = await toInput(o.page, at);
    await o.page.mouse.move(p[0], p[1]);
    await o.page.mouse.wheel(0, -100);
    await frames(o.page);
    const s1 = (await cam(o.page)).s;
    assert.ok(Math.abs(s1 / s0 - 1.2) < 1e-6, `zoomed ×${(s1 / s0).toFixed(4)}`);
    const after = await client(o.page, [1, 2]);
    assert.ok(Math.hypot(after[0] - at[0], after[1] - at[1]) < 0.5, `the point under the cursor moved ${after} from ${at}`);
    assert.equal(await o.page.evaluate(() => window.scrollY), 0);
    assert.equal(await beatIdx(o.page), BEAT.plane);
    // zooming out stops at minUnit px a unit
    for (let i = 0; i < 6; i++) await o.page.mouse.wheel(0, 2000);
    await frames(o.page);
    assert.ok(Math.abs((await cam(o.page)).s - 4) < 1e-9, `clamped at ${(await cam(o.page)).s}`);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.pan: a wheel (or a touchpad pinch, ctrl+wheel) over a drag handle zooms the plane, never the page (${vp})`, async () => {
    const o = await open(vp, BEAT.handle);
    const at = await client(o.page, [1, 2]);
    const top = await o.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e && e.getAttribute('data-pan') === null && e.tagName; }, at);
    assert.ok(top, 'the handle, not the pan rect, is under the cursor');
    await o.page.evaluate(() => { window.__wheel = []; window.addEventListener('wheel', (e) => window.__wheel.push(e.defaultPrevented)); });
    const s0 = (await cam(o.page)).s;
    await o.page.mouse.move(at[0], at[1]);
    await o.page.mouse.wheel(0, -100);
    await frames(o.page);
    const s1 = (await cam(o.page)).s;
    assert.ok(Math.abs(s1 / s0 - 1.2) < 1e-6, `zoomed ×${(s1 / s0).toFixed(4)}`);
    await o.page.keyboard.down('Control');
    await o.page.mouse.wheel(0, 100);
    await o.page.keyboard.up('Control');
    await frames(o.page);
    assert.deepEqual(await o.page.evaluate(() => window.__wheel), [true, true], 'both wheels prevented: the browser never zooms the page');
    assert.ok(Math.abs((await cam(o.page)).s - s0) < 1e-6, 'the pinch zoomed back out');
    // the stage SVG outlives the beat: after two rebuilds one wheel still zooms ×1.2 once, not once per rebuild
    await goto(o.page, BEAT.handle);
    await goto(o.page, BEAT.handle);
    const r0 = (await cam(o.page)).s;
    await o.page.mouse.wheel(0, -100);
    await frames(o.page);
    assert.ok(Math.abs((await cam(o.page)).s / r0 - 1.2) < 1e-6, `after rebuilds: ×${((await cam(o.page)).s / r0).toFixed(4)}`);
    assert.equal(await beatIdx(o.page), BEAT.handle);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.plane: the numbers are drawn under option boxes and cards, and never in the subtitle band (${vp})`, async () => {
    const o = await open(vp, BEAT.boxes);
    const r = await o.page.evaluate(() => {
      const R = (e) => e.getBoundingClientRect();
      const meet = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const nums = [...document.querySelectorAll('[data-ap="num"]')].filter((e) => getComputedStyle(e).display !== 'none' && R(e).width > 0);
      const covers = [...document.querySelectorAll('[data-opt]'), window.__t.card.mobs[0].el].map((e) => ({ e, r: R(e) }));
      // a number is painted under a cover when both are in the stage SVG and the number comes first
      const under = (n, c) => scene.svg.contains(n) && scene.svg.contains(c) && !!(n.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
      const met = [], over = [];
      for (const n of nums) for (const c of covers) if (meet(R(n), c.r)) { met.push(n.textContent); if (!under(n, c.e)) over.push(`${n.textContent} over ${c.e.getAttribute('data-opt') || 'the card'}`); }
      const cap = document.querySelector('#caption .cap'), cr = cap && R(cap);
      const inBand = cr && cr.height ? nums.filter((n) => meet(R(n), cr)).map((n) => n.textContent) : [];
      return { n: nums.length, met, over, inBand, capH: cr ? cr.height : 0 };
    });
    assert.ok(r.n > 4, `numbers shown: ${r.n}`);
    assert.ok(r.met.length > 0, 'the fixture puts some numbers where the boxes or the card are');
    assert.deepEqual(r.over, [], 'numbers drawn over a box or the card');
    assert.ok(r.capH > 0, 'a subtitle is showing');
    assert.deepEqual(r.inBand, [], 'numbers in the subtitle band');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.pan: a drag on the plane pans by the drag's distance (${vp})`, async () => {
    const o = await open(vp, BEAT.plane);
    const at = await client(o.page, [-2, 5]);
    await drag(o, at, [at[0] + 90, at[1] + 40]);
    const now = await client(o.page, [-2, 5]);
    assert.ok(Math.abs(now[0] - at[0] - 90) <= 1 && Math.abs(now[1] - at[1] - 40) <= 1, `moved by ${now[0] - at[0]}, ${now[1] - at[1]}`);
    assert.equal(await beatIdx(o.page), BEAT.plane);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.pan: the keys pan and zoom when the plane has the focus, and never change the beat (${vp})`, async () => {
    const o = await open(vp, BEAT.plane);
    await o.page.evaluate(() => __t.pan.el.focus());
    assert.equal(await o.page.evaluate(() => document.activeElement === __t.pan.el && __t.pan.el.hasAttribute('data-pan')), true);
    const c0 = await cam(o.page);
    const w = await o.page.evaluate(() => scene.size.w / scene.cam.s);
    await o.page.keyboard.press('ArrowRight');
    await frames(o.page);
    const c1 = await cam(o.page);
    assert.ok(Math.abs(c1.cx - c0.cx - 0.1 * w) < 1e-6, `panned ${c1.cx - c0.cx} of ${w}`);
    for (const k of ['ArrowLeft', 'ArrowUp', 'ArrowDown', ' ', 'Enter']) { await o.page.keyboard.press(k); await frames(o.page); }
    await o.page.keyboard.press('+'); await frames(o.page);
    assert.ok(Math.abs((await cam(o.page)).s / c0.s - 1.25) < 1e-6, '+ zooms in ×1.25');
    await o.page.keyboard.press('-'); await frames(o.page);
    assert.ok(Math.abs((await cam(o.page)).s / c0.s - 1) < 1e-6, '- zooms out');
    assert.equal(await beatIdx(o.page), BEAT.plane, 'no key changed the beat');
    // 0 animates back home
    await o.page.keyboard.press('ArrowRight'); await o.page.keyboard.press('0');
    await o.page.waitForTimeout(1500);
    const c2 = await cam(o.page);
    assert.ok(Math.abs(c2.cx - c0.cx) < 1e-6 && Math.abs(c2.s - c0.s) < 1e-6, 'reset');
    assert.equal(await beatIdx(o.page), BEAT.plane);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.curve: C.to({ h: 2 }) ends with the vertex on world (2, 0) (${vp})`, async () => {
    const o = await open(vp, BEAT.tween);
    await frames(o.page);
    const low = await o.page.evaluate(() => {
      const pts = [...(__t.C.mobs[0].el.getAttribute('d') || '').matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
      return pts.reduce((b, p) => (p[1] > b[1] ? p : b), [0, -Infinity]);
    });
    const want = await o.page.evaluate(() => scene.cam.toScreen([2, 0]));
    assert.ok(Math.hypot(low[0] - want[0], low[1] - want[1]) <= 0.5, `lowest ${low} vs ${want}`);
    assert.deepEqual(await o.page.evaluate(() => __t.C.params()), { a: 1, b: 1, h: 2, k: 0 });
    assert.equal(await o.page.evaluate(() => __t.C.at(3)), 1);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.curve: 1/x draws no line across its asymptote (${vp})`, async () => {
    const o = await open(vp, BEAT.recip);
    await frames(o.page);
    const r = await o.page.evaluate(() => {
      const d = __t.C.mobs[0].el.getAttribute('d') || '';
      const x0 = scene.cam.toScreen([0, 0])[0];
      let prev = null, cross = 0, pieces = 0;
      for (const m of d.matchAll(/([ML])\s*(-?[\d.]+)[ ,](-?[\d.]+)/g)) {
        const p = [+m[2], +m[3]];
        if (m[1] === 'M') pieces++;
        else if (prev && (prev[0] - x0) * (p[0] - x0) < 0) cross++;
        prev = p;
      }
      return { cross, pieces };
    });
    assert.equal(r.cross, 0);
    assert.equal(r.pieces, 2);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.pan: rebuilding the beat resets the camera to home's fit (${vp})`, async () => {
    const o = await open(vp, BEAT.plane);
    const fit = await o.page.evaluate(() => { const f = scene.cam.fit(__HOME, scene.size, scene.fitOpts({})); return { cx: f.cx, cy: f.cy, s: f.s }; });
    const at = await client(o.page, [0, 3]);
    await drag(o, at, [at[0] + 100, at[1]]);
    assert.ok(Math.abs((await cam(o.page)).cx - fit.cx) > 0.5, 'the drag panned');
    await goto(o.page, BEAT.plane);
    const c = await cam(o.page);
    for (const k of ['cx', 'cy', 's']) assert.ok(Math.abs(c[k] - fit[k]) < 1e-9, `${k} ${c[k]} vs ${fit[k]}`);
    // and the old listeners are gone: a drag pans once, not twice
    const at2 = await client(o.page, [0, 3]);
    await drag(o, at2, [at2[0] + 50, at2[1]]);
    const now = await client(o.page, [0, 3]);
    assert.ok(Math.abs(now[0] - at2[0] - 50) <= 1, `moved ${now[0] - at2[0]}`);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('AP.pan: a pinch zooms about the fingers\' midpoint (phoneSide)', async () => {
  const o = await open('phoneSide', BEAT.plane);
  const s0 = (await cam(o.page)).s;
  const A = await client(o.page, [-1, 2]), B = await client(o.page, [1, 2]);
  const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const midWorld = await o.page.evaluate(([x, y]) => { const r = scene.svg.getBoundingClientRect(); return scene.cam.toWorld([x - r.left, y - r.top]); }, mid);
  const a = await toInput(o.page, A), b = await toInput(o.page, B);
  const g = [['touchStart', [a, b]]];
  for (let i = 1; i <= 8; i++) {
    const t = i / 8; // the fingers spread to twice their distance
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], hx = (b[0] - a[0]) / 2 * (1 + t);
    g.push(['touchMove', [[m[0] - hx, m[1]], [m[0] + hx, m[1]]]]);
  }
  g.push(['touchEnd', []]);
  await touch(o.ctx, o.page, g);
  await frames(o.page);
  const s1 = (await cam(o.page)).s;
  assert.ok(Math.abs(s1 / s0 - 2) < 0.02, `pinch zoomed ×${(s1 / s0).toFixed(3)}`);
  const now = await client(o.page, midWorld);
  assert.ok(Math.hypot(now[0] - mid[0], now[1] - mid[1]) < 1.5, `the midpoint's world point moved to ${now} from ${mid}`);
  assert.equal(await beatIdx(o.page), BEAT.plane);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.keepKeys: a text box keeps its arrows, Space, Enter and t; PageDown still moves on', async () => {
  const o = await open('laptop125', BEAT.input);
  await o.page.focus('#fx-in');
  await o.page.keyboard.type('ab');
  for (const k of ['ArrowLeft', 'ArrowRight', 'Enter']) { await o.page.keyboard.press(k); await frames(o.page); }
  await o.page.keyboard.press('ArrowLeft');
  await o.page.keyboard.press('Space');
  await frames(o.page);
  assert.equal(await beatIdx(o.page), BEAT.input, 'the beat stays');
  assert.equal(await o.page.evaluate(() => document.getElementById('fx-in').value), 'a b');
  await o.page.keyboard.press('t');
  assert.equal(await o.page.evaluate(() => document.body.dataset.lessonMode), 'learn', 't types, it does not switch modes');
  await o.page.keyboard.press('PageDown');
  await o.page.waitForFunction((k) => +document.body.dataset.beat === k, BEAT.recip);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});
