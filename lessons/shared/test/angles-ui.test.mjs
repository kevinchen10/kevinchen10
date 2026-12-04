import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, buildAngles, open, BEAT, inside, touchDrag } from './angle-helpers.mjs';

let browser;
before(async () => { buildAngles(); browser = await chromium.launch(); });
after(async () => { await browser.close(); });

const VPS = ['laptop125', 'phone360'];
const close = (a, b, eps = 1e-6, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const instant = (h, expr) => h.ev(async (e) => { scene.instant = true; await scene.play(new Function('return (' + e + ')')()); scene.instant = false; }, expr);
const polarScreen = (h, at, r, deg) => h.ev(([a, rr, d]) => scene.cam.toScreen(AN.polar(a, rr, d)), [at, r, deg]);
// a real drag: a mouse drag on a laptop, a touch drag on a phone
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const texts = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res([...document.querySelectorAll('#labels .lbl')].filter((l) => +l.style.opacity > 0.5).map((l) => l.textContent))))));

for (const vp of VPS) {
  test(`AN.arc: live label, the automatic right-angle square, dir on a straight angle (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.arc, state: 'done' });
    close(await h.ev(() => __t.a1.deg()), 22.6199, 1e-3);
    assert.ok((await texts(h)).some((t) => t.startsWith('22.62')), 'the label shows the measure');
    // the label follows a moving ray
    await h.ev(() => { __t.pb[0] = __t.V1[0] + 3; __t.pb[1] = __t.V1[1] + 3; scene.render(); });
    close(await h.ev(() => __t.a1.deg()), 45, 1e-9);
    assert.ok((await texts(h)).some((t) => t.startsWith('45')), 'the label is live');
    // 90 degrees: three points (a square corner); not 90 or right: false: an arc
    assert.equal(await h.ev(() => __t.aR.pts.length), 3, 'a right angle draws the square');
    assert.ok((await h.ev(() => __t.aNo.pts.length)) > 10, 'right: false keeps the arc');
    assert.ok((await h.ev(() => __t.a1.pts.length)) > 10);
    await h.ev(() => { __t.pb[0] = __t.V1[0] + 3; __t.pb[1] = __t.V1[1] + 3 * Math.tan(89.9 * Math.PI / 180); scene.render(); });
    assert.equal(await h.ev(() => __t.a1.pts.length), 3, 'within 0.25 degrees of 90 it is a square');
    await h.ev(() => { __t.pb[0] = __t.V1[0] + 3; __t.pb[1] = __t.V1[1] + 3 * Math.tan(89 * Math.PI / 180); scene.render(); });
    assert.ok((await h.ev(() => __t.a1.pts.length)) > 10, 'at 89 degrees it is an arc');
    // the square keeps its sides at 90 degrees on screen
    const sq = await h.ev(() => __t.aR.pts.map((p) => scene.cam.toScreen(p)));
    const d1 = [sq[1][0] - sq[0][0], sq[1][1] - sq[0][1]], d2 = [sq[2][0] - sq[1][0], sq[2][1] - sq[1][1]];
    close(d1[0] * d2[0] + d1[1] * d2[1], 0, 1e-6);
    close(Math.hypot(...d1), Math.hypot(...d2), 1e-6);
    // a straight angle: dir picks the side
    assert.equal(await h.ev(() => __t.aC.deg()), 180); assert.equal(await h.ev(() => __t.aW.deg()), 180);
    const side = await h.ev(() => [__t.aC.mid()[1] - 2.5, __t.aW.mid()[1] - 2.5]);
    assert.ok(side[0] < -0.1 && side[1] > 0.1, `ccw sweeps below the line, cw above (${side})`);
    // rpx is in px: the mark's radius on screen
    const r = await h.ev(() => { const m = __t.a1.mid(1), v = scene.cam.toScreen(__t.V1), p = scene.cam.toScreen(m); return Math.hypot(p[0] - v[0], p[1] - v[1]) / scene.uiScale; });
    close(r, 40, 0.5, 'rpx');
    // set, hide and flash end in a clean state; a hidden arc leaves the scene
    await h.ev(() => __t.aW.set({ color: '#83c167', label: 'y' }));
    assert.equal(await h.ev(() => __t.aW.style.stroke), '#83c167');
    await instant(h, '__t.aW.flash()');
    assert.equal(await h.ev(() => __t.aW.scale), 1);
    await instant(h, '__t.aW.hide()');
    assert.equal(await h.ev(() => scene.has(__t.aW)), false);
    await instant(h, '__t.aW.show()');
    assert.equal(await h.ev(() => scene.has(__t.aW)), true);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`AN.fan: turn, opposite, sector taps, region, rebuild (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.fan });
    assert.ok(await h.ev(() => !!document.querySelector('[data-sector="a-b"]')) && await h.ev(() => !!document.querySelector('[data-sector="b-c"]')));
    // geometry
    assert.equal(await h.ev(() => __t.fan.angle('a', 'b')), 80);
    assert.equal(await h.ev(() => __t.fan.coordOf('c')), 190);
    assert.equal(await h.ev(() => __t.fan.ray('d').deg()), 280, 'the opposite ray points the other way');
    assert.equal(await h.ev(() => __t.arcAB.deg()), 80);
    close(await h.ev(() => __t.fan.ray('a').point(2)[0]), 2 * Math.cos(20 * Math.PI / 180));
    // tapping a wedge picks its arc (real mouse click or real touch tap)
    const sp = await h.ev(() => scene.cam.toScreen(__t.fan.sectorPoint('b', 'c')));
    await h.tapAt(sp[0], sp[1]);
    assert.equal(await h.ev(() => __t.w.draft), 'bc');
    assert.equal(await h.ev(() => __t.arcBC.style.stroke), '#ffff00', 'W.choice colors the matching arc');
    const sp2 = await h.ev(() => scene.cam.toScreen(__t.fan.sectorPoint('a', 'b', 0.4)));
    await h.tapAt(sp2[0], sp2[1]);
    assert.equal(await h.ev(() => __t.w.draft), 'ab');
    assert.equal(await h.ev(() => __t.arcAB.style.stroke), '#ffff00');
    assert.equal(await h.ev(() => __t.arcBC.style.stroke), '#ee8fc6', 'the other arc keeps its color');
    // turn: instant end states; arcs follow; the shortest way round; the opposite ray goes along
    await instant(h, "__t.fan.turn('a', 50)");
    assert.equal(await h.ev(() => __t.fan.ray('a').deg()), 50);
    assert.equal(await h.ev(() => __t.arcAB.deg()), 50);
    await instant(h, "__t.fan.turn('b', 350)");
    assert.equal(await h.ev(() => __t.fan.ray('b').deg()), 350);
    assert.equal(await h.ev(() => AN.norm(__t.fan.ray('d').deg())), 170, 'd stays opposite b');
    assert.equal(await h.ev(() => __t.fan.angle('a', 'b')), 60);
    await instant(h, "__t.fan.turn('a', 10, { by: 320 })");
    assert.equal(await h.ev(() => AN.norm(__t.fan.ray('a').deg())), 10, 'by: turns the long way');
    await instant(h, "__t.fan.turnTo('c', { coord: 130 })");
    assert.equal(await h.ev(() => __t.fan.ray('c').deg()), 130);
    await h.ev(() => __t.fan.set('c', 190));
    assert.equal(await h.ev(() => __t.fan.coordOf('c')), 190);
    // an animated turn ends at the same place
    await h.ev(() => scene.play(__t.fan.turn('a', 70, { runTime: 0.3 })));
    assert.equal(await h.ev(() => AN.norm(__t.fan.ray('a').deg())), 70);
    // add and remove
    await instant(h, "__t.fan.add({ id: 'z', deg: 250, name: 'Z' })");
    assert.equal(await h.ev(() => __t.fan.ray('z').deg()), 250);
    assert.ok(await h.ev(() => __t.fan.ray('z').mobs.every((m) => scene.has(m))));
    await instant(h, "__t.fan.remove('z')");
    assert.equal(await h.ev(() => { try { __t.fan.ray('z'); return true; } catch (e) { return false; } }), false);
    // region holds every tip
    const box = await h.ev(() => __t.fan.region());
    const tips = await h.ev(() => ['a', 'b', 'c', 'd'].map((i) => __t.fan.ray(i).tip()));
    for (const t of tips) assert.ok(t[0] >= box[0] && t[0] <= box[2] && t[1] >= box[1] && t[1] <= box[3], 'tip inside the region');
    // rebuild: the player replays the beat instantly
    await h.page.setViewportSize({ width: vp === 'phone360' ? 340 : 1000, height: vp === 'phone360' ? 700 : 500 });
    await h.page.waitForFunction(() => document.body.dataset.mode === 'asking' && player.rebuilds > 0, null, { timeout: 15000 });
    assert.equal(await h.ev(() => __t.fan.ray('a').deg()), 20);
    assert.equal(await h.ev(() => __t.w.draft), 'ab', 'the saved pick comes back');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`fan.drag: snap, range clamp without wrapping, opposite ray, keys, onRelease, lock (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.fanDrag, state: 'exploring' });
    const attrs = await h.ev(() => { const e = document.querySelector('[data-ray="r"]'); return ['role', 'tabindex', 'aria-label', 'aria-valuenow'].map((k) => e.getAttribute(k)); });
    assert.equal(attrs[0], 'slider'); assert.equal(attrs[1], '0'); assert.ok(attrs[2].length > 5); assert.equal(attrs[3], '40');
    assert.equal(await h.locked(), true);
    const O = [0, 0];
    const evs = await h.ev(() => { window.__mv = []; __t.dr.on((s) => __mv.push(s)); });
    void evs;
    // press on the ray itself (a 30 px band), turn it to heading 103 -> 105
    const onRay = await h.ev(() => scene.cam.toScreen(__t.fan.ray('r').point(2)));
    await drag(h, onRay, await polarScreen(h, O, 2.6, 103));
    assert.equal(await h.ev(() => __t.fan.ray('r').deg()), 105, 'snapped to 5');
    assert.equal(await h.ev(() => AN.norm(__t.fan.ray('e').deg())), 285, 'the opposite ray went along');
    assert.equal(await h.ev(() => __t.arc.deg()), 105);
    assert.equal(await h.ev(() => document.querySelector('[data-ray="r"]').getAttribute('aria-valuenow')), '105');
    assert.ok((await h.ev(() => __mv.length)) >= 2, 'on() fires on every move');
    assert.deepEqual(await h.ev(() => __rel.map((s) => [s.id, s.deg, s.coord])), [['r', 105, 105]], 'onRelease once per release');
    assert.equal(await h.locked(), false, 'done once released');
    // the handle at the tip turns it too; a pointer far away still sets only the heading
    const tip = await h.ev(() => scene.cam.toScreen(__t.fan.ray('r').tip()));
    await drag(h, tip, await polarScreen(h, O, 1.6, 40));
    assert.equal(await h.ev(() => __t.fan.ray('r').deg()), 40);
    // range [-20, 150]: past 150 clamps to the nearer end, and 250 (= -110) goes to -20: no wrapping across
    await drag(h, await polarScreen(h, O, 2.2, 40), await polarScreen(h, O, 2.2, 200));
    assert.equal(await h.ev(() => __t.fan.ray('r').deg()), 150, '200 is nearer 150');
    await drag(h, await h.ev(() => scene.cam.toScreen(__t.fan.ray('r').point(2))), await polarScreen(h, O, 2.2, 250));
    assert.equal(await h.ev(() => __t.fan.ray('r').deg()), -20, '250 is nearer -20 (values below 0 are allowed)');
    assert.equal(await h.ev(() => document.querySelector('[data-ray="r"]').getAttribute('aria-valuenow')), '340', 'the coordinate wraps, the heading does not');
    // keys
    await h.ev(() => document.querySelector('[data-ray="r"]').focus());
    const n0 = await h.ev(() => __rel.length);
    await h.page.keyboard.press('ArrowRight'); assert.equal(await h.ev(() => __t.fan.ray('r').deg()), -15);
    await h.page.keyboard.press('ArrowUp'); assert.equal(await h.ev(() => __t.fan.ray('r').deg()), -10);
    await h.page.keyboard.press('ArrowLeft'); assert.equal(await h.ev(() => __t.fan.ray('r').deg()), -15);
    await h.page.keyboard.press('Shift+ArrowRight'); assert.equal(await h.ev(() => __t.fan.ray('r').deg()), 10);
    for (let i = 0; i < 6; i++) await h.page.keyboard.press('Shift+ArrowRight');
    assert.equal(await h.ev(() => __t.fan.ray('r').deg()), 150, 'clamped at the end of the range');
    assert.equal(await h.ev(() => __rel.length), n0 + 10, 'one onRelease per key press');
    await h.ev(() => __t.dr.lock());
    assert.equal(await h.ev(() => document.querySelector('[data-ray="r"]').getAttribute('tabindex')), '-1');
    assert.equal(await h.ev(() => document.querySelector('[data-ray="r"]').getAttribute('role')), null);
    await drag(h, await h.ev(() => scene.cam.toScreen(__t.fan.ray('r').point(2))), await polarScreen(h, O, 2.2, 60));
    assert.equal(await h.ev(() => __t.fan.ray('r').deg()), 150, 'a locked ray does not move');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`AN.protractor: turn, flip and moveTo keep the readouts right; rotate drag, snap, bounds, keys (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.prot, state: 'exploring' });
    const vals = () => h.ev(() => __t.ro.values());
    assert.deepEqual(await vals(), { a: 30, b: 100, c: 200 });
    const shown = () => h.ev(() => __t.ro.mobs.map((l) => (l.vis ? l.el.textContent : '')));
    // a readout hides outside a half protractor (200 is past the 180 end)
    assert.deepEqual(await shown(), ['30', '100', '']);
    // the 0 and 180 numbers sit clear of the base line instead of being struck through by it
    const ends = await h.ev(async () => {
      scene.render();
      const y = scene.cam.toScreen(__t.prot.state().at)[1];
      return __t.prot.mobs.filter((m) => m.coordNum === 0 || m.coordNum === 180).map((m) => { const r = m.el.getBoundingClientRect(); return { n: m.coordNum, top: r.top, bottom: r.bottom, y }; });
    });
    assert.equal(ends.length, 2, 'both end numbers exist');
    for (const e of ends) assert.ok(e.bottom <= e.y || e.top >= e.y, `number ${e.n} crosses the base line: ${JSON.stringify(e)}`);
    // ticks: 1 degree is drawn only while it spans at least 4 px
    const ticks = () => h.ev(async () => { scene.render(); return { n: __t.prot.mobs.find((m) => m.segs && m.segs.length > 30).segs.length, px: scene.cam.s * 4 * Math.PI / 180 }; });
    const tk = await ticks();
    assert.equal(tk.n, tk.px >= 4 ? 181 : 37, 'minor ticks only when they are 4 px apart');
    if (vp === 'phone360') assert.equal(tk.n, 37, 'a phone shows only the 5-degree ticks');
    await h.ev(() => scene.frameNow([-1, -0.3, 1, 1.1]));
    assert.equal((await ticks()).n, 181, 'zoomed in, every degree is drawn');
    await h.ev(() => scene.frameNow([-5, -1.5, 5, 5]));
    assert.equal((await ticks()).n, tk.n, 'and back');
    // turn: the numbering moves, the rays do not, the fan shares the numbering
    await instant(h, '__t.prot.turn(20)');
    assert.equal(await h.ev(() => __t.fan.numbering.base), 20);
    assert.deepEqual(await vals(), { a: 10, b: 80, c: 180 });
    assert.equal(await h.ev(() => __t.fan.ray('a').deg()), 30, 'turning the protractor does not move a ray');
    assert.deepEqual(await shown(), ['10', '80', '180'], 'c is on the end of the scale now');
    // flip: c becomes 180 - c, everything stays where it is on the page
    await instant(h, '__t.prot.flip()');
    assert.deepEqual(await h.ev(() => __t.prot.state()), { at: [0, 0], base: 200, dir: -1 });
    assert.deepEqual(await vals(), { a: 170, b: 100, c: 0 });
    assert.deepEqual(await shown(), ['170', '100', '0']);
    close(await h.ev(() => __t.prot.heading(0)), 200, 1e-9);
    assert.equal(await h.ev(() => __t.prot.coord(30)), 170);
    await instant(h, '__t.prot.flip()');
    assert.deepEqual(await vals(), { a: 10, b: 80, c: 180 }, 'flipping twice is the identity');
    assert.equal(await h.ev(() => __t.fan.numbering.dir), 1);
    // moveTo: slides onto another vertex, turned; readouts follow
    await instant(h, '__t.prot.moveTo({ at: [1, 0], base: 60 })');
    assert.deepEqual(await h.ev(() => __t.prot.state()), { at: [1, 0], base: 60, dir: 1 });
    assert.deepEqual(await vals(), { a: 330, b: 40, c: 140 });
    assert.deepEqual(await shown(), ['', '40', '140'], 'a ray outside the half protractor shows nothing');
    close(await h.ev(() => __t.prot.point(90, 1)[0]), 1 + 4 * Math.cos(150 * Math.PI / 180), 1e-9);
    await instant(h, '__t.prot.moveTo({ at: [0, 0], base: 0 })');
    assert.deepEqual(await vals(), { a: 30, b: 100, c: 200 });
    // rotate: a drag round the center turns the numbering; snapped to 5, kept inside the bounds [-30, 40]
    assert.ok(await h.ev(() => document.querySelector('[data-prot="prot"]').getAttribute('role')) === 'slider');
    const mid = (c, k = 0.9) => h.ev(([cc, kk]) => scene.cam.toScreen(__t.prot.point(cc, kk)), [c, k]);
    await drag(h, await mid(90), await polarScreen(h, [0, 0], 3.6, 90 + 23));
    assert.equal(await h.ev(() => __t.prot.state().base), 25, '23 degrees snap to 25');
    assert.deepEqual(await h.ev(() => __rel.map((s) => s.base)), [25]);
    assert.equal(await h.ev(() => document.querySelector('[data-prot="prot"]').getAttribute('aria-valuenow')), '25');
    await drag(h, await mid(90), await polarScreen(h, [0, 0], 3.6, 90 + 60));
    assert.equal(await h.ev(() => __t.prot.state().base), 40, 'bounded above');
    await drag(h, await mid(90), await polarScreen(h, [0, 0], 3.6, 90 - 100));
    assert.equal(await h.ev(() => __t.prot.state().base), -30, 'bounded below');
    assert.equal(await h.ev(() => __t.fan.ray('a').deg()), 30, 'the rays stayed put');
    await h.ev(() => document.querySelector('[data-prot="prot"]').focus());
    await h.page.keyboard.press('ArrowRight'); assert.equal(await h.ev(() => __t.prot.state().base), -25);
    await h.page.keyboard.press('ArrowLeft'); await h.page.keyboard.press('ArrowLeft'); assert.equal(await h.ev(() => __t.prot.state().base), -30);
    await h.page.keyboard.press('Shift+ArrowRight'); assert.equal(await h.ev(() => __t.prot.state().base), -5);
    await h.page.keyboard.press('Shift+ArrowRight'); await h.page.keyboard.press('Shift+ArrowRight'); assert.equal(await h.ev(() => __t.prot.state().base), 40);
    assert.equal(await h.ev(() => __rel.length), 3 + 6, 'one onRelease per drag and per key press');
    // listeners hear every change of the numbering
    const heard = await h.ev(async () => { let n = 0; __t.prot.on(() => n++); scene.instant = true; await scene.play(__t.prot.turn(-10)); scene.instant = false; return n; });
    assert.ok(heard >= 1);
    const box = await h.ev(() => __t.prot.region());
    assert.ok(box[0] < -3.9 && box[2] > 3.9 && box[3] > 3.9);
    await h.ev(() => __t.rot.lock());
    assert.equal(await h.ev(() => document.querySelector('[data-prot="prot"]').getAttribute('tabindex')), '-1');
    const b0 = await h.ev(() => __t.prot.state().base);
    await drag(h, await mid(90), await polarScreen(h, [0, 0], 3.6, 120));
    assert.equal(await h.ev(() => __t.prot.state().base), b0, 'locked');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`AN.rayGuess: tap, drag, snap, clamp without wrapping, keys, reveal with a number, judge, rebuild (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.guess });
    const O = [0, 0], R = 3.6;
    const a = await h.ev(() => { const e = document.querySelector('[data-marker="g"]'); return ['role', 'tabindex', 'aria-label', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax'].map((k) => e.getAttribute(k)); });
    assert.equal(a[0], 'slider'); assert.equal(a[1], '0'); assert.ok(a[2].length > 5); assert.deepEqual(a.slice(3), ['90', '0', '180']);
    assert.ok(await h.ev(() => !!document.querySelector('[data-track="g"]')));
    assert.equal(await h.ev(() => __t.g.draft), undefined);
    assert.equal(await h.ev(() => document.querySelector('#stage path[stroke="#888888"]') !== null), true, 'the start ray is grey');
    assert.equal(await h.locked(), true);
    const tap = async (deg, f = 0.8) => { const [x, y] = await polarScreen(h, O, f * R, deg); await h.tapAt(x, y); };
    await tap(45);
    assert.equal(await h.ev(() => __t.g.draft), 45);
    assert.equal(await h.locked(), false);
    assert.ok((await h.strokeCount('#ffff00')) >= 2, 'a yellow ray and a yellow arc');
    await tap(47.4); assert.equal(await h.ev(() => __t.g.draft), 47, 'snaps to 1');
    await tap(120, 1.1); assert.equal(await h.ev(() => __t.g.draft), 120, 'inside the band up to 1.15 r');
    const read = await texts(h);
    assert.ok(read.some((t) => t.startsWith('120')), 'the readout shows the value');
    // outside the sector nothing happens
    await tap(250); assert.equal(await h.ev(() => __t.g.draft), 120, 'a tap below the base line is ignored');
    // a drag on the handle; a drag out of range clamps to the nearer end (never wraps)
    const tip = await polarScreen(h, O, R, 120);
    await drag(h, tip, await polarScreen(h, O, 2.5, 33));
    assert.equal(await h.ev(() => __t.g.draft), 33);
    await drag(h, await polarScreen(h, O, R, 33), await polarScreen(h, O, 2.5, 280));
    assert.equal(await h.ev(() => __t.g.draft), 0, '280 (= -80) is nearer 0');
    await drag(h, await polarScreen(h, O, R, 0), await polarScreen(h, O, 2.5, 255));
    assert.equal(await h.ev(() => __t.g.draft), 180, '255 (= -105) is nearer 180');
    assert.equal(await h.ev(() => document.querySelector('[data-marker="g"]').getAttribute('aria-valuenow')), '180');
    // keys
    await h.ev(() => __t.g.setDraft(undefined));
    assert.equal(await h.locked(), true, 'no guess, no Continue');
    await h.ev(() => document.querySelector('[data-marker="g"]').focus());
    await h.page.keyboard.press('ArrowLeft'); assert.equal(await h.ev(() => __t.g.draft), 90, 'the first key press accepts the start');
    await h.page.keyboard.press('ArrowRight'); assert.equal(await h.ev(() => __t.g.draft), 91);
    await h.page.keyboard.press('Shift+ArrowLeft'); assert.equal(await h.ev(() => __t.g.draft), 86);
    await h.page.keyboard.press('Home'); assert.equal(await h.ev(() => __t.g.draft), 0);
    await h.page.keyboard.press('ArrowLeft'); assert.equal(await h.ev(() => __t.g.draft), 0, 'clamped');
    await h.page.keyboard.press('End'); assert.equal(await h.ev(() => __t.g.draft), 180);
    // reveal: 70 against 75 +- 5 is right
    await h.ev(() => { window.__rev = { truth: 75, tol: 5, markWrong: true }; });
    await tap(70);
    assert.equal(await h.ev(() => __t.g.judge()), undefined);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 10000 });
    assert.equal(await h.ev(() => __t.g.judge()), 'right');
    assert.ok((await h.strokeCount('#58c4dd')) >= 1, 'a blue ray');
    assert.ok((await h.strokeCount('#83c167')) >= 1, 'a check mark');
    assert.equal(await h.strokeCount('#fc6255'), 0);
    assert.ok((await texts(h)).some((t) => t.startsWith('75')), 'the true value in blue');
    assert.equal(await h.ev(() => document.querySelector('[data-marker="g"]').getAttribute('tabindex')), '-1', 'locked');
    await tap(10); assert.equal(await h.ev(() => __t.g.draft), 70, 'a locked guess does not move');
    // rebuild keeps the guess and the reveal
    await h.page.setViewportSize({ width: vp === 'phone360' ? 340 : 1280, height: vp === 'phone360' ? 700 : 630 });
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done' && player.rebuilds > 0, null, { timeout: 15000 });
    assert.equal(await h.ev(() => __t.g.draft), 70);
    assert.equal(await h.ev(() => __t.g.judge()), 'right');
    assert.ok((await h.strokeCount('#58c4dd')) >= 1);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`AN.rayGuess: a wrong guess gets a cross only with markWrong, a range truth, open ranges (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.guess });
    const O = [0, 0], R = 3.6;
    await h.ev(() => { window.__rev = { truth: 75, tol: 5, markWrong: true }; });
    const [x, y] = await polarScreen(h, O, 0.8 * R, 40);
    await h.tapAt(x, y);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 10000 });
    assert.equal(await h.ev(() => __t.g.judge()), 'wrong');
    assert.ok((await h.strokeCount('#fc6255')) >= 1, 'a cross');
    assert.equal(await h.strokeCount('#83c167'), 0);
    // range truth, open: the end itself is not inside
    const h2 = await open(browser, vp, { beat: BEAT.guess });
    await h2.ev(() => { window.__rev = { truth: [60, 80], open: true }; });
    const [x2, y2] = await polarScreen(h2, O, 0.8 * R, 80);
    await h2.tapAt(x2, y2);
    await h2.next();
    await h2.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 10000 });
    assert.equal(await h2.ev(() => __t.g.draft), 80);
    assert.equal(await h2.ev(() => __t.g.judge()), 'wrong', 'open: 80 is not strictly inside (60, 80)');
    assert.equal(await h2.strokeCount('#fc6255'), 0, 'no cross without markWrong');
    assert.ok((await h2.strokeCount('#58c4dd')) >= 1, 'a blue wedge');
    // closed range: the end counts
    const h3 = await open(browser, vp, { beat: BEAT.guess });
    await h3.ev(() => { window.__rev = { truth: [60, 80], label: 'x' }; });
    const [x3, y3] = await polarScreen(h3, O, 0.8 * R, 80);
    await h3.tapAt(x3, y3);
    await h3.next();
    await h3.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 10000 });
    assert.equal(await h3.ev(() => __t.g.judge()), 'right');
    assert.ok((await h3.strokeCount('#83c167')) >= 1);
    for (const x of [h, h2, h3]) { assert.deepEqual(x.errors, []); await x.ctx.close(); }
  });

  test(`prot.marker: a guess bound to the protractor, written as a plain coordinate (${vp})`, async () => {
    const h = await open(browser, vp, { beat: BEAT.guessProt });
    // base 20: coordinate 70 lies at heading 90
    const [x, y] = await h.ev(() => scene.cam.toScreen(__t.prot.point(70, 0.8)));
    await h.tapAt(x, y);
    assert.equal(await h.ev(() => __t.g.draft), 70);
    const read = await texts(h);
    assert.ok(read.includes('70'), `a plain coordinate (${read})`);
    const [x2, y2] = await h.ev(() => scene.cam.toScreen(__t.prot.point(150, 0.8)));
    await h.tapAt(x2, y2);
    assert.equal(await h.ev(() => __t.g.draft), 150);
    // the arrow keys follow the coordinate, not the heading
    await h.ev(() => document.querySelector('[data-marker="prot-marker"]').focus());
    await h.page.keyboard.press('ArrowRight'); assert.equal(await h.ev(() => __t.g.draft), 151);
    // a tap below the base line is outside the half protractor
    const [x3, y3] = await h.ev(() => scene.cam.toScreen(__t.prot.point(250, 0.8)));
    await h.tapAt(x3, y3);
    assert.equal(await h.ev(() => __t.g.draft), 151);
    await h.tapAt(...(await h.ev(() => scene.cam.toScreen(__t.prot.point(70, 0.8)))));
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 10000 });
    assert.equal(await h.ev(() => __t.g.judge()), 'right', '70 is inside [60, 80]');
    const b = await h.box('[data-marker="prot-marker"]');
    assert.ok(inside(b, h.vp));
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}
