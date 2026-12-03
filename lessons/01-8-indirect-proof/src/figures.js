// Line art for "Indirect Proof": a stone wall with two arched doors, a young man, a lady and a tiger, a fan of playing
// cards with the four suit symbols, a tailor with a coat and a pair of pants, and a few small helpers for zigzags and boxes.
// All drawings are new and stroke-only. Pictures are drawn into boxes of 100 x 100 "art units" (y down) and placed
// with art(d, { at, h, w }); the doors are built from points so that a door leaf can swing open.
(function (root) {
  const { PathMob } = E;
  const K = { text: '#ffffff', muted: '#888888', faint: '#444444', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255',
    a: '#5cd0b3', b: '#f0ac5f', suppose: '#8c93f5' };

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
  // Place a drawing: its 100 x 100 box is centered at `at`, `h` world units tall (and `w` wide, default h). One mob per stroke.
  function art(d, o) {
    if (!cache.has(d)) cache.set(d, parse(d));
    const sy = o.h / 100, sx = (o.w ?? o.h) / 100, fx = o.flip ? -1 : 1;
    return cache.get(d).map((sp) => new PathMob(sp.pts.map(([x, y]) => [o.at[0] + (x - 50) * sx * fx, o.at[1] - (y - 50) * sy]),
      { closed: sp.closed, stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, opacity: o.opacity ?? 1 }));
  }

  // ---------------------------------------------------------------- the pictures (100 x 100 boxes, y down)
  const ART = {
    // a young man standing, hands a little out from his sides, a cap on his head
    man: 'O 50 15 8 M43 11 C46 4 56 4 58 11 L63 11 M50 23 L50 62 M50 31 L30 50 M50 31 L70 50 M50 62 L36 98 M50 62 L64 98 O 47 14 1 O 53 14 1 M47 19 C49 21 52 21 54 19',
    // a lady in a long dress, hair in a loop at the neck
    lady: 'O 50 17 9 M42 13 C44 5 56 5 58 13 M50 26 L50 38 M50 38 C32 54 24 78 18 97 L82 97 C76 78 68 54 50 38 M50 36 L33 56 M50 36 L67 56 M44 18 L45 18 M55 18 L56 18 M46 22 C49 24 52 24 55 22',
    // a tiger crouched, facing right, with stripes and a long tail
    tiger: 'E 44 58 30 16 O 82 46 11 M75 37 L73 26 L84 34 M86 34 L93 26 L93 39 M24 70 L22 93 M36 73 L34 93 M56 73 L58 93 M67 68 L71 91 M15 54 C4 44 3 30 11 22 M32 44 L35 56 M42 42 L45 55 M53 44 L55 56 O 84 44 1.4 M88 53 L95 53 M80 50 L79 54',
    // a tailor with a tape measure hanging from his neck
    tailor: 'O 50 14 8 O 47 13 1 O 53 13 1 M47 18 C49 20 51 20 53 18 M50 22 L50 60 M50 30 L31 49 M50 30 L69 49 M50 60 L38 98 M50 60 L62 98 M43 25 L40 56 M57 25 L60 56 M39 34 L43 34 M39 42 L42 42 M39 50 L42 50 M61 34 L57 34 M61 42 L58 42 M61 50 L58 50',
    // a coat: shoulders, lapels, two buttons
    coat: 'M30 10 L12 24 L16 62 L27 60 L27 94 L73 94 L73 60 L84 62 L88 24 L70 10 L58 16 L50 42 L42 16 Z M50 42 L50 94 O 44 58 1.6 O 44 74 1.6',
    // a pair of pants: waistband, two legs
    pants: 'M26 6 L74 6 L79 96 L56 96 L50 38 L44 96 L21 96 Z M26 14 L74 14',
    // the four suits
    heart: 'M50 90 C8 58 10 20 32 20 C42 20 50 28 50 36 C50 28 58 20 68 20 C90 20 92 58 50 90 Z',
    diamond: 'M50 6 L86 50 L50 94 L14 50 Z',
    spade: 'M50 6 C90 40 92 62 68 64 C60 65 53 61 50 56 C50 70 54 82 62 92 L38 92 C46 82 50 70 50 56 C47 61 40 65 32 64 C8 62 10 40 50 6 Z',
    club: 'O 50 28 17 O 29 58 17 O 71 58 17 M50 56 C50 74 47 84 38 94 L62 94 C53 84 50 74 50 56',
    // a football with laces
    ball: 'E 50 50 44 26 M50 28 L50 72 M40 38 L60 38 M38 46 L62 46 M38 54 L62 54 M40 62 L60 62',
  };

  // ---------------------------------------------------------------- doors
  // A door is centered at cx, w wide and h tall (an arch on top), standing on y = 0.
  function archPts(cx, w, h, n = 20, ground = 0) {
    const r = w / 2, pts = [[cx - r, ground], [cx - r, h - r]];
    for (let k = 1; k < n; k++) { const a = Math.PI - Math.PI * k / n; pts.push([cx + r * Math.cos(a), h - r + r * Math.sin(a)]); }
    pts.push([cx + r, h - r], [cx + r, ground]);
    return pts;
  }
  // the door leaf: the same arch, a little smaller, closed along the bottom. open (0..1) swings it toward its left hinge,
  // which sits `hinge` in from the doorway's left edge whatever the leaf's own inset is (so an inner panel swings with the leaf).
  function leafPts(cx, w, h, inset = 0.14, open = 0, hinge = 0.14) {
    const pts = archPts(cx, w - 2 * inset, h - inset, 20, 0);
    const hx = cx - w / 2 + hinge, width = w - 2 * hinge;
    const k = 1 - 0.84 * open;
    return pts.map(([x, y]) => { const t = (x - hx) / width; return [hx + (x - hx) * k, y * (1 - 0.12 * open * t)]; });
  }

  // ---------------------------------------------------------------- small helpers
  const line = (p, q, o = {}) => new PathMob([p, q], { space: o.space || 'world', stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, opacity: o.opacity ?? 1 });
  const poly = (pts, o = {}) => new PathMob(pts, { space: o.space || 'world', closed: !!o.closed, stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, fill: o.fill, join: o.join });
  // a white zigzag from (x0, y) to (x1, y) in screen px, with teeth `amp` tall
  function zigPts(x0, x1, y, amp, teeth = 6) {
    const pts = [[x0, y]];
    for (let j = 1; j < teeth * 2; j++) pts.push([x0 + (x1 - x0) * j / (teeth * 2), y + (j % 2 ? -amp : amp)]);
    pts.push([x1, y]);
    return pts;
  }
  const rectPts = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  // a card standing upright, or turned by ang (radians) about its bottom middle point `at`; w x h world units
  function cardPts(at, w, h, ang = 0) {
    return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([x, y]) => [at[0] + x * Math.cos(ang) - y * Math.sin(ang), at[1] + x * Math.sin(ang) + y * Math.cos(ang)]);
  }

  root.FIG = { K, ART, art, parse, archPts, leafPts, line, poly, zigPts, rectPts, cardPts };
})(window);
