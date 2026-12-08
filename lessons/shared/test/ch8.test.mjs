// CH8 (src/ch8.js): the pure helpers and motions in Node, then the figures, mirrors, point guess and HUD parts in a
// browser on the fixture in test/fixture-ch8, driven with real mouse drags and clicks on a laptop (1093 x 530) and real
// touch drags and taps on a phone (360 x 740). The fixture is built into a temporary folder, so nothing is written into
// the repository.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
import { makeDriver } from './widget-helpers.mjs';
import { touchDrag } from './angle-helpers.mjs';
const require = createRequire(import.meta.url);
const CH8 = require('../src/ch8.js');

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-9, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };

// ---------------------------------------------------------------- pure helpers
const Y = [[0, 0], [0, 1]], X6 = [[6, 0], [6, 1]], XA = [[0, 0], [1, 0]], L60 = [[0, 0], [0.5, 0.866025]];

test('CH8 helpers: the values the lessons use', () => {
  // 08-1
  closePt(CH8.reflect([-3, 0.6], Y), [3, 0.6]);
  closePt(CH8.reflector(Y).path([-3, 0.6], 0.5), [0, 0.6]);
  // 08-3
  closePt(CH8.then(CH8.reflector(Y), CH8.reflector(X6))([-4.5, 1.6]), [7.5, 1.6]);
  assert.equal(CH8.dist([-4.5, 1.6], Y), 4.5);
  assert.equal(CH8.side([-4.5, 1.6], Y), 1);
  assert.equal(CH8.side([4.5, 1.6], Y), -1);
  assert.equal(CH8.side([0, 7], Y), 0);
  // 08-4
  closePt(CH8.reflect([4.5, -1], XA), [4.5, 1]);
  closePt(CH8.reflect([4.5, 1], L60), [-1.384, 4.397], 1e-3);
  closePt(CH8.turn([4.5, -1], [0, 0], 120), [-1.384, 4.397], 1e-3);
  close(CH8.lineAngle(XA, L60), 60, 1e-4);
  close(CH8.lineAngle(L60, XA), 60, 1e-4);
  close(CH8.lineAngle(Y, XA), 90);
  close(CH8.lineAngle(XA, [[3, 3], [-5, 3]]), 0);
  closePt(CH8.meet(XA, L60), [0, 0], 1e-9);
  assert.equal(CH8.meet(Y, X6), null);
  closePt(CH8.meet([[0, 1], [2, 3]], [[0, 3], [3, 0]]), [1, 2]);
  // 08-5
  const pb = CH8.perpBisector([-5.6, 1.8], [1.885, -3.598]);
  assert.ok(CH8.dist([-1.857, -0.899], pb) < 1e-3, 'through the midpoint');
  const imgs = CH8.reflect([[-1.6, 0.6], [-4.8, -1]], pb);
  closePt(imgs[0], [-0.516, -0.181], 1e-3); closePt(imgs[1], [-1.024, -3.723], 1e-3);
  closePt(CH8.reflect([-5.6, 1.8], pb), [1.885, -3.598], 1e-9, 'p and q swap');
  // the rest
  closePt(CH8.foot([3, 5], XA), [3, 0]);
  closePt(CH8.slide([1, 2], [3, -4]), [4, -2]);
  assert.deepEqual(CH8.slide([[0, 0], [1, 1]], [1, 0]), [[1, 0], [2, 1]]);
  closePt(CH8.perpBisector([0, 0], [2, 0])[0], [1, 0]); closePt(CH8.perpBisector([0, 0], [2, 0])[1], [1, 2]);
  assert.throws(() => CH8.perpBisector([1, 1], [1, 1 + 1e-12]), /coincide/);
  assert.throws(() => CH8.reflect([0, 0], [[1, 1], [1, 1]]), /coincide/);
  assert.equal(CH8.dist([0, -3], XA), 3);
  // live lines and points
  let x = 0;
  const live = () => [[x, 0], [x, 1]];
  const R = CH8.reflector(live);
  closePt(R([-1, 0]), [1, 0]); x = 2; closePt(R([-1, 0]), [5, 0], 1e-9, 'a live line is read when the motion is called');
  assert.equal(R.lines[0], live);
  closePt(CH8.reflect(() => [-1, 0], live), [5, 0]);
});

