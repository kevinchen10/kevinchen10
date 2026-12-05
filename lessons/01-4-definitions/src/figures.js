// Line art for "Definitions": three friends and a ball, a duck and a goose, a calendar page and fireworks,
// a spotted dog, a violin, a gift box, a lodge door with a moose-head sign, a courtroom bench.
// All drawings are new, stroke-only, in world units (y up). Pictures are drawn into boxes of 100 x 100 "art units" (y down)
// and placed with art(d, { at, h, w }).
(function (root) {
  const { PathMob } = E;
  const K = { text: '#ffffff', muted: '#888888', faint: '#555555', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255',
    word: '#5cd0b3', defn: '#f0ac5f' };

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
    // a friend standing with arms down
    stand: 'O 50 18 9 M50 27 L50 64 M50 36 L38 58 M50 36 L62 58 M50 64 L40 96 M50 64 L60 96 M46 21 C49 24 51 24 54 21',
    // a friend with both hands cupped at the mouth, shouting
    shout: 'O 50 18 9 M50 27 L50 64 M50 36 L38 32 L45 21 M50 36 L62 32 L55 21 M50 64 L40 96 M50 64 L60 96 M52 23 L56 24',
    // a friend dropped into a crouch, arms over the head
    crouch: 'O 42 50 9 M33 44 C30 32 54 32 56 46 M50 58 C68 60 76 78 70 92 L42 92 M42 92 L28 92 M44 76 L46 92 M40 62 L50 66',
    // a friend with a flat hand over the eyes, scanning the sky
    scan: 'O 46 18 9 M46 27 L46 62 M46 34 L64 30 L58 16 L50 14 M46 36 L34 54 M46 62 L38 96 M46 62 L56 96 M60 14 L62 8 M66 18 L72 14',
    // a duck seen from the side, facing right: round body, small head, a flat rounded bill, and a webbed foot
    // (three toes fanned from the ankle, their tips joined by a scalloped web of skin)
    duck: 'M16 58 C16 80 70 84 82 60 C86 52 80 48 72 50 C60 52 30 54 16 58 Z M16 58 L6 46 L24 54 O 74 34 11 M83 30 C90 29 96 30 99 33 C101 35 100 39 97 40 C92 41 87 40 83 39 O 77 31 1.6 M70 44 L66 54 M44 78 L44 89 M33 95 L44 89 L57 94 M44 89 L45 97 M33 95 Q39 92 45 97 Q51 92 57 94',
    // a goose: the same parts, but a long neck and a bigger body (the same webbed foot)
    goose: 'M10 66 C10 86 62 90 74 68 C78 60 72 56 64 58 C52 60 24 62 10 66 Z M10 66 L2 56 L16 62 M66 58 C80 52 80 36 74 22 O 72 14 8 M78 14 L92 17 L78 20 O 74 12 1.4 M42 84 L42 92 M31 97 L42 92 L55 96 M42 92 L43 99 M31 97 Q37 94 43 99 Q49 94 55 96',
    // a calendar page: header bar, two rings and a grid
    calendar: 'R 14 18 72 72 M14 38 L86 38 M32 10 L32 24 M68 10 L68 24',
    // a spotted dog, facing right (the spots are drawn separately)
    dog: 'M22 46 L70 46 L72 64 L22 64 Z M28 64 L28 88 M38 64 L38 88 M60 64 L60 88 M68 64 L68 88 M22 46 L13 28 M70 46 L80 34 L92 38 L95 48 L88 56 L78 54 L72 62 M80 34 L82 22 L89 31 O 86 42 1.6 O 95 46 2.4',
    // a violin: body, neck, scroll and exactly four strings
    violin: 'M40 50 C26 50 26 70 38 74 C26 80 28 98 50 98 C72 98 74 80 62 74 C74 70 74 50 60 50 C56 50 56 56 50 56 C44 56 44 50 40 50 Z M44 50 L44 14 M56 50 L56 14 O 50 8 6 M45.5 18 L45.5 84 M48.5 18 L48.5 84 M51.5 18 L51.5 84 M54.5 18 L54.5 84 M36 70 L40 66 M64 70 L60 66',
    // a gift box with a bow
    box: 'R 12 40 76 52 M50 40 L50 92 M12 66 L88 66 M50 40 C38 22 26 30 50 40 C62 22 74 30 50 40',
    // a door with a round knob
    door: 'R 22 4 56 92 O 66 54 3 M30 12 L70 12 L70 44 L30 44 Z',
    // a moose head: long face, wide flat antlers
    moose: 'M38 72 C36 54 44 48 50 48 C56 48 64 54 62 72 L57 92 L43 92 Z M41 54 C28 50 18 40 14 22 M22 38 L12 36 M28 44 L22 28 M18 30 L8 26 M59 54 C72 50 82 40 86 22 M78 38 L88 36 M72 44 L78 28 M82 30 L92 26 O 44 64 1.6 O 56 64 1.6 M46 84 L47 82 M54 84 L53 82',
    // a person holding something up in the right hand
    holder: 'O 50 18 9 M50 27 L50 64 M50 36 L36 52 M50 36 L64 28 L68 16 M50 64 L40 96 M50 64 L60 96 M46 21 C49 24 51 24 54 21',
    // a chocolate bar, in rows of squares
    bar: 'R 30 6 40 88 M30 35 L70 35 M30 64 L70 64 M50 6 L50 94',
    // a seated person, head and shoulders (for the bench and the jury)
    bust: 'O 50 28 11 M42 44 C20 50 20 70 20 92 L80 92 C80 70 80 50 58 44',
    // a judge's gavel
    gavel: 'R 36 8 40 22 M56 30 L56 46 M56 46 L18 90',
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
  // a burst of rays around c (fireworks): n rays from r0 to r1, with every other one shorter
  function burst(c, r0, r1, n = 12, o = {}) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const a = 2 * Math.PI * k / n + (o.turn || 0), rr = r1 * (k % 2 ? 0.7 : 1);
      out.push(line([c[0] + r0 * Math.cos(a), c[1] + r0 * Math.sin(a)], [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)], { stroke: o.stroke || K.text, width: o.width || 2, z: 6 }));
    }
    return out;
  }
  // a dotted arc from p to q rising by `lift` (the ball's flight); returns the points
  function arcPts(p, q, lift, n = 40) {
    const pts = [];
    for (let k = 0; k <= n; k++) { const t = k / n; pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 4 * lift * t * (1 - t)]); }
    return pts;
  }

  root.FIG = { K, ART, art, parse, ring, line, rect, balloon, burst, arcPts };
})(window);
