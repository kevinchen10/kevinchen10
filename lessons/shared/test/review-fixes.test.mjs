// Regression tests for the shared-widget review findings: each one failed before its fix.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, buildWidgets, BEAT, open } from './widget-helpers.mjs';

let browser;
before(async () => { buildWidgets(); browser = await chromium.launch(); });
after(async () => { await browser.close(); });

const hit = (a, b, pad = 0) => a.x < b.x + b.w - pad && b.x < a.x + a.w - pad && a.y < b.y + b.h - pad && b.y < a.y + a.h - pad;
const rectOf = (r) => ({ x: r.x, y: r.y, w: r.width, h: r.height });
// bounding boxes of the green check marks and red crosses on the stage
const marks = (h) => h.ev(() => [...document.querySelectorAll('#stage g')].filter((g) => { const p = g.querySelector('path'); return p && g.getAttribute('pointer-events') === 'none' && g.children.length === 1 && ['#83c167', '#fc6255'].includes((p.getAttribute('stroke') || '').toLowerCase()) && g.getAttribute('opacity') !== '0'; }).map((g) => { const r = g.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, c: g.querySelector('path').getAttribute('stroke').toLowerCase() }; }));
const toDone = async (h) => { await h.next(); await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 12000 }); await h.page.waitForTimeout(200); };

test('sorter: placing the last two cards with no wait leaves no stale card on screen (box and Euler)', async () => {
  for (const name of ['laptop125', 'phone360']) {
    const h = await open(browser, name, { beat: BEAT.sort });
    await h.tap('[data-bin="true"]'); await h.tap('[data-bin="true"]');
    await h.tap('[data-bin="false"]'); await h.tap('[data-bin="unsure"]');   // taps 3 and 4 back to back
    await h.page.waitForTimeout(600);
    assert.equal(await h.ev(() => document.querySelector('[data-card]').getAttribute('opacity')), '0', `card frame hidden on ${name}`);
    assert.equal(await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.includes('missed the dog') && Number(l.style.opacity) > 0).length), 0, 'no card text left');
    await toDone(h);
    assert.ok((await h.page.evaluate(() => document.body.innerText)).includes('of 4 right'));
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  }
  const e = await open(browser, 'laptop125', { beat: BEAT.sortEuler });
  await e.tap('[data-region-anchor="oz"]'); await e.tap('[data-region-anchor="us"]'); await e.tap('[data-region-anchor="out"]');
  await e.page.waitForTimeout(600);
  assert.equal(await e.ev(() => document.querySelector('[data-card]').getAttribute('opacity')), '0');
  assert.equal(await e.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent === 'lives in Canada' && Number(l.style.opacity) > 0).length), 0);
  await e.ctx.close();
});

test('euler regionChoice: the cross is painted over the region fills', async () => {
  for (const name of ['laptop125', 'phone360']) {
    const h = await open(browser, name, { beat: BEAT.eulerChoice });
    await h.tap('[data-region-anchor="a"]');
    await toDone(h);
    const m = await marks(h);
    assert.equal(m.length, 1, 'one cross');
    assert.equal(m[0].c, '#fc6255');
    const order = await h.ev(() => {
      const g = [...document.querySelectorAll('#stage g')].find((x) => { const p = x.querySelector('path'); return p && x.getAttribute('pointer-events') === 'none' && (p.getAttribute('stroke') || '').toLowerCase() === '#fc6255'; });
      const kids = [...g.parentNode.children], at = kids.indexOf(g);
      const fills = [...document.querySelectorAll('#stage path')].filter((p) => p.parentNode === g.parentNode && p.getAttribute('stroke') === 'none');
      return { at, lastFill: Math.max(...fills.map((p) => kids.indexOf(p))), regions: Math.max(...[...document.querySelectorAll('[data-region]')].map((p) => kids.indexOf(p))) };
    });
    assert.ok(order.at > order.lastFill && order.at > order.regions, `the mark comes after every fill in paint order: ${JSON.stringify(order)}`);
    await h.ctx.close();
  }
});

