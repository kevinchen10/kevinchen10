// Line art for "Drawing Conclusions": a tiny path language (so every drawing is a few short strings),
// and the scenes built from it: the dinner table, Muggs the dog, the trolls and sacks, the rental counter.
// All drawings are new, stroke-only line art in world units (y up). Pictures are drawn into boxes of 100 x 100
// "art units" (y down) and placed with art(d, { at, h, w }).
(function (root) {
  const { PathMob, Text } = E;
  const K = { text: '#ffffff', muted: '#888888', faint: '#555555', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255',
    hyp: '#5cd0b3', concl: '#f0ac5f', num: '#f0ac5f' };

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
      else if (c === 'O') { const x = num(), y = num(), r = num(); poly(40, (a) => [x + r * Math.cos(a), y + r * Math.sin(a)]); }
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
    // a person seen from the front, standing
    person: 'O 50 15 8 M50 23 L50 60 M50 32 L35 50 M50 32 L65 50 M50 60 L40 93 M50 60 L60 93',
    personUp: 'O 50 15 8 M50 23 L50 60 M50 32 L64 22 L70 10 M50 32 L35 50 M50 60 L40 93 M50 60 L60 93 M46 18 C49 21 51 21 54 18',
    personThink: 'O 50 15 8 M50 23 L50 60 M50 32 L60 28 L54 17 M50 32 L36 50 M50 60 L40 93 M50 60 L60 93',
    // an old man in a cap and moustache, one arm out holding a revolver
    major: 'O 50 15 8 M40 9 L60 9 L58 3 L42 3 Z M43 19 L50 21 L57 19 M50 23 L48 58 M48 32 L72 30 L84 30 M84 30 L97 28 L97 34 L89 36 L89 41 L84 38 Z M48 58 L38 93 M48 58 L58 93 M48 32 L36 48',
    // a visitor in a suit and tie
    visitor: 'O 50 15 8 M50 23 L50 60 M50 24 L42 36 M50 24 L58 36 M50 26 L48 34 L50 42 L52 34 Z M50 32 L36 50 M50 32 L64 50 M50 60 L40 93 M50 60 L60 93 M43 16 C47 19 53 19 57 16',
    // a bust behind a table: head, shoulders, body down to the table top
    bust: 'O 50 18 9 M45 22 C48 25 52 25 55 22 M28 46 C34 31 66 31 72 46 M32 45 L32 100 M68 45 L68 100 O 46 16 0.8 O 54 16 0.8',
    hair: 'M40 14 C40 3 60 3 60 14',
    // a big rough troll, outline only
    troll: 'O 50 17 13 M44 12 L48 15 M56 12 L52 15 M43 22 C47 27 53 27 57 22 M30 38 C20 60 22 90 38 100 L62 100 C78 90 80 60 70 38 C58 30 42 30 30 38 M30 42 L12 66 M70 42 L88 66 M38 100 L36 100 M62 100 L64 100',
    quarrel: 'M44 6 L52 12 L44 18 L52 24',
    // a wizard with a pointed hat, beard and staff, arm stretched out to the right
    wizard: 'O 50 25 7 M38 22 L50 0 L62 22 Z M45 31 L50 46 L55 31 M44 32 L38 96 M56 32 L62 96 M38 96 L62 96 M56 40 L96 52 M72 18 L74 96',
    // a Airedale-like dog, facing right: boxy body, stiff tail, wiry beard
    dog: 'M22 46 L70 46 L72 64 L22 64 Z M28 64 L28 86 M38 64 L38 86 M60 64 L60 86 M68 64 L68 86 M22 46 L13 28 M70 46 L80 34 L92 38 L95 48 L88 56 L78 54 L72 62 M80 34 L82 22 L89 31 O 86 42 1.6 O 95 46 2.4 M82 55 L85 62 M88 56 L90 63',
    dogOld: 'M22 50 L70 50 L72 66 L22 66 Z M28 66 L28 86 M38 66 L38 86 M60 66 L60 86 M68 66 L68 86 M22 50 L14 44 M70 50 L80 42 L92 46 L95 54 L88 60 L78 58 L72 64 M80 42 L82 32 L89 40 O 86 49 1.6 O 95 53 2.4',
    table: 'M0 40 L100 40 M3 47 L97 47 M10 47 L10 100 M90 47 L90 100',
    bowl: 'M12 56 L88 56 C88 90 12 90 12 56 Z M26 56 C24 36 40 44 36 24 M46 56 C44 34 60 42 56 20 M66 56 C64 40 78 42 74 28',
    door: 'R 22 4 56 92 O 50 30 9 O 68 62 2.5',
    box: 'R 12 40 76 52 M50 40 L50 92 M12 66 L88 66 M50 40 C38 22 26 30 50 40 C62 22 74 30 50 40',
    list: 'R 22 6 56 88 M32 22 L68 22 M32 34 L62 34 M32 46 L68 46 M32 58 L58 58 M32 70 L66 70 M32 82 L56 82',
    bowlPlain: 'M12 40 L88 40 C88 80 12 80 12 40 Z O 30 52 2 O 52 60 2 O 70 50 2',
    puff: 'O 30 50 12 O 52 38 15 O 70 54 12 O 48 64 12',
    awning: 'M4 40 L96 40 L96 60 C86 74 76 74 66 60 C56 74 46 74 36 60 C26 74 16 74 6 60 Z',
    signPost: 'M50 8 L50 100',
    sign: 'R 4 14 92 60',
    flame: 'M50 2 C66 30 64 90 50 98 C36 90 34 30 50 2',
    bandage: 'R 20 36 60 28 M50 36 L50 64 M20 50 L80 50',
    thorn: 'M0 92 L10 56 L20 86 L30 46 L42 84 L52 50 L62 88 L72 44 L84 86 L94 58 L100 92 M10 56 L2 54 M30 46 L22 38 M52 50 L60 38 M72 44 L82 36',
    tree: 'M40 100 L42 52 M60 100 L58 52 M42 70 L28 58 M58 66 L72 54',
    sack: 'M26 100 C8 74 18 44 38 38 L36 28 L64 28 L62 38 C82 44 92 74 74 100 Z M35 33 L65 33 M36 30 L28 22 M64 30 L72 22 M38 38 L50 44 L62 38',
    // a speech balloon with a tail at its lower left and two short lines of talk
    balloon: 'E 50 40 46 32 M24 62 L10 84 L40 70 M30 34 L70 34 M30 48 L60 48',
    faceMad: 'O 50 50 22 M36 36 L46 44 M64 36 L54 44 O 44 52 1.8 O 56 52 1.8 M42 66 C47 60 53 60 58 66',
    car: 'M4 72 L10 54 L34 54 L46 38 L74 38 L86 54 L96 58 L96 72 Z M10 54 L86 54 M46 38 L46 54 M28 72 O 28 74 9 O 72 74 9',
    counter: 'R 0 30 100 8 M6 38 L6 100 M94 38 L94 100 M6 100 L94 100 M32 38 L32 100 M68 38 L68 100',
  };

  // a bumpy closed line (a thought cloud or a treetop), centered at c
  function cloud(c, rx, ry, o = {}) {
    const pts = [];
    for (let k = 0; k < 64; k++) { const a = 2 * Math.PI * k / 64, r = 1 + 0.13 * Math.sin(a * (o.bumps || 7)); pts.push([c[0] + rx * r * Math.cos(a), c[1] + ry * r * Math.sin(a)]); }
    return new PathMob(pts, { closed: true, stroke: o.stroke || K.muted, width: o.width || 1.6, z: o.z ?? 4 });
  }
  const ring = (c, r, o = {}) => { const pts = []; for (let k = 0; k < 40; k++) { const a = 2 * Math.PI * k / 40; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return new PathMob(pts, { closed: true, stroke: o.stroke || K.muted, width: o.width || 1.6, z: o.z ?? 4 }); };
  const rect = (x0, y0, x1, y1, o = {}) => new PathMob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: o.stroke || K.faint, width: o.width || 1.4, z: o.z ?? 1, join: 'miter' });
  const line = (p, q, o = {}) => new PathMob([p, q], { stroke: o.stroke || K.text, width: o.width || 2, z: o.z ?? 5, dash: o.dash || null, opacity: o.opacity ?? 1 });
  const dots = (p, q, n, o = {}) => { const out = []; for (let k = 0; k < n; k++) out.push(ring([p[0] + (q[0] - p[0]) * k / (n - 1), p[1] + (q[1] - p[1]) * k / (n - 1)], (o.r0 || 0.08) + (o.r1 - (o.r0 || 0.08)) * k / (n - 1), o)); return out; };

  // ---------------------------------------------------------------- the dinner scene, box [0,0] to [13.8, 8.6]
  const DINNER = [0, 0.5, 13.8, 8.5], DINNER0 = [0, 0.5, 13.8, 7.2];
  function dinner() {
    const g = {};
    g.door = art(ART.door, { at: [1.9, 3.75], h: 6.2, w: 6.2, stroke: K.muted, width: 1.8 });
    g.table = art(ART.table, { at: [7.6, 2.4], w: 7.6, h: 3.0 }); // top at y = 2.7
    g.bowl = art(ART.bowl, { at: [7.6, 3.25], w: 1.9, h: 1.7 });
    g.guestL = art(ART.bust, { at: [5.7, 4.5], h: 3.6 });
    g.guestR = [...art(ART.bust, { at: [9.4, 4.5], h: 3.6 }), ...art(ART.hair, { at: [9.4, 4.5], h: 3.6 })];
    g.host = art(ART.personUp, { at: [12.1, 3.48], h: 6.0 });
    g.talk = [line([11.55, 6.0], [11.2, 6.2], { width: 1.6 }), line([11.5, 5.65], [11.0, 5.65], { width: 1.6 }), line([11.55, 5.3], [11.2, 5.1], { width: 1.6 })];
    // thought clouds over the guests: three growing rings rising from each head
    g.thoughtL = [...dots([5.7, 6.55], [5.2, 7.25], 3, { r0: 0.07, r1: 0.16 }), cloud([4.9, 7.9], 1.15, 0.55)];
    g.thoughtR = [...dots([9.4, 6.55], [9.9, 7.25], 3, { r0: 0.07, r1: 0.16 }), cloud([10.2, 7.9], 1.15, 0.55)];
    g.query = [Text('?', { at: [4.9, 7.9], size: 26, color: K.muted, z: 30 }), Text('?', { at: [10.2, 7.9], size: 26, color: K.muted, z: 30 })];
    return g;
  }

  // ---------------------------------------------------------------- panels (6.4 x 5.4), local coordinates
  const PW = 6.4, PH = 5.4, GAP = 0.6;
  // origin (bottom-left) of panel k: one row on a wide stage, one column on a narrow one
  function panelOrigin(k, narrow) {
    if (!narrow) return [k * (PW + GAP), 0];
    return [0, -k * (PH + GAP)];
  }
  // the little strip above a sorter on a narrow stage: a 2 x 2 grid (the column is too tall to leave room for the bins)
  const gridOrigin = (k) => [(k % 2) * (PW + GAP), -Math.floor(k / 2) * (PH + GAP)];
  const gridBox = (k) => { const [x, y] = gridOrigin(k); return [x, y, x + PW, y + PH]; };
  const panelBox = (k, narrow) => { const [x, y] = panelOrigin(k, narrow); return [x, y, x + PW, y + PH]; };
  const frameMob = (k, narrow) => { const [x0, y0, x1, y1] = panelBox(k, narrow); return rect(x0, y0, x1, y1); };
  // a union of panel boxes (for the camera)
  const union = (boxes, pad = 0.2) => [Math.min(...boxes.map((b) => b[0])) - pad, Math.min(...boxes.map((b) => b[1])) - pad, Math.max(...boxes.map((b) => b[2])) + pad, Math.max(...boxes.map((b) => b[3])) + pad];

  // a row of eleven birthday candles, the last one only half height ("almost eleven"), each with a gold flame
  function candleRow([ox, oy], { x0, step, base, s = 1 }) {
    const candles = [], flames = [];
    for (let k = 0; k < 11; k++) {
      const half = k === 10, x = ox + x0 + k * step, h = (half ? 0.3 : 0.6) * s;
      candles.push(rect(x - 0.1 * s, oy + base, x + 0.1 * s, oy + base + h, { stroke: K.text, width: 1.6, z: 5 }));
      flames.push(...art(ART.flame, { at: [x, oy + base + h + 0.2 * s], h: 0.38 * s, w: 0.24 * s, stroke: K.num, width: 1.6 }));
    }
    return { candles, flames };
  }

  // Muggs, panel 0: the candy list.  Returns named groups; positions are panel-local, shifted by (ox, oy).
  function muggsList([ox, oy], sz) {
    const g = {};
    g.dog = art(ART.dog, { at: [ox + 1.5, oy + 1.5], h: 2.7 });
    g.boxes = [art(ART.box, { at: [ox + 3.5, oy + 0.75], h: 1.3 }), art(ART.box, { at: [ox + 3.5, oy + 1.8], h: 1.3 }), art(ART.box, { at: [ox + 3.5, oy + 2.85], h: 1.3 })].flat();
    g.list = art(ART.list, { at: [ox + 5.3, oy + 2.5], w: 2.6, h: 4.2 });
    g.count = Text('0', { at: [ox + 2.3, oy + 4.5], size: sz * 1.9, color: K.num, z: 30 });
    return g;
  }
  // panel 1: Muggs and a food bowl with a question mark over it (someone may have meant harm)
  function muggsWhy([ox, oy], sz) {
    const g = {};
    g.dog = art(ART.dog, { at: [ox + 1.6, oy + 1.5], h: 2.7 });
    g.bowl = art(ART.bowlPlain, { at: [ox + 4.4, oy + 0.9], w: 2.2, h: 1.4 });
    g.query = [Text('?', { at: [ox + 4.4, oy + 3.0], size: sz * 3, color: K.text, z: 30 })];
    return g;
  }
  // panel 2: the Major, a shot, the hotel awning, the street sign
  function muggsShot([ox, oy], sz) {
    const g = {};
    g.awning = art(ART.awning, { at: [ox + 2.0, oy + 4.55], w: 3.6, h: 0.95, stroke: K.muted, width: 1.6 });
    g.hotel = [Text('Seneca Hotel', { at: [ox + 2.0, oy + 4.0], size: sz, color: K.muted, z: 30 })];
    g.major = art(ART.major, { at: [ox + 1.6, oy + 2.1], h: 3.5 });
    g.puff = art(ART.puff, { at: [ox + 3.55, oy + 2.55], h: 1.2, stroke: K.muted, width: 1.5 });
    g.dog = art(ART.dog, { at: [ox + 4.35, oy + 0.95], h: 1.7 });
    g.post = art(ART.signPost, { at: [ox + 5.35, oy + 1.69], w: 0.2, h: 3.17, stroke: K.muted, width: 1.6 });
    g.sign = [...art(ART.sign, { at: [ox + 5.35, oy + 3.25], w: 1.9, h: 0.95, stroke: K.muted, width: 1.6 }), Text('East Broad St.', { at: [ox + 5.35, oy + 3.25], size: sz * 0.64, color: K.muted, z: 30 })];
    return g;
  }
  // panel 3: old Muggs bites the visitor, and the candles
  function muggsEnd([ox, oy], sz) {
    const g = {};
    g.door = art(ART.door, { at: [ox + 1.0, oy + 1.75], w: 2.1, h: 3.5, stroke: K.muted, width: 1.6 });
    g.visitor = art(ART.visitor, { at: [ox + 2.7, oy + 1.75], h: 3.2 });
    g.dog = art(ART.dogOld, { at: [ox + 3.75, oy + 0.85], h: 1.7, flip: true });
    Object.assign(g, candleRow([ox, oy], { x0: 0.55, step: 0.5, base: 3.85 }));
    g.age = [Text('almost 11', { at: [ox + 4.6, oy + 2.95], size: sz * 1.25, color: K.num, z: 30 })];
    return g;
  }

  // ---------------------------------------------------------------- trolls
  function trollsRescue([ox, oy]) {
    const g = {};
    g.tree = [...art(ART.tree, { at: [ox + 1.4, oy + 1.4], h: 2.6 }), cloud([ox + 1.4, oy + 2.3], 1.0, 0.95, { stroke: K.text, width: 2, bumps: 8 })];
    g.wizard = art(ART.wizard, { at: [ox + 3.0, oy + 2.4], h: 4.2 });
    g.thorn = art(ART.thorn, { at: [ox + 5.35, oy + 0.75], w: 2.0, h: 1.4 });
    g.small = art(ART.personUp, { at: [ox + 5.35, oy + 1.4], h: 1.9 });
    // the wizard's arm reaches the raised hand of the small figure standing in the thornbush
    g.wizard.push(line([ox + 4.93, oy + 2.32], [ox + 5.7, oy + 2.18], { width: 2 }));
    return g;
  }
  function trollsLight([ox, oy]) {
    const g = {};
    g.trolls = [
      ...art(ART.troll, { at: [ox + 1.2, oy + 2.0], h: 2.7 }), ...art(ART.troll, { at: [ox + 3.2, oy + 1.8], h: 2.5 }), ...art(ART.troll, { at: [ox + 5.2, oy + 2.0], h: 2.7 }),
    ];
    g.quarrel = [...art(ART.quarrel, { at: [ox + 2.15, oy + 3.2], h: 0.9 }), ...art(ART.quarrel, { at: [ox + 4.2, oy + 3.2], h: 0.9, flip: true })];
    // sunrise: a horizon and rays spreading from the right-hand corner
    const c = [ox + 5.55, oy + 4.35];
    g.sun = [ring(c, 0.38, { stroke: K.text, width: 2 })];
    g.rays = [];
    for (let k = 0; k < 8; k++) { const a = Math.PI * (0.55 + 0.4 * k / 7) + Math.PI * 0.05, r0 = 0.55, r1 = 0.85 + 0.15 * (k % 2); g.rays.push(line([c[0] + r0 * Math.cos(a), c[1] + r0 * Math.sin(a)], [c[0] + r1 * Math.cos(a), c[1] + r1 * Math.sin(a)], { width: 1.6 })); }
    g.horizon = [line([ox + 0.2, oy + 0.35], [ox + PW - 0.2, oy + 0.35], { width: 1.6, stroke: K.muted })];
    return g;
  }
  function trollsSacks([ox, oy]) {
    const g = {};
    g.sacks = []; g.faces = [];
    [0, 1, 2, 3].forEach((k) => {
      const x = ox + 1.0 + k * 1.45, y = oy + 1.35 + (k % 2 ? 0.0 : 0.15);
      g.sacks.push(...art(ART.sack, { at: [x, y], h: 2.1 }));
      g.faces.push(...art(ART.faceMad, { at: [x, y + 0.78], h: 0.95, stroke: K.text, width: 1.6 }));
    });
    // Bilbo, above the sacks, telling it twice: two speech balloons
    g.bilbo = art(ART.personUp, { at: [ox + 0.9, oy + 3.95], h: 1.8 });
    g.talk = [art(ART.balloon, { at: [ox + 2.75, oy + 4.3], w: 1.8, h: 1.4, stroke: K.text, width: 1.6 }), art(ART.balloon, { at: [ox + 4.85, oy + 4.3], w: 1.8, h: 1.4, stroke: K.text, width: 1.6 })].flat();
    return g;
  }

  // ---------------------------------------------------------------- the three bins (hud panel)
  // Where the three bins go and where the tags sit inside them, in px. tags: the words each bin will hold (to measure their height).
  function binLayout(ctx, size, tags) {
    const ui = ctx.uiScale, ins = ctx.insets, w = ctx.size.w, h = ctx.size.h;
    const left = ins.left + 12 * ui, right = w - ins.right - 12 * ui, bottom = h - ins.bottom - 6 * ui;
    const out = { bins: [], size, narrow: ctx.narrow };
    const gapT = 4 * ui;
    const heights = (list, tw) => list.map((t) => W.measure(t, { size: size * ui, width: tw }).h);
    const centers = (top, hs) => { let y = top; return hs.map((hh) => { const c = y + hh / 2; y += hh + gapT; return c; }); };
    const sum = (hs) => hs.reduce((a, b) => a + b, 0) + Math.max(0, hs.length - 1) * gapT;
    if (!ctx.narrow) {
      const gap = 10 * ui, bw = Math.min(280 * ui, (right - left - 2 * gap) / 3), x0 = (left + right) / 2 - (3 * bw + 2 * gap) / 2;
      const tw = bw - 16 * ui, hdr = 22 * ui, hs = tags.map((l) => heights(l, tw));
      const bh = 8 * ui + hdr + 4 * ui + Math.max(...hs.map(sum)) + 8 * ui;
      for (let k = 0; k < 3; k++) {
        const top = bottom - bh + 8 * ui + hdr + 4 * ui, cs = centers(top, hs[k]);
        out.bins.push({ x: x0 + k * (bw + gap), y: bottom - bh, w: bw, h: bh, tagX: () => x0 + k * (bw + gap) + bw / 2, tagY: (j) => cs[j], hx: x0 + k * (bw + gap) + bw / 2, hy: bottom - bh + 8 * ui + hdr / 2, tagW: tw });
      }
      out.height = bh;
    } else {
      const gap = 6 * ui, bw = right - left, hdrW = 66 * ui, tw = bw - hdrW - 10 * ui;
      const hs = tags.map((l) => heights(l, tw));
      const bhs = hs.map((x) => Math.max(34 * ui, 12 * ui + sum(x)));
      const total = bhs.reduce((a, b) => a + b, 0) + 2 * gap;
      let yy = bottom - total;
      for (let k = 0; k < 3; k++) {
        const by = yy, bh = bhs[k], cs = centers(by + (bh - sum(hs[k])) / 2, hs[k]);
        out.bins.push({ x: left, y: by, w: bw, h: bh, tagX: () => left + hdrW + (bw - hdrW) / 2 - 2 * ui, tagY: (j) => cs[j], hx: left + hdrW / 2, hy: by + bh / 2, tagW: tw });
        yy += bh + gap;
      }
      out.height = total;
    }
    return out;
  }

  root.FIG = { K, ART, art, parse, cloud, ring, rect, line, dots, DINNER, DINNER0, PW, PH, GAP, panelOrigin, gridOrigin, gridBox, panelBox, frameMob, union, dinner, muggsList, muggsWhy, muggsShot, muggsEnd, trollsRescue, trollsLight, trollsSacks, candleRow, binLayout };
})(window);
