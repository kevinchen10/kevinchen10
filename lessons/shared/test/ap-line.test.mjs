// AP.line and AP.intervalTex (src/ap-line.js): intervalTex in Node, then the real line in a browser on the fixture in
// test/fixture-ap (beats "line-zoom" and "line-iv"), on a laptop (1093 x 530) and an upright phone (360 x 740). The fixture is
// built into a temporary folder.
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
const AP = require('../src/ap-line.js');

// ---------------------------------------------------------------- intervalTex (Node)
test('AP.intervalTex writes an interval with true minus signs, a thin space after the comma and ∞ never in a bracket', () => {
  assert.equal(AP.intervalTex([-1, 4], [true, false]), '(−1,\\ 4]');
  assert.equal(AP.intervalTex([2, Infinity], [false, false]), '[2,\\ \\infty)');
  assert.equal(AP.intervalTex([-Infinity, 6], [false, false]), '(−\\infty,\\ 6]');
  assert.equal(AP.intervalTex([0.5, 1], [true, true]), '(0.5,\\ 1)');
  assert.equal(AP.intervalTex([-Infinity, Infinity], [false, false]), '(−\\infty,\\ \\infty)');
  assert.equal(AP.intervalTex([-3, -0.25]), '[−3,\\ −0.25]');
  assert.equal(AP.intervalTex([1 / 3, 2], [true, false]), '(0.3333333333,\\ 2]');
});

// ---------------------------------------------------------------- browser
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ap-line-'));
  cpSync(join(root, 'test/fixture-ap'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });

async function open(vpName, beatId) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + '?mode=learn');
  await page.waitForFunction(() => window.player, null, { timeout: 60000 });
  await page.waitForTimeout(600);
  await goto(page, beatId);
  return { ctx, page, errors };
}
async function goto(page, id) {
  const i = await page.evaluate((k) => LESSON.beats.findIndex((b) => b.id === k), id);
  assert.ok(i >= 0, `beat ${id}`);
  await page.evaluate((k) => player.goTo(k), i);
  await page.waitForFunction((k) => +document.body.dataset.beat === k && document.body.dataset.mode === 'done', i, { timeout: 20000 });
  await page.waitForTimeout(150);
}
const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
// the line's numbers on screen: text and stage x, left to right
const nums = (page) => page.evaluate(() => [...document.querySelectorAll('[data-ap="line-num"]')]
  .filter((t) => t.style.display !== 'none')
  .map((t) => ({ t: t.textContent, x: +t.getAttribute('x'), c: getComputedStyle(t).fill }))
  .sort((a, b) => a.x - b.x));
