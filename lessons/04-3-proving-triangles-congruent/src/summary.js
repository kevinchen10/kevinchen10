// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's two proof figures side by
// side, marked the way the lesson marks them. Left, △ABC and △ABD (32 px to a unit): the given sides AC = AD (gold), the
// bisected angle at A (teal), then the free pair AB = AB (pink), and "S.A.S." below. Right, △GHI and △GFE (24 px to a
// unit): the midpoint's GH = GF (gold), the given ∡H = ∡F (teal), then the free vertical angles at G (lavender), and
// "A.S.A." below. The two names fly into the two lines of the key.
(function () {
  const RAD = Math.PI / 180;
  const r1 = (v) => +v.toFixed(1);
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', TEAL = '#5CD0B3', LAV = '#C08CE8', WHITE = '#FFFFFF';
  // world (x right, y up) to the viewBox, about an origin O at scale s
  const to = (O, s) => (p) => [r1(O[0] + p[0] * s), r1(O[1] - p[1] * s)];
  const k1 = to([120, 132], 32), k2 = to([350, 130], 24);
  // the lesson's first figure: A (0, 3), B (0, −2.5), C (−3, −0.5), D (3, −0.5)
  const A = k1([0, 3]), B = k1([0, -2.5]), C = k1([-3, -0.5]), D = k1([3, -0.5]);
  // the second: HF and IE cross at G, the midpoint of HF
  const G = k2([0, 0]), H = k2([-4, 1.5]), F = k2([4, -1.5]), I = k2([-1.5, -3]), E = k2([1.5, 3]);

  const head = (V, P) => Math.atan2(P[1] - V[1], P[0] - V[0]);
  const at = (V, r, h) => [r1(V[0] + r * Math.cos(h)), r1(V[1] + r * Math.sin(h))];
  // an arc at V of radius r from heading a to heading b (screen headings), the short way round
  const arcAB = (V, r, a, b) => {
    let d = b - a;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    return `M${at(V, r, a)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${at(V, r, a + d)}`;
  };
  // the angle at V between the rays to P and Q, trimmed `trim` degrees off the Q end (to keep two arcs on one ray apart)
  const arc = (V, P, Q, r, trim = 0) => {
    const a = head(V, P), b = head(V, Q);
    let d = b - a;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    return arcAB(V, r, a, a + d - Math.sign(d) * trim * RAD);
  };
  // n tick marks across the middle of PQ
  const ticks = (P, Q, n, len = 7) => {
    const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    const u = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], v = [-u[1], u[0]];
    let d = '';
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * 4.5, c = [m[0] + u[0] * off, m[1] + u[1] * off];
      d += `M${r1(c[0] - v[0] * len)} ${r1(c[1] - v[1] * len)} L${r1(c[0] + v[0] * len)} ${r1(c[1] + v[1] * len)}`;
    }
    return d;
  };
  const seg = (P, Q) => `M${P} L${Q}`;
  const line = (a, d, color, w = 2.5) => `<path data-a="${a}" pathLength="1" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const mark = (a, d, color, w = 2.2) => `<path data-a="${a}" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const lbl = (a, t, p, dx, dy) => `<text data-a="${a}" x="${r1(p[0] + dx)}" y="${r1(p[1] + dy)}" text-anchor="middle" fill="${WHITE}" font-style="italic" style="font-size:16px">${t}</text>`;
  // an abbreviation with its letters colored by role, dots white
  const svgAbbr = (letters, cs) => letters.map((l, i) => `<tspan fill="${cs[i]}">${l}</tspan><tspan fill="${WHITE}">.</tspan>`).join('');
  const htmlAbbr = (letters, cs) => letters.map((l, i) => `<span class="${cs[i]}">${l}</span>.`).join('');
  const nw = (t) => `<span style="white-space:nowrap">${t}</span>`;
  const side = '<span class="c-gold">side</span>', angle = '<span class="c-teal">angle</span>';

  // the two halves of ∠CAD, each kept 8° clear of AB
  const halfC = arc(A, C, B, 22, 8), halfD = arc(A, D, B, 22, 8);
  // vertical angles at G: ∠1 = ∠HGI, ∠2 = ∠FGE, two arcs each
  const v1 = arc(G, H, I, 15) + arc(G, H, I, 19), v2 = arc(G, F, E, 15) + arc(G, F, E, 19);

  window.LESSON_SUMMARY = {
    key: `${nw(`<span data-fly="sas">${htmlAbbr(['S', 'A', 'S'], ['c-gold', 'c-teal', 'c-gold'])}</span> <span class="c-gray">=</span> ${side}-${angle}-${side}`)}<br>`
      + `${nw(`<span data-fly="asa">${htmlAbbr(['A', 'S', 'A'], ['c-teal', 'c-gold', 'c-teal'])}</span> <span class="c-gray">=</span> ${angle}-${side}-${angle}`)}`,
    keep: [
      'Two triangles are congruent when two <span class="c-gold">sides</span> and the <span class="c-teal">angle</span> between them match (S.A.S.), or two <span class="c-teal">angles</span> and the <span class="c-gold">side</span> between them match (A.S.A.). The middle part must be the included one.',
      `Start a proof by marking the given on the figure: “<i>G</i> is the midpoint of <i>HF</i>” becomes ${nw('<span class="c-gold"><i>GH</i> = <i>GF</i></span>')}, and “<i>AB</i> bisects ∠<i>CAD</i>” becomes ${nw('<span class="c-teal">∡<i>CAB</i> = ∡<i>DAB</i></span>')}.`,
      `Look for free pairs that need no given: a shared side, like ${nw('<span class="c-pink"><i>AB</i> = <i>AB</i></span>')} (reflexive property), and vertical angles, like ${nw('<span class="c-lav">∡1 = ∡2</span>')}. The proof must still write them down.`,
      `The letters of a congruence pair up in order: in △<i>CHI</i> ≅ △<i>MES</i>, <i>CI</i> matches <i>MS</i>, so ${nw('<span class="c-gold">30 − <i>x</i> = 2<i>x</i> + 3</span>')}, <i>x</i> = 9, and ${nw('<i>CI</i> = 21')}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="fill2" d="M${G} L${H} L${I} Z M${G} L${F} L${E} Z" fill="${WHITE}" fill-opacity="0.08" stroke="none"/>
        ${line('tri1', `M${C} L${B} L${D}`, WHITE)}
        ${line('ac', seg(A, C), GOLD)}${line('ad', seg(A, D), GOLD)}
        ${mark('t1', ticks(A, C, 1) + ticks(A, D, 1), GOLD)}
        ${mark('h1', halfC + halfD, TEAL, 2.5)}
        ${line('ab', seg(A, B), PINK)}
        ${mark('t2', ticks(A, B, 2), PINK)}
        ${lbl('n1', 'A', A, 0, -10)}${lbl('n1', 'B', B, 0, 22)}${lbl('n1', 'C', C, -14, 6)}${lbl('n1', 'D', D, 14, 6)}
        <text data-a="sas" x="120" y="282" text-anchor="middle" style="font-size:22px"><tspan data-fly-src="sas">${svgAbbr(['S', 'A', 'S'], [GOLD, TEAL, GOLD])}</tspan></text>
        ${line('tri2', `M${H} L${I} L${G} L${E} L${F}`, WHITE, 2.2)}
        ${line('hf', seg(H, F), GOLD, 2.2)}
        ${mark('t3', ticks(G, H, 1) + ticks(G, F, 1), GOLD)}
        ${mark('h2', arc(H, G, I, 15) + arc(F, G, E, 15), TEAL, 2.5)}
        ${mark('v12', v1 + v2, LAV, 2)}
        ${lbl('n2', 'H', H, -12, -6)}${lbl('n2', 'F', F, 12, 16)}${lbl('n2', 'I', I, 0, 20)}${lbl('n2', 'E', E, 0, -9)}${lbl('n2', 'G', G, 14, 16)}
        <text data-a="asa" x="350" y="282" text-anchor="middle" style="font-size:22px"><tspan data-fly-src="asa">${svgAbbr(['A', 'S', 'A'], [TEAL, GOLD, TEAL])}</tspan></text>`,
      steps: [
        ['tri1', 'draw', 0, 500], ['n1', 'fade', 200, 300],
        ['ac', 'draw', 420, 380], ['ad', 'draw', 420, 380], ['t1', 'pop', 760, 260],
        ['h1', 'fade', 900, 300],
        ['ab', 'draw', 1080, 360], ['t2', 'pop', 1380, 260], ['sas', 'fade', 1500, 350],
        ['fill2', 'fade', 1400, 500], ['tri2', 'draw', 1400, 500], ['n2', 'fade', 1600, 300],
        ['hf', 'draw', 1800, 380], ['t3', 'pop', 2120, 260],
        ['h2', 'fade', 2250, 300],
        ['v12', 'pop', 2450, 300], ['asa', 'fade', 2550, 350],
      ],
      end: 2950,
    },
    strip: [
      { svg: `<path d="M6 36 H56 L22 6 Z"/><path d="M31 32 V40 M10.5 19.1 L17.5 22.9" stroke="${GOLD}" stroke-width="2"/><path d="M15 36 A9 9 0 0 0 10.2 28.1" stroke="${TEAL}" stroke-width="2"/>`, value: 'S.A.S.', label: 'the angle between two sides', beat: 'post-guess' },
      { svg: `<path d="M6 36 H56 L22 6 Z"/><path d="M31 32 V40" stroke="${GOLD}" stroke-width="2"/><path d="M15 36 A9 9 0 0 0 10.2 28.1 M47 36 A9 9 0 0 1 49.3 30.1" stroke="${TEAL}" stroke-width="2"/>`, value: 'A.S.A.', label: 'the side between two angles', beat: 'post-guess2' },
    ],
    parts: [
      { title: 'S.A.S. in four languages', beat: 'names', still: 'meanings' },
      { title: 'The two postulates in full', beat: 'full' },
      { title: 'A shared side: S.A.S.', beat: 'ex1-fig', still: 'reflexive' },
      { title: 'The first proof, row by row', beat: 'proof1' },
      { title: 'Vertical angles: A.S.A.', beat: 'ex2-fig', still: 'vertical' },
      { title: 'Letters in matching order', beat: 'proof2', still: 'name-order' },
      { title: 'Your turn: how long is CI?', beat: 'yt-fig', still: 'your-turn-why' },
      { title: 'Matching angles: y\u00a0=\u00a0−14', beat: 'angles-too', still: 'angles-check' },
    ],
    guesses: [
      { beat: 'name-guess', q: 'S.W.S. in German: S.A.S. or A.S.A.?', opts: { sas: 'S.A.S.', asa: 'A.S.A.' }, right: 'sas' },
      { beat: 'third-guess', q: 'A third pair, with no given needed', opts: { AB: 'AB', BC: 'BC', C: '∠C', ABC: '∠ABC' }, right: 'AB', see: 'reflexive' },
      { beat: 'post-guess', q: 'Postulate for △ABC ≅ △ABD', opts: { sas: 'S.A.S.', asa: 'A.S.A.', neither: 'Neither' }, right: 'sas' },
      { beat: 'post-guess2', q: 'Postulate for △GHI ≅ △GFE', opts: { sas: 'S.A.S.', asa: 'A.S.A.', neither: 'Neither' }, right: 'asa' },
      { beat: 'your-turn', q: 'Your turn: how long is CI?', opts: { n9: '9', n21: '21', n30: '30' }, right: 'n21', see: 'your-turn-why' },
      { beat: 'french', q: 'The French name for S.A.S.', opts: { cac: 'C.A.C.', aca: 'A.C.A.' }, right: 'cac' },
    ],
  };
})();
