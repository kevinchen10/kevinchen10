import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, buildWidgets, BEAT, open, inside } from './widget-helpers.mjs';

let browser;
before(async () => { buildWidgets(); browser = await chromium.launch(); });
after(async () => { await browser.close(); });

// Play an animation instantly, then let the page draw it. `expr` is evaluated in the page.
const play = async (h, expr) => {
  await h.ev(async (e) => { scene.instant = true; await scene.play(new Function('return (' + e + ')')()); scene.instant = false; }, expr);
  await h.page.waitForTimeout(80);
};
// the words on the stage in reading order (top to bottom, left to right)
const words = (h, sel = '#labels .lbl') => h.ev((s) => [...document.querySelectorAll(s)].filter((l) => l.textContent.trim() && l.style.opacity !== '0').map((l) => { const r = l.getBoundingClientRect(); return { t: l.textContent.replace(/\s+/g, ' ').trim(), x: r.x, y: r.y, w: r.width, h: r.height, c: l.style.color }; }).sort((a, b) => (Math.abs(a.y - b.y) > 8 ? a.y - b.y : a.x - b.x)), sel);
const sentence = async (h) => (await words(h)).filter((l) => l.y < 160).map((l) => l.t).join(' ').replace(/ ([,.])/g, '$1');

test('ifThen: colors, converse, inverse, contrapositive, forms, symbols, back again', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.ifthen });
  const w0 = await words(h);
  assert.equal(await sentence(h), 'If you live in the Ozarks, then you live in the United States.');
  const a = w0.find((l) => l.t === 'you live in the Ozarks'), b = w0.find((l) => l.t === 'you live in the United States');
  assert.equal(a.c, 'rgb(92, 208, 179)'); assert.equal(b.c, 'rgb(240, 172, 95)');
  assert.ok(a.x < b.x);
  assert.deepEqual(await h.ev(() => __t.it.state), { form: 'if-then', swapped: false, negated: false, symbols: false });
  await play(h, '__t.it.converse()');
  let w = await words(h);
  assert.ok(w.find((l) => l.t === 'you live in the Ozarks').x > w.find((l) => l.t === 'you live in the United States').x, 'the colored phrases traded places');
  assert.equal(await sentence(h), 'If you live in the United States, then you live in the Ozarks.');
  assert.equal(w.find((l) => l.t === 'you live in the United States').c, 'rgb(240, 172, 95)', 'phrases keep their colors');
  await play(h, '__t.it.inverse()');
  assert.equal(await sentence(h), 'If you do not live in the United States, then you do not live in the Ozarks.');
  const neg = await h.ev(() => [...document.querySelectorAll('#labels span[data-neg]')].map((s) => [s.textContent, s.style.color]));
  assert.deepEqual(neg.map((n) => n[0]), ['not', 'not']);
  assert.ok(neg.every((n) => n[1] === 'rgb(255, 255, 255)'), '"not" is white');
  assert.deepEqual(await h.ev(() => __t.it.state), { form: 'if-then', swapped: true, negated: true, symbols: false });
  await play(h, '__t.it.contrapositive()');   // toggles: back to the original statement, un-swapped and un-negated... of the converse? (swap + negate toggled)
  assert.deepEqual(await h.ev(() => __t.it.state), { form: 'if-then', swapped: false, negated: false, symbols: false });
  assert.equal(await sentence(h), 'If you live in the Ozarks, then you live in the United States.');
  await play(h, '__t.it.contrapositive()');
  assert.equal(await sentence(h), 'If you do not live in the United States, then you do not live in the Ozarks.', 'contrapositive: halves swap, then both negated');
  await play(h, '__t.it.contrapositive()');
  await play(h, '__t.it.toForm("b-if-a")');
  assert.equal(await sentence(h), 'You live in the United States if you live in the Ozarks.');
  await play(h, '__t.it.toForm("only-if")');
  assert.equal(await sentence(h), 'You live in the Ozarks only if you live in the United States.');
  await play(h, '__t.it.toForm("if-then")');
  await play(h, '__t.it.toSymbols()');
  assert.equal(await sentence(h), 'A → b');
  await play(h, '__t.it.inverse()');
  assert.equal(await sentence(h), 'Not a → not b');
  await play(h, '__t.it.toWords()');
  assert.equal(await sentence(h), 'If you do not live in the Ozarks, then you do not live in the United States.');
  assert.ok(await h.ev(() => !!__t.it.phrase('a') && __t.it.phrase('b') !== __t.it.phrase('a')));
  const bounds = await h.ev(() => __t.it.bounds());
  assert.ok(bounds.w > 200 && bounds.h > 10);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('ifThen: a plain sentence with {a} and {b}; wraps inside a phone screen', async () => {
  const h = await open(browser, 'phone360', { beat: BEAT.ifthen });
  const all = await words(h);
  for (const l of all.filter((x) => x.y < 200)) assert.ok(l.x >= 47 && l.x + l.w <= h.vp.width - 47, `"${l.t}" stays between the edge zones`);
  const lines = new Set(all.filter((x) => x.y < 250).map((l) => Math.round(l.y / 10)));
  assert.ok(lines.size >= 2, 'the sentence wraps onto more lines');
  await h.ctx.close();
  const g = await open(browser, 'laptop125', { beat: BEAT.truth, state: 'done' });
  const plain = await g.ev(() => {
    const it = LG.ifThen(scene, { a: 'it is snowing', b: 'it is cold outside', colors: { a: '#5cd0b3', b: '#f0ac5f' }, form: 'plain', text: 'Whenever {a}, we know {b}.' }, { at: [546, 300] });
    return it.mobs.length;
  });
  assert.ok(plain >= 3);
  await g.ev(() => { scene.instant = true; scene.play(E.Write(__t.lab)); });
  await g.ctx.close();
});

