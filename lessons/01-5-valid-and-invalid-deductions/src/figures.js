// Line art for "Valid and Invalid Deductions": a courtroom (bench, gavel, jury box), suspect cards, a classroom with a clock,
// a tulip with a tiny face. All drawings are new, stroke-only, in world units (y up). Pictures are drawn into boxes of
// 100 x 100 "art units" (y down) and placed with art(d, { at, h, w }).
(function (root) {
  const { PathMob } = E;
  const K = { text: '#ffffff', muted: '#888888', faint: '#555555', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255',
    guilty: '#5cd0b3', blind: '#f0ac5f', soft: '#5cd0b3', sleepy: '#f0ac5f', silent: '#ee8fc6' };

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
    return cache.get(d).map((sp) => new PathMob(sp.pts.map(([x, y]) => [o.at[0] + (x - 50) * sx * fx, o.at[1] - (y - 50) * sy]),
      { closed: sp.closed, stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, opacity: o.opacity ?? 1 }));
  }

  // ---------------------------------------------------------------- the pictures (100 x 100 boxes, y down)
  const ART = {
    // head and shoulders (the judge, a juror, a suspect)
    bust: 'O 50 28 11 M42 44 C20 50 20 70 20 92 L80 92 C80 70 80 50 58 44',
    // a judge's gavel
    gavel: 'R 36 8 40 22 M56 30 L56 46 M56 46 L18 90',
    // a pupil behind a desk: head and shoulders, the desk top and two legs
    pupil: 'O 50 22 10 M42 36 C26 40 26 52 26 62 L74 62 C74 52 74 40 58 36 M10 62 L90 62 L90 68 L10 68 Z M20 68 L20 96 M80 68 L80 96',
    // a wall clock at ten to twelve: the hour hand just left of twelve, the minute hand at ten
    clock: 'O 50 50 42 M50 12 L50 20 M88 50 L80 50 M50 88 L50 80 M12 50 L20 50 M50 50 L48 30 M50 50 L24 35 O 50 50 2',
    // a tulip with a tiny face: cup, two eyes, a smile, a stem and a leaf
    tulip: 'M28 28 C28 58 72 58 72 28 L62 14 L50 28 L38 14 Z O 43 36 1.8 O 57 36 1.8 M44 44 C48 49 52 49 56 44 M50 55 L50 100 M50 84 C64 76 72 82 78 72 C66 68 55 72 50 84',
  };

  const ring = (c, r, o = {}) => { const pts = []; for (let k = 0; k < 40; k++) { const a = 2 * Math.PI * k / 40; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return new PathMob(pts, { closed: true, stroke: o.stroke || K.muted, width: o.width || 1.6, z: o.z ?? 4 }); };
  const line = (p, q, o = {}) => new PathMob([p, q], { stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, opacity: o.opacity ?? 1 });
  const rect = (x0, y0, x1, y1, o = {}) => new PathMob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: o.stroke || K.faint, width: o.width || 1.4, z: o.z ?? 1, join: 'miter' });
  // a speech balloon: an oval with a tail pointing down-left to `tail`
  function balloon(c, rx, ry, tail, o = {}) {
    const pts = [];
    const ta = Math.atan2(tail[1] - c[1], tail[0] - c[0]);
    const gap = 0.32;
    const steps = 48;
    for (let k = 0; k <= steps; k++) {
      const a = ta + gap + (2 * Math.PI - 2 * gap) * k / steps;
      if (k === 0) pts.push([c[0] + rx * Math.cos(ta + gap), c[1] + ry * Math.sin(ta + gap)]);
      pts.push([c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a)]);
    }
    pts.push(tail.slice());
    pts.push([c[0] + rx * Math.cos(ta + gap), c[1] + ry * Math.sin(ta + gap)]);
    return new PathMob(pts, { stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 6 });
  }
  root.FIG = { K, ART, art, parse, ring, line, rect, balloon };
})(window);