test('CH8 motions: path ends, inverses, kinds, lines and the order of then', () => {
  const p = [-2.3, 1.7];
  const motions = {
    reflect: CH8.reflector(L60),
    slide: CH8.slider([5.2, -2.4]),
    turn: CH8.turner([1, -1], 120),
    composite: CH8.then(CH8.reflector(Y), CH8.turner([0, 0], 90), CH8.slider([1, 1])),
  };
  for (const [kind, T] of Object.entries(motions)) {
    assert.equal(T.kind, kind);
    closePt(T.path(p, 0), p, 1e-9, `${kind} path(p, 0)`);
    closePt(T.path(p, 1), T(p), 1e-9, `${kind} path(p, 1)`);
    closePt(T.inverse()(T(p)), p, 1e-9, `${kind} inverse`);
    closePt(T(T.inverse()(p)), p, 1e-9, `${kind} inverse first`);
    // a path is continuous: no jump between close times
    for (let t = 0; t < 1; t += 0.01) { const a = T.path(p, t), b = T.path(p, t + 0.01); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5, `${kind} jumps at t = ${t}`); }
    // arrays of points
    assert.deepEqual(T([p, p]), [T(p), T(p)]);
  }
  // the fold: the point slides straight to the mirror and out, always on the perpendicular
  const R = motions.reflect, F = CH8.foot(p, L60);
  closePt(R.path(p, 0.5), F, 1e-9, 'halfway the fold is on the mirror');
  for (const t of [0.2, 0.7]) assert.ok(CH8.dist(R.path(p, t), [p, F]) < 1e-9, 'on the perpendicular');
  closePt(motions.slide.path(p, 0.5), [p[0] + 2.6, p[1] - 1.2]);
  closePt(motions.turn.path(p, 0.5), CH8.turn(p, [1, -1], 60));
  // then: T1 first; each part in an equal slice of t
  const T = CH8.then(CH8.slider([1, 0]), CH8.turner([0, 0], 90));
  closePt(T([1, 0]), [0, 2], 1e-9, 'slide, then turn');
  closePt(CH8.then(CH8.turner([0, 0], 90), CH8.slider([1, 0]))([1, 0]), [1, 1], 1e-9, 'turn, then slide');
  closePt(T.path([1, 0], 0.25), [1.5, 0], 1e-9, 'first half: the slide');
  closePt(T.path([1, 0], 0.5), [2, 0], 1e-9, 'the slide is done halfway');
  closePt(T.path([1, 0], 0.75), CH8.turn([2, 0], [0, 0], 45), 1e-9, 'second half: the turn');
  // lines
  assert.deepEqual(motions.reflect.lines, [L60]);
  assert.deepEqual(motions.slide.lines, []);
  assert.deepEqual(motions.turn.lines, []);
  assert.deepEqual(CH8.then(CH8.reflector(Y), CH8.slider([1, 0]), CH8.reflector(X6)).lines, [Y, X6]);
  assert.equal(CH8.reflector(Y).inverse().kind, 'reflect');
  assert.deepEqual(motions.composite.inverse().lines, [Y]);
  assert.throws(() => CH8.then(), /motions/);
});

// ---------------------------------------------------------------- browser
const BEAT = { live: 0, moves: 1, guess: 2, hud: 3, list: 4, pick: 5, scratch: 6 };
const VPS = ['laptop125', 'phone360'];
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ch8-fixture-'));
  cpSync(join(root, 'test/fixture-ch8'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });

