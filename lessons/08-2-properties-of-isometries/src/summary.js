// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's opening picture, in its
// colors: the designer's word PROBLEM (white) and the slanted mirror ℓ (lavender, 20°); gray joins pair three corners of
// the P with their partners; the gold mirror image draws itself; then the teal marks show what the reflection kept: the
// P's stem 1.2 long in both, and the M's middle corner 65° in both. "distance" and "angles" fly into the key from the
// image's teal labels.
(function () {
  const f = (n) => +n.toFixed(1);
  const lav = '#C08CE8', teal = '#5CD0B3', gold = '#F0AC5F', gray = '#888888', white = '#FFFFFF';
  // the lesson's world: ℓ through (0, 0) at 20°, the word's lower-left corner at (−1, −2.2); 32 px to a unit
  const W = (p) => [f(235 + 32 * (p[0] - 2.3)), f(150 - 32 * (p[1] - 1.85))];
  const RAD = Math.PI / 180, c2 = Math.cos(40 * RAD), s2 = Math.sin(40 * RAD);
  const R = (p) => [c2 * p[0] + s2 * p[1], s2 * p[0] - c2 * p[1]]; // reflection through ℓ
  const P = (p) => W(p).join(' ');
  const poly = (pts) => 'M' + pts.map(P).join(' L');
  // block capitals 0.8 wide (M 0.9) and 1.2 tall, as the lesson draws them
  const LETTER = {
    P: [[[0, 0], [0, 1.2], [0.6, 1.2], [0.8, 1.0], [0.8, 0.8], [0.6, 0.6], [0, 0.6]]],
    R: [[[0, 0], [0, 1.2], [0.6, 1.2], [0.8, 1.0], [0.8, 0.8], [0.6, 0.6], [0, 0.6]], [[0.35, 0.6], [0.8, 0]]],
    O: [[[0.15, 0], [0.65, 0], [0.8, 0.15], [0.8, 1.05], [0.65, 1.2], [0.15, 1.2], [0, 1.05], [0, 0.15], [0.15, 0]]],
    B: [[[0, 0], [0, 1.2], [0.55, 1.2], [0.75, 1.05], [0.75, 0.75], [0.55, 0.6], [0, 0.6]], [[0.55, 0.6], [0.8, 0.45], [0.8, 0.15], [0.6, 0], [0, 0]]],
    L: [[[0, 1.2], [0, 0], [0.7, 0]]],
    E: [[[0.75, 1.2], [0, 1.2], [0, 0], [0.75, 0]], [[0, 0.6], [0.55, 0.6]]],
    M: [[[0, 0], [0, 1.2], [0.45, 0.5], [0.9, 1.2], [0.9, 0]]],
  };
  const strokes = [];
  { let x = -1; for (const ch of 'PROBLEM') { for (const s of LETTER[ch]) strokes.push(s.map(([u, v]) => [x + u, -2.2 + v])); x += (ch === 'M' ? 0.9 : 0.8) + 0.3; } }
  const word = strokes.map(poly).join(' '), image = strokes.map((s) => poly(s.map(R))).join(' ');
  // the mirror, drawn from x = −2.6 as in the lesson, with an arrowhead at each end
  const u = [Math.cos(20 * RAD), Math.sin(20 * RAD)], m0 = [-2.767 * u[0], -2.767 * u[1]], m1 = [7.6 * u[0], 7.6 * u[1]];
  const M0 = W(m0), M1 = W(m1), du = [u[0], -u[1]], nu = [u[1], u[0]];
  const head = (q, s) => `M${f(q[0] - s * 11 * du[0] + 6 * nu[0])} ${f(q[1] - s * 11 * du[1] + 6 * nu[1])} L${q[0]} ${q[1]} L${f(q[0] - s * 11 * du[0] - 6 * nu[0])} ${f(q[1] - s * 11 * du[1] - 6 * nu[1])}`;
  // the P's stem and three corners (the partners of the lesson's "pairs" step); the M's middle corner V and its arms' ends
  const stem = [[-1, -2.2], [-1, -1]], corners = [[-1, -2.2], [-1, -1], [-0.2, -1.4]];
  const V = [6.05, -1.7], A1 = [5.6, -1], A2 = [6.5, -1];
  // an arc of radius r px at v between the directions to a and b, the short way round
  const arc = (v, a, b, r) => {
    const [vx, vy] = W(v), d = (p) => { const q = W(p), l = Math.hypot(q[0] - vx, q[1] - vy); return [(q[0] - vx) / l, (q[1] - vy) / l]; };
    const da = d(a), db = d(b), cross = da[0] * db[1] - da[1] * db[0];
    return `M${f(vx + r * da[0])} ${f(vy + r * da[1])} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${f(vx + r * db[0])} ${f(vy + r * db[1])}`;
  };
  const V1 = W(R(V)), S0 = W(stem[0]), S1 = W(stem[1]), T0 = W(R(stem[0])), T1 = W(R(stem[1]));
  const lbl = (a, x, y, anchor, src, s) => `<text data-a="${a}" x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" fill="${teal}" style="font-size:14px">${src ? `<tspan data-fly-src="${src}">${s}</tspan>` : s}</text>`;
  // the image arc's label sits beyond its arms' ends, as the word's sits above the M
  const bis = (() => { const a = W(R(A1)), b = W(R(A2)), mx = (a[0] + b[0]) / 2 - V1[0], my = (a[1] + b[1]) / 2 - V1[1], l = Math.hypot(mx, my); return [mx / l, my / l]; })();
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  window.LESSON_SUMMARY = {
    key: `An isometry keeps every <span data-fly="dist">${c('teal', 'distance')}</span>,<br>so it keeps betweenness and <span data-fly="ang">${c('teal', 'angles')}</span>`,
    keep: [
      `A transformation pairs two sets of points so that every point has exactly one partner. An isometry is a transformation that keeps every distance. Pulling square <i>CHUM</i> into a trapezoid is a transformation but not an isometry: ${c('teal', '<i>CH</i>&nbsp;=&nbsp;3')}, but ${c('teal', '<i>C′H′</i>&nbsp;=&nbsp;2')}.`,
      `Every reflection is an isometry. The mirror word kept each stroke ${c('teal', '1.2')} long and each corner ${c('teal', '65°')}; only its place and the way it reads changed.`,
      `If <i>B</i> is between <i>A</i> and <i>C</i>, then ${c('gold', '<i>B′</i>')} lands between ${c('gold', '<i>A′</i>')} and ${c('gold', '<i>C′</i>')} on one line. The indirect proof uses only kept distances and the Triangle Inequality. So a triangle’s image is congruent to it by S.S.S., and every angle keeps its measure.`,
      `Two reflections in a row also make an isometry: each one keeps every distance, so pairing figure A with figure ${c('pink', 'C')} does too.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="mirror" pathLength="1" d="M${M0[0]} ${M0[1]} L${M1[0]} ${M1[1]}" stroke="${lav}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="heads" d="${head(M1, 1)} ${head(M0, -1)}" stroke="${lav}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="ellL" x="${f(M1[0] - 4)}" y="${f(M1[1] + 22)}" fill="${lav}" font-style="italic" style="font-size:17px">ℓ</text>
        <path data-a="word" pathLength="1" d="${word}" stroke="${white}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        ${corners.map((p) => `<path data-a="join" pathLength="1" d="M${P(p)} L${P(R(p))}" stroke="${gray}" stroke-width="1.2" fill="none"/>`).join('')}
        ${corners.map((p) => `<circle data-a="dots" cx="${W(p)[0]}" cy="${W(p)[1]}" r="3.5" fill="${white}"/><circle data-a="dots1" cx="${W(R(p))[0]}" cy="${W(R(p))[1]}" r="3.5" fill="${gold}"/>`).join('')}
        <path data-a="image" pathLength="1" d="${image}" stroke="${gold}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="stems" d="M${S0[0]} ${S0[1]} L${S1[0]} ${S1[1]} M${T0[0]} ${T0[1]} L${T1[0]} ${T1[1]}" stroke="${teal}" stroke-width="4" stroke-linecap="round" fill="none"/>
        ${lbl('stemL', S0[0] - 9, (S0[1] + S1[1]) / 2 + 5, 'end', '', '1.2')}
        ${lbl('stemL', (T0[0] + T1[0]) / 2 - 10, (T0[1] + T1[1]) / 2 + 5, 'end', 'dist', '1.2')}
        <path data-a="arcs" d="${arc(V, A1, A2, 15)} ${arc(R(V), R(A1), R(A2), 15)}" stroke="${teal}" stroke-width="2.5" fill="none"/>
        ${lbl('arcL', W(V)[0], W(A1)[1] - 8, 'middle', '', '65°')}
        ${lbl('arcL', V1[0] + 46 * bis[0], V1[1] + 46 * bis[1] + 5, 'middle', 'ang', '65°')}`,
      steps: [['mirror', 'draw', 0, 600], ['heads', 'fade', 450, 250], ['ellL', 'fade', 500, 300],
        ['word', 'draw', 300, 900], ['dots', 'pop', 1050, 250], ['join', 'draw', 1150, 450], ['dots1', 'pop', 1500, 250],
        ['image', 'draw', 1550, 800], ['stems', 'fade', 2150, 300], ['stemL', 'fade', 2250, 300], ['arcs', 'fade', 2400, 300], ['arcL', 'fade', 2500, 300]],
      end: 2850,
    },
    strip: [
      { svg: `<path d="M31 3 V39" stroke="${lav}"/><path d="M8 32 L22 10"/><path d="M54 32 L40 10" stroke="${gold}"/>`, value: 'distance', label: 'kept, by definition', beat: 'isometry' },
      { svg: `<path d="M31 3 V39" stroke="${lav}"/><path d="M5 32 L25 10 M40 10 L58 32" stroke-width="1.4"/><circle cx="7" cy="30" r="2.6" fill="${white}" stroke="none"/><circle cx="15" cy="21" r="2.6" fill="${white}" stroke="none"/><circle cx="23" cy="12" r="2.6" fill="${white}" stroke="none"/><circle cx="42" cy="12" r="2.6" fill="${gold}" stroke="none"/><circle cx="49" cy="21" r="2.6" fill="${gold}" stroke="none"/><circle cx="56" cy="30" r="2.6" fill="${gold}" stroke="none"/>`, value: 'betweenness', label: 'the middle point stays between', beat: 'theorem2' },
      { svg: `<path d="M31 3 V39" stroke="${lav}"/><path d="M6 18 L24 8 L18 36 Z"/><path d="M56 18 L38 8 L44 36 Z" stroke="${gold}"/>`, value: 'triangles ≅', label: 'congruent to the image, by S.S.S.', beat: 'theorem4' },
      { svg: `<path d="M31 3 V39" stroke="${lav}"/><path d="M24 10 L6 21 L24 32"/><path d="M38 10 L56 21 L38 32" stroke="${gold}"/><path d="M13 16.7 A8 8 0 0 1 13 25.3 M49 16.7 A8 8 0 0 0 49 25.3" stroke="${teal}"/>`, value: 'angles', label: 'same measure', beat: 'theorem3' },
    ],
    parts: [
      { title: 'The word in the mirror', beat: 'lettering', still: 'kept-changed' },
      { title: 'One partner for every point', beat: 'pairs', still: 'stretch' },
      { title: 'Isometry: every distance kept', beat: 'isometry' },
      { title: 'Points on a line stay on a line', beat: 'line-guess', still: 'line-drag' },
      { title: 'Proof: B′ stays between', beat: 'goal', still: 'contradiction' },
      { title: 'Triangles come out congruent', beat: 'triangle', still: 'theorem4' },
      { title: 'Angles keep their measure', beat: 'angle-need', still: 'theorem3' },
      { title: 'Your turn: two reflections', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'stretch', q: 'Is pulling the square a transformation?', opts: { yes: 'Yes: each point has one partner', no: 'No: the shape changed' }, right: 'yes' },
      { beat: 'line-guess', q: 'Where A′, B′ and C′ land', opts: { between: 'On a line, B′ between A′ and C′', any: 'On a line, in some other order', not: 'Not on one line' }, right: 'between', see: 'line-drag' },
      { beat: 'idea', q: 'The theorem if A′, B′, C′ were off a line', opts: { betw: 'Betweenness of Points Theorem', tri: 'Triangle Inequality Theorem', refl: 'Reflection Distance Theorem' }, right: 'tri' },
      { beat: 'triangle', q: 'Is △P′A′L′ ≅ △PAL?', opts: { sss: 'Yes, by S.S.S.', cant: 'Can’t tell: no angles are given', no: 'No: it is turned over' }, right: 'sss', see: 'theorem4' },
      { beat: 'your-turn', q: 'Your turn: is C an isometric image of A?', opts: { yes: 'Yes', no: 'No: C is not a reflection of A', par: 'Only if ℓ₁ and ℓ₂ are parallel' }, right: 'yes', see: 'your-turn-why' },
    ],
  };
})();
