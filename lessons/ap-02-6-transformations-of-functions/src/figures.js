// Shapes and numbers for "Transformations of Functions" (window.FIG): the colors, the base functions the curves are built
// from (with their KaTeX), every world box the lesson frames, and small drawing helpers (an arrow between two world points,
// a dot). World units are plane units, y up. The quantity colors: gold for what acts on x (shifts and stretches across),
// pink for what acts on heights; lavender the moved copy, periwinkle the lesson's mystery curve, white the parent curve.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', peri: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the base functions: y = a·base(b(x − h)) + k
  F.sq = (x) => x * x;
  F.rt = (x) => Math.sqrt(x);
  F.cub = (x) => (x * (x - 2) * (x + 2)) / 2; // crosses the x-axis at −2, 0 and 2
  F.odd = (x) => x * x * x + x;               // f in the even/odd beats
  F.even = (x) => 2 - x * x;                  // g
  F.neither = (x) => x * x + 2 * x;           // h
  // their KaTeX, for AP.formTex: tex(inner, bare) writes the base of inner (bare: inner is plain x)
  F.tex = {
    sq: (inner, bare) => (bare ? 'x^2' : `\\left(${inner}\\right)^2`),
    rt: (inner) => `\\sqrt{${inner}}`,
    cub: (inner) => `g(${inner})`,
  };

  // ---------------------------------------------------------------- the world boxes [x0, y0, x1, y1]
  F.W = {
    home: [-4, -2, 4, 7],          // x² and its moves up and down; the pan's home in "up"
    mystery: { a: -2, h: 1, k: 3 }, // the mystery curve: y = −2(x − 1)² + 3
    rightBox: [-3, -1.5, 5, 6.5],   // x² and (x − 2)²
    rightBoxN: [-4.2, -1.5, 5, 6.5], // the same on an upright phone: room left of x² for its name, clear of the Back zone
    rtBox: [-4, -1.5, 5, 4.5],      // √x and √(x + 2) + 1
    start: [-2, 1], startTol: 0.3, startFrom: [2, 3], // the drag guess: right within 0.3 of (−2, 1); the yellow point starts at (2, 3)
    flipBox: [-4, -5, 4, 5],        // x² and −x²
    flipBoxN: [-4, -5, 5.6, 5],     // the same on an upright phone: room right of both curves for their names, clear of Continue
    flipYBox: [-5, -1.5, 5, 3.5],   // √x and √(−x)
    eoBox: [-3.5, -4, 3.5, 5],      // f, g and h
    pts: [-2, -1, 0, 1, 2],         // the five points that show a move
    stretchBox: [-3, -1, 3, 6],     // a·x²
    cubBox: [-4, -4, 4, 4],         // g(x) and g(2x)
    orderBox: [-3, -7.5, 5, 6],     // the two orders side by side
    ytHome: [-5, -3, 5, 4],         // your turn: the pan's home
    ytHomeN: [-4.5, -1.5, 3.5, 3.5], // the same on an upright phone
    ytBox: [-4, -1, 3, 3],          // your turn: the part that must stay in view
  };

  // ---------------------------------------------------------------- drawing helpers
  // an arrow from world point p to q (functions are read every frame), in a quantity's color
  F.arrow = (p, q, o = {}) => {
    const color = o.color || K.muted, width = o.width ?? 2.2;
    const at = (x) => (typeof x === 'function' ? x() : x);
    const line = E.Line(at(p), at(q), { stroke: color, width, z: o.z ?? 8 });
    line.addUpdater(() => { line.pts = [at(p), at(q)]; });
    const head = root.W.chevron(() => at(q), () => { const a = at(p), b = at(q); return [b[0] - a[0], b[1] - a[1]]; }, { stroke: color, width, z: o.z ?? 8, len: 9 });
    const R = { line, head, mobs: [line, head] };
    R.show = (runTime = 0.6) => E.Succession([E.Create(line, { runTime }), E.FadeIn(head, { runTime: 0.2 })]);
    return R;
  };
  // a dot at a world point
  F.dot = (p, color = K.text, r = 5, z = 12) => new E.Dot(p, { r, style: { fill: color, stroke: 'none', width: 0 }, z });

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
