// Drawings and one widget for "Conditional Statements": line-art glyphs (cars, people, rocket, planet, snow, tea things)
// and the four tappable day cards of the rental-promise question. All new drawings, stroke only.
(function (root) {
  const { Glyph, Text, Create, Write, FadeIn, FadeOut, Anim, AnimGroup, LaggedStart } = E;
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const TRUTH = '#58c4dd', MUTED = '#888888';

  // ---- glyphs, 100 x 100 box, y down
  // a car seen from the side, facing right, scaled by s and moved to (ox, oy)
  function car(ox = 0, oy = 0, s = 1) {
    const p = (x, y) => `${f1(ox + x * s)} ${f1(oy + y * s)}`;
    const wheel = (cx, cy, r) => `M${p(cx - r, cy)} a${f1(r * s)} ${f1(r * s)} 0 1 0 ${f1(2 * r * s)} 0 a${f1(r * s)} ${f1(r * s)} 0 1 0 ${f1(-2 * r * s)} 0`;
    return [
      `M${p(8, 66)} L${p(92, 66)} L${p(92, 56)} L${p(78, 52)} L${p(64, 34)} L${p(34, 34)} L${p(22, 52)} L${p(8, 56)} Z`,
      `M${p(30, 52)} L${p(38, 38)} L${p(60, 38)} L${p(70, 52)} Z M${p(49, 38)} L${p(49, 52)}`,
      wheel(28, 68, 9), wheel(72, 68, 9),
    ].join(' ');
  }
  // a standing or walking person at x (0..100), feet at y 88
  const person = (x = 50, stride = 12) => [
    `M${x} 18 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0`,
    `M${x} 26 L${x} 58`,
    `M${x} 34 L${x - 12} 48 M${x} 34 L${x + 12} 44`,
    `M${x} 58 L${x - stride} 86 M${x} 58 L${x + stride} 86`,
  ].join(' ');

  const GLY = {
    carDrivingOff: car(8, 6, 0.9) + ' M0 40 L14 40 M2 48 L12 48 M0 56 L8 56',
    walkHome: person(34, 14) + ' M62 86 V66 L78 52 L94 66 V86 Z M72 86 V74 H84 V86',
    carsOnLot: car(-2, -4, 0.52) + ' ' + car(48, -4, 0.52) + ' M2 74 L98 74 M2 84 L98 84',
    sentAcross: person(24, 11) + ' M40 34 C52 14 72 14 80 30 M70 22 L81 31 L68 36' + ' ' + car(52, 40, 0.5) + ' M0 90 L100 90',
    rocket: 'M50 6 C66 24 68 50 60 70 L40 70 C32 50 34 24 50 6 Z M50 34 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M40 58 L26 80 L40 72 M60 58 L74 80 L60 72 M44 74 L50 94 L56 74',
    planet: 'M10 50 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0 M36 38 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M62 62 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M66 32 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0',
    snow: 'M50 10 L50 90 M16 30 L84 70 M16 70 L84 30 M42 14 L50 22 L58 14 M42 86 L50 78 L58 86',
    person: person(50, 12),
    cup: 'M28 40 L72 40 L72 62 C72 78 28 78 28 62 Z M72 46 C88 46 88 64 72 64',
    teapot: 'M24 58 C24 40 76 40 76 58 C76 72 68 78 50 78 C32 78 24 72 24 58 Z M76 52 C92 50 94 66 76 66 M24 54 L10 44 M42 40 L58 40 M50 40 L50 33',
  };

  // ---- the day cards: four tappable cards, each with a tiny picture and one line. 4 across, or 2 x 2 on a phone.
  //   FIG.dayCards(scene, items, { top }) items [{ id, day, text, icon }] -> widget (W.choice) plus
  //   show() Anim | reveal(rightId) Anim | hide() Anim | judge() | rect(id) -> hud px box
  //   Each card's frame has data-opt="<id>".
  function dayCards(scene, items, o = {}) {
    const ui = scene.uiScale || 1, ins = scene.baseInsets, sw = scene.size.w, narrow = sw < 700;
    const left = ins.left, right = sw - ins.right, areaW = right - left - 30;
    const cols = narrow ? 2 : 4, rows = Math.ceil(items.length / cols), gap = 10 * ui;
    const cw = Math.min((narrow ? 190 : 235) * ui, (areaW - gap * (cols - 1)) / cols);
    const fontPx = narrow ? 13 : 15, size = fontPx * ui, pad = 8 * ui;
    const iconH = (narrow ? 40 : 52) * ui, dayH = 15 * ui;
    const textW = cw - 2 * pad;
    const textH = Math.max(...items.map((it) => W.measure(it.text, { size, width: textW }).h));
    const ch = pad + dayH + iconH + 4 * ui + textH + pad;
    const H = rows * ch + (rows - 1) * gap;
    const cx = (left + right) / 2, x0 = cx - (cw * cols + gap * (cols - 1)) / 2;
    const free = (scene.size.h - ins.bottom) - o.top;
    const y0 = o.top + Math.max(4 * ui, (free - H) / 2);
    const rects = {};
    items.forEach((it, i) => { rects[it.id] = { x: x0 + (i % cols) * (cw + gap), y: y0 + Math.floor(i / cols) * (ch + gap), w: cw, h: ch }; });

    const frames = items.map((it) => { const r = rects[it.id]; return W.rectMob([r.x, r.y, r.w, r.h], { z: 50, attrs: { 'data-opt': it.id } }); });
    const dayLabs = items.map((it) => { const r = rects[it.id]; return Text(it.day, { space: 'hud', at: [r.x + pad, r.y + pad + dayH / 2], align: 'left', size: Math.max(11, fontPx - 2), color: MUTED, z: 51 }); });
    const icons = items.map((it) => { const r = rects[it.id]; return new Glyph(GLY[it.icon], { space: 'hud', at: [r.x + r.w / 2, r.y + pad + dayH + iconH / 2], size: iconH, style: { stroke: '#ffffff', width: 2 }, z: 51 }); });
    const labs = items.map((it) => { const r = rects[it.id]; return Text(it.text, { space: 'hud', at: [r.x + r.w / 2, r.y + r.h - pad - textH / 2], size: fontPx, width: textW, z: 51 }); });
    const w = W.choice(scene, items.map((it, i) => ({ id: it.id, mob: frames[i], label: `${it.day}: ${it.text}` })), { pickWidth: 2.5 });
    w.mobs = [...frames, ...dayLabs, ...icons, ...labs];
    frames.forEach((f) => { f.set({ opacity: 0, hit: false }); f.el.style.cursor = ''; });
    const extra = [];
    let judged;
    const open = (i) => { frames[i].set({ opacity: 1, hit: w.locked ? false : 'all' }); frames[i].el.style.cursor = w.locked ? '' : 'pointer'; };
    w.show = () => new LaggedStart(items.map((it, i) => new AnimGroup([
      new Anim({ runTime: 0.05 }, { begin: () => open(i) }),
      Create(frames[i], { runTime: 0.9 }), Write(dayLabs[i], { runTime: 0.6 }), Create(icons[i], { runTime: 1.1 }), Write(labs[i], { runTime: 1.0 }),
    ])), { lagRatio: 0.3 });
    w.reveal = (rightId) => {
      const r = rects[rightId];
      if (!r) throw new Error(`dayCards: no card "${rightId}"`);
      judged = w.draft === undefined ? undefined : (w.draft === rightId ? 'right' : 'wrong');
      const frame = W.rectMob([r.x - 4 * ui, r.y - 4 * ui, r.w + 8 * ui, r.h + 8 * ui], { stroke: TRUTH, width: 2.5, z: 49 });
      extra.push(frame);
      const anims = [Create(frame, { runTime: 0.8 })];
      if (judged) {
        const p = rects[w.draft];
        const m = W.mark([p.x + p.w - 14 * ui, p.y + 16 * ui], judged === 'right', { space: 'hud', size: 20 });
        extra.push(m);
        anims.push(FadeIn(m, { runTime: 0.5 }));
      }
      return new AnimGroup(anims);
    };
    w.hide = () => new AnimGroup([FadeOut([...frames, ...dayLabs, ...icons, ...labs], { runTime: 0.6 }), FadeOut(extra.filter((m) => m.scene), { runTime: 0.6 })]);
    w.judge = () => judged;
    w.rect = (id) => Object.assign({}, rects[id]);
    return w;
  }

  root.FIG = { GLY, car, person, dayCards };
})(window);
