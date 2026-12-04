// The shared-code bugs that Chapter 1 and 2 lessons had to work around: each one is exercised here with real input.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, buildWidgets, BEAT, open, inside } from './widget-helpers.mjs';

let browser;
before(async () => { buildWidgets(); browser = await chromium.launch(); });
after(async () => { await browser.close(); });

test('chain.collapse() leaves no arrow over the merged box', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.chainCollapse, state: 'done' });
  assert.equal(await h.ev(() => __before), 3, 'three arrows before');
  await h.page.waitForTimeout(300);
  // n1 -> merged -> n4: two arrows, none of the old ones
  const arrows = await h.ev(() => scene.mobs.filter((m) => m.style.stroke === '#aaaaaa').length);
  assert.equal(arrows, 2, 'one arrow into the merged box and one out of it');
  const boxes = await h.ev(() => ['n1', 'n2+n3', 'n4'].map((id) => __t.ch.box(id)));
  const ys = await h.ev(() => scene.mobs.filter((m) => m.style.stroke === '#aaaaaa').map((m) => m.pts.map((p) => p[1])));
  for (const col of ys) for (const y of col) assert.ok(boxes.every((b) => !(y > b.y + 2 && y < b.y + b.h - 2)), 'no arrow runs through a box');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('chain.collapse(): a lesson that already faded the arrows itself still works', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.chain, state: 'done' });
  const err = await h.ev(async () => {
    try {
      const mobs = scene.mobs.filter((m) => m.style.stroke === '#aaaaaa');
      scene.instant = true;
      await scene.play(E.FadeOut(mobs));            // the old workaround
      await scene.play(__t.ch.collapse('n1', 'n2', 'both'));
      await scene.play(E.FadeOut(mobs));            // fading what is already gone
      scene.instant = false;
      return null;
    } catch (e) { return String(e); }
  });
  assert.equal(err, null);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const vp of ['laptop125', 'phone360']) {
  test(`chain.order(): taps during a slide never throw and the beat is never stuck (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.order });
    await h.tap('[data-link="n1"]');
    await h.tap('[data-link="n2"]');           // 0.9 s slide still running
    await h.tap('[data-link="n3"]');
    await h.tap('[data-link="n3"]');           // take back, still sliding
    await h.tap('[data-link="n3"]');
    await h.page.waitForTimeout(1500);
    assert.deepEqual(await h.ev(() => __t.w.draft), ['n1', 'n2', 'n3']);
    const settled = await h.ev(() => scene.running.size === 0);
    assert.equal(settled, true, 'no animation is left running');
    const rects = await h.ev(() => ['n1', 'n2', 'n3'].map((id) => __t.ch.box(id)));
    assert.ok(rects[0].y < rects[1].y || rects[0].x < rects[1].x, 'placed in order');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('chain.order(): the loose statements fit on a phone in teaching mode', async () => {
  const h = await open(browser, 'phone360', { mode: 'teach', beat: BEAT.orderFit });
  await h.page.waitForTimeout(1200);
  const stage = await h.ev(() => scene.size);
  const fits = async (label) => {
    const rects = await h.ev(() => ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'].map((id) => __t.ch.box(id)));
    for (const r of rects) assert.ok(r.y >= -1 && r.y + r.h <= stage.h + 1, `${label}: a statement is on the stage (y ${Math.round(r.y)}..${Math.round(r.y + r.h)} of ${Math.round(stage.h)})`);
  };
  await fits('all loose');
  for (const id of ['n1', 'n2', 'n3']) { await h.tap(`[data-link="${id}"]`); await h.page.waitForTimeout(1100); await fits('after ' + id); }
  for (const f of await h.page.locator('[data-link]').all()) { const b = await f.boundingBox(); assert.ok(inside(b, h.vp), 'every frame is on the screen'); }
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const vp of ['laptop125', 'phone360']) {
  test(`LG.ifThen: words dropped while a sentence changes fade out in place, no crash (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.ifthenDrop, state: 'done' });
    await h.page.waitForTimeout(500);
    const [t0] = [await h.ev(() => document.querySelector('#labels').textContent)];
    assert.ok(t0.includes('Ozarks') || t0.includes('If'), 'the sentence is back in words');
    assert.deepEqual(h.errors, [], 'no TypeError from a dropped word');
    await h.ctx.close();
  });
}

