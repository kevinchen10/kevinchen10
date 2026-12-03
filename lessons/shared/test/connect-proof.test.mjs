import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, buildWidgets, BEAT, open, inside } from './widget-helpers.mjs';

let browser;
before(async () => { buildWidgets(); browser = await chromium.launch(); });
after(async () => { await browser.close(); });

const logEvents = (h) => h.ev(() => { window.__ev = []; __t.w.on((e) => __ev.push(Object.assign({}, e))); });
const events = (h) => h.ev(() => __ev);

test('connect: select, unselect, join, repeat, refuse, need (laptop, mouse)', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.connect, state: 'exploring' });
  const at = await h.ev(() => { const e = document.querySelector('[data-pt="A"]'); return [e.getAttribute('role'), e.getAttribute('tabindex'), e.getAttribute('aria-label'), e.getAttribute('aria-pressed')]; });
  assert.deepEqual(at, ['button', '0', 'point A', 'false']);
  const r = await h.box('[data-pt="A"]');
  assert.ok(Math.abs(r.width - 44) < 2, `hit circle r 22 px (${r.width})`);
  await logEvents(h);
  await h.tap('[data-pt="A"]');
  assert.equal(await h.ev(() => document.querySelector('[data-pt="A"]').getAttribute('aria-pressed')), 'true');
  assert.equal(await h.strokeCount('#ffff00'), 1, 'a yellow ring on the selected point');
  await h.tap('[data-pt="A"]');
  assert.equal(await h.ev(() => document.querySelector('[data-pt="A"]').getAttribute('aria-pressed')), 'false');
  await h.tap('[data-pt="B"]'); await h.tap('[data-pt="A"]');     // joins in `pts` order: [A, B]
  assert.deepEqual(await h.ev(() => __t.w.joins()), [['A', 'B']]);
  assert.equal(await h.ev(() => __t.w.count()), 1);
  assert.equal(await h.strokeCount('#ffff00'), 0, 'the selection clears after a join');
  await h.tap('[data-pt="A"]'); await h.tap('[data-pt="B"]');     // the same pair again
  assert.equal(await h.ev(() => __t.w.count()), 1, 'a repeat does not count');
  await h.tap('[data-pt="A"]'); await h.tap('[data-pt="D"]');     // refused by allow()
  assert.equal(await h.ev(() => __t.w.count()), 1);
  const ev = await events(h);
  assert.deepEqual(ev.map((e) => e.kind), ['select', 'unselect', 'select', 'join', 'select', 'repeat', 'select', 'refused']);
  assert.deepEqual([ev[3].a, ev[3].b, ev[3].count], ['A', 'B', 1]);
  assert.equal(ev[7].reason, "That's a side.");
  assert.ok(ev[7].reason.length <= 30);
  assert.ok(await h.ev(() => [...document.querySelectorAll('#stage path')].some((p) => p.getAttribute('stroke-dasharray'))), 'a grey dashed flash for the refused pair');
  assert.equal(await h.locked(), true);
  assert.deepEqual(await h.ev(() => __t.w.allPairs()), [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D']]);
  assert.equal(await h.ev(() => __t.w.draft), undefined, 'draft is undefined until need joins');
  for (const [a, b] of [['A', 'C'], ['B', 'C']]) { await h.tap(`[data-pt="${a}"]`); await h.tap(`[data-pt="${b}"]`); }
  assert.equal(await h.locked(), true, '3 of 4');
  await h.tap('[data-pt="D"]'); await h.tap('[data-pt="B"]');
  assert.equal(await h.ev(() => __t.w.count()), 4);
  assert.deepEqual(await h.ev(() => __t.w.draft), [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D']]);
  await h.page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') === 'false', null, { timeout: 4000 });
  // keyboard: Tab to a point, Enter selects, Space joins
  await h.ev(() => __t.w.undo());
  assert.equal(await h.ev(() => __t.w.count()), 3);
  assert.equal(await h.ev(() => __t.w.draft), undefined);
  await h.ev(() => document.querySelector('[data-pt="C"]').focus());
  await h.page.keyboard.press('Enter');
  await h.ev(() => document.querySelector('[data-pt="D"]').focus());
  await h.page.keyboard.press(' ');
  assert.equal(await h.ev(() => __t.w.count()), 4);
  // setDraft draws exactly those joins at once
  await h.ev(() => __t.w.setDraft([['B', 'A'], ['C', 'B']]));
  assert.deepEqual(await h.ev(() => __t.w.joins()), [['A', 'B'], ['B', 'C']]);
  assert.equal(await h.ev(() => __t.w.draft), undefined);
  // clear() is an animation and resets the state
  await h.ev(() => { scene.play(__t.w.clear()); });
  assert.equal(await h.ev(() => __t.w.count()), 0);
  await h.page.waitForTimeout(700);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('connect: touch taps on a phone; lines are clipped and the guess survives a rebuild; lock', async () => {
  const h = await open(browser, 'phone360', { beat: BEAT.connect, state: 'exploring' });
  await h.tap('[data-pt="B"]'); await h.tap('[data-pt="C"]');
  assert.deepEqual(await h.ev(() => __t.w.joins()), [['B', 'C']]);
  const b = await h.box('[data-pt="B"]');
  assert.ok(inside(b, h.vp));
  await h.ctx.close();
  const g = await open(browser, 'laptop125', { beat: BEAT.connectLine });
  assert.equal(await g.ev(() => __t.w.count()), 0);
  await g.ev(() => __t.w.setDraft([['P', 'Q'], ['P', 'R'], ['Q', 'R']]));
  await g.page.waitForTimeout(100);
  assert.equal(await g.ev(() => __t.w.count()), 3);
  assert.deepEqual(await g.ev(() => __t.w.draft), [['P', 'Q'], ['P', 'R'], ['Q', 'R']]);
  // each drawn line runs out to the clip box (the stage), with arrowheads at both ends
  const spans = await g.ev(() => [...document.querySelectorAll('#world path')].filter((p) => p.getAttribute('stroke') === '#ffffff' && (p.getAttribute('d').match(/L/g) || []).length === 1).length);
  assert.equal(spans, 3);
  const chevrons = await g.ev(() => [...document.querySelectorAll('#world path')].filter((p) => p.getAttribute('stroke') === '#ffffff' && (p.getAttribute('d').match(/L/g) || []).length === 2).length);
  assert.equal(chevrons, 6);
  const ext = await g.ev(() => { const p = scene.cam.toScreen([0, 0]), q = scene.cam.toScreen([10, 6]); return [p[0], q[0]]; });
  const first = await g.ev(() => document.querySelector('#world path[stroke="#ffffff"]').getAttribute('d'));
  assert.ok(/^M/.test(first) && ext[1] > ext[0]);
  await g.next();
  await g.page.waitForFunction(() => document.body.dataset.mode === 'done');
  assert.equal(await g.ev(() => document.querySelector('[data-pt="P"]').getAttribute('tabindex')), '-1', 'lock');
  await g.page.setViewportSize({ width: 1280, height: 630 });
  await g.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'done', null, { timeout: 8000 });
  assert.equal(await g.ev(() => __t.w.count()), 3, 'rebuilt from the saved draft');
  assert.deepEqual(g.errors, []);
  await g.ctx.close();
});

test('proof: wide table beside the figure; blank and fill; inset', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.proof, state: 'done' });
  const cell = (id, c) => h.box(`[data-row="${id}"][data-cell="${c}"]`);
  const s1 = await cell('r1', 's'), r1 = await cell('r1', 'r'), s2 = await cell('r2', 's'), r2 = await cell('r2', 'r');
  assert.ok(r1.x > s1.x + s1.width - 1, 'reasons are a second column');
  assert.ok(Math.abs(r1.y - s1.y) < 12, 'a row shares a line');
  assert.ok(s2.y > s1.y + s1.height - 1, 'rows go down');
  assert.ok(r2.y >= s2.y - 12);
  assert.equal(await h.ev(() => getComputedStyle(document.querySelector('[data-row="r1"][data-cell="r"]')).color), 'rgb(136, 136, 136)', 'reasons are grey');
  const ins = await h.ev(() => __t.p.inset());
  assert.ok(ins.left > 100 && ins.top === undefined, `an inset on the left (${JSON.stringify(ins)})`);
  assert.ok(s1.x + (await h.box('[data-row="r2"][data-cell="r"]')).width < h.vp.width * 0.55, 'table stays in the left part');
  const box = await h.ev(() => __t.p.rowBox('r2'));
  assert.ok(box.y <= s2.y + 1 && box.y + box.h >= s2.y);
  assert.ok((await h.page.evaluate(() => document.body.innerText)).includes('statement'), 'header over the columns');
  // r3.r was blanked before it was shown: a dashed box, no text
  assert.equal(await h.ev(() => document.querySelectorAll('[data-row="r3"][data-cell="r"]').length), 0);
  assert.ok(await h.ev(() => [...document.querySelectorAll('#stage path')].some((p) => p.getAttribute('stroke-dasharray') && p.getAttribute('stroke') === '#888888')), 'a dashed 1.5 px box');
  await h.ev(() => { scene.play(__t.p.fill('r3', 'r', 'Division property of equality')); });
  await h.page.waitForTimeout(1200);
  const c = await h.ev(() => { const e = document.querySelector('[data-row="r3"][data-cell="r"]'); return [e.textContent, getComputedStyle(e).color]; });
  assert.deepEqual(c, ['Division property of equality', 'rgb(88, 196, 221)']);
  await h.ev(() => __t.p.blank('r2', 's'));
  assert.equal(await h.ev(() => document.querySelectorAll('[data-row="r2"][data-cell="s"]').length), 0, 'blank removes the text');
  await h.ev(() => __t.p.set('r2', 's', '2x = 8', { color: '#ffffff' }));
  assert.equal(await h.ev(() => document.querySelector('[data-row="r2"][data-cell="s"]').textContent.includes('2')), true);
  const mk = await h.ev(() => { const m = __t.p.mark('r1', true); return [m.constructor.name, m.space]; });
  assert.deepEqual(mk, ['Glyph', 'hud']);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('proof: one column on a phone, reasons under their statements in italic; inset on top', async () => {
  for (const name of ['phone', 'phone360']) {
    const h = await open(browser, name, { beat: BEAT.proof, state: 'done' });
    const s2 = await h.box('[data-row="r2"][data-cell="s"]'), r2 = await h.box('[data-row="r2"][data-cell="r"]');
    assert.ok(r2.y >= s2.y + s2.height - 2, 'reason under the statement');
    assert.ok(inside(s2, h.vp) && inside(r2, h.vp));
    assert.ok(r2.x + r2.width <= h.vp.width - 48 + 1, 'clear of the right zone');
    assert.equal(await h.ev(() => getComputedStyle(document.querySelector('[data-row="r2"][data-cell="r"]')).fontStyle), 'italic');
    const ins = await h.ev(() => __t.p.inset());
    assert.ok(ins.top > 60 && ins.left === undefined, JSON.stringify(ins));
    assert.ok((await h.page.evaluate(() => document.body.innerText)).includes('statement') === false, 'no header when narrow');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  }
});
