// Line art and small drawing helpers for "A Deductive System". Everything is new and stroke-only, drawn in screen pixels (hud space).
// Pictures are drawn into boxes of 100 x 100 "art units" (y down) and placed with hart(d, { at, h, w }).
(function (root) {
  const { PathMob, Dot, Text } = E;
  const K = { text: '#ffffff', muted: '#888888', faint: '#444444', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255',
    a: '#5cd0b3', b: '#f0ac5f', suppose: '#8c93f5', lav: '#c08ce8' };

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
  // Place a drawing in screen pixels: its 100 x 100 box is centered at `at`, `h` px tall (and `w` wide, default h). One mob per stroke.
  function hart(d, o) {
    if (!cache.has(d)) cache.set(d, parse(d));
    const sy = o.h / 100, sx = (o.w ?? o.h) / 100;
    return cache.get(d).map((sp) => new PathMob(sp.pts.map(([x, y]) => [o.at[0] + (x - 50) * sx, o.at[1] + (y - 50) * sy]),
      { space: 'hud', closed: sp.closed, stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, opacity: o.opacity ?? 1 }));
  }

  const ART = {
    // a reader sitting at a desk, one hand on a thick book
    reader: 'O 22 28 9 M22 37 L22 66 M22 46 L52 58 M12 50 L12 94 M12 66 L36 66 M36 66 L36 94 M40 70 L96 70 M46 70 L46 96 M90 70 L90 96 R 52 54 34 16 M69 54 L69 70',
    // a thick closed dictionary
    dict: 'R 18 8 64 84 M28 8 L28 92 M38 28 L72 28 M38 40 L72 40 M38 52 L62 52',
    // an open rulebook
    rulebook: 'M6 22 L50 30 L94 22 L94 82 L50 90 L6 82 Z M50 30 L50 90 M16 40 L42 45 M16 52 L42 57 M16 64 L42 69 M58 45 L84 40 M58 57 L84 52 M58 69 L84 64',
    goalposts: 'M50 98 L50 52 M18 52 L82 52 M18 52 L18 6 M82 52 L82 6',
    ball: 'E 50 50 44 26 M50 28 L50 72 M40 38 L60 38 M38 46 L62 46 M38 54 L62 54 M40 62 L60 62',
    card: 'R 4 20 92 60 M4 36 L96 36 R 14 50 16 12 M14 68 L40 68 M60 68 L86 68',
    agreement: 'M14 6 L86 6 L86 94 L14 94 Z M14 34 L86 34 M14 64 L86 64 M24 16 L76 16 M24 24 L62 24 M24 44 L76 44 M24 52 L62 52 M24 74 L76 74 M24 82 L56 82',
    // a library room: shelves, a table, a door
    room: 'R 4 14 92 76 M4 66 L96 66 R 10 22 24 38 M10 34 L34 34 M10 46 L34 46 R 70 24 18 42 R 40 56 24 10 M44 66 L44 82 M60 66 L60 82',
    revolver: 'R 40 28 54 11 E 34 44 14 12 M26 54 L16 86 L34 90 L42 56 M44 54 C54 54 54 66 44 66 M20 34 L30 32',
    bullets: 'R 10 34 80 44 M10 48 L90 48 R 30 56 40 14',
    // a giant bird seen from above, wings spread
    bird: 'M50 30 L50 62 M50 40 L12 18 L4 30 L30 46 M50 40 L88 18 L96 30 L70 46 M50 62 L42 92 L50 84 L58 92 L50 62 M50 30 L56 22 L66 24 L56 28',
  };

  // ---------------------------------------------------------------- small helpers (all in px)
  const hline = (a, b, o = {}) => new PathMob([a, b], { space: 'hud', stroke: o.stroke || K.text, width: o.width || 2, dash: o.dash || null, z: o.z ?? 5 });
  const hpath = (pts, o = {}) => new PathMob(pts, { space: 'hud', closed: !!o.closed, stroke: o.stroke || K.text, width: o.width || 2, dash: o.dash || null, z: o.z ?? 5, fill: o.fill, fillOpacity: o.fillOpacity, opacity: o.opacity, attrs: o.attrs, hit: o.hit });
  const rectPts = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const hbox = (x0, y0, x1, y1, o = {}) => hpath(rectPts(x0, y0, x1, y1), Object.assign({ closed: true, stroke: K.text, width: 2 }, o));
  // a polyline ending in an open arrowhead (screen px)
  function arrow(pts, o = {}) {
    const q = pts[pts.length - 1], p = pts[pts.length - 2], k = (o.head || 8) * (o.ui || 1);
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const h = (da) => [q[0] - k * Math.cos(a + da), q[1] - k * Math.sin(a + da)];
    return hpath([...pts, h(0.5), q, h(-0.5)], { stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 6, dash: o.dash });
  }
  // a die: a square of `size` px with nine possible pips; die.show(v) lights the pips of face v
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function die(at, size, o = {}) {
    const frame = hbox(at[0] - size / 2, at[1] - size / 2, at[0] + size / 2, at[1] + size / 2, { stroke: o.stroke || K.text, width: 2, z: 8 });
    const step = size * 0.27;
    const pips = [];
    for (let k = 0; k < 9; k++) pips.push(new Dot([at[0] + ((k % 3) - 1) * step, at[1] + (Math.floor(k / 3) - 1) * step], { space: 'hud', r: size * 0.07, style: { fill: K.text, stroke: 'none' }, z: 9 }));
    const R = size * 0.07;
    const show = (v) => { pips.forEach((p, k) => { p.r = PIPS[v].includes(k) ? R : 0; }); };
    show(o.face || 1);
    return { frame, pips, mobs: [frame, ...pips], show, at, size };
  }

  root.FIG = { K, ART, hart, parse, hline, hpath, hbox, rectPts, arrow, die, Text };
})(window);
