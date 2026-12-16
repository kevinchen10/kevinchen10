// AP.area (src/ap-area.js): rectangles of tiles whose sides are sums. The layout in Node, then the live picture in a browser
// on the fixture in test/fixture-ap (beat "area"), on a laptop (1093 x 530) and an upright phone (360 x 740). The fixture is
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
const AP = require('../src/ap-area.js');

// ---------------------------------------------------------------- layout (Node)
test('AP.area.layout: tiles row by row (up part j, then across part i), areas that add up', () => {
  const L = AP.area.layout([0, 0], [{ len: 5 }, { len: 3 }], [{ len: 2.5 }, { len: 4 }]);
  assert.equal(L.tiles.length, 4);
  assert.equal(L.width, 8);
  assert.equal(L.height, 6.5);
  const area = L.tiles.reduce((s, [x0, y0, x1, y1]) => s + (x1 - x0) * (y1 - y0), 0);
  assert.ok(Math.abs(area - 52) < 1e-9);
  assert.deepEqual(L.tiles[0], [0, 0, 5, 2.5]);
  assert.deepEqual(L.tiles[1], [5, 0, 8, 2.5], 'tile (1, 0): the second across part, first up part');
  assert.deepEqual(L.tiles[3], [5, 2.5, 8, 6.5], 'tile (1, 1)');
});

test('AP.area.layout: one across part and two up parts stack, sharing the edge y = the first up length; lengths may be functions', () => {
  const L = AP.area.layout([1, 2], [{ len: 4 }], [{ len: () => 1.5 }, { len: 3 }]);
  assert.equal(L.tiles.length, 2);
  assert.deepEqual(L.tiles[0], [1, 2, 5, 3.5]);
  assert.deepEqual(L.tiles[1], [1, 3.5, 5, 6.5]);
  assert.equal(L.tiles[0][3], L.tiles[1][1]);
});

// ---------------------------------------------------------------- browser
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ap-area-'));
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
const pathPts = (d) => [...String(d).matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
// a world box [x0, y0, x1, y1] as a stage px rect
const scr = (page, b) => page.evaluate(([x0, y0, x1, y1]) => { const p = scene.cam.toScreen([x0, y1]), q = scene.cam.toScreen([x1, y0]); return { x: p[0], y: p[1], w: q[0] - p[0], h: q[1] - p[1] }; }, b);
const tilePts = (page, i, j) => page.evaluate((k) => document.querySelector(`[data-ap="area-tile"][data-tile="${k}"]`).getAttribute('d'), `${i},${j}`).then(pathPts);
// the corners of a path as a stage px box
const boxOf = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; };
const sameBox = (a, b, tol = 0.5) => ['x', 'y', 'w', 'h'].every((k) => Math.abs(a[k] - b[k]) <= tol);
// the labels drawn now (stage px rects): tile labels and side labels
const labels = (page, kind) => page.evaluate((k) => {
  const s = scene.svg.getBoundingClientRect();
  return [...document.querySelectorAll(`[data-ap="${k}"]`)].map((e) => { const r = e.getBoundingClientRect(); return { tile: e.dataset.tile, part: e.dataset.part, x: r.x - s.x, y: r.y - s.y, w: r.width, h: r.height, op: +getComputedStyle(e).opacity, fs: parseFloat(e.style.fontSize), c: getComputedStyle(e).color, html: e.innerHTML.length }; });
}, kind);