async function open(vpName, { mode = 'learn', beat = 0, state = 'done', init } = {}) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  if (init) await page.addInitScript(init);
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player);
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
const texts = async (h) => { await frames(h); return h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +l.style.opacity > 0.5 && l.isConnected).map((l) => l.textContent.replace(/ /g, ' '))); };
const play = (h, expr, instant = true) => h.ev(async ([e, inst]) => { scene.instant = inst; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, [expr, instant]);
const inStage = (b, vp) => b.x >= -1 && b.y >= -1 && b.x + b.width <= vp.width + 1 && b.y + b.height <= vp.height + 1;
const boxOf = (h, expr) => h.ev((e) => { const el = new Function('return (' + e + ')')(); const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, expr);
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const vp of VPS) {
  test(`CH8.figure and CH8.mirror: a folded image sits on the reflection and follows real drags of a point and of the mirror (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.live, state: 'exploring' });
    const reflected = () => h.ev(() => ['A', 'B', 'C'].map((id) => [__t.img.p(id), CH8.reflect(__t.fig.p(id), __t.m.line())]));
    for (const [a, b] of await reflected()) closePt(a, b, 1e-9, 'the image is the reflection');
    closePt(await h.ev(() => __t.img.p('A')), [4.5, 1.6], 1e-9);
    // the image's line art and dots are there too, and the names carry a prime and are white
    closePt(await h.ev(() => __t.img.paths[1].pts[0]), [4.4, -2.2], 1e-9, 'a literal point of the line art is reflected too');
    const t0 = await texts(h);
    for (const n of ['A', 'B', 'C', 'A′', 'B′', 'C′', 'ℓ']) assert.ok(t0.includes(n), `${n} is on screen (${t0.join(' ')})`);
    assert.ok(await h.ev(() => __t.img.names.every((n) => n.color === '#FFFFFF' && n.scene)), 'image names are white and on stage');
    assert.equal(await h.ev(() => __t.img.paths[0].style.stroke), '#f0ac5f', 'the image takes its own color');
    assert.equal(await h.ev(() => __t.fig.paths[0].style.stroke), '#FFFFFF', 'figures default to white');
    // C's name was given a heading (200 degrees: left and down); its image's name heads the mirrored way (right and down)
    const dC = await h.ev(() => __t.fig.nameDir('C')), dC2 = await h.ev(() => __t.img.nameDir('C'));
    closePt(dC2, [-dC[0], dC[1]], 1e-6, 'the given heading is reflected');
    // the mirror reaches across the free stage, clipped inside it, with the name in its color
    const ends = await h.ev(() => __t.m.ends().map((p) => scene.cam.toScreen(p)));
    const ins = await h.ev(() => scene.baseInsets), size = await h.ev(() => scene.size);
    for (const e of ends) assert.ok(e[1] >= ins.top - 1 && e[1] <= size.h - ins.bottom + 1, 'clipped to the free stage');
    assert.ok(Math.abs(ends[0][1] - ends[1][1]) > (size.h - ins.top - ins.bottom) * 0.8, 'nearly the whole height');
    assert.equal(await h.ev(() => __t.m.nameMob.color), '#C08CE8');
    assert.equal(await h.ev(() => __t.m.heads.length), 2, 'arrowheads at both ends');
    // nothing CH8 draws here takes the pointer, except the two drag handles
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.el && m.el.getAttribute && m.el.getAttribute('pointer-events') && m.el.getAttribute('pointer-events') !== 'none').length), 2);
    // a real drag of A (mouse or touch): the image follows
    await drag(h, await h.toScreen([-4.5, 1.6]), await h.toScreen([-3, 2.2]));
    closePt(await h.ev(() => __t.fig.p('A')), [-3, 2.2], 0.08, 'A followed the drag');
    for (const [a, b] of await reflected()) closePt(a, b, 1e-9, 'the image followed A');
    assert.equal(await h.locked(), false, 'the explore is done');
    // a real drag of the mirror's top end: the mirror tilts and the image follows it
    await drag(h, await h.toScreen([0, 2.5]), await h.toScreen([1, 2.5]));
    const line = await h.ev(() => __t.m.line());
    closePt(line[1], [1, 2.5], 0.08, 'the mirror end followed the drag');
    assert.ok(line[1][0] > 0.5, 'the mirror is tilted');
    for (const [a, b] of await reflected()) closePt(a, b, 1e-9, 'the image followed the mirror');
    const lm = await h.ev(() => __t.m.lineMob.pts);
    assert.ok(CH8.dist(lm[0], line) < 1e-9 && CH8.dist(lm[1], line) < 1e-9, 'the drawn mirror is the live line');
    // region holds the figure
    const reg = await h.ev(() => __t.img.region());
    for (const p of Object.values(await h.ev(() => __t.img.pts()))) assert.ok(p[0] > reg[0] && p[0] < reg[2] && p[1] > reg[1] && p[1] < reg[3]);
    // set, flash and hide
    await h.ev(() => __t.img.set({ color: '#ee8fc6', dash: '4 4' }));
    await frames(h);
    assert.equal(await h.ev(() => __t.img.paths[0].el.getAttribute('stroke')), '#ee8fc6');
    await h.ev(() => __t.m.set({ color: '#8f9ff0' }));
    await frames(h);
    assert.equal(await h.ev(() => __t.m.lineMob.el.getAttribute('stroke')), '#8f9ff0');
    const n0 = await h.ev(() => scene.mobs.length);
    await play(h, '__t.img.flash()'); await play(h, '__t.m.flash()');
    assert.equal(await h.ev(() => scene.mobs.length), n0, 'flashes leave nothing behind');
    await play(h, '__t.img.hide()'); await play(h, '__t.m.hide()');
    assert.equal(await h.ev(() => [...__t.img.mobs, ...__t.m.mobs].filter((m) => scene.has(m)).length), 0, 'hide removes everything');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('CH8.figure: arrive folds through the mirror, finish() lands exactly, fade and copy (laptop125)', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  await h.ev(() => {
    const spec = { id: 't', paths: [{ pts: ['A', 'B', 'C'], closed: true }], points: { A: { p: [-4.5, 1.6] }, B: { p: [-2.2, 0.4] }, C: { p: [-3.8, -1.4] } } };
    const fig = CH8.figure(scene, spec);
    window.__u = { fig, img: fig.image(CH8.reflector([[0, 0], [0, 1]]), { color: '#f0ac5f' }) };
  });
  assert.equal(await h.ev(() => __u.img.mobs.filter((m) => scene.has(m)).length), 0, 'an image is built hidden');
  // halfway through the fold every point is on the mirror
  const mid = await h.ev(() => { const a = __u.img.arrive({ runTime: 1 }); window.__a = a; a.begin(scene); a.update(0.5 / 1.6); return __u.img.pts(); });
  for (const p of Object.values(mid)) close(p[0], 0, 1e-9, 'on the mirror');
  close(mid.A[1], 1.6, 1e-9, 'straight across');
  assert.equal(await h.ev(() => __u.img.names.some((n) => scene.has(n))), false, 'names wait for the end');
  await h.ev(() => __a.finish());
  closePt(await h.ev(() => __u.img.p('A')), [4.5, 1.6]);
  assert.equal(await h.ev(() => __u.img.names.every((n) => scene.has(n) && n.reveal === 1)), true, 'names written at the end');
  // an Anim never played still finishes (instant replay)
  await h.ev(() => { window.__v = __u.fig.image(CH8.then(CH8.reflector([[0, 0], [0, 1]]), CH8.reflector([[6, 0], [6, 1]])), { prime: '″' }); __v.arrive().finish(); });
  closePt(await h.ev(() => __v.p('A')), [7.5, 1.6]);
  assert.ok((await texts(h)).includes('A′′'));
  await h.ev(() => { window.__w = __u.fig.image(CH8.slider([0, -3]), { rename: { A: 'D', B: 'E', C: 'F' }, prime: '' }); __w.arrive({ how: 'fade' }).finish(); });
  closePt(await h.ev(() => __w.p('B')), [-2.2, -2.6]);
  assert.ok((await texts(h)).includes('E'), 'rename');
  // a copy stays where the figure was; the figure moves by a turn
  await h.ev(() => { window.__c = __u.fig.copy({ look: 'tracing', names: false }); scene.instant = true; scene.play(__c.show({ runTime: 0 })); scene.play(__u.fig.moveBy(CH8.turner([0, 0], 90))); scene.instant = false; });
  closePt(await h.ev(() => __c.p('A')), [-4.5, 1.6]);
  closePt(await h.ev(() => __u.fig.p('A')), CH8.turn([-4.5, 1.6], [0, 0], 90));
  closePt(await h.ev(() => __u.img.p('A')), CH8.reflect(CH8.turn([-4.5, 1.6], [0, 0], 90), [[0, 0], [0, 1]]), 1e-9, 'an image follows its moved source');
  assert.equal(await h.ev(() => __c.paths[0].style.stroke), '#888888', 'a tracing is grey');
  close(await h.ev(() => __c.paths[0].style.fillOpacity), 0.08);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const vp of VPS) {
  test(`CH8 moves: a composite arrival, a slide and a turn; a resize rebuilds them in place (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.moves });
    const check = async () => {
      closePt(await h.ev(() => __t.img.p('A')), [7.5, 1.6]);
      closePt(await h.ev(() => __t.tr.p('A')), CH8.turn([7.5, 1.6], [7.5, 1.6], 90));
      closePt(await h.ev(() => __t.tr.p('B')), CH8.turn([9.8, 0.4], [7.5, 1.6], 90));
      assert.equal(await h.ev(() => [...__t.img.mobs, ...__t.tr.mobs].every((m) => scene.has(m))), true);
      assert.ok((await texts(h)).includes('B′′'));
    };
    await check();
    await h.ev(() => { player.goTo(player.i, { resize: true, fresh: false }); });
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    await check();
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH8.pointGuess: a real tap places the guess, the dot drags, reveal and rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.guess, state: 'asking' });
    assert.equal(await h.locked(), true, 'Continue waits for a guess');
    assert.equal(await h.ev(() => __t.g.draft), undefined);
    assert.equal(await h.ev(() => __t.g.pos()), null);
    await h.tapWorld([3.5, 3.1]);
    closePt(await h.ev(() => __t.g.draft), [3.5, 3.1], 0.05, 'the tap placed the guess');
    assert.equal(await h.ev(() => __t.g.committed()), true);
    assert.equal(await h.locked(), false, 'Continue unlocks');
    assert.equal(await h.ev(() => __events.commit), 1);
    // the dot is yellow and has a yellow crosshair
    assert.ok((await h.strokeCount('#ffff00')) >= 4, 'crosshair');
    assert.equal(await h.ev(() => __t.g.mobs.find((m) => m.r === 8).style.fill), '#FFFF00');
    // a real drag of the dot (it keeps the grab offset) and a drag on the track
    const at = await h.toScreen(await h.ev(() => __t.g.draft));
    await drag(h, [at[0] + 6, at[1]], [at[0] + 6 + (await h.ev(() => scene.cam.s)) * 0.5, at[1]]);
    closePt(await h.ev(() => __t.g.draft), [4.0, 3.1], 0.06, 'the dot followed the drag');
    await drag(h, await h.toScreen([6, 5]), await h.toScreen([3.8, 3.3]));
    closePt(await h.ev(() => __t.g.draft), [3.8, 3.3], 0.06, 'a drag on the track moves the guess');
    assert.equal(await h.ev(() => __events.commit), 1, 'commit fires once');
    assert.ok(await h.ev(() => __events.draft) > 3, 'onDraft fires on every move');
    // clamped to the bounds
    await h.ev(() => __t.g.setDraft([40, -9]));
    assert.deepEqual(await h.ev(() => __t.g.draft), [10.5, 0]);
    await frames(h);
    await h.tapWorld([3.7, 3.5]);
    // judge (pure)
    assert.equal(await h.ev(() => __t.g.judge([3.8, 3.4])), 'right');
    assert.equal(await h.ev(() => __t.g.judge([3.8, 3.4], 0.05)), 'wrong');
    assert.equal(await h.ev(() => __t.g.judge([6, 3.4])), 'wrong');
    // Check: the answer draws in blue with its name, a green check beside a right pick
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    assert.equal(await h.ev(() => __t.g.judged()), 'right');
    assert.equal(await h.ev(() => __t.g.locked), true);
    assert.ok((await h.strokeCount('#83c167')) >= 1, 'a check mark');
    assert.equal(await h.strokeCount('#fc6255'), 0);
    assert.ok(await h.ev(() => __t.g.revealMobs.some((m) => m.style && m.style.fill === '#58C4DD' && scene.has(m))), 'the truth in blue');
    assert.ok((await texts(h)).includes('P′'));
    // locked: a tap changes nothing
    const was = await h.ev(() => __t.g.draft);
    await h.tapWorld([8, 1]);
    assert.deepEqual(await h.ev(() => __t.g.draft), was);
    // a resize rebuilds the beat: the saved guess comes back locked, with the finished reveal
    await h.ev(() => { player.goTo(player.i, { resize: true, fresh: false }); });
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    assert.deepEqual(await h.ev(() => __t.g.draft), was);
    assert.equal(await h.ev(() => __t.g.locked), true);
    assert.equal(await h.ev(() => __t.g.revealMobs.every((m) => scene.has(m))), true, 'the reveal is on stage at once');
    assert.ok((await h.strokeCount('#83c167')) >= 1, 'the check is back');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH8.pointGuess: a wrong pick gets a dashed grey line to the answer and a cross with markWrong (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.guess, state: 'asking' });
    await h.tapWorld([7, 5.5]);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    assert.equal(await h.ev(() => __t.g.judged()), 'wrong');
    assert.ok((await h.strokeCount('#fc6255')) >= 1, 'a cross');
    assert.equal(await h.strokeCount('#83c167'), 0);
    assert.ok(await h.ev(() => __t.g.revealMobs.some((m) => m.style && m.style.dash === '6 5' && m.style.stroke === '#888888')), 'the dashed grey line');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('CH8.pointGuess: keyboard and snap (laptop125)', async () => {
  const h = await open('laptop125', { beat: BEAT.guess, state: 'asking', init: () => { window.__snap = 0.5; } });
  await h.page.focus('[data-track="pg"]');
  await h.page.keyboard.press('ArrowRight');
  assert.deepEqual(await h.ev(() => __t.g.pos()), [5.5, 3.5], 'the first arrow puts the draft in the middle (snapped)');
  assert.equal(await h.locked(), true, 'not yet committed');
  await h.page.keyboard.press('ArrowRight');
  await h.page.keyboard.press('Shift+ArrowUp');
  assert.deepEqual(await h.ev(() => __t.g.pos()), [6, 4]);
  await h.page.keyboard.press('Enter');
  assert.equal(await h.ev(() => __t.g.committed()), true);
  assert.deepEqual(await h.ev(() => __t.g.draft), [6, 4]);
  assert.equal(await h.locked(), false);
  // a tap snaps to the grid
  await h.tapWorld([3.3, 2.8]);
  assert.deepEqual(await h.ev(() => __t.g.draft), [3.5, 3]);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const vp of VPS) {
  test(`CH8.card and CH8.eqs: placed inside the stage, tinted, highlighted and morphed in place (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.hud });
    const V = VIEWPORTS[vp];
    const card = await h.ev(() => { const r = __t.card.box(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    assert.ok(inStage(card, V), `the card fits ${JSON.stringify(card)}`);
    assert.ok(await h.ev(() => __t.card.el.scrollWidth <= __t.card.el.clientWidth + 1), 'no text sticks out of the card');
    assert.equal(await h.ev(() => __t.card.place), vp === 'phone360' ? 'bottom' : 'right');
    if (vp === 'phone360') close(card.width, 360 - 32, 1, 'stage width - 32');
    else close(card.width, 360, 1);
    // the card stays clear of the chrome bands
    const ins = await h.ev(() => scene.baseInsets);
    assert.ok(card.y >= ins.top - 1 && card.y + card.height <= V.height - ins.bottom + 1, 'clear of the caption band');
    // the tint list colors A; the highlight colors and keeps "distance"
    assert.ok(await h.ev(() => [...__t.card.el.querySelectorAll('*')].some((e) => getComputedStyle(e).color === 'rgb(240, 172, 95)')), 'tinted A');
    assert.ok(await h.ev(() => [...__t.card.el.querySelectorAll('.ch8-pulse')].some((e) => e.textContent === 'distance' && getComputedStyle(e).color === 'rgb(143, 159, 240)')), 'highlighted phrase');
    const inset = await h.ev(() => __t.card.inset());
    assert.ok(vp === 'phone360' ? inset.bottom > card.height : inset.right > card.width, 'inset covers the card');
    // the stack: each line inside the stage and off the card; the morph left the new tex in place
    assert.equal(await h.ev(() => __t.eq.tex('one')), 'A G = 2s + 2d - 2s');
    const rows = await h.ev(() => ['one', 'two'].map((id) => { const r = __t.eq.rowBox(id); return { x: r.x, y: r.y, width: r.width, height: r.height }; }));
    for (const r of rows) { assert.ok(inStage(r, V), `a line fits ${JSON.stringify(r)}`); assert.ok(!overlap(r, card), 'a line clears the card'); }
    assert.ok(rows[0].y + rows[0].height <= rows[1].y + 1, 'stacked');
    close(rows[0].x, rows[1].x, 1, 'left-aligned');
    assert.equal(await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => /2d−2s|2d-2s/.test(l.textContent.replace(/\s/g, ''))).length), 1, 'one copy of the morphed line');
    const lab = await h.ev(() => __t.eq.line('one').content);
    assert.ok(lab.includes('\\textcolor{#f0ac5f}{A}'), `the line is tinted: ${lab}`);
    assert.equal(await h.ev(() => __t.eq.label('one').content), '(1)');
    // another morph, finished at once, leaves only the target
    await h.ev(() => __t.eq.morph('two', 'A G = 12', { extra: ['one'] }).finish());
    assert.equal(await h.ev(() => __t.eq.tex('two')), 'A G = 12');
    assert.equal(await h.ev(() => scene.has(__t.eq.line('two'))), true);
    assert.equal(await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.includes('2d') && !l.textContent.includes('2s')).length), 0, 'the old line is gone');
    assert.equal(await h.ev(() => document.querySelectorAll('#labels .morph').length), 0, 'no moving glyphs left');
    // flash and hide
    await play(h, '__t.card.flash()');
    await play(h, '__t.card.hide()'); await play(h, '__t.eq.hide()');
    assert.equal(await h.ev(() => [...__t.card.mobs, ...__t.eq.mobs].filter((m) => scene.has(m)).length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH8.list: items stack inside the stage, at most 3 lines each on a phone (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.list });
    const V = VIEWPORTS[vp];
    const boxes = await h.ev(() => __t.L.els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }));
    const ins = await h.ev(() => scene.baseInsets);
    for (const b of boxes) { assert.ok(inStage(b, V), `an item fits ${JSON.stringify(b)}`); assert.ok(b.y + b.height <= V.height - ins.bottom + 1, 'clear of the caption'); }
    for (let i = 1; i < boxes.length; i++) assert.ok(boxes[i].y >= boxes[i - 1].y + boxes[i - 1].height, 'stacked');
    assert.ok(await h.ev(() => __t.L.els.every((e) => e.scrollWidth <= e.clientWidth + 1)), 'no item sticks out');
    const lines = await h.ev(() => __t.L.lines());
    for (const n of lines) assert.ok(n >= 1 && n <= 3, `lines ${lines}`);
    if (vp === 'laptop125') assert.deepEqual(lines.map((n) => n <= 2), [true, true, true]);
    assert.equal(await h.ev(() => __t.L.els.every((e) => e.querySelector('.ch8-bullet').textContent === '•')), true);
    assert.ok(await h.ev(() => __t.L.inset().top) > 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH8.figure.pickable: a real tap picks a figure through W.choice (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.pick, state: 'asking' });
    assert.equal(await h.ev(() => document.querySelectorAll('[data-fig]').length), 2);
    // tap inside the slid figure's hull, away from the other figure
    const c = await h.ev(() => { const p = __t.b.pts(); return [(p.A[0] + p.B[0] + p.C[0]) / 3, (p.A[1] + p.B[1] + p.C[1]) / 3]; });
    await h.tapWorld(c);
    assert.equal(await h.ev(() => __t.w.draft), 'slid');
    assert.equal(await h.ev(() => __t.b.paths.every((m) => m.style.stroke === '#ffff00')), true, 'every path of the pick is yellow');
    assert.equal(await h.ev(() => __t.a.paths.every((m) => m.style.stroke === '#FFFFFF')), true);
    await h.tap('[data-fig="refl"]');
    assert.equal(await h.ev(() => __t.w.draft), 'refl');
    assert.equal(await h.ev(() => __t.b.paths.every((m) => m.style.stroke === '#FFFFFF')), true, 'the other goes back');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('CH8 parts grow with teaching mode (laptop125, teach)', async () => {
  const learn = await open('laptop125', { beat: BEAT.hud });
  const teach = await open('laptop125', { beat: BEAT.hud, mode: 'teach' });
  const w = async (h) => h.ev(() => __t.card.box().width);
  close((await w(teach)) / (await w(learn)), 1.25, 0.01, 'the card width');
  const fs = async (h) => h.ev(() => parseFloat(__t.card.el.style.fontSize));
  close((await fs(teach)) / (await fs(learn)), 1.25, 0.01, 'the card font');
  assert.deepEqual(learn.errors, []); assert.deepEqual(teach.errors, []);
  await learn.ctx.close(); await teach.ctx.close();
});
