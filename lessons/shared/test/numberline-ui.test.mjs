import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, buildWidgets, BEAT, open, inside } from './widget-helpers.mjs';

let browser;
before(async () => { buildWidgets(); browser = await chromium.launch(); });
after(async () => { await browser.close(); });

const screenOf = (h, c) => h.ev((x) => scene.cam.toScreen(__t.nl.x(x)), c);
const play = (h, expr) => h.ev(async (e) => { scene.instant = true; await scene.play(new Function('return (' + e + ')')()); scene.instant = false; }, expr);

test('marker: tap, snap, drag, keys, readout, lock, reveal, rebuild (laptop, mouse)', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.nlMarker });
  const attrs = await h.ev(() => { const e = document.querySelector('[data-marker="m"]'); return ['role', 'tabindex', 'aria-label', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax'].map((k) => e.getAttribute(k)); });
  assert.equal(attrs[0], 'slider'); assert.equal(attrs[1], '0'); assert.ok(attrs[2].length > 5); assert.deepEqual(attrs.slice(3), ['5', '0', '10']);
  assert.ok(await h.ev(() => !!document.querySelector('[data-track="m"]')));
  const hb = await h.box('[data-track="m"]');
  assert.ok(hb.height >= 39 && hb.height <= 41, `the hit band is 40 px tall (${hb.height})`);
  assert.equal(await h.ev(() => document.querySelector('[data-marker="m"]').parentNode.querySelector('circle[fill="#888888"]') !== null), true, 'grey until the learner acts');
  assert.equal(await h.ev(() => __t.m.draft), undefined);
  assert.equal(await h.locked(), true);
  const at = async (c, dy = 0) => { const [x, y] = await screenOf(h, c); await h.tapAt(x, y + dy); };
  await at(3);
  assert.equal(await h.ev(() => __t.m.draft), 3);
  assert.equal(await h.locked(), false);
  await at(3.4);   assert.equal(await h.ev(() => __t.m.draft), 3, '3.4 snaps to 3');
  await at(7.6);   assert.equal(await h.ev(() => __t.m.draft), 8, '7.6 snaps to 8');
  await at(6, 15); assert.equal(await h.ev(() => __t.m.draft), 6, 'inside the 40 px band');
  await at(-0.2);  assert.equal(await h.ev(() => __t.m.draft), 0, 'clamped to the range');
  await at(10.25); assert.equal(await h.ev(() => __t.m.draft), 10);
  // a real drag on the handle
  await h.drag(await screenOf(h, 10), await screenOf(h, 2.2));
  assert.equal(await h.ev(() => __t.m.draft), 2);
  assert.equal(await h.ev(() => document.querySelector('[data-marker="m"]').getAttribute('aria-valuenow')), '2');
  const read = await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.style.color === 'rgb(255, 255, 0)').map((l) => l.textContent));
  assert.deepEqual(read, ['2'], 'the snapped value in yellow above the marker');
  const yellow = await h.ev(() => document.querySelector('circle[fill="#ffff00"]') !== null);
  assert.ok(yellow);
  // keyboard
  await h.ev(() => __t.m.setDraft(undefined));
  await h.ev(() => document.querySelector('[data-marker="m"]').focus());
  await h.page.keyboard.press('ArrowLeft');  assert.equal(await h.ev(() => __t.m.draft), 5, 'the first key press accepts the start');
  await h.page.keyboard.press('ArrowRight'); assert.equal(await h.ev(() => __t.m.draft), 6);
  await h.page.keyboard.press('ArrowLeft'); await h.page.keyboard.press('ArrowLeft'); assert.equal(await h.ev(() => __t.m.draft), 4);
  await h.page.keyboard.press('Shift+ArrowRight'); assert.equal(await h.ev(() => __t.m.draft), 9);
  await h.page.keyboard.press('Shift+ArrowRight'); assert.equal(await h.ev(() => __t.m.draft), 10, 'clamped');
  await h.page.keyboard.press('Home'); assert.equal(await h.ev(() => __t.m.draft), 0);
  await h.page.keyboard.press('End');  assert.equal(await h.ev(() => __t.m.draft), 10);
  // reveal with a wrong guess and markWrong
  await at(4);
  assert.equal(await h.ev(() => __t.m.judge()), undefined);
  await h.next();
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  assert.equal(await h.ev(() => __t.m.judge()), 'wrong');
  assert.ok(await h.ev(() => document.querySelector('circle[fill="#58c4dd"]') !== null), 'a blue dot at the truth');
  assert.ok((await h.strokeCount('#fc6255')) >= 1, 'a cross (markWrong)');
  assert.equal(await h.ev(() => document.querySelector('[data-marker="m"]').getAttribute('tabindex')), '-1', 'lock');
  const kept = await h.ev(() => __t.m.draft);
  await at(9);
  assert.equal(await h.ev(() => __t.m.draft), kept, 'a locked marker does not move');
  // rebuild keeps the guess and the reveal
  await h.page.setViewportSize({ width: 1280, height: 630 });
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done' && player.rebuilds > 0, null, { timeout: 8000 });
  assert.equal(await h.ev(() => __t.m.draft), 4);
  assert.ok(await h.ev(() => document.querySelector('circle[fill="#58c4dd"]') !== null));
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('marker: a right guess gets a check mark; touch taps and drags on phones', async () => {
  const h = await open(browser, 'phone360', { beat: BEAT.nlMarker });
  const [x, y] = await screenOf(h, 7);
  await h.tapAt(x, y);
  assert.equal(await h.ev(() => __t.m.draft), 7);
  const b = await h.box('[data-marker="m"]');
  assert.ok(inside(b, h.vp));
  await h.next();
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  assert.equal(await h.ev(() => __t.m.judge()), 'right');
  assert.ok((await h.strokeCount('#83c167')) >= 1);
  assert.equal(await h.strokeCount('#fc6255'), 0);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('ruler: drag, snap, bounds, onRelease, keys; fixed points read new coordinates', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.nlRuler, state: 'exploring' });
  const at = await h.ev(() => { const e = document.querySelector('[data-ruler="nl"]'); return ['role', 'tabindex', 'aria-label'].map((k) => e.getAttribute(k)); });
  assert.deepEqual([at[0], at[1]], ['slider', '0']); assert.ok(at[2].length > 5);
  assert.equal(await h.locked(), true);
  assert.equal(await h.ev(() => __t.A.c()), 2.5);
  assert.equal(await h.ev(() => __t.B.c()), 6);
  const px = await h.ev(() => { const a = scene.cam.toScreen([0, 0]), b = scene.cam.toScreen([1, 0]); return b[0] - a[0]; });
  const mid = await h.ev(() => scene.cam.toScreen([4, -0.45]));       // inside the band
  const states = await h.ev(() => { window.__st = []; __t.r.on((s) => __st.push(s.at)); });
  await h.drag(mid, [mid[0] + px * 1.3, mid[1]]);                       // 1.3 units -> snaps to +1
  assert.equal(await h.ev(() => __t.nl.state().at), 2);
  assert.equal(await h.ev(() => __t.A.c()), 1.5, 'a point fixed in the world reads its new coordinate');
  assert.equal(await h.ev(() => __t.B.c()), 6, 'a point riding the numbering keeps its coordinate');
  assert.equal(await h.ev(() => __t.B.x()), 8);
  assert.deepEqual(await h.ev(() => __rel), [2], 'onRelease fires once when the drag ends');
  assert.ok((await h.ev(() => __st)).length >= 1);
  assert.equal(await h.locked(), false, 'the explore is done once the ruler moved');
  const m2 = await h.ev(() => scene.cam.toScreen([5, -0.45]));
  await h.drag(m2, [m2[0] + px * 9, m2[1]]);
  assert.equal(await h.ev(() => __t.nl.state().at), 3, 'bounds: at most 3');
  const m3 = await h.ev(() => scene.cam.toScreen([6, -0.45]));
  await h.drag(m3, [m3[0] - px * 12, m3[1]]);
  assert.equal(await h.ev(() => __t.nl.state().at), -1, 'bounds: at least -1');
  assert.equal(await h.ev(() => document.querySelector('[data-ruler="nl"]').getAttribute('aria-valuenow')), '−1');
  await h.ev(() => document.querySelector('[data-ruler="nl"]').focus());
  await h.page.keyboard.press('ArrowRight'); assert.equal(await h.ev(() => __t.nl.state().at), 0);
  await h.page.keyboard.press('ArrowLeft'); await h.page.keyboard.press('ArrowLeft'); assert.equal(await h.ev(() => __t.nl.state().at), -1, 'bounded');
  await h.page.keyboard.press('Shift+ArrowRight'); assert.equal(await h.ev(() => __t.nl.state().at), 3);
  assert.equal(await h.ev(() => __rel.length), 7, 'one onRelease per drag and per key press');
  // the white line stays fixed; the band moved
  const lineD = await h.ev(() => document.querySelector('#world path[stroke="#ffffff"]').getAttribute('d'));
  assert.ok(lineD.startsWith('M'));
  await h.ev(() => __t.r.lock());
  assert.equal(await h.ev(() => document.querySelector('[data-ruler="nl"]').getAttribute('tabindex')), '-1');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('line: slide, flip, set and extend move the numbering; points follow; region holds the line', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.nlRuler, state: 'exploring' });
  await h.ev(async () => { scene.instant = true; await scene.play(__t.nl.slide(2)); scene.instant = false; });
  assert.deepEqual(await h.ev(() => __t.nl.state()), { at: 3, unit: 1, dir: 1 });
  assert.equal(await h.ev(() => __t.A.c()), 0.5, 'fixed point A (x = 3.5): coordinate 0.5');
  assert.equal(await h.ev(() => __t.B.c()), 6);
  await h.ev(async () => { scene.instant = true; await scene.play(__t.nl.flip(2)); scene.instant = false; });
  const s = await h.ev(() => __t.nl.state());
  assert.deepEqual(s, { at: 7, unit: 1, dir: -1 }, 'reversed about coordinate 2: it still sits at world x = 5');
  assert.equal(await h.ev(() => __t.nl.x(2)[0]), 5);
  assert.equal(await h.ev(() => __t.A.c()), 3.5);
  assert.equal(await h.ev(() => __t.B.c()), 6, 'a rider keeps its coordinate');
  assert.equal(await h.ev(() => __t.B.x()), 1);
  assert.equal(await h.ev(() => __t.nl.c([7, 0])), 0);
  // an animated slide reaches the same end state after real time
  await h.ev(() => { scene.instant = false; scene.play(__t.nl.slide(-1, { runTime: 0.4 })); });
  await h.page.waitForTimeout(900);
  assert.equal(await h.ev(() => __t.nl.state().at), 6);
  await h.ev(() => __t.nl.set({ at: 0, dir: 1 }));
  assert.deepEqual(await h.ev(() => __t.nl.state()), { at: 0, unit: 1, dir: 1 });
  const ticks = () => h.ev(() => __t.nl.mobs.filter((m) => m.scene && m.pts && m.pts.length === 2 && m.vis !== undefined).length);
  const before = await ticks();
  await h.ev(async () => { scene.instant = true; await scene.play(__t.nl.extend([0, 12])); scene.instant = false; });
  assert.ok((await ticks()) > before, 'new ticks are drawn when the line is extended');
  const box = await h.ev(() => __t.nl.region());
  assert.ok(box[0] < 0 && box[2] > 12 && box[1] < -0.9 && box[3] > 0, JSON.stringify(box));
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('bars, braces and points: live labels follow the numbering and moveTo', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.nlBars, state: 'done' });
  const labels = () => h.ev(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent));
  let L = await labels();
  assert.ok(L.some((t) => t.includes('PQ=4')), L.join('|'));
  assert.ok(L.some((t) => t === '4'), 'the brace label');
  assert.ok(L.some((t) => t === '6'), 'the coordinate of Q written under it');
  await h.ev(async () => { scene.instant = true; await scene.play(__t.Q.moveTo(9)); scene.instant = false; });
  L = await labels();
  assert.ok(L.some((t) => t.includes('PQ=7')), L.join('|'));
  assert.equal(await h.ev(() => __t.Q.c()), 9);
  await h.ev(async () => { scene.instant = true; await scene.play(__t.bar.moveTo({ a: 0, b: 3 })); scene.instant = false; });
  L = await labels();
  assert.ok(L.some((t) => t.includes('PQ=3')), L.join('|'));
  await h.ev(() => __t.bar.set({ a: 1, b: 2, lift: 12 }));
  await h.page.waitForTimeout(150);
  assert.ok((await labels()).some((t) => t.includes('PQ=1')));
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
