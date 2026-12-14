// Numbers and line art for "Long-Run Outcomes in Perfect Competition" (window.FIG; the numbers also load in Node).
// Numbers: the tomato farm of the earlier lessons (the kit's table schedule), industry supply of n identical farms, the market demand
// D1 through the three stage equilibria (500 bushels at $18, about 750 at $16, 1,000 at $14), the demand increase D2 and the egg
// schematic. Art: simple outlines of our own (a shelf of crates, shoppers, farms, grape clusters, an egg carton), white strokes for
// what the story uses and gray for scenery and notes. Quantity colors come from MICRO.COLORS: price pink, MC and every supply curve
// gold, ATC teal; demand, farms, bushels and point names white; a guess yellow, the truth blue.
(function (root) {
  const MICRO = root.MICRO || (typeof require !== 'undefined' ? require('../../shared/src/micro.js') : null);
  const C = MICRO.COLORS;
  const K = { text: '#FFFFFF', gray: '#888888', p: C.p, mc: C.mc, supply: C.mc, atc: C.atc, guess: C.guess, truth: C.truth, demand: '#FFFFFF' };
  const F = { K };

  // ---------------------------------------------------------------- numbers
  F.farm = () => MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [14, 30, 36, 44, 56, 72, 92, 116] });
  const S0 = F.farm();
  F.industry = (n) => MICRO.industrySupply(S0, n);
  // the three stages of the stepper, locked to the stage prices of the story (167 farms really solve to $15.99 and 751 bushels)
  F.STAGES = [{ n: 100, p: 18, shown: '500', label: 'S₁' }, { n: 167, p: 16, shown: '≈ 750', label: 'S₂' }, { n: 250, p: 14, shown: '1,000', label: 'S₃' }];
  F.D1 = MICRO.line([[0, 22], [1000, 14]]);            // P = 22 - 0.008 Q
  F.D2 = MICRO.line([[0, 28], [1750, 14]]);            // P = 28 - 0.008 Q, chosen so 250 farms meet it at $18
  F.XYZ = { X: [1000, 14], Y: [1250, 18], Z: [1750, 14] };
  F.NZ = 437.5;                                        // the farms at Z; never shown on screen
  // where n farms' supply meets a demand line (solved in price)
  F.equilibrium = (D, n) => {
    const p = MICRO.meet((x) => D.q(x), (x) => n * S0.qAtPrice(x), [10, 24]);
    return { p, q: D.q(p) };
  };
  // the market panel: 0-2,000 bushels across 10 world units, $0-$24 up 6 (x = Q / 200, y = P / 4); the firm panel: x = 4Q / 3, y = P / 4
  F.mkt = ([q, p]) => [q / 200, p / 4];
  F.firmPt = ([q, p]) => [4 * q / 3, p / 4];
  // the egg schematic: its own unnumbered axes, plotted one to one in 0-10 by 0-6
  F.EGG = { LRATC: 3, S0: MICRO.line([[2, 1], [8, 5]]), D0: MICRO.line([[1, 5], [9, 1]]), D1: MICRO.line([[-1, 5], [7, 1]]), S1: MICRO.line([[0, 1], [6, 5]]) };

  // ---------------------------------------------------------------- boxes (world units, y up)
  F.W = { box: [0, 0, 10, 6] };

  // ---------------------------------------------------------------- art (browser only)
  const E = root.E;
  if (!E) { if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.FIG = F; return; }
  const { Poly, Arc, Text, Create, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Transform, Shift } = E;
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };
  const line = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.text, width: 2, z: 4 }, o));
  const ring = (c, r, o = {}) => new Arc(c, r, 0, 360, Object.assign({ n: 40, stroke: K.text, width: 2, z: 4 }, o));
  const words = (s, at, o = {}) => Text(s, Object.assign({ at, size: 15, color: K.gray, z: 8 }, o));
  F.words = words; F.line = line; F.ring = ring;
  F.showList = (list, runTime = 0.7, lag = 0.08) => (list.length ? LaggedStart(list.map((m) => Create(m, { runTime })), { lagRatio: lag }) : E.Wait(0.01));
  // a value tween: update(a) with a from 0 to 1
  F.tween = (runTime, update, finish) => new E.Anim({ runTime }, { update, finish });

  // a shopper standing at (x, y): head, body, arms, legs (outline only)
  F.shopper = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text;
    const head = ring([x, y + 1.55 * s], 0.2 * s, { stroke });
    const body = line([[x, y + 1.35 * s], [x, y + 0.75 * s]], { stroke });
    const arms = line([[x - 0.3 * s, y + 1.05 * s], [x, y + 1.2 * s], [x + 0.3 * s, y + 1.05 * s]], { stroke });
    const legs = line([[x - 0.25 * s, y], [x, y + 0.75 * s], [x + 0.25 * s, y]], { stroke });
    return { mobs: [head, body, arms, legs] };
  };
  // a crate of tomatoes with its bottom-left corner at (x, y), w wide
  F.crate = (x, y, w, o = {}) => {
    const h = 0.55 * w, stroke = o.stroke || K.text;
    const box = line([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { closed: true, stroke });
    const t = [0.27, 0.73].map((f) => ring([x + w * f, y + h + 0.13 * w], 0.13 * w, { stroke: o.tomato || stroke, width: 1.8 }));
    return { mobs: [box, ...t] };
  };
  // a farm: a small barn with its bottom-left corner at (x, y), s the scale
  F.farmHouse = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text, dash = o.dash || null, w = 0.9 * s, h = 0.6 * s;
    const body = line([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { closed: true, stroke, dash, width: o.width || 2 });
    const roof = line([[x - 0.06 * s, y + h], [x + w / 2, y + h + 0.42 * s], [x + w + 0.06 * s, y + h]], { stroke, dash, width: o.width || 2 });
    const door = line([[x + w * 0.38, y], [x + w * 0.38, y + h * 0.55], [x + w * 0.62, y + h * 0.55], [x + w * 0.62, y]], { stroke, dash, width: 1.6 });
    return { mobs: [body, roof, door], top: [x + w / 2, y + h + 0.42 * s], w };
  };
  // a padlock centered at x, with its base at y
  F.padlock = (x, y, s = 0.4) => {
    const body = line([[x - s / 2, y], [x + s / 2, y], [x + s / 2, y + 0.75 * s], [x - s / 2, y + 0.75 * s]], { closed: true, stroke: K.gray, width: 2.2, z: 9 });
    const shackle = new Arc([x, y + 0.75 * s], s * 0.32, 0, 180, { n: 20, stroke: K.gray, width: 2.2, z: 9 });
    return { mobs: [body, shackle] };
  };
  // a cluster of grapes hanging from (x, y) (the top of the cluster), s the scale: rows of 4, 3, 2 and 1 grapes under a stem and a leaf
  F.grapes = (x, y, s = 1) => {
    const r = 0.26 * s, out = [];
    for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++) out.push(ring([x + (k - (3 - row) / 2) * 2.1 * r, y - r - row * 1.75 * r], r, { width: 2 }));
    const stem = line([[x, y + 0.02 * s], [x + 0.05 * s, y + 0.55 * s]], { width: 2.5 });
    const leaf = line([[x + 0.05 * s, y + 0.5 * s], [x + 0.65 * s, y + 0.8 * s], [x + 0.55 * s, y + 0.3 * s], [x + 0.05 * s, y + 0.5 * s]], { width: 2 });
    return { mobs: [...out, stem, leaf] };
  };
  const oval = (cx, cy, rx, ry) => line(Array.from({ length: 33 }, (_, i) => [cx + rx * Math.cos(i * Math.PI / 16), cy + ry * Math.sin(i * Math.PI / 16)]), { closed: true, width: 2 });
  // an egg carton seen from above: a tray with six eggs, bottom-left corner at (x, y)
  F.carton = (x, y, s = 1) => {
    const w = 3.7 * s, h = 2.5 * s;
    const tray = line([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { closed: true, width: 2.4 });
    const eggs = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) eggs.push(oval(x + w * (0.2 + 0.3 * c), y + h * (0.27 + 0.46 * r), 0.4 * s, 0.52 * s));
    return { mobs: [tray, ...eggs] };
  };
  // a market stall: two posts, an awning and a counter with a crate on it; bottom-left corner at (x, y)
  F.stall = (x, y, s = 1) => {
    const w = 2.6 * s;
    const posts = [line([[x, y], [x, y + 2.3 * s]], { width: 2.4 }), line([[x + w, y], [x + w, y + 2.3 * s]], { width: 2.4 })];
    const awning = line([[x - 0.35 * s, y + 2.3 * s], [x + w + 0.35 * s, y + 2.3 * s], [x + w + 0.1 * s, y + 3.0 * s], [x - 0.1 * s, y + 3.0 * s]], { closed: true, width: 2.4 });
    const counter = line([[x, y], [x, y + 1.0 * s], [x + w, y + 1.0 * s], [x + w, y]], { width: 2.4 });
    const crate = F.crate(x + 0.9 * s, y + 1.0 * s, 0.8 * s);
    return { mobs: [...posts, awning, counter, ...crate.mobs] };
  };

  // the stepper's two keys, "Fewer farms" and "More farms", in the key style of the answer boxes (a face on a base; a press drops the
  // face and its label onto the base and they spring back). Each carries data-step="-1" or "1" and is gray and inert while disabled.
  F.stepKeys = (ctx, onStep, o = {}) => {
    const scene = ctx.scene, ui = scene.uiScale || 1, narrow = scene.size.w < 700, W_ = root.W;
    const area = W_.area(scene, o.insets), fontPx = narrow ? 15 : 17, size = fontPx * ui, d = 5 * ui;
    const specs = [{ step: -1, text: 'Fewer farms' }, { step: 1, text: 'More farms' }];
    const padX = 14 * ui, padY = 8 * ui, gap = 14 * ui;
    const dims = specs.map((sp) => { const m = W_.measure(sp.text, { size }); return { w: Math.max(m.w + 2 * padX, 118 * ui), h: Math.max(m.h + 2 * padY, 38 * ui) }; });
    const H = Math.max(...dims.map((x) => x.h)), rowW = dims[0].w + dims[1].w + gap;
    const y0 = area.bottom - 6 * ui - H - d;
    let x = area.cx - rowW / 2;
    const rects = specs.map((sp, i) => { const r = { x, y: y0, w: dims[i].w, h: H }; x += dims[i].w + gap; return r; });
    const frames = specs.map((sp, i) => { const r = rects[i]; return W_.rectMob([r.x, r.y, r.w, r.h], { z: 50, fill: '#000000', hit: 'all', attrs: { 'data-step': String(sp.step), role: 'button', tabindex: 0, 'aria-label': sp.text } }); });
    const bases = specs.map((sp, i) => { const r = rects[i]; return new E.PathMob([[r.x, r.y + r.h], [r.x, r.y + r.h + d], [r.x + r.w, r.y + r.h + d], [r.x + r.w, r.y + r.h]], { space: 'hud', stroke: '#444444', width: 1.5, join: 'miter', cap: 'butt', z: 49 }); });
    const labels = specs.map((sp, i) => { const r = rects[i]; return Text(sp.text, { space: 'hud', at: [r.x + r.w / 2, r.y + r.h / 2], size: fontPx, color: K.text, z: 51 }); });
    const K_ = { mobs: [...bases, ...frames, ...labels], enabled: [true, true] };
    frames.forEach((f, i) => { if (!f.el) f.el = f.createEl(); });
    let held = null;
    const go = (i) => { if (!K_.enabled[i]) return; onStep(specs[i].step); };
    frames.forEach((f, i) => {
      f.el.addEventListener('pointerdown', (e) => { if (!K_.enabled[i] || (e.button !== undefined && e.button !== 0)) return; held = i; if (root.KEY && labels[i].el) root.KEY.down([f.el, labels[i].el], d); });
      f.el.addEventListener('click', () => go(i));
      f.el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); if (K_.enabled[i] && root.KEY && labels[i].el) root.KEY.down([f.el, labels[i].el], d); go(i); } });
    });
    const release = () => { if (held === null) return; if (root.KEY && frames[held].el) root.KEY.up([frames[held].el, labels[held].el]); held = null; };
    for (const t of ['pointerup', 'pointercancel', 'blur']) root.addEventListener(t, release);
    root.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') { if (root.KEY) frames.forEach((f, i) => labels[i].el && root.KEY.up([f.el, labels[i].el])); } });
    K_.inset = () => ({ bottom: Math.ceil(H + d + 12 * ui) });
    K_.show = () => LaggedStart(specs.map((sp, i) => AnimGroup([Create(bases[i], { runTime: 0.7 }), Create(frames[i], { runTime: 0.7 }), E.Write(labels[i], { runTime: 0.7 })])), { lagRatio: 0.25 });
    K_.hide = () => FadeOut(K_.mobs.filter((m) => m.scene), { runTime: 0.4 });
    // dim a key and stop it taking presses (at 100 farms there is no fewer; at 250 no more)
    K_.set = (dec, inc) => {
      K_.enabled = [!!dec, !!inc];
      [dec, inc].forEach((on, i) => {
        frames[i].set({ stroke: on ? '#888888' : '#444444', hit: on ? 'all' : false });
        labels[i].color = on ? K.text : '#666666';
        if (labels[i].el) labels[i].el.style.color = on ? K.text : '#666666';
        if (frames[i].el) frames[i].el.style.cursor = on ? 'pointer' : 'default';
        frames[i].el && frames[i].el.setAttribute('aria-disabled', on ? 'false' : 'true');
      });
      scene.requestRender();
    };
    return K_;
  };
  root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
