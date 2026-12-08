// Line art for "Valid and Invalid Deductions": a courtroom (jury box), suspect cards, a classroom of pupils at desks,
// and the next lesson's flower bed (round-petaled flowers and a tiger-lily, drawn as in that lesson). All drawings are new, stroke-only, in world units (y up). Pictures are drawn into boxes of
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

  // a ring of n small round petals around (cx, cy) at distance d
  const petals = (cx, cy, d, r, n) => Array.from({ length: n }, (_, k) => { const a = 2 * Math.PI * k / n; return `O ${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)} ${r}`; }).join(' ');

  // ---------------------------------------------------------------- the pictures (100 x 100 boxes, y down)
  const ART = {
    // head and shoulders (a juror, a suspect)
    bust: 'O 50 28 11 M42 44 C20 50 20 70 20 92 L80 92 C80 70 80 50 58 44',
    // a pupil behind a desk: head and shoulders, the desk top and two legs
    pupil: 'O 50 22 10 M42 36 C26 40 26 52 26 62 L74 62 C74 52 74 40 58 36 M10 62 L90 62 L90 68 L10 68 Z M20 68 L20 96 M80 68 L80 96',
    // the next lesson's flower bed: a flower on a long stem (ring of petals, a smiling face, two leaves)
    flower: 'O 50 24 8 ' + petals(50, 24, 13.5, 4, 8) + ' O 47 22 1.2 O 53 22 1.2 M46 27 C48 29 52 29 54 27 M50 32 L50 98 M50 70 C60 60 70 62 74 54 M50 80 C40 70 30 72 26 64',
    // and the tall tiger-lily among them: pointed petals instead of round ones
    lily: 'O 50 30 9 M45 22 C41 12 45 4 50 1 C55 4 59 12 55 22 M42 27 C32 22 22 14 12 12 C18 24 28 34 42 36 M58 27 C68 22 78 14 88 12 C82 24 72 34 58 36 O 46 28 1.4 O 54 28 1.4 M45 33 C48 36 52 36 55 33 M50 39 L50 98 M50 70 C60 60 70 62 74 54 M50 82 C40 72 30 74 26 66',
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