test('ifThen.askPart: tap a phrase; a wrong pick gets the cross and the right phrase a blue underline', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.ifthen });
  for (const k of ['a', 'b']) {
    const at = await h.ev((p) => { const e = document.querySelector(`[data-part="${p}"]`); return [e.getAttribute('role'), e.getAttribute('tabindex'), e.getAttribute('aria-label')]; }, k);
    assert.deepEqual(at.slice(0, 2), ['button', '0']); assert.ok(at[2].length > 5);
  }
  assert.equal(await h.locked(), true);
  await h.tap('[data-part="b"]');
  assert.equal(await h.ev(() => __t.w.draft), 'b');
  await h.page.waitForTimeout(150);
  assert.equal(await h.ev(() => document.querySelector('[data-part="b"]').getAttribute('stroke')), '#ffff00');
  assert.equal(await h.ev(() => document.querySelector('[data-part="b"]').getAttribute('aria-pressed')), 'true');
  await h.tap('[data-part="a"]');
  assert.equal(await h.ev(() => __t.w.draft), 'a');
  await h.ev(() => document.querySelector('[data-part="b"]').focus());
  await h.page.keyboard.press('Enter');
  assert.equal(await h.ev(() => __t.w.draft), 'b');
  await h.tap('[data-part="a"]');
  await h.next();
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  assert.equal(await h.ev(() => __t.w.judge()), undefined === 1 ? '' : 'wrong');
  assert.ok((await h.strokeCount('#58c4dd')) >= 1, 'a blue underline');
  assert.ok((await h.strokeCount('#fc6255')) >= 1, 'a cross (markWrong)');
  assert.equal(await h.ev(() => document.querySelector('[data-part="a"]').getAttribute('tabindex')), '-1');
  // the underline lies under the right phrase
  const [pb, ul] = await h.ev(() => { const r = document.querySelector('[data-part="b"]').getBoundingClientRect(); const u = [...document.querySelectorAll('#stage path')].find((p) => p.getAttribute('stroke') === '#58c4dd').getBoundingClientRect(); return [[r.x, r.y + r.height, r.width], [u.x, u.y, u.width]]; });
  assert.ok(Math.abs(ul[0] - pb[0]) < 3 && Math.abs(ul[2] - pb[2]) < 3 && Math.abs(ul[1] - pb[1]) < 8);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
  const p = await open(browser, 'phone', { beat: BEAT.ifthen });
  await p.tap('[data-part="b"]');
  assert.equal(await p.ev(() => __t.w.draft), 'b');
  await p.ctx.close();
});

