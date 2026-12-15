// AP.sym (src/ap-sym.js): marks over CH10.eqs lines (cancel slashes, arcs from a factor to the terms, braces counting factors),
// on the fixture in test/fixture-ap (beats "sym" and "sym-arrow"), on a laptop (1093 x 530) and an upright phone (360 x 740).
// The fixture is built into a temporary folder.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';

let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ap-sym-'));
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
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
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
const pathPts = (d) => [...String(d).matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;
// the stage px rect of a fragment's glyphs in a line, as CH10.eqs.glyph reads it
const glyph = (page, id, frag, nth = 0) => page.evaluate(([i, f, n]) => window.__t.Q.glyph(i, f, { nth: n })(), [id, frag, nth]);
const dAttr = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.getAttribute('d')), sel);

test('AP.sym.cancel: a slash from the lower left to the upper right of the glyph, which dims to 0.45', async () => {
  const o = await open('laptop125', 'sym');
  await o.page.evaluate(() => window.player.scene.play(AP.sym.cancel(window.__t.Q, 'frac', [['x', 0]])));
  await o.page.waitForTimeout(800);
  const r = await glyph(o.page, 'frac', 'x', 0);
  const ds = await dAttr(o.page, '[data-ap="cancel"]');
  assert.equal(ds.length, 1, 'one slash');
  const p = pathPts(ds[0]);
  const a = p[0], b = p[p.length - 1];
  assert.ok(near(a[0], r.x) && near(a[1], r.y + r.h), `starts at the lower left: ${a} vs ${JSON.stringify(r)}`);
  assert.ok(near(b[0], r.x + r.w) && near(b[1], r.y), `ends at the upper right: ${b}`);
  const dims = await o.page.evaluate(() => {
    const s = scene.svg.getBoundingClientRect();
    return [...document.querySelectorAll('[data-ap-dim]')].map((e) => { const q = e.getBoundingClientRect(); return { op: getComputedStyle(e).opacity, x: q.x + q.width / 2 - s.x, y: q.y + q.height / 2 - s.y, t: e.textContent }; });
  });
  assert.equal(dims.length, 1);
  assert.equal(dims[0].op, '0.45');
  assert.equal(dims[0].t, 'x');
  assert.ok(dims[0].x > r.x && dims[0].x < r.x + r.w && dims[0].y > r.y && dims[0].y < r.y + r.h, 'the dimmed glyph is the picked one');
  assert.equal(await o.page.evaluate(() => getComputedStyle(document.querySelector('[data-ap="cancel"]')).pointerEvents), 'none');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.sym.cancel: several picks animate together; an eqs.replace of the line takes the slashes away', async () => {
  const o = await open('laptop125', 'sym');
  await o.page.evaluate(() => window.player.scene.play(AP.sym.cancel(window.__t.Q, 'frac', [['x', 0], ['x', 1]], { runTime: 0.4 })));
  await o.page.waitForTimeout(600);
  assert.equal((await dAttr(o.page, '[data-ap="cancel"]')).length, 2);
  await o.page.evaluate(() => window.player.scene.play(window.__t.Q.replace('frac', 'x')));
  await o.page.waitForTimeout(1500);
  assert.equal((await dAttr(o.page, '[data-ap="cancel"]')).length, 0, 'no slash left in the DOM');
  // a cancel on a removed line draws nothing and throws nothing
  await o.page.evaluate(() => window.player.scene.play(window.__t.Q.remove('pow')));
  await o.page.waitForTimeout(800);
  await o.page.evaluate(() => window.player.scene.play(AP.sym.cancel(window.__t.Q, 'pow', [['2', 0]])));
  assert.equal((await dAttr(o.page, '[data-ap="cancel"]')).length, 0, 'nothing on a removed line');
  await o.page.evaluate(() => window.player.scene.play(AP.sym.cancel(window.__t.Q, 'dist', [['x', 0]])));
  assert.equal((await dAttr(o.page, '[data-ap="cancel"]')).length, 1);
  await o.page.evaluate(() => window.player.scene.play(window.__t.Q.clear()));
  await o.page.waitForTimeout(1000);
  assert.equal((await dAttr(o.page, '[data-ap="cancel"]')).length, 0, 'clear takes the slash away');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

const arrowEnds = async (page) => {
  const d = (await dAttr(page, '[data-ap="arrow"]'))[0];
  const p = pathPts(d);
  return [p[0], p[p.length - 1]];
};
test('AP.sym.arrow: from the top center of 12 to the top center of x, at 1093 px and again after a resize to 360 px', async () => {
  const o = await open('laptop125', 'sym-arrow');
  for (const size of [null, { width: 360, height: 740 }]) {
    if (size) {
      await o.page.setViewportSize(size);
      await o.page.waitForTimeout(400);
      await o.page.waitForFunction(() => document.body.dataset.mode === 'done' && window.__t && window.__t.arr);
      await frames(o.page);
    }
    const A = await glyph(o.page, 'dist', '12'), B = await glyph(o.page, 'dist', 'x');
    const [a, b] = await arrowEnds(o.page);
    assert.ok(near(a[0], A.x + A.w / 2) && near(a[1], A.y), `${size ? 360 : 1093}: start ${a} vs ${JSON.stringify(A)}`);
    assert.ok(near(b[0], B.x + B.w / 2) && near(b[1], B.y), `${size ? 360 : 1093}: end ${b} vs ${JSON.stringify(B)}`);
    // the arc bulges up, the head points at x, the label is above the arc's peak
    const ys = pathPts((await dAttr(o.page, '[data-ap="arrow"]'))[0]).map((p) => p[1]);
    assert.ok(Math.min(...ys) < Math.min(a[1], b[1]) - 5, 'bulges up');
    const head = pathPts((await dAttr(o.page, '[data-ap="arrow-head"]'))[0]);
    assert.ok(near(head[1][0], b[0], 0.6) && near(head[1][1], b[1], 0.6), 'the head\'s tip is the arc\'s end');
    const lab = await o.page.evaluate(() => { const e = window.__t.arr.label.el, s = scene.svg.getBoundingClientRect(), q = e.getBoundingClientRect(); return { t: e.textContent, y: q.y + q.height - s.y, c: getComputedStyle(e).color }; });
    assert.equal(lab.t, 'F');
    assert.equal(lab.c, 'rgb(136, 136, 136)', 'a gray label');
    assert.ok(lab.y <= Math.min(...ys) + 1, 'the label sits above the peak');
  }
  const pe = await o.page.evaluate(() => [...document.querySelectorAll('[data-ap="arrow"], [data-ap="arrow-head"]')].map((e) => getComputedStyle(e).pointerEvents));
  assert.deepEqual(pe, ['none', 'none']);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.sym.brace: under the first three 2s of 2·2·2·2, from the first glyph\'s left edge to the third\'s right, its label centered', async () => {
  const o = await open('laptop125', 'sym');
  await o.page.evaluate(() => { window.__t.br = AP.sym.brace(window.__t.Q, 'pow', ['2', 0], ['2', 2], { label: '3' }); return window.player.scene.play(window.__t.br.show()); });
  await o.page.waitForTimeout(300);
  const A = await glyph(o.page, 'pow', '2', 0), C = await glyph(o.page, 'pow', '2', 2);
  const xs = pathPts((await dAttr(o.page, '[data-ap="brace"]'))[0]).map((p) => p[0]);
  const ys = pathPts((await dAttr(o.page, '[data-ap="brace"]'))[0]).map((p) => p[1]);
  assert.ok(near(Math.min(...xs), A.x) && near(Math.max(...xs), C.x + C.w), `${Math.min(...xs)}–${Math.max(...xs)} vs ${A.x}–${C.x + C.w}`);
  assert.ok(Math.min(...ys) >= Math.max(A.y + A.h, C.y + C.h) - 0.5, 'below the glyphs');
  const lab = await o.page.evaluate(() => { const e = window.__t.br.label.el, s = scene.svg.getBoundingClientRect(), q = e.getBoundingClientRect(); return { t: e.textContent, x: q.x + q.width / 2 - s.x, y: q.y - s.y, c: getComputedStyle(e).color }; });
  assert.equal(lab.t, '3');
  assert.ok(near(lab.x, (Math.min(...xs) + Math.max(...xs)) / 2), `label at ${lab.x}`);
  assert.ok(lab.y >= Math.max(...ys) - 0.5, 'label beyond the brace');
  assert.equal(lab.c, 'rgb(140, 147, 245)', 'violet by default');
  assert.equal(await o.page.evaluate(() => getComputedStyle(document.querySelector('[data-ap="brace"]')).pointerEvents), 'none');
  // the brace's label flies into a replace as an extra; the brace leaves with the old line
  await o.page.evaluate(() => window.player.scene.play(window.__t.Q.replace('pow', '2^3 \\cdot 2', { extra: [window.__t.br.label] })));
  await o.page.waitForTimeout(1500);
  assert.equal((await dAttr(o.page, '[data-ap="brace"]')).length, 0);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.sym: every Anim, never played, finish() in instant mode: the slash drawn, the arrow full, the brace shown', async () => {
  const o = await open('laptop125', 'sym');
  const got = await o.page.evaluate(() => {
    const Q = window.__t.Q;
    scene.instant = true;
    const c = AP.sym.cancel(Q, 'frac', [['x', 1]]);
    c.scene = scene; c.finish();
    const ar = AP.sym.arrow(Q, { id: 'dist', frag: '12' }, { id: 'dist', frag: '25' }, { side: 'below' });
    ar.show().finish();
    const br = AP.sym.brace(Q, 'pow', ['2', 1], ['2', 3], { side: 'above', label: '3' });
    br.show().finish();
    scene.instant = false;
    scene.render();
    const one = (s) => document.querySelector(s);
    return {
      slash: one('[data-ap="cancel"]') && one('[data-ap="cancel"]').getAttribute('d'),
      dim: [...document.querySelectorAll('[data-ap-dim]')].map((e) => getComputedStyle(e).opacity),
      arrow: [...one('[data-ap="arrow"]').getAttribute('d').matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].length,
      head: one('[data-ap="arrow-head"]').getAttribute('opacity'),
      brace: one('[data-ap="brace"]').getAttribute('opacity'),
      braceLab: getComputedStyle(br.label.el).opacity,
      g25: Q.glyph('dist', '25')(),
    };
  });
  assert.ok(got.slash && pathPts(got.slash).length === 2, 'the slash is drawn in full');
  assert.deepEqual(got.dim, ['0.45']);
  assert.ok(got.arrow >= 12, 'the whole arc');
  assert.equal(got.head, '1');
  assert.equal(got.brace, '1');
  assert.equal(got.braceLab, '1');
  // side: 'below' starts the arc at the bottom center
  const p = pathPts((await dAttr(o.page, '[data-ap="arrow"]'))[0]);
  assert.ok(near(p[p.length - 1][1], got.g25.y + got.g25.h), 'below: the bottom center');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});