test('LG.ifThen: symbols keep their case (a, not b)', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.ifthenDrop, state: 'done' });
  const out = await h.ev(async () => {
    scene.instant = true;
    await scene.play(__t.it.toSymbols());
    const a = document.querySelector('#labels').textContent;
    await scene.play(__t.it.inverse());
    const b = document.querySelector('#labels').textContent;
    scene.instant = false;
    return [a, b];
  });
  const flat = (t) => t.replace(/\s+/g, ' ').trim();
  assert.ok(/not/.test(out[0]) && !/[A-Z]/.test(out[0]), `no capital in symbol mode: ${flat(out[0])}`);
  assert.ok(/^[a-z→ ]+$/.test(flat(out[1])) && flat(out[1]).includes('→'), `plain symbols, lower case: ${flat(out[1])}`);
  await h.ctx.close();
});

test('LG.euler: mobs holds no null entries', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.eulerChoice });
  assert.equal(await h.ev(() => __t.eu.mobs.every((m) => m && m.content !== null)), true);
  assert.equal(await h.ev(() => __t.eu.mobs.filter((m) => m).length === __t.eu.mobs.length), true);
  await h.ctx.close();
});

test('NL.line with dir -1: the arrowheads point outward', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.nlReversed, state: 'done' });
  const heads = await h.ev(() => { scene.render(); return __t.nl.mobs.filter((m) => m.pts && m.pts.length === 3 && m.style.width === 2 && m.pts[1][1] === 0).map((m) => ({ tip: m.pts[1][0], tail: (m.pts[0][0] + m.pts[2][0]) / 2 })); });
  assert.equal(heads.length, 2);
  heads.sort((a, b) => a.tip - b.tip);
  assert.ok(heads[0].tail > heads[0].tip, 'the left head points left');
  assert.ok(heads[1].tail < heads[1].tip, 'the right head points right');
  await h.ctx.close();
});

test('line.ruler(): the band and the numbers redraw while it is dragged', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.nlRuler, state: 'exploring' });
  const d0 = await h.ev(() => document.querySelector('[data-ruler="nl"]').getAttribute('d'));
  const px = await h.ev(() => { const a = scene.cam.toScreen([0, 0]), b = scene.cam.toScreen([1, 0]); return b[0] - a[0]; });
  const mid = await h.ev(() => scene.cam.toScreen([4, -0.45]));
  await h.page.mouse.move(mid[0], mid[1]); await h.page.mouse.down();
  await h.page.mouse.move(mid[0] + px * 1.2, mid[1], { steps: 3 });
  // no other animation is running: the move itself must ask for a redraw
  await h.page.waitForTimeout(150);
  assert.notEqual(await h.ev(() => document.querySelector('[data-ruler="nl"]').getAttribute('d')), d0, 'redrawn while the button is still down');
  await h.page.mouse.up();
  await h.ctx.close();
});

test('ctx.frame(): the camera is already there while the scene replays; anim.target tells where it will end', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.nlMarker });
  const r = await h.ev(async () => {
    scene.instant = true;
    const s0 = scene.cam.s;
    const a = scene.frame([0, 0, 2, 1.2]);
    const movedAtOnce = scene.cam.s !== s0;
    const tgt = a.target.s;
    await scene.play(a);
    const same = Math.abs(scene.cam.s - tgt) < 1e-9;
    scene.instant = false;
    const s1 = scene.cam.s;
    const b = scene.frame([0, 0, 20, 12]);
    const idleLive = scene.cam.s === s1;           // live: still an animation, nothing moves before it plays
    const tgt2 = b.target.s;
    scene.instant = true; await scene.play(b); scene.instant = false;
    return { movedAtOnce, same, idleLive, ok2: Math.abs(scene.cam.s - tgt2) < 1e-9 };
  });
  assert.deepEqual(r, { movedAtOnce: true, same: true, idleLive: true, ok2: true });
  await h.ctx.close();
});

test('LG.chain and W.options: insets keep room for a line above', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.nlMarker });
  const r = await h.ev(() => {
    const plain = LG.chain(scene, [{ id: 'p1', text: 'One.' }, { id: 'p2', text: 'Two.' }], { layout: 'column' });
    const roomy = LG.chain(scene, [{ id: 'q1', text: 'One.' }, { id: 'q2', text: 'Two.' }], { layout: 'column', insets: { top: 90 } });
    const o1 = W.options(scene, [{ id: 'a', text: 'Yes.' }], { place: 'top' });
    const o2 = W.options(scene, [{ id: 'a', text: 'Yes.' }], { place: 'top', insets: { top: 90 } });
    return { dy: roomy.box('q1').y - plain.box('p1').y, dyo: o2.rect('a').y - o1.rect('a').y };
  });
  assert.equal(Math.round(r.dy), 90); assert.equal(Math.round(r.dyo), 90);
  await h.ctx.close();
});