test('euler layout same: the second circle has an anchor; taps choose the first', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.sortSame });
  assert.deepEqual(await h.ev(() => __t.eu.anchor('second').map((v) => Math.round(v * 100) / 100)), await h.ev(() => __t.eu.anchor('first').map((v) => Math.round(v * 100) / 100)));
  assert.ok(await h.ev(() => __t.eu.regions().every((r) => r.anchor.every(Number.isFinite))));
  await h.tap('[data-region-anchor="first"]');
  assert.equal(await h.ev(() => __t.w.draft), 'first', 'the first circle wins the tie');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('ifThen.askPart: the mark sits off the text line; frames leave the neighbours alone', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.ifthen });
  const labels = () => h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim()).map((l) => { const r = l.getBoundingClientRect(); return { t: l.textContent.trim(), x: r.x, y: r.y, w: r.width, h: r.height }; }));
  const fr = rectOf(await h.box('[data-part="a"]'));
  for (const l of (await labels()).filter((x) => x.t === 'If' || x.t.startsWith(', then'))) assert.ok(!hit(fr, l, 4), `the frame of a does not cover "${l.t}"`);
  await h.tap('[data-part="a"]');
  await toDone(h);
  const m = await marks(h);
  assert.equal(m.length, 1);
  for (const l of await labels()) assert.ok(!hit(m[0], l, 1), `the cross does not sit on "${l.t}"`);
  await h.ctx.close();
});

test('ifThen on a phone: punctuation never starts a line', async () => {
  const h = await open(browser, 'phone360', { beat: BEAT.ifthenPhone });
  const ls = await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() && l.getBoundingClientRect().y < 260).map((l) => { const r = l.getBoundingClientRect(); return { t: l.textContent.trim(), x: r.x, y: r.y, w: r.width, h: r.height }; }));
  const pick = (t) => ls.find((l) => l.t === t || l.t.startsWith(t));
  const a = pick('you go to the airport'), then = pick(', then'), b = pick('you see the cabs'), dot = pick('.');
  assert.ok(a && then && b && dot, JSON.stringify(ls));
  const rows = (o) => [Math.round(o.y / 6)];
  const lastLine = (o) => o.y + o.h;   // wrapped phrases: compare the bottom of the phrase with the piece after it
  assert.ok(Math.abs(lastLine(a) - lastLine(then)) < 12 || a.y <= then.y + 4, `", then" shares a line with the phrase before it: ${JSON.stringify([a, then])}`);
  assert.ok(then.x > a.x || then.y > a.y, 'comma follows the phrase');
  assert.ok(Math.abs(lastLine(b) - lastLine(dot)) < 12, `"." shares the last line with the phrase before it: ${JSON.stringify([b, dot])}`);
  assert.ok(dot.x > b.x || dot.y > b.y);
  void rows;
  for (const l of ls) assert.ok(l.x >= 40 && l.x + l.w <= h.vp.width - 40, `"${l.t}" stays on the screen`);
  await h.ctx.close();
});

// every [data-link] label lies inside its frame
const labelsInFrames = async (h, texts) => {
  const r = await h.ev((t) => Object.entries(t).map(([id, text]) => {
    const f = document.querySelector(`[data-link="${id}"]`).getBoundingClientRect();
    const l = [...document.querySelectorAll('#labels .lbl')].find((e) => e.textContent.replace(/\s+/g, ' ').trim() === text);
    const b = l.getBoundingClientRect();
    return { id, f: [f.x, f.y, f.right, f.bottom], b: [b.x, b.y, b.right, b.bottom] };
  }), texts);
  for (const { id, f, b } of r) assert.ok(b[0] >= f[0] - 1 && b[1] >= f[1] - 1 && b[2] <= f[2] + 1 && b[3] <= f[3] + 1, `${id} label ${b.map(Math.round)} inside frame ${f.map(Math.round)} at ${h.vp.width}`);
};
const LONG = { n1: 'If you go to the airport, you see the cabs lined up.', n2: 'If you see the cabs lined up, you know a plane has landed.', n3: 'If a plane has landed, passengers are waiting for a ride.' };

