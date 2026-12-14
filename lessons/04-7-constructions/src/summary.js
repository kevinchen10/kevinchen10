// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the triangle copy: △ABC draws in its
// colors (AB gold, AC pink, BC periwinkle), AB is copied onto line ℓ as DE, a compass set to AC rides from A to D and one set
// to BC from B to E, their arcs (gray, as in the lesson) cross at F, DF and EF close the copy, the matching ticks appear,
// and "S.S.S." flies into the statement. The lesson's numbers (figures.js FIG.ABC, FIG.DEF), 32 px to a unit.
(function () {
  const S = 32, X = (x) => +(26 + (x + 7) * S).toFixed(1), Y = (y) => +(248 - (y + 1.5) * S).toFixed(1);
  const W = { A: [-7, 0.5], B: [-3, 0.5], C: [-5.5, 3.3], D: [0.5, -1.5], E: [4.5, -1.5] };
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const AB = dist(W.A, W.B), AC = dist(W.A, W.C), BC = dist(W.B, W.C);
  // F: where the circle about D (radius AC) meets the circle about E (radius BC), above ℓ
  {
    const d = dist(W.D, W.E), a = (AC * AC - BC * BC + d * d) / (2 * d), h = Math.sqrt(AC * AC - a * a);
    W.F = [W.D[0] + a, W.D[1] + h];
  }
  const P = {}; for (const k in W) P[k] = [X(W[k][0]), Y(W[k][1])];
  const seg = (a, b) => `M${P[a]} L${P[b]}`;
  // an arc of the circle about world point c, radius r (units), from heading a0 to a1 (degrees, y up)
  const arc = (c, r, a0, a1) => {
    const p = (t) => [X(c[0] + r * Math.cos(t * Math.PI / 180)), Y(c[1] + r * Math.sin(t * Math.PI / 180))];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0} ${y0} A${(r * S).toFixed(1)} ${(r * S).toFixed(1)} 0 0 0 ${x1} ${y1}`;
  };
  // n tick marks across the middle of side ab
  const ticks = (a, b, n) => {
    const [x1, y1] = P[a], [x2, y2] = P[b], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    let d = '';
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 4.5, cx = mx + ux * o, cy = my + uy * o; d += `M${(cx - uy * 6).toFixed(1)} ${(cy + ux * 6).toFixed(1)} L${(cx + uy * 6).toFixed(1)} ${(cy - ux * 6).toFixed(1)}`; }
    return d;
  };
  const side = (name, a, b, color, n) => `<path data-a="${name}" pathLength="1" d="${seg(a, b)}" stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="${name}T" d="${ticks(a, b, n)}" stroke="${color}" stroke-width="2" fill="none"/>`;
  // a compass drawn about its metal point (0, 0), its pencil at the far end of side ab, the hinge `side` of the opening;
  // the opening glows in the color of the length it holds. It rides from a to `to` (a translation: △DEF is △ABC moved);
  // the outer group keeps it hidden until its ride starts (a move shows its element at the start from the first frame).
  const compass = (name, a, b, to, color, turn) => {
    const v = [P[b][0] - P[a][0], P[b][1] - P[a][1]], L = Math.hypot(...v), n = [turn * v[1] / L, -turn * v[0] / L];
    const H = [v[0] / 2 + n[0] * 46, v[1] / 2 + n[1] * 46].map((c) => c.toFixed(1));
    return `<g data-a="${name}In"><g data-a="${name}" data-from="${P[a][0]} ${P[a][1]}" data-to="${P[to][0]} ${P[to][1]}" data-leave style="opacity:0">
          <path d="M0 0 L${v[0].toFixed(1)} ${v[1].toFixed(1)}" stroke="${color}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
          <path d="M0 0 L${H} L${v[0].toFixed(1)} ${v[1].toFixed(1)}" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round" fill="none"/>
          <circle cx="${H[0]}" cy="${H[1]}" r="4" fill="#FFFFFF"/><circle cx="0" cy="0" r="2.5" fill="#888888"/><circle cx="${v[0].toFixed(1)}" cy="${v[1].toFixed(1)}" r="3.5" fill="${color}"/>
        </g></g>`;
  };
  const lab = (name, k, dx, dy) => `<text data-a="${name}" x="${(P[k][0] + dx).toFixed(1)}" y="${(P[k][1] + dy).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-style="italic">${k}</text>`;
  const dot = (name, k) => `<circle data-a="${name}" cx="${P[k][0]}" cy="${P[k][1]}" r="4.5" fill="#FFFFFF"/>`;
  const gold = '#F0AC5F', pink = '#EE8FC6', peri = '#8C93F5', teal = '#5CD0B3', lav = '#C08CE8', gray = '#888888';
  const L0 = [X(-0.6), Y(-1.5)], L1 = [X(6), Y(-1.5)];
  const fHead = Math.atan2(W.F[1] - W.D[1], W.F[0] - W.D[0]) * 180 / Math.PI, eHead = Math.atan2(W.F[1] - W.E[1], W.F[0] - W.E[0]) * 180 / Math.PI;
  window.LESSON_SUMMARY = {
    key: `<span class="c-gold">One side</span>, two arcs (<span class="c-pink"><i>AC</i></span>, <span class="c-peri"><i>BC</i></span>):<br>by <span data-fly="sss"><span class="c-white">S.S.S.</span></span>, △<i>DEF</i> ≅ △<i>ABC</i>`,
    keep: [
      'A compass keeps its opening when you lift it, so it copies a length exactly, with nothing measured: every point of its arc is that distance from the center.',
      'To copy △<i>ABC</i>: copy <span class="c-gold">AB</span> onto ℓ as <span class="c-gold">DE</span>, then swing an arc of radius <span class="c-pink">AC</span> about D and one of radius <span class="c-peri">BC</span> about E. They cross at F, and S.S.S. makes △<i>DEF</i> ≅ △<i>ABC</i>.',
      'An angle is copied with lengths too: equal arcs about A and B, then the chord <span class="c-pink">DE</span> copied from F, give △<i>BFG</i> ≅ △<i>AED</i> by S.S.S., so <span class="c-teal">∡B = ∡A</span>.',
      'Copying a length back along a line subtracts it: XZ = AR − CO. But four sides don’t fix a quadrilateral: PUMA can flex, so S.S.S. is for triangles only.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="ell" pathLength="1" d="M${L0} L${L1}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path data-a="ell" d="M${L1[0] - 9} ${L1[1] - 5} L${L1} L${L1[0] - 9} ${L1[1] + 5}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <text data-a="ellL" x="${L1[0] - 6}" y="${L1[1] + 22}" text-anchor="middle" fill="#FFFFFF" font-style="italic">ℓ</text>
        ${side('ab', 'A', 'B', gold, 1)}${side('ac', 'A', 'C', pink, 2)}${side('bc', 'B', 'C', peri, 3)}
        <path data-a="arcE" pathLength="1" d="${arc(W.D, AB, -14, 14)}" stroke="${gray}" stroke-width="1.5" fill="none"/>
        ${side('de', 'D', 'E', gold, 1)}
        <path data-a="arcD" pathLength="1" d="${arc(W.D, AC, fHead - 22, fHead + 22)}" stroke="${gray}" stroke-width="1.5" fill="none"/>
        <path data-a="arcF" pathLength="1" d="${arc(W.E, BC, eHead - 22, eHead + 22)}" stroke="${gray}" stroke-width="1.5" fill="none"/>
        ${side('df', 'D', 'F', pink, 2)}${side('ef', 'E', 'F', peri, 3)}
        ${compass('cpD', 'A', 'C', 'D', pink, 1)}${compass('cpE', 'B', 'C', 'E', peri, -1)}
        ${dot('ptsABC', 'A')}${dot('ptsABC', 'B')}${dot('ptsABC', 'C')}${dot('ptsDE', 'D')}${dot('ptsDE', 'E')}${dot('ptF', 'F')}
        ${lab('labABC', 'A', -14, 6)}${lab('labABC', 'B', 14, 6)}${lab('labABC', 'C', 0, -12)}${lab('labDE', 'D', -2, 24)}${lab('labDE', 'E', 6, 24)}${lab('ptF', 'F', 0, -14)}
        <text data-a="sss" x="${((P.B[0] + P.D[0]) / 2).toFixed(1)}" y="128" text-anchor="middle" fill="#FFFFFF" style="font-size:24px"><tspan data-fly-src="sss">S.S.S.</tspan></text>`,
      steps: [
        ['ab', 'draw', 0, 360], ['ac', 'draw', 120, 360], ['bc', 'draw', 240, 360], ['ptsABC', 'pop', 0, 300], ['labABC', 'fade', 300, 300],
        ['ell', 'draw', 450, 400], ['ellL', 'fade', 700, 250], ['de', 'draw', 700, 360], ['arcE', 'draw', 900, 250], ['ptsDE', 'pop', 750, 300], ['labDE', 'fade', 900, 300],
        ['cpDIn', 'fade', 900, 150], ['cpD', 'move', 950, 650], ['arcD', 'draw', 1480, 340], ['cpEIn', 'fade', 1600, 150], ['cpE', 'move', 1650, 650], ['arcF', 'draw', 2180, 340],
        ['ptF', 'pop', 2450, 300], ['df', 'draw', 2480, 320], ['ef', 'draw', 2480, 320],
        ['abT', 'fade', 2700, 200], ['deT', 'fade', 2700, 200], ['acT', 'fade', 2740, 200], ['dfT', 'fade', 2740, 200], ['bcT', 'fade', 2780, 200], ['efT', 'fade', 2780, 200],
        ['sss', 'pop', 2650, 350],
      ],
      end: 3000,
    },
    strip: [
      { svg: `<path d="M6 30 H56" stroke="#FFFFFF"/><path d="M6 30 H34" stroke="${gold}" stroke-width="3"/><path d="M33 22 A28 28 0 0 1 33 38" stroke="${gray}" stroke-width="1.5"/>`, value: 'a segment', label: 'one arc across ℓ', beat: 'seg-copy' },
      { svg: `<path d="M8 36 H56 M8 36 L46 8" stroke="#FFFFFF"/><path d="M34 36 A26 26 0 0 0 29 20.6" stroke="${gray}" stroke-width="1.5"/><path d="M34 36 L29 20.6" stroke="${pink}" stroke-width="2.5"/><path d="M17 36 A9 9 0 0 0 15.2 30.6" stroke="${teal}" stroke-width="2"/>`, value: 'an angle', label: 'two arcs and a chord', beat: 'ang-g' },
      { svg: `<path d="M8 36 H54" stroke="${gold}" stroke-width="2.5"/><path d="M8 36 L24 8" stroke="${pink}" stroke-width="2.5"/><path d="M54 36 L24 8" stroke="${peri}" stroke-width="2.5"/>`, value: 'a triangle', label: 'one side, two arcs', beat: 'tri-f' },
      { svg: `<path d="M4 30 H58" stroke="#FFFFFF"/><path d="M8 30 H46" stroke="${gold}" stroke-width="3"/><path d="M32 22 H46" stroke="${pink}" stroke-width="3"/><path d="M46 20 V36 M32 20 V36" stroke="${gray}" stroke-width="1.5"/>`, value: 'AR − CO', label: 'copy back to subtract', beat: 'diff-show' },
      { svg: `<path d="M10 36 H44" stroke="${gold}" stroke-width="2.5"/><path d="M44 36 L52 10" stroke="${pink}" stroke-width="2.5"/><path d="M52 10 L18 12" stroke="${peri}" stroke-width="2.5"/><path d="M18 12 L10 36" stroke="${lav}" stroke-width="2.5"/><path d="M10 36 L26 14 L58 10 L44 36" stroke="${gray}" stroke-width="1.2" stroke-dasharray="3 2"/>`, value: 'four sides', label: 'not fixed: it flexes', beat: 'your-turn-why' },
    ],
    parts: [
      { title: 'Two tools, nothing measured', beat: 'tools', still: 'arc' },
      { title: 'Can △ABC be copied?', beat: 'hook-q' },
      { title: 'Copy a segment', beat: 'seg-given', still: 'seg-copy' },
      { title: 'Copy an angle', beat: 'ang-given', still: 'ang-g' },
      { title: 'Why ∡B = ∡A: S.S.S.', beat: 'ang-why-guess', still: 'ang-cpct' },
      { title: 'One side, two arcs: a triangle', beat: 'tri-given', still: 'tri-sss' },
      { title: 'Subtract lengths: AR − CO', beat: 'diff-q', still: 'diff-show' },
      { title: 'Your turn: must PUMA be congruent?', beat: 'puma-given', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'hook-q', q: 'Can △ABC be copied with these tools?', opts: { yes: 'Yes', no: 'No' }, right: 'yes', see: 'resolve' },
      { beat: 'ang-step3', q: 'What should the compass copy next?', opts: { de: 'DE, between the two crossings', ad: 'AD, the first arc\'s radius', none: 'No new opening needed' }, right: 'de' },
      { beat: 'ang-why-guess', q: 'Reason for △BFG ≅ △AED', opts: { sas: 'S.A.S.', asa: 'A.S.A.', sss: 'S.S.S.' }, right: 'sss' },
      { beat: 'tri-guess', q: 'Compass opening for the arc about E', opts: { bc: 'BC', ac: 'AC', ab: 'AB' }, right: 'bc' },
      { beat: 'diff-guess', q: 'Which way makes AR − CO?', opts: { back: 'Back toward X', on: 'On past Y' }, right: 'back', see: 'diff-show' },
      { beat: 'your-turn', q: 'Your turn: must every PUMA be congruent?', opts: { yes: 'Yes, always', no: 'No, not necessarily' }, right: 'no', see: 'your-turn-why' },
    ],
  };
})();