for (const vp of ['laptop125', 'phone360']) {
  test(`AP.area: every tile label sits inside its tile, or hides under 11 px; side labels outside the edges, in their colors (${vp})`, async () => {
    const o = await open(vp, 'area');
    const L = AP.area.layout([0, 0], [{ len: 5 }, { len: 3 }], [{ len: 2.5 }, { len: 4 }]);
    const ls = await labels(o.page, 'area-label');
    assert.equal(ls.length, 4);
    for (const l of ls) {
      const [i, j] = l.tile.split(',').map(Number);
      const T = await scr(o.page, L.tiles[j * 2 + i]);
      if (l.op === 0) { assert.ok(l.fs < 11, `tile ${l.tile} hidden at ${l.fs} px`); continue; }
      assert.ok(l.fs >= 11, `tile ${l.tile} at ${l.fs} px`);
      assert.ok(l.x >= T.x - 0.5 && l.y >= T.y - 0.5 && l.x + l.w <= T.x + T.w + 0.5 && l.y + l.h <= T.y + T.h + 0.5, `tile ${l.tile}: label ${JSON.stringify(l)} in ${JSON.stringify(T)}`);
      assert.equal(l.c, 'rgb(255, 255, 255)');
    }
    const sides = await labels(o.page, 'area-side-label');
    const bottom = (await scr(o.page, [0, 0, 8, 6.5]));
    for (const l of sides) {
      const [kind, k] = l.part.split(':');
      if (kind === 'across') {
        const P = await scr(o.page, k === '0' ? [0, 0, 5, 1] : [5, 0, 8, 1]);
        assert.ok(l.y >= bottom.y + bottom.h - 0.5, `${l.part} under the bottom edge`);
        assert.ok(Math.abs(l.x + l.w / 2 - (P.x + P.w / 2)) <= 1, `${l.part} centered on its part`);
        assert.equal(l.c, 'rgb(240, 172, 95)', 'gold');
      } else {
        const P = await scr(o.page, k === '0' ? [0, 0, 1, 2.5] : [0, 2.5, 1, 6.5]);
        assert.ok(l.x + l.w <= bottom.x + 0.5, `${l.part} left of the left edge`);
        assert.ok(Math.abs(l.y + l.h / 2 - (P.y + P.h / 2)) <= 1, `${l.part} centered on its part`);
        assert.equal(l.c, 'rgb(238, 143, 198)', 'pink');
      }
    }
    assert.equal(sides.length, 4);
    // the tiles are where the layout says; fills white at 0.12, borders white 1.5 px; nothing takes pointer events
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) assert.ok(sameBox(boxOf(await tilePts(o.page, i, j)), await scr(o.page, L.tiles[j * 2 + i])));
    const look = await o.page.evaluate(() => ({ fill: document.querySelector('[data-ap="area-tile"]').getAttribute('fill-opacity'), side: document.querySelector('[data-ap="area-side"]').getAttribute('stroke-width'), pe: [...document.querySelectorAll('[data-ap^="area"]')].map((e) => getComputedStyle(e).pointerEvents) }));
    assert.equal(look.fill, '0.12');
    assert.equal(look.side, '1.5');
    assert.ok(look.pe.every((v) => v === 'none'));
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('AP.area: a tile label too big for its tile shrinks, and hides below 11 px', async () => {
  const o = await open('laptop125', 'area');
  await o.page.evaluate(() => { window.__t.A.setLen({ up: [0.3, 4] }); });
  await o.page.waitForTimeout(100);
  const ls = await labels(o.page, 'area-label');
  const thin = ls.filter((l) => l.tile.endsWith(',0'));
  for (const l of thin) assert.equal(l.op, 0, `tile ${l.tile} in a 0.3-unit row hides`);
  await o.page.evaluate(() => { window.__t.A.setLen({ up: [0.9, 4] }); });
  await o.page.waitForTimeout(100);
  const L = AP.area.layout([0, 0], [{ len: 5 }, { len: 3 }], [{ len: 0.9 }, { len: 4 }]);
  for (const l of (await labels(o.page, 'area-label')).filter((q) => q.tile.endsWith(',0') && q.op > 0)) {
    const T = await scr(o.page, L.tiles[+l.tile[0]]);
    assert.ok(l.fs < 20 && l.fs >= 11, `shrunk to ${l.fs}`);
    assert.ok(l.y >= T.y - 0.5 && l.y + l.h <= T.y + T.h + 0.5, 'fits the thin row');
  }
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.area: merge([[0,0],[1,0]], 8√2), never played, finish(): one label at the merged center, the shared border gone', async () => {
  const o = await open('laptop125', 'area-root');
  const got = await o.page.evaluate(() => {
    const a = window.__t.A.merge([[0, 0], [1, 0]], '8\\sqrt2');
    a.finish();
    scene.render();
    const s = scene.svg.getBoundingClientRect(), r = a.label.el.getBoundingClientRect();
    return {
      content: a.label.content, on: !!a.label.scene, x: r.x + r.width / 2 - s.x, y: r.y + r.height / 2 - s.y,
      c: scene.cam.toScreen([4, 0.707]),
      borders: [...document.querySelectorAll('[data-ap="area-side"][data-tile="0,0"][data-side="right"], [data-ap="area-side"][data-tile="1,0"][data-side="left"]')].map((e) => e.getAttribute('opacity')),
      outer: document.querySelector('[data-ap="area-side"][data-tile="0,0"][data-side="left"]').getAttribute('opacity'),
      labels: [...document.querySelectorAll('[data-ap="area-label"]')].filter((e) => +getComputedStyle(e).opacity > 0).length,
      inA: window.__t.A.tile(0, 0).label === a.label && window.__t.A.tile(1, 0).label === a.label,
    };
  });
  assert.equal(got.content, '8\\sqrt2');
  assert.ok(got.on);
  assert.ok(Math.abs(got.x - got.c[0]) <= 1 && Math.abs(got.y - got.c[1]) <= 1, `label at ${got.x}, ${got.y}; center ${got.c}`);
  assert.deepEqual(got.borders, ['0', '0']);
  assert.equal(got.outer, '1');
  assert.equal(got.labels, 1, 'one label left');
  assert.ok(got.inA, 'tile(i, j).label is the merged label');
  // played, the same end
  await goto(o.page, 'area-root');
  await o.page.evaluate(() => window.player.scene.play(window.__t.A.merge([[0, 0], [1, 0]], '8\\sqrt2')));
  await o.page.waitForTimeout(1300);
  assert.equal((await labels(o.page, 'area-label')).filter((l) => l.op > 0).length, 1);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.area: setLen after show lays the tiles out again at once', async () => {
  const o = await open('laptop125', 'area');
  await o.page.evaluate(() => { window.__t.A.setLen({ across: [4, 3] }); });
  await o.page.waitForTimeout(100);
  const L = AP.area.layout([0, 0], [{ len: 4 }, { len: 3 }], [{ len: 2.5 }, { len: 4 }]);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) assert.ok(sameBox(boxOf(await tilePts(o.page, i, j)), await scr(o.page, L.tiles[j * 2 + i])), `tile ${i},${j}`);
  // the side labels follow
  const g = (await labels(o.page, 'area-side-label')).find((l) => l.part === 'across:1');
  const P = await scr(o.page, [4, 0, 7, 1]);
  assert.ok(Math.abs(g.x + g.w / 2 - (P.x + P.w / 2)) <= 1);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.area: move(0, 1, { to: [7, 0], turn: 90 }), never played, finish(): the tile turned and moved', async () => {
  const o = await open('laptop125', 'area');
  await o.page.evaluate(() => { window.__t.A.move(0, 1, { to: [7, 0], turn: 90 }).finish(); scene.render(); });
  const pts = await tilePts(o.page, 0, 1);
  const want = await scr(o.page, [7, 0, 11, 5]);
  assert.ok(sameBox(boxOf(pts), want), `${JSON.stringify(boxOf(pts))} vs ${JSON.stringify(want)}`);
  // its four corners are the box's corners (a quarter turn keeps it square to the axes)
  for (const p of pts.slice(0, 4)) assert.ok([want.x, want.x + want.w].some((x) => Math.abs(p[0] - x) <= 0.5) && [want.y, want.y + want.h].some((y) => Math.abs(p[1] - y) <= 0.5), `corner ${p}`);
  // its sides and label went with it
  const side = boxOf((await o.page.evaluate(() => [...document.querySelectorAll('[data-ap="area-side"][data-tile="0,1"]')].map((e) => e.getAttribute('d')).join(' '))).match(/-?[\d.]+[ ,]-?[\d.]+/g).map((q) => q.split(/[ ,]/).map(Number)));
  assert.ok(sameBox(side, want), 'the sides moved');
  const l = (await labels(o.page, 'area-label')).find((q) => q.tile === '0,1');
  assert.ok(Math.abs(l.x + l.w / 2 - (want.x + want.w / 2)) <= 1 && Math.abs(l.y + l.h / 2 - (want.y + want.h / 2)) <= 1, 'the label at its center');
  // region() holds the moved tile
  const R = await o.page.evaluate(() => window.__t.A.region(0));
  assert.ok(R[2] >= 11 - 1e-9 && R[0] <= 0, JSON.stringify(R));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('AP.area: a rebuild of the beat draws the same labels and rects; show(), never played, finish() draws it all', async () => {
  const o = await open('laptop125', 'area');
  const snap = () => o.page.evaluate(() => ({
    tiles: [...document.querySelectorAll('[data-ap="area-tile"]')].map((e) => e.dataset.tile + ':' + e.getAttribute('d')).sort(),
    labels: [...document.querySelectorAll('[data-ap="area-label"], [data-ap="area-side-label"]')].map((e) => (e.dataset.tile || e.dataset.part) + ':' + e.textContent + ':' + e.style.transform).sort(),
  }));
  const first = await snap();
  await goto(o.page, 'area');
  assert.deepEqual(await snap(), first);
  const all = await o.page.evaluate(() => {
    scene.clear();
    const A = AP.area(scene, { across: [{ tex: 'a', len: 2 }], up: [{ tex: 'b', len: 1 }], tile: () => 'ab' });
    A.show().finish(); scene.render();
    return { sides: [...document.querySelectorAll('[data-ap="area-side"]')].map((e) => e.getAttribute('d')), lab: getComputedStyle(document.querySelector('[data-ap="area-label"]')).opacity };
  });
  assert.equal(all.sides.length, 4);
  assert.ok(all.sides.every((d) => pathPts(d).length === 2));
  assert.equal(all.lab, '1');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});