test('chain: long node text wraps inside its frame (snake at 1093, column at 360, row falls back on phones)', async () => {
  for (const name of ['laptop125', 'phone360']) {
    const h = await open(browser, name, { beat: BEAT.chainLong, state: 'done' });
    await labelsInFrames(h, LONG);
    await h.ctx.close();
    const o = await open(browser, name, { beat: BEAT.orderLong });
    await labelsInFrames(o, { n1: LONG.n1, n2: LONG.n2, n3: 'If a plane has landed, passengers are waiting.' });
    const bs = await Promise.all(['n1', 'n2', 'n3'].map((i) => o.box(`[data-link="${i}"]`)));
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(!hit(rectOf(bs[i]), rectOf(bs[j])), `pool nodes ${i} and ${j} do not overlap on ${name}`);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('options: on a phone the cross never lands on another box', async () => {
  const h = await open(browser, 'phone360', { beat: BEAT.optsLong });
  await h.tap('[data-opt="a"]');
  await toDone(h);
  const boxes = await Promise.all(['a', 'b', 'c'].map(async (i) => rectOf(await h.box(`[data-opt="${i}"]`))));
  const m = await marks(h);
  assert.equal(m.length, 1);
  for (const [i, b] of boxes.entries()) assert.ok(!hit(m[0], b), `the cross does not touch box ${i}`);
  assert.ok(m[0].x >= 0 && m[0].x + m[0].w <= h.vp.width);
  await h.ctx.close();
});

test('sorter on a phone: every mark sits inside the bin of its own tag', async () => {
  for (const name of ['phone360', 'phone']) {
    const h = await open(browser, name, { beat: BEAT.sort });
    const put = { c1: 'true', c2: 'false', c3: 'false', c4: 'unsure' };
    for (const id of ['c1', 'c2', 'c3', 'c4']) await h.tap(`[data-bin="${put[id]}"]`);
    await toDone(h);
    const m = await marks(h);
    assert.equal(m.length, 4, 'a check or cross for each card');
    for (const id of Object.keys(put)) {
      const t = rectOf(await h.box(`[data-tag="${id}"]`)), b = rectOf(await h.box(`[data-bin="${put[id]}"]`));
      // the mark sits beside its tag, or on its own row below it when the bin is too narrow for both
      const dist = (k) => Math.hypot(k.x + k.w / 2 - (t.x + t.w / 2), k.y + k.h / 2 - (t.y + t.h / 2));
      const mine = m.filter((k) => k.x + k.w / 2 >= b.x && k.x + k.w / 2 <= b.x + b.w && k.y + k.h / 2 >= t.y + t.h / 2 - 14).sort((p, q) => dist(p) - dist(q))[0];
      assert.ok(mine, `a mark beside ${id}`);
      assert.ok(!hit(mine, t), `the mark of ${id} does not cover its tag on ${name}: ${JSON.stringify([mine, t])}`);
      assert.ok(mine.x >= b.x - 1 && mine.x + mine.w <= b.x + b.w + 1, `the mark of ${id} stays in its bin on ${name}: ${JSON.stringify([mine, b])}`);
      assert.ok(mine.c === (id === 'c2' ? '#fc6255' : '#83c167'));
    }
    await h.ctx.close();
  }
});

test('sorter on a phone in teaching mode: no mark covers a tag, and no tag or header leaves its bin', async () => {
  const h = await open(browser, 'phone360', { mode: 'teach', beat: BEAT.sort });
  const put = { c1: 'true', c2: 'false', c3: 'false', c4: 'unsure' };
  for (const id of ['c1', 'c2', 'c3', 'c4']) await h.tap(`[data-bin="${put[id]}"]`);
  await toDone(h);
  const m = await marks(h);
  assert.equal(m.length, 4);
  for (const id of Object.keys(put)) {
    const t = rectOf(await h.box(`[data-tag="${id}"]`)), b = rectOf(await h.box(`[data-bin="${put[id]}"]`));
    for (const k of m) assert.ok(!hit(k, t), `a mark covers the tag of ${id}: ${JSON.stringify([k, t])}`);
    assert.ok(t.x >= b.x - 1 && t.x + t.w <= b.x + b.w + 1, `the tag of ${id} stays in its bin`);
  }
  const heads = await h.ev(() => [...document.querySelectorAll('#labels .lbl.text')].filter((l) => ['true', 'false', 'not certain'].includes(l.textContent.trim())).map((l) => { const r = document.createRange(); r.selectNodeContents(l); const b = r.getBoundingClientRect(); return { x: b.x, right: b.right }; }));
  const bins = await Promise.all(['true', 'false', 'unsure'].map(async (i) => rectOf(await h.box(`[data-bin="${i}"]`))));
  for (const hd of heads) assert.ok(bins.some((b) => hd.x >= b.x - 1 && hd.right <= b.x + b.w + 1), 'a header fits inside its bin');
  await h.ctx.close();
});

test('sorter: two cards into one Euler region by tapping its anchor twice', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.sortEuler });
  await h.tap('[data-region-anchor="oz"]');
  await h.tap('[data-region-anchor="oz"]');
  assert.equal(await h.ev(() => __t.w.placed()), 2, 'the second tap placed the next card');
  assert.equal(await h.ev(() => document.querySelectorAll('[data-tag]').length), 2);
  await h.tap('[data-region-anchor="oz"]');
  assert.deepEqual(await h.ev(() => __t.w.draft), { p1: 'oz', p2: 'oz', p3: 'oz' });
  await h.ctx.close();
});

