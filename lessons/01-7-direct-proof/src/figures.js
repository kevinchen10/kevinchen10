// Line art for "Direct Proof: Arguments with Several Premises": a cool-down machine (a man with a wheelbarrow, a pulley and a kicking wheel,
// a bear and a doll, a toy bird, a love-bird, a fan, a face), an eclipse, a cricket, a baby, a crocodile, a small car, two doors.
// All drawings are new and stroke-only. Pictures are drawn into boxes of 100 x 100 "art units" (y down) and placed with art(d, { at, h, w }).
(function (root) {
  const { PathMob, Text, Create, FadeIn, LaggedStart, AnimGroup, ShowPassingFlash, Indicate, Rotate, Shift, FadeOut } = E;
  // quantity a (a hypothesis, the first link) is teal; quantity b (a conclusion, the last link) is gold
  const K = { text: '#ffffff', muted: '#888888', faint: '#555555', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255',
    a: '#5cd0b3', g: '#f0ac5f' };

  // ---------------------------------------------------------------- the path language
  // M x y | L x y | C x1 y1 x2 y2 x y | Q x1 y1 x y | Z | O cx cy r (circle) | R x y w h (rectangle) | E cx cy rx ry (ellipse)
  function parse(d) {
    const tok = d.match(/[A-Za-z]|-?\d*\.?\d+/g) || [];
    const out = [];
    let cur = null, i = 0, last = [0, 0];
    const num = () => parseFloat(tok[i++]);
    const start = (p) => { cur = { pts: [p], closed: false }; out.push(cur); last = p; };
    const poly = (n, f) => { const pts = []; for (let k = 0; k < n; k++) pts.push(f(2 * Math.PI * k / n)); out.push({ pts, closed: true }); cur = null; };
    while (i < tok.length) {
      const c = tok[i++];
      if (c === 'M') start([num(), num()]);
      else if (c === 'L') { const p = [num(), num()]; if (!cur) start(last); cur.pts.push(p); last = p; }
      else if (c === 'C') {
        const a = [num(), num()], b = [num(), num()], e = [num(), num()], s = last;
        for (let k = 1; k <= 14; k++) { const t = k / 14, u = 1 - t; cur.pts.push([u * u * u * s[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * e[0], u * u * u * s[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * e[1]]); }
        last = e;
      } else if (c === 'Q') {
        const a = [num(), num()], e = [num(), num()], s = last;
        for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; cur.pts.push([u * u * s[0] + 2 * u * t * a[0] + t * t * e[0], u * u * s[1] + 2 * u * t * a[1] + t * t * e[1]]); }
        last = e;
      } else if (c === 'Z') { if (cur) cur.closed = true; }
      else if (c === 'O') { const x = num(), y = num(), r = num(); poly(32, (a) => [x + r * Math.cos(a), y + r * Math.sin(a)]); }
      else if (c === 'E') { const x = num(), y = num(), rx = num(), ry = num(); poly(40, (a) => [x + rx * Math.cos(a), y + ry * Math.sin(a)]); }
      else if (c === 'R') { const x = num(), y = num(), w = num(), h = num(); out.push({ pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true }); cur = null; }
      else throw new Error('art: unknown command ' + c);
    }
    return out;
  }
  const cache = new Map();
  // Place a drawing: its 100 x 100 box is centered at `at`, `h` world units tall (and `w` wide, default h). Returns one mob per stroke.
  function art(d, o) {
    if (!cache.has(d)) cache.set(d, parse(d));
    const sy = o.h / 100, sx = (o.w ?? o.h) / 100, fx = o.flip ? -1 : 1;
    // hud: `at` and `h` are screen px (y down), for a picture that sits beside text
    const up = o.hud ? 1 : -1;
    return cache.get(d).map((sp) => new PathMob(sp.pts.map(([x, y]) => [o.at[0] + (x - 50) * sx * fx, o.at[1] + up * (y - 50) * sy]),
      { closed: sp.closed, stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, opacity: o.opacity ?? 1, space: o.hud ? 'hud' : 'world' }));
  }

  // ---------------------------------------------------------------- the pictures (100 x 100 boxes, y down)
  const ART = {
    // the machine, one layer per moving part (every layer shares the same box, so they line up when placed at the same point)
    man: 'O 24 26 9 M24 35 L26 62 M25 42 L50 54 M26 62 L46 64 L46 90 M6 66 L52 66 M8 66 L8 38 M8 66 L8 92 M50 66 L50 92',
    barrow: 'M50 54 L96 54 L88 74 L58 74 Z O 90 83 8 M64 74 L60 94 M50 54 L36 50',
    pulley: 'O 24 30 13 O 24 30 3 M24 17 L24 6 M11 30 L11 54 M37 30 Q40 46 50 50',
    wheel: 'O 66 62 18 O 66 62 3 M66 44 L66 80 M48 62 L84 62 R 61 30 10 9 R 61 83 10 9 R 30 57 9 10 R 85 57 9 10 M66 39 L66 44 M66 80 L66 83 M39 62 L48 62 M84 62 L85 62',
    bear: 'O 40 40 17 O 27 25 5 O 53 25 5 O 34 37 1.8 O 46 37 1.8 M29 31 L37 34 M51 31 L43 34 E 40 48 7 5 O 40 46 1.5 M35 53 Q40 50 45 53 M24 56 C16 72 18 92 26 96 L54 96 C62 92 64 72 56 56 M56 66 L72 72',
    doll: 'O 82 66 5 M82 71 L82 86 M75 76 L89 76 M82 86 L77 96 M82 86 L87 96',
    toybird: 'E 44 54 20 13 O 66 38 9 M74 36 L86 40 L74 43 O 68 36 1.3 M24 56 L8 48 M24 58 L8 60 M36 52 Q46 64 56 52 M42 66 L42 80 M50 66 L50 80 M14 80 L80 80 M30 80 L30 94',
    lovebody: 'E 46 58 18 12 M28 60 L12 54 M28 62 L12 66 M38 56 Q46 68 56 56 M44 69 L44 80 M52 69 L52 80 M14 80 L80 80 M30 80 L30 94',
    lovehead: 'O 66 42 8 M73 41 L83 44 L73 47 O 68 40 1.2 M60 48 L58 56',
    fan: 'M40 56 L40 94 M24 94 L56 94 O 40 50 5',
    blades: 'M40 50 Q27 32 40 14 Q53 32 40 50 M40 50 Q58 37 76 50 Q58 63 40 50 M40 50 Q53 68 40 86 Q27 68 40 50 M40 50 Q22 63 4 50 Q22 37 40 50',
    face: 'O 62 42 19 M45 44 L37 52 L45 54 O 54 38 1.8 M46 61 Q52 64 58 61 M56 60 L54 84 M72 60 L74 84',
    breeze: 'M4 28 Q12 22 20 28 Q28 34 36 28 M2 46 Q10 40 18 46 Q26 52 34 46 M4 64 Q12 58 20 64 Q28 70 36 64',
    // small pictures for the proofs
    eclipse: 'O 50 50 28 O 58 50 25 M50 12 L50 4 M50 96 L50 88 M12 50 L4 50 M96 50 L88 50 M23 23 L17 17 M77 23 L83 17 M23 77 L17 83 M77 77 L83 83',
    cricket: 'E 44 56 24 11 O 72 50 8 M79 46 L94 34 M78 44 L90 28 M30 62 L20 82 M44 66 L40 86 M56 64 L62 84 M22 54 L6 46 M40 48 Q50 36 62 48',
    baby: 'O 50 28 14 M30 20 Q50 2 70 20 M40 44 Q50 40 60 44 L66 74 Q50 86 34 74 Z M40 50 L22 62 M60 50 L78 62 M42 80 L40 94 M58 80 L60 94 O 45 27 1.4 O 55 27 1.4 M46 34 Q50 37 54 34',
    croc: 'M4 62 Q30 46 60 50 L96 46 L96 58 L62 62 Q30 72 4 62 Z M64 54 L68 58 L72 54 L76 58 L80 54 L84 58 L88 54 O 60 50 2.5 M24 68 L22 82 M46 68 L44 82 M4 62 Q0 56 6 50',
    car: 'M6 64 L14 50 Q18 42 32 42 L56 42 Q66 42 74 54 L92 58 L94 70 L6 70 Z O 26 72 9 O 74 72 9 M30 46 L54 46 M24 58 L40 58',
    door: 'M14 94 L14 38 Q14 14 50 14 Q86 14 86 38 L86 94 M70 56 O 70 58 2.5',
    young: 'O 50 26 11 M50 37 L50 70 M50 46 L34 62 M50 46 L66 62 M50 70 L38 94 M50 70 L62 94',
  };

  const line = (p, q, o = {}) => new PathMob([p, q], { stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, opacity: o.opacity ?? 1 });
  const rect = (x0, y0, x1, y1, o = {}) => new PathMob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: o.stroke || K.faint, width: o.width || 1.4, z: o.z ?? 1, join: 'miter', dash: o.dash || null });
  // a speech balloon: an oval with a tail pointing down to `tail`
  function balloon(c, rx, ry, tail, o = {}) {
    const pts = [];
    const ta = Math.atan2(tail[1] - c[1], tail[0] - c[0]);
    const gap = 0.32, steps = 48;
    for (let k = 0; k <= steps; k++) {
      const a = ta + gap + (2 * Math.PI - 2 * gap) * k / steps;
      if (k === 0) pts.push([c[0] + rx * Math.cos(ta + gap), c[1] + ry * Math.sin(ta + gap)]);
      pts.push([c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a)]);
    }
    pts.push(tail.slice());
    pts.push([c[0] + rx * Math.cos(ta + gap), c[1] + ry * Math.sin(ta + gap)]);
    return new PathMob(pts, { stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 6 });
  }

  // ---------------------------------------------------------------- the cool-down machine
  // Seven stations in the order the events happen. On a wide stage they stand in one row; on a narrow one in two rows (the second runs right to left).
  const NAMES = ['wheelbarrow', 'pulley, kicking wheel', 'bear', 'toy bird', 'love-bird', 'fan', 'his face'];
  function machine(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale;
    const SP = n ? 3.5 : 3.7, h = n ? 2.3 : 2.5;
    const pos = [];
    // narrow: three rows of 3, 3 and 1 (the second runs right to left), so the arrows always run along a row or down a column
    for (let k = 0; k < 7; k++) {
      if (!n) pos.push([(k - 3) * SP, 0]);
      else if (k < 3) pos.push([(k - 1) * SP, 4.6]);
      else if (k < 6) pos.push([(5 - k - 1) * SP, 0]);
      else pos.push([-SP, -4.6]);
    }
    const at = (k, a) => [pos[k][0] + (a[0] - 50) * h / 100, pos[k][1] - (a[1] - 50) * h / 100]; // a point of a station's art box, in the world
    const layer = (k, d, o = {}) => art(d, Object.assign({ at: pos[k], h }, o));
    const M = { pos, h, at, n };
    M.man = layer(0, ART.man); M.barrow = layer(0, ART.barrow);
    M.pulley = layer(1, ART.pulley); M.wheel = layer(1, ART.wheel);
    M.bear = layer(2, ART.bear); M.doll = layer(2, ART.doll);
    M.toybird = layer(3, ART.toybird);
    M.lovebody = layer(4, ART.lovebody); M.lovehead = layer(4, ART.lovehead);
    M.fan = layer(5, ART.fan); M.blades = layer(5, ART.blades);
    M.face = layer(6, ART.face); M.breeze = layer(6, ART.breeze, { stroke: K.text });
    // the toy bird's speech balloon (above the bird; it stays inside the picture area on both layouts)
    const bc = n ? [pos[3][0] - 1.9, pos[3][1] + h * 0.86] : [pos[3][0] - 0.1, pos[3][1] + h * 0.92];
    M.balloon = balloon(bc, n ? 1.4 : 1.7, n ? 0.9 : 0.6, at(3, [70, 32]));
    // text sizes are divided by the teaching-mode scale: the stations do not move apart when the type grows, so the type must not grow either
    const tx = (px) => px / ui;
    M.balloonText = n ? [Text('Do you', { at: [bc[0], bc[1] + 0.26], size: tx(12), color: K.text, z: 30 }), Text('love me?', { at: [bc[0], bc[1] - 0.26], size: tx(12), color: K.text, z: 30 })]
      : Text('Do you love me?', { at: bc, size: tx(13), color: K.text, z: 30 });
    M.labels = NAMES.map((s, k) => Text(n && k === 1 ? 'pulley, wheel' : s, { at: [pos[k][0], pos[k][1] - h * 0.56 - 0.3], size: tx(n ? 12 : 13), color: K.muted, z: 30 }));
    // the arrows between neighboring stations (rope, string, ...)
    M.conns = []; M.mids = [];
    for (let k = 0; k < 6; k++) {
      const p0 = pos[k], p1 = pos[k + 1];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const gap = h * 0.58, gap0 = dy !== 0 ? h * 0.56 + 0.55 : gap; // a vertical arrow starts below the station's label
      const a = [p0[0] + ux * gap0, p0[1] + uy * gap0], b = [p1[0] - ux * gap, p1[1] - uy * gap];
      const hd = 0.22, ang = Math.atan2(uy, ux);
      const hp = (da) => [b[0] - hd * Math.cos(ang + da), b[1] - hd * Math.sin(ang + da)];
      M.conns.push(new PathMob([a, b, hp(0.5), b, hp(-0.5)], { stroke: K.muted, width: 1.5, z: 4 }));
      M.mids.push({ p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], vertical: dy !== 0 });
    }
    // a point beside the middle of arrow k: above a horizontal arrow, to the left of a vertical one
    M.beside = (k, d = 0.42) => { const m = M.mids[k]; return m.vertical ? [m.p[0] - d - 0.15, m.p[1]] : [m.p[0], m.p[1] + d]; };
    const stat = [
      [M.man, M.barrow], [M.pulley, M.wheel], [M.bear, M.doll], [M.toybird], [M.lovebody, M.lovehead], [M.fan, M.blades], [M.face, M.breeze],
    ];
    M.stations = stat.map((l) => l.flat());
    M.box = n ? [-5.2, -6.8, 5.2, 6.9] : [-11.9, -2.6, 11.9, 4.0];
    M.all = [M.stations, M.balloon, M.balloonText, M.labels, M.conns].flat(Infinity);
    // the balloon starts hidden, the breeze lines start hidden (they are part of the face station, but only appear when the fan blows)
    M.hideBalloon = () => { M.balloon.style.opacity = 0; [M.balloonText].flat().forEach((t) => { t.style.opacity = 0; }); };
    // draw everything on: station by station, left to right, labels and arrows following
    M.drawOn = (o = {}) => {
      const per = M.stations.map((st, k) => {
        const parts = k === 6 ? st.filter((m) => !M.breeze.includes(m)) : st;
        return AnimGroup([Create(parts, { runTime: 0.8 }), E.Write(M.labels[k], { runTime: 0.5 }), ...(k > 0 ? [Create(M.conns[k - 1], { runTime: 0.5 })] : [])]);
      });
      return LaggedStart(per, { lagRatio: o.lag ?? 0.35 });
    };
    // add every mob to the scene at once, invisible parts included (so a later FadeOut or flash can find them)
    M.addAll = (scene) => { for (const m of M.all) scene.add(m); };
    // a small white tick beside each of the six arrows (one per step)
    M.ticks = () => M.conns.map((_, k) => Text('✓', { at: M.beside(k), size: tx(n ? 16 : 20), color: K.text, z: 31 }));
    // the whole run, part by part, each part flashing as it acts. o.part: 1 = the push up to the bear eating the doll,
    // 2 = the string, the birds, the fan and the breeze; no part = the whole run
    M.run = async (ctx2, o = {}) => {
      const play = (...a) => ctx2.play(...a);
      const pulse = (k) => ShowPassingFlash(M.conns[k], { color: K.text, runTime: 0.7 });
      const nod = (deg) => () => play(Rotate(M.lovehead, deg, at(4, [62, 52]), { runTime: 0.35 }));
      const one = [
        () => play(Shift(M.barrow, [h * 0.14, 0], { runTime: 0.8 }), Indicate(M.man, { scale: 1.1, runTime: 0.8 })),
        () => play(pulse(0)),
        () => play(Rotate(M.wheel, -360, at(1, [66, 62]), { runTime: 1.3 })),
        () => play(pulse(1)),
        () => play(Indicate(M.bear, { scale: 1.12, runTime: 0.8 })),
        () => play(Shift(M.doll, [-h * 0.42, h * 0.14], { runTime: 0.8 })),
        () => play(FadeOut(M.doll, { runTime: 0.4 })),
      ];
      const two = [
        () => play(pulse(2)),
        () => play(FadeIn(M.balloon, { runTime: 0.5, to: 1 }), FadeIn(M.balloonText, { runTime: 0.6, to: 1 })),
        () => play(pulse(3)),
        nod(-22), nod(22), nod(-22), nod(22),
        () => play(pulse(4)),
        () => play(Rotate(M.blades, -540, at(5, [40, 50]), { runTime: 1.4 })),
        () => play(pulse(5)),
        () => play(Create(M.breeze, { runTime: 1.0, lagRatio: 0.3 }), Indicate(M.face, { scale: 1.06, runTime: 0.9 })),
      ];
      const steps = o.part === 1 ? one : o.part === 2 ? two : [...one, ...two];
      for (const s of steps) await s();
    };
    M.hideBalloon();
    M.breeze.forEach((m) => { m.partial = [0, 0]; });
    return M;
  }

  root.FIG = { K, ART, art, parse, line, rect, balloon, machine };
})(window);
