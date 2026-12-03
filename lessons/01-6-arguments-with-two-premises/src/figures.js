// Line art for "Arguments with Two Premises": a looking-glass flower bed with talking flowers and a kneeling girl,
// map outlines nested like Russian dolls, a jungle edge with a pith helmet, a fan of playing cards and watching eyes,
// a slice of bread, an empty plate and a steak, and the first parts of a ridiculous machine.
// All drawings are new, stroke-only, in world units (y up). Pictures are drawn into boxes of 100 x 100 "art units" (y down)
// and placed with art(d, { at, h, w }).
(function (root) {
  const { PathMob } = E;
  const K = { text: '#ffffff', muted: '#888888', faint: '#555555', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255',
    a: '#5cd0b3', b: '#f0ac5f', c: '#ee8fc6' };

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
    // a flower on a long stem: ring of petals, a smiling face, two leaves
    flower: 'O 50 24 8 ' + petals(50, 24, 13.5, 4, 8) + ' O 47 22 1.2 O 53 22 1.2 M46 27 C48 29 52 29 54 27 M50 32 L50 98 M50 70 C60 60 70 62 74 54 M50 80 C40 70 30 72 26 64',
    // the tall tiger-lily: pointed petals instead of round ones
    lily: 'O 50 30 9 M45 22 C41 12 45 4 50 1 C55 4 59 12 55 22 M42 27 C32 22 22 14 12 12 C18 24 28 34 42 36 M58 27 C68 22 78 14 88 12 C82 24 72 34 58 36 O 46 28 1.4 O 54 28 1.4 M45 33 C48 36 52 36 55 33 M50 39 L50 98 M50 70 C60 60 70 62 74 54 M50 82 C40 72 30 74 26 66',
    // a flower asleep: the head droops to one side, eyes shut
    sleepy: 'O 66 40 10 O 66 24 5 O 80 30 5 O 52 30 5 O 82 46 5 O 76 56 5 O 54 50 5 M60 38 L64 39 M70 38 L74 37 M62 46 C65 48 69 48 72 46 M50 98 L50 74 C50 58 56 52 62 50 M50 86 C42 78 34 80 30 72',
    // a girl kneeling on one knee, one hand flat on the ground, facing right
    kneel: 'O 40 26 9 M44 34 L54 62 M44 42 L62 66 L80 90 M54 62 L72 66 L72 92 M54 62 L36 88 L22 90 M37 24 L38 26 M44 30 C46 32 48 32 50 30',
    // a pith helmet: a dome with a band and a wide brim
    helmet: 'M18 62 C14 26 86 26 82 62 M18 62 L6 70 L94 70 L82 62 M20 54 L80 54 M50 28 L50 20',
    // a jungle leaf, long and pointed, with a midrib and veins
    leaf: 'M50 98 C14 70 14 30 50 2 C86 30 86 70 50 98 Z M50 98 L50 8 M50 76 L30 60 M50 76 L70 60 M50 54 L32 38 M50 54 L68 38',
    // a pair of watching eyes, each with spots around it
    eyes: 'E 28 50 14 9 E 72 50 14 9 O 28 50 4 O 72 50 4 O 12 28 3 O 24 22 3 O 36 28 3 O 64 28 3 O 76 22 3 O 88 28 3 O 14 74 3 O 86 74 3',
    // a slice of bread with a bitten corner and a crust line
    bread: 'M16 46 C6 24 30 10 50 14 C70 10 94 24 84 46 L84 88 L16 88 Z M24 50 L24 80 L76 80 L76 50',
    // a plate seen from the side: a wide rim and a flat well
    plate: 'E 50 62 46 14 E 50 62 30 8',
    // a steak: a thick wobbly slab with a bone ring and grill marks
    steak: 'M10 56 C8 28 40 12 66 16 C92 20 96 56 80 74 C62 92 18 88 10 56 Z O 66 46 8 M24 46 L40 62 M34 36 L52 54',
    // a wheelbarrow: tub, two handles, one wheel
    barrow: 'M8 50 L58 50 L50 72 L20 72 Z M58 52 L96 40 M54 62 L96 50 O 34 84 10 M34 72 L34 74 M20 72 L12 94 M50 72 L56 94',
    // a pulley wheel with a rope looping over it
    pulley: 'O 50 30 16 O 50 30 3 M34 30 L34 92 M66 30 L66 66 O 66 76 10 M50 14 L50 4',
    // a wheel with a boot standing on its rim
    bootwheel: 'O 50 70 24 O 50 70 3 M50 70 L50 46 M50 70 L74 70 M50 70 L50 94 M50 70 L26 70 M32 6 L50 6 L50 28 C62 30 74 34 76 42 L76 46 L32 46 Z',
    // a table fan on a hinge: four blades, a round guard, a stand
    fan: 'O 50 40 30 O 50 40 4 M50 36 C38 14 62 14 50 36 M54 40 C76 28 76 52 54 40 M50 44 C62 66 38 66 50 44 M46 40 C24 52 24 28 46 40 M50 70 L50 90 M32 94 L68 94 L62 86 L38 86 Z',
    // a sheet of paper with a folded corner (the atlas page)
    page: 'M10 4 L78 4 L92 18 L92 96 L10 96 Z M78 4 L78 18 L92 18',
    // a pair of cheetah-like spots, a small round shape for a hat band
    cheetah: 'M16 60 C16 44 40 40 56 44 L78 40 C86 40 92 46 90 54 L86 60 L80 58 C78 70 70 74 62 70 L62 90 M34 66 L34 90 M16 60 L8 76 M44 48 L42 40 L50 44',
  };

  const ring = (c, r, o = {}) => { const pts = []; for (let k = 0; k < 40; k++) { const a = 2 * Math.PI * k / 40; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return new PathMob(pts, { closed: true, stroke: o.stroke || K.muted, width: o.width || 1.6, z: o.z ?? 4, dash: o.dash || null, space: o.space || 'world' }); };
  const line = (p, q, o = {}) => new PathMob([p, q], { stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, opacity: o.opacity ?? 1 });
  // a smooth wobbly closed outline (a coastline or a region boundary): radius = 1 + a few gentle waves, scaled to rx, ry
  function blob(c, rx, ry, o = {}) {
    const ph = o.phase || 0, pts = [];
    for (let k = 0; k < 90; k++) {
      const t = 2 * Math.PI * k / 90;
      const w = 1 + 0.09 * Math.sin(2 * t + ph) + 0.06 * Math.sin(3 * t + 2 * ph + 1) + 0.035 * Math.sin(5 * t + ph * 3);
      pts.push([c[0] + rx * w * Math.cos(t), c[1] + ry * w * Math.sin(t)]);
    }
    return new PathMob(pts, { closed: true, stroke: o.stroke || K.text, width: o.width || 2.5, z: o.z ?? 6, dash: o.dash || null });
  }
  // a fan of n playing cards pivoting about a point under the middle: returns one closed outline per card
  function cardFan(at, h, n = 3, spread = 0.5) {
    const out = [], w = h * 0.68;
    for (let i = 0; i < n; i++) {
      const ang = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2 * spread;
      const corner = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([x, y]) => [at[0] + x * Math.cos(ang) - y * Math.sin(ang), at[1] + x * Math.sin(ang) + y * Math.cos(ang)]);
      out.push(new PathMob(corner, { closed: true, stroke: K.text, width: 2, z: 5 + i, join: 'miter', fill: '#000000' }));
    }
    return out;
  }
  // a rounded speech bubble in screen pixels with a tail from its bottom edge to `tip`
  function bubblePts(x0, y0, x1, y1, r, tip) {
    const arc = (cx, cy, a0) => { const p = []; for (let k = 0; k <= 6; k++) { const a = a0 + (Math.PI / 2) * k / 6; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; };
    const tx = Math.max(x0 + r + 18, Math.min(x1 - r - 18, tip[0]));
    return [...arc(x1 - r, y0 + r, -Math.PI / 2), ...arc(x1 - r, y1 - r, 0), [tx + 10, y1], tip.slice(), [tx - 10, y1], ...arc(x0 + r, y1 - r, Math.PI / 2), ...arc(x0 + r, y0 + r, Math.PI)];
  }

  root.FIG = { K, ART, art, parse, ring, line, blob, cardFan, bubblePts };
})(window);