test('sorter: a tex card with no tag shows its TeX through KaTeX', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.sortTex });
  await h.tap('[data-bin="yes"]'); await h.tap('[data-bin="no"]');
  await h.page.waitForTimeout(300);
  assert.ok(await h.ev(() => document.querySelectorAll('#labels .lbl .katex').length) >= 2, 'both tags are KaTeX');
  assert.equal(await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.includes('\\to')).length), 0, 'no TeX source on screen');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('number line: the brace clears point names, coordinates, the bar label and tick numbers', async () => {
  for (const name of ['laptop125', 'phone360']) {
    const h = await open(browser, name, { beat: BEAT.nlBars, state: 'done' });
    const r = await h.ev(() => {
      const b = __t.brace.el.getBoundingClientRect();
      const labels = [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() && Number(l.style.opacity) > 0).map((l) => { const q = l.getBoundingClientRect(); return { t: l.textContent.trim(), x: q.x, y: q.y, w: q.width, h: q.height }; });
      return { b: { x: b.x, y: b.y, w: b.width, h: b.height }, labels };
    });
    const others = r.labels.filter((l) => l.y + l.h / 2 > r.b.y);   // the brace's own label sits beyond its cusp
    assert.ok(others.length >= 5, 'names, numbers and bar label found');
    for (const l of others) assert.ok(!hit(r.b, l, 1), `brace ${JSON.stringify(r.b)} clear of "${l.t}" ${JSON.stringify(l)} on ${name}`);
    await h.ctx.close();
  }
});

test('connect: label offsets grow with the teaching-mode scale', async () => {
  const dist = async (mode) => {
    const h = await open(browser, 'laptop125', { beat: BEAT.connect, state: 'exploring', mode });
    const l = await h.ev(() => { const e = [...document.querySelectorAll('#labels .lbl')].find((x) => x.textContent.trim() === 'A'); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const d = await h.center('[data-pt="A"]');
    await h.ctx.close();
    return Math.hypot(l[0] - d[0], l[1] - d[1]);
  };
  const learn = await dist('learn'), teach = await dist('teach');
  assert.ok(learn >= 19, `learn offset ${learn}`);
  assert.ok(teach / learn > 1.2, `teach ${teach} vs learn ${learn}`);
});

test('phones: no tap-highlight flash on the stage', async () => {
  const h = await open(browser, 'phone360', { beat: BEAT.opts });
  assert.equal(await h.ev(() => getComputedStyle(document.getElementById('stage')).getPropertyValue('-webkit-tap-highlight-color')), 'rgba(0, 0, 0, 0)');
  await h.ctx.close();
});