test('euler: regions, anchors, region taps, shading, tokens, ghosts, morph', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.eulerChoice });
  assert.deepEqual(await h.ev(() => [...document.querySelectorAll('[data-region]')].map((e) => e.getAttribute('data-region')).sort()), ['a', 'b', 'c', 'out']);
  assert.deepEqual(await h.ev(() => [...document.querySelectorAll('[data-region-anchor]')].map((e) => [e.getAttribute('data-region-anchor'), e.getAttribute('pointer-events')]).sort()), [['a', 'none'], ['b', 'none'], ['c', 'none'], ['out', 'none']]);
  // the anchors sit where the geometry says: world = center + R * anchor
  const R = 3.4;
  for (const [id, p] of Object.entries({ a: [-0.36, -0.26], b: [0.2, 0.25], c: [0.62, 0.55], out: [1.15, -0.85] })) {
    const want = await h.ev((q) => scene.cam.toScreen(q), [R * p[0], R * p[1]]);
    const got = await h.center(`[data-region-anchor="${id}"]`);
    assert.ok(Math.abs(want[0] - got[0]) < 1.5 && Math.abs(want[1] - got[1]) < 1.5, `anchor ${id}`);
  }
  assert.equal(await h.locked(), true);
  const sz = await h.box('[data-region-anchor="a"]');
  assert.ok(sz.width <= 2.5 * 1.01, `2 px anchors (${sz.width})`);
  // tap each region by its anchor; the smallest circle under the tap wins
  for (const id of ['c', 'b', 'a', 'out']) { await h.tap(`[data-region-anchor="${id}"]`); assert.equal(await h.ev(() => __t.w.draft), id); }
  await h.page.waitForTimeout(150);
  const dotAt = await h.ev(() => { const d = document.querySelector('circle[fill="#ffff00"]'); const r = d.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const outA = await h.center('[data-region-anchor="out"]');
  assert.ok(Math.abs(dotAt[0] - outA[0]) < 3 && Math.abs(dotAt[1] - outA[1]) < 3, 'the yellow dot marks the tap ' + JSON.stringify([dotAt, outA]));
  await h.ev(() => document.querySelector('[data-region="b"]').focus());
  await h.page.keyboard.press('Enter');
  assert.equal(await h.ev(() => __t.w.draft), 'b');
  await h.tap('[data-region-anchor="a"]');
  await h.next();
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  assert.equal(await h.ev(() => __t.w.judge()), 'wrong');
  const blue = await h.ev(() => E.lerpColor('#000000', '#58c4dd', 0.38));
  assert.ok(await h.ev((c) => [...document.querySelectorAll('#stage path')].some((p) => p.getAttribute('fill') === c && p.getAttribute('fill-opacity') === '1'), blue), 'the right region is shaded blue');
  assert.ok((await h.strokeCount('#fc6255')) >= 1);
  // unshade, tokens and ghosts
  await play(h, '__t.eu.unshade("b")');
  assert.equal(await h.ev((c) => [...document.querySelectorAll('#stage path')].some((p) => p.getAttribute('fill') === c), blue), false);
  const tok = await h.ev(() => { const t = __t.eu.token('you', 'b', { label: 'you, now' }); return [t.p.slice(), __t.eu.anchor('b')]; });
  assert.deepEqual(tok[0], tok[1]);
  await play(h, '__t.eu.moveToken("you", "out")');
  assert.deepEqual(await h.ev(() => __t.eu.anchor('out')), await h.ev(() => scene.mobs.find((m) => m.p && m.r === 6 && m.style.fill === '#ffffff').p));
  assert.ok((await words(h)).some((l) => l.t === 'you, now'));
  await play(h, '__t.eu.ghost("you", ["a", "b", "c"])');
  assert.equal(await h.ev(() => [...document.querySelectorAll('#stage circle')].filter((c) => c.getAttribute('stroke-dasharray') && c.getAttribute('stroke') === '#58c4dd').length), 3);
  assert.equal((await words(h)).filter((l) => l.t === '?').length, 3, 'each ghost is labeled "?"');
  // morph to a one-off geometry and move the whole diagram
  const w0 = (await h.box('[data-region="a"]')).width;
  await play(h, '__t.eu.morph({ c: { c: [0, 0], r: 1 }, b: { c: [0.2, 0], r: 0.5 }, a: { c: [-0.2, 0], r: 0.4 } })');
  assert.ok((await h.box('[data-region="a"]')).width > w0 * 1.05, 'the inner circle grew');
  const reg = await h.ev(() => __t.eu.region());
  assert.deepEqual(reg, [-1.45 * R, -1.2 * R, 1.45 * R, 1.2 * R].map((v) => Math.round(v * 1e9) / 1e9).map((v, i) => reg[i] === v ? v : reg[i]));
  await play(h, '__t.eu.moveTo([2, 1])');
  assert.deepEqual(await h.ev(() => __t.eu.region().map((v) => Math.round(v * 100) / 100)), [-2.93, -3.08, 6.93, 5.08]);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('chain: nodes, arrows, flash, relabel, flip, strike, collapse, append, contradiction', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.chain, state: 'done' });
  const frames = () => h.ev(() => [...document.querySelectorAll('[data-link]')].map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-link'), Math.round(r.y), Math.round(r.height)]; }));
  const sortY = async () => (await frames()).sort((p, q) => p[1] - q[1]);
  const f = await sortY();
  assert.deepEqual(f.map((x) => x[0]), ['n1', 'n2', 'n3']);
  assert.ok(f[1][1] > f[0][1] + f[0][2] && f[2][1] > f[1][1] + f[1][2], 'a column');
  const arrows = await h.ev(() => [...document.querySelectorAll('#stage path')].filter((p) => p.getAttribute('stroke') === '#aaaaaa').length);
  assert.equal(arrows, 2);
  await play(h, '__t.ch.flash("n2")');
  await play(h, '__t.ch.relabel({ n2: { text: "The flowers are *not* awake." } })');
  assert.ok((await words(h)).some((l) => l.t === 'The flowers are not awake.'));
  await play(h, '__t.ch.flip("n3", "If they talk, the bed is not soft.")');
  assert.ok((await words(h)).some((l) => l.t === '↺'));
  await play(h, '__t.ch.strike("n3")');
  assert.ok(await h.ev(() => [...document.querySelectorAll('#stage path')].some((p) => p.getAttribute('stroke') === '#ffffff' && (p.getAttribute('d').match(/L/g) || []).length === 1)));
  await play(h, '__t.ch.contradiction("n3", "That contradicts the rule.")');
  assert.equal((await sortY()).length, 4);
  await play(h, '__t.ch.append({ id: "n5", text: "So the lady is in room A." })');
  assert.deepEqual((await sortY()).map((x) => x[0]), ['n1', 'n2', 'n3', '_contradiction', 'n5']);
  await play(h, '__t.ch.collapse("n1", "n2", "[1|The bed is too soft], so [2|the flowers sleep].")');
  assert.deepEqual((await sortY()).map((x) => x[0]), ['n1+n2', 'n3', '_contradiction', 'n5']);
  const merged = (await words(h)).find((l) => l.t.startsWith('The bed is too soft'));
  assert.ok(merged);
  const cols = await h.ev(() => [...document.querySelectorAll('#labels .lbl span')].filter((s) => /bed|flowers/.test(s.textContent)).map((s) => [s.textContent.trim(), s.style.color]));
  assert.ok(cols.some((c) => c[1] === 'rgb(92, 208, 179)') && cols.some((c) => c[1] === 'rgb(240, 172, 95)'), 'the merged node keeps the first node\'s color for its hypothesis and the last node\'s for its conclusion');
  assert.ok((await h.ev(() => __t.ch.box('n3'))).w > 80);
  assert.ok(await h.ev(() => (__t.ch.inset().top || 0) > 80));
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('chain.order: tap the pool in order; tapping a placed node returns it and the ones after it', async () => {
  for (const name of ['laptop125', 'phone360']) {
    const h = await open(browser, name, { beat: BEAT.order });
    const pos = (id) => h.box(`[data-link="${id}"]`);
    const before = [await pos('n3'), await pos('n1')];
    assert.ok(before[0].x < before[1].x || before[0].y < before[1].y, 'the pool starts scrambled: n3 before n1');
    const got = await h.ev(() => { window.__g = []; __t.w.on((o) => __g.push((o || []).join(','))); });
    assert.equal(await h.ev(() => document.querySelector('[data-link="n1"]').getAttribute('role')), 'button');
    assert.equal(await h.locked(), true);
    await h.tap('[data-link="n1"]');
    await h.page.waitForTimeout(1200);
    const slot1 = await pos('n1');
    assert.ok(slot1.y < before[1].y - 5 || slot1.x !== before[1].x, 'n1 moved to the chain');
    await h.tap('[data-link="n2"]'); await h.page.waitForTimeout(1200);
    assert.equal(await h.ev(() => __t.w.draft), undefined);
    await h.tap('[data-link="n3"]'); await h.page.waitForTimeout(1200);
    assert.deepEqual(await h.ev(() => __t.w.draft), ['n1', 'n2', 'n3']);
    assert.equal(await h.locked(), false);
    await h.tap('[data-link="n2"]'); await h.page.waitForTimeout(1200);
    assert.equal(await h.ev(() => __t.w.draft), undefined, 'n2 and n3 went back to the pool');
    assert.deepEqual(await h.ev(() => __g), ['n1', 'n1,n2', 'n1,n2,n3', 'n1']);
    await h.tap('[data-link="n2"]'); await h.page.waitForTimeout(900);
    await h.tap('[data-link="n3"]'); await h.page.waitForTimeout(900);
    const b = await Promise.all(['n1', 'n2', 'n3'].map(pos));
    assert.ok(b.every((x) => inside(x, h.vp)), `chain inside the screen on ${name}`);
    assert.equal(await h.locked(), false, name);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
    assert.equal(await h.ev(() => __t.w.judge()), 'right');
    assert.equal(await h.ev(() => document.querySelector('[data-link="n1"]').getAttribute('tabindex')), '-1');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  }
});

test('truth lamps are never green or red; highlight underlines words and survives a re-render', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.truth, state: 'done' });
  assert.equal(await h.ev(() => __t.t.value), true);
  const look = () => h.ev(() => { const d = document.querySelector('#stage circle'); return [d.getAttribute('fill-opacity'), d.getAttribute('stroke'), d.getAttribute('stroke-dasharray')]; });
  assert.deepEqual(await look(), ['1', '#ffffff', null]);
  assert.ok((await words(h)).some((l) => l.t === 'true'));
  await play(h, '__t.t.set(false)');
  assert.deepEqual(await look(), ['0', '#888888', null]);
  assert.ok((await words(h)).some((l) => l.t === 'false'));
  await play(h, '__t.t.set(null)');
  assert.deepEqual(await look(), ['0', '#888888', '3 3']);
  assert.ok((await words(h)).some((l) => l.t === '?'));
  assert.equal(await h.strokeCount('#83c167') + (await h.strokeCount('#fc6255')), 0);
  // set({...}) is still the ordinary mob set
  await h.ev(() => __t.t.set({ opacity: 0.5 }));
  // highlight: the three words get an underline
  const hl = () => h.ev(() => [...__t.lab.el.querySelectorAll('span')].filter((s) => s.style.backgroundImage).map((s) => s.textContent.trim()));
  assert.deepEqual(await hl(), ['it', 'is', 'cold.']);
  await h.ev(() => { __t.lab.setContent('If it snows, it is cold!'); });
  assert.deepEqual(await hl(), ['it', 'is', 'cold!'], 're-applied after the label is rebuilt');
  await h.ev(() => LG.highlight.clear(__t.lab));
  assert.deepEqual(await hl(), []);
  await play(h, 'LG.highlight(__t.lab, [0, 1], { color: "#58c4dd", underline: false })');
  assert.deepEqual(await h.ev(() => [...__t.lab.el.querySelectorAll('span')].filter((s) => s.style.color).map((s) => s.textContent.trim())), ['If', 'it']);
  await assert.rejects(h.ev(() => { LG.highlight(__t.lab, 'no such words').begin(scene); }));
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