const pathPts = (d) => [...String(d).matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
const sx = (page, c) => page.evaluate((v) => scene.cam.toScreen([v, 0])[0], c);
const end = (page, iv, k) => page.evaluate(([i, e]) => {
  const d = document.querySelector(`[data-ap="iv-end"][data-iv="${i}"][data-end="${e}"]`);
  if (!d) return null;
  return { fill: d.getAttribute('fill').toUpperCase(), stroke: d.getAttribute('stroke').toUpperCase(), sw: +d.getAttribute('stroke-width'), r: +d.getAttribute('r'), cx: +d.getAttribute('cx'), op: +d.getAttribute('opacity') };
}, [iv, k]);
const bar = (page, iv) => page.evaluate((i) => document.querySelector(`[data-ap="iv"][data-iv="${i}"]`).getAttribute('d'), iv);

for (const vp of ['laptop125', 'phone360']) {
  test(`AP.line: auto ticks re-space as the camera zooms ×10 three times toward 0; "0.001" is written (${vp})`, async () => {
    const o = await open(vp, 'line-zoom');
    const boxes = [[-0.4, -1, 1.4, 1.6], [-0.04, -0.1, 0.14, 0.16], [-0.004, -0.01, 0.014, 0.016], [-0.0004, -0.001, 0.0014, 0.0016]];
    let seen001 = false;
    for (const b of boxes) {
      await o.page.evaluate((r) => scene.frameNow(r), b);
      await frames(o.page);
      const ns = await nums(o.page);
      assert.ok(ns.length >= 3, `${JSON.stringify(b)}: ${ns.length} numbers`);
      for (let i = 1; i < ns.length; i++) {
        const g = ns[i].x - ns[i - 1].x;
        assert.ok(g >= 56 - 0.6 && g < 140, `${JSON.stringify(b)}: ${ns[i - 1].t} to ${ns[i].t} is ${g.toFixed(1)} px`);
      }
      // numbers read left to right in increasing order, with true minus signs; 0 is written
      const vals = ns.map((n) => +n.t.replace('−', '-').replace(/,/g, ''));
      for (let i = 1; i < vals.length; i++) assert.ok(vals[i] > vals[i - 1], `${ns.map((n) => n.t)}`);
      assert.ok(ns.some((n) => n.t === '0'), '0 is written');
      assert.ok(ns.every((n) => !n.t.includes('-')), 'true minus signs');
      assert.ok(ns.every((n) => n.c === 'rgb(136, 136, 136)'), 'gray numbers');
      if (ns.some((n) => n.t === '0.001')) seen001 = true;
    }
    assert.ok(seen001, 'a number reading 0.001');
    const last = await nums(o.page);
    assert.ok(last.some((n) => n.t === '0.001'), `the last zoom still writes 0.001: ${last.map((n) => n.t)}`);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('AP.line: an open end is a black dot ringed in the bar\'s color, a closed end a filled dot', async () => {
  const o = await open('laptop125', 'line-iv');
  const a = await end(o.page, 'S', 0), b = await end(o.page, 'S', 1);
  assert.deepEqual([a.fill, a.stroke, a.sw, a.r], ['#000000', '#FFFFFF', 2.5, 6]);
  assert.equal(b.fill, '#FFFFFF');
  assert.ok(Math.abs(a.cx - await sx(o.page, -1)) < 0.5 && Math.abs(b.cx - await sx(o.page, 4)) < 0.5, 'the dots sit at −1 and 4');
  // T = [2, ∞): a filled lavender dot at 2 and no dot at the infinite end
  const t0 = await end(o.page, 'T', 0);
  assert.equal(t0.fill, '#C08CE8');
  const t1 = await end(o.page, 'T', 1);
  assert.ok(!t1 || t1.op === 0 || t1.r === 0, 'no dot at ∞');
  assert.equal(await o.page.evaluate(() => window.__t.S.tex()), '(−1,\\ 4]');
  assert.equal(await o.page.evaluate(() => window.__t.T.tex()), '[2,\\ \\infty)');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

// A ray to ±∞ stops 8 px inside the camera's inset frame (the stage minus the player's insets: the Back and Continue zones,
// 48 px wide on a narrow stage, 64 px on a wide one), so its arrowhead never sits under a tap zone.
const zones = (page) => page.evaluate(() => {
  const b = document.getElementById('back').getBoundingClientRect(), n = document.getElementById('next').getBoundingClientRect();
  const s = document.getElementById('stage').getBoundingClientRect();
  return { back: b.right - s.left, next: n.left - s.left, ins: scene.fitOpts(scene.cam.spec.opts).insets, W: scene.size.w };
});
const xs = (page, sel) => page.evaluate((q) => {
  const d = document.querySelector(q).getAttribute('d');
  return [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => +m[1]);
}, sel);
for (const vp of ['laptop125', 'phone360']) {
  test(`AP.line: an interval to ∞ ends in an arrowhead 8 px inside the Continue zone, also after the camera pans (${vp})`, async () => {
    const o = await open(vp, 'line-iv');
    const z = await zones(o.page);
    assert.equal(z.ins.right, vp === 'phone360' ? 48 : 64, 'the camera keeps the zone clear');
    assert.ok(Math.abs(z.next - (z.W - z.ins.right)) <= 1, `the Continue zone starts at ${z.next}`);
    const tip = async () => Math.max(...(await xs(o.page, '[data-ap="iv-arrow"][data-iv="T"]')));
    const want = z.W - z.ins.right - 8;
    assert.ok(Math.abs((await tip()) - want) <= 1, `tip at ${await tip()}, want ${want} (Continue zone from ${z.next})`);
    assert.ok(Math.max(...(await xs(o.page, '[data-ap="iv"][data-iv="T"]'))) < want, 'the bar stops inside the arrowhead');
    for (const dx of [3, 40]) {
      await o.page.evaluate((v) => { scene.cam.cx += v; scene.requestRender(); }, dx);
      await frames(o.page);
      assert.ok(Math.abs((await tip()) - want) <= 1, `after a pan of ${dx}: tip at ${await tip()}`);
    }
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`AP.line: an interval to −∞ ends in an arrowhead 8 px inside the Back zone (${vp})`, async () => {
    const o = await open(vp, 'line-iv');
    await o.page.evaluate(() => { const iv = window.__t.L.interval('N', [-Infinity, 0], { lift: 0.4 }); scene.play(iv.show({ runTime: 0 })); });
    await frames(o.page);
    const z = await zones(o.page);
    const want = z.ins.left + 8;
    assert.ok(Math.abs(z.back - z.ins.left) <= 1, `the Back zone ends at ${z.back}`);
    const tip = Math.min(...(await xs(o.page, '[data-ap="iv-arrow"][data-iv="N"]')));
    assert.ok(Math.abs(tip - want) <= 1, `tip at ${tip}, want ${want} (Back zone to ${z.back})`);
    assert.ok(Math.min(...(await xs(o.page, '[data-ap="iv"][data-iv="N"]'))) > want, 'the bar stops inside the arrowhead');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('AP.line: iv.to, never played, then finish(): the bar ends at 2 and 4 and the dots are as asked', async () => {
  const o = await open('laptop125', 'line-iv');
  await o.page.evaluate(() => { const a = window.__t.S.to([2, 4], { open: [false, true] }); a.finish(); scene.render(); });
  const pts = pathPts(await bar(o.page, 'S'));
  const xs = pts.map((p) => p[0]);
  assert.ok(Math.abs(Math.min(...xs) - await sx(o.page, 2)) <= 0.5, `bar starts at ${Math.min(...xs)}`);
  assert.ok(Math.abs(Math.max(...xs) - await sx(o.page, 4)) <= 0.5, `bar ends at ${Math.max(...xs)}`);
  const a = await end(o.page, 'S', 0), b = await end(o.page, 'S', 1);
  assert.equal(a.fill, '#FFFFFF', 'closed at 2');
  assert.deepEqual([b.fill, b.stroke], ['#000000', '#FFFFFF'], 'open at 4');
  assert.ok(Math.abs(b.cx - await sx(o.page, 4)) < 0.5);
  assert.equal(await o.page.evaluate(() => window.__t.S.tex()), '[2,\\ 4)');
  // a new interval's show(), never played, finish(): drawn in full
  await o.page.evaluate(() => { const q = window.__t.L.interval('q', [0, 1]); q.show().finish(); scene.render(); });
  const q = pathPts(await bar(o.page, 'q')).map((p) => p[0]);
  assert.ok(Math.abs(Math.min(...q) - await sx(o.page, 0)) <= 0.5 && Math.abs(Math.max(...q) - await sx(o.page, 1)) <= 0.5);
  assert.equal((await end(o.page, 'q', 1)).r, 6);
  // the line's show(), never played, finish(): the whole line and its numbers
  await o.page.evaluate(() => { window.__t.L.show().finish(); scene.render(); });
  assert.ok((await nums(o.page)).length >= 8);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.line: a point and a brace sit where asked; nothing on the line takes pointer events', async () => {
  const o = await open('laptop125', 'line-iv');
  const p = await o.page.evaluate(() => { const d = document.querySelector('[data-ap="pt"][data-id="p"]'); return { cx: +d.getAttribute('cx'), fill: d.getAttribute('fill') }; });
  assert.ok(Math.abs(p.cx - await sx(o.page, 6)) < 0.5);
  const bx = pathPts(await o.page.evaluate(() => document.querySelector('[data-ap="brace"][data-id="d"]').getAttribute('d'))).map((q) => q[0]);
  assert.ok(Math.abs(Math.min(...bx) - await sx(o.page, 0)) <= 1 && Math.abs(Math.max(...bx) - await sx(o.page, 6)) <= 1, 'the brace spans 0 to 6');
  assert.equal(await o.page.evaluate(() => window.__t.L.x(6).join(',')), '6,0');
  assert.equal(await o.page.evaluate(() => window.__t.L.step()), 1);
  const pe = await o.page.evaluate(() => [...document.querySelectorAll('#stage [data-ap]')].map((e) => getComputedStyle(e).pointerEvents));
  assert.ok(pe.length > 5 && pe.every((v) => v === 'none'), JSON.stringify(pe));
  // the point follows a function, and moveTo lands exactly, even unplayed
  await o.page.evaluate(() => { const P = window.__t.P; P.moveTo(-2).finish(); scene.render(); });
  const p2 = await o.page.evaluate(() => +document.querySelector('[data-ap="pt"][data-id="p"]').getAttribute('cx'));
  assert.ok(Math.abs(p2 - await sx(o.page, -2)) < 0.5);
  assert.equal(await o.page.evaluate(() => window.__t.P.c()), -2);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.line: a rebuild of the beat draws the same numbers and dots as the first build', async () => {
  const o = await open('laptop125', 'line-iv');
  const snap = () => o.page.evaluate(() => ({
    nums: [...document.querySelectorAll('[data-ap="line-num"]')].filter((t) => t.style.display !== 'none').map((t) => `${t.textContent}@${Math.round(+t.getAttribute('x'))}`).sort(),
    dots: [...document.querySelectorAll('[data-ap="iv-end"], [data-ap="pt"]')].map((d) => `${d.dataset.iv || d.dataset.id}:${d.getAttribute('fill')}:${Math.round(+d.getAttribute('cx'))}:${d.getAttribute('r')}`).sort(),
  }));
  const first = await snap();
  await goto(o.page, 'line-iv');
  assert.deepEqual(await snap(), first);
  // and on a resize (the player rebuilds at once)
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

// ---------------------------------------------------------------- AP.ivset (1.8, 1.11): typed intervals and unions (Node)
const IV = (s) => {
  const r = AP.ivset.parse(s);
  assert.equal(r.ok, true, `${s} parses: ${r.msg || ''}`);
  return r.set;
};
const piece = (p) => ({ a: p.a, b: p.b, openA: p.openA, openB: p.openB });
const MSG_INF = '∞ always takes a parenthesis: write ∞) or (−∞.';
const MSG_BR = 'Write each interval as two ends in brackets, like [2, 5) or (−∞, 3].';
const MSG_ORDER = 'The left end must be smaller than the right end.';
const MSG_CUP = 'Join two intervals with ∪.';

test('AP.ivset.parse reads pieces joined by ∪ (needs-g3 table)', () => {
  assert.deepEqual(IV('(−∞,−3]∪[4,∞)').map(piece), [{ a: -Infinity, b: -3, openA: true, openB: false }, { a: 4, b: Infinity, openA: false, openB: true }]);
  for (const s of ['[2/3, √2)', '[2/3, √(2))']) {
    const [p] = IV(s);
    assert.ok(Math.abs(p.a - 2 / 3) < 1e-12 && Math.abs(p.b - Math.SQRT2) < 1e-12, s);
    assert.equal(p.openA, false);
    assert.equal(p.openB, true);
  }
  assert.deepEqual(IV('(-inf, -3] U [4, inf)').map(piece), IV('(−∞,−3]∪[4,∞)').map(piece));
  assert.deepEqual(IV('(-infinity,2)u[3, +∞)').map(piece), [{ a: -Infinity, b: 2, openA: true, openB: true }, { a: 3, b: Infinity, openA: false, openB: true }]);
  assert.deepEqual(IV(' [ 0.5 , 1 ] ').map(piece), [{ a: 0.5, b: 1, openA: false, openB: false }]);
  assert.deepEqual(IV('[2,2]').map(piece), [{ a: 2, b: 2, openA: false, openB: false }], 'a single point');
});

test('AP.ivset.parse says what is wrong (needs-g3 table)', () => {
  const bad = (s) => { const r = AP.ivset.parse(s); assert.equal(r.ok, false, s); return r.msg; };
  assert.equal(bad('[4, ∞]'), MSG_INF);
  assert.equal(bad('[−∞, 4)'), MSG_INF);
  assert.equal(bad('4, ∞)'), MSG_BR);
  assert.equal(bad('[√(2, 3)'), MSG_BR);
  assert.equal(bad('[1, 2, 3]'), MSG_BR);
  assert.equal(bad('(1 2)'), MSG_BR);
  assert.equal(bad('(5, 2)'), MSG_ORDER);
  assert.equal(bad('(2, 2]'), MSG_ORDER);
  assert.equal(bad('(1,2)(3,4)'), MSG_CUP);
  assert.equal(bad('(1,2)∪'), MSG_BR);
  assert.equal(bad(''), MSG_BR);
  // an end that is not a number: the expression parser's own message
  assert.equal(bad('[2+, 3)'), 'Something is missing after “+”');
});

const ivSame = (a, b) => AP.ivset.same(IV(a), IV(b));
test('AP.ivset.same: the same set of numbers, however the pieces are written', () => {
  assert.equal(ivSame('[1, 2) ∪ [2, 3]', '[1, 3]'), true);
  assert.equal(ivSame('(0, 2) ∪ (2, 5)', '(0, 5)'), false);
  assert.equal(ivSame('(−∞, −3] ∪ [4, ∞)', '[4, ∞) ∪ (−∞, −3]'), true);
  assert.equal(ivSame('[1, 3] ∪ [2, 5)', '[1, 5)'), true, 'overlapping pieces merge');
  assert.equal(ivSame('(1, 3) ∪ [1, 2]', '[1, 3)'), true, 'the same left end: closed wins');
  assert.equal(ivSame('[1/2, 1]', '[0.5, 1]'), true);
  assert.equal(ivSame('[2,2] ∪ (2, 3)', '[2, 3)'), true);
  assert.equal(ivSame('[2,2]', '(2, 3)'), false);
  assert.equal(ivSame('(1, 2)', '(1, 2]'), false);
});

test('AP.ivset.endsOnly: the same ends, but an end in or out differs', () => {
  assert.equal(AP.ivset.endsOnly(IV('(−∞, −3) ∪ (4, ∞)'), IV('(−∞, −3] ∪ [4, ∞)')), true);
  assert.equal(AP.ivset.endsOnly(IV('(−∞, −3] ∪ [4, ∞)'), IV('(−∞, −3] ∪ [4, ∞)')), false, 'the same set');
  assert.equal(AP.ivset.endsOnly(IV('(−∞, −3) ∪ (5, ∞)'), IV('(−∞, −3] ∪ [4, ∞)')), false, 'another end');
  assert.equal(AP.ivset.endsOnly(IV('[−3, 4]'), IV('(−∞, −3] ∪ [4, ∞)')), false);
});

test('AP.ivset.norm sorts and merges; an infinite end is open', () => {
  assert.deepEqual(AP.ivset.norm(IV('[4, 5] ∪ [1, 2)')).map(piece), [{ a: 1, b: 2, openA: false, openB: true }, { a: 4, b: 5, openA: false, openB: false }]);
  assert.deepEqual(AP.ivset.norm([{ a: -Infinity, b: 0, openA: false, openB: false }]).map(piece), [{ a: -Infinity, b: 0, openA: true, openB: false }]);
});

test('AP.ivset.tex writes each piece as AP.intervalTex does, joined by ∪', () => {
  assert.equal(AP.ivset.tex(IV('(−∞,−3]∪[4,∞)')), '(−\\infty,\\ −3] \\cup [4,\\ \\infty)');
  assert.equal(AP.ivset.tex(IV('(-1, 4]')), AP.intervalTex([-1, 4], [true, false]));
  // the ends as typed: 2/3 stays a fraction, √2 a root
  assert.equal(AP.ivset.tex(IV('[2/3, √2)')), '[\\frac{2}{3},\\ \\sqrt{2})');
});
