// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook of the lesson: △ABC with
// its six pieces 4, 2, 2, 3, 3, 4 colored by side (AB gold, BC pink, CA lavender), the three ratios read going around,
// their product 4/2 · 2/3 · 3/4 = 1 in teal, and only then the three cevians, which meet at P. The six names of the
// ratios fly into the theorem.
(function () {
  // the lesson's world (figures.js MAIN): B (−2.5, −2), C (2.5, −2), A (−1.3, 3.879); the feet of the hook's cevians
  const s = 42, ox = 160, oy = 272;
  const at = (p) => [+(ox + s * p[0]).toFixed(1), +(oy - s * (p[1] + 2)).toFixed(1)];
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const meet = (p, q, r, u) => {
    const a = [q[0] - p[0], q[1] - p[1]], b = [u[0] - r[0], u[1] - r[1]], den = a[0] * b[1] - a[1] * b[0];
    const t = ((r[0] - p[0]) * b[1] - (r[1] - p[1]) * b[0]) / den;
    return [p[0] + t * a[0], p[1] + t * a[1]];
  };
  const wA = [-1.3, -2 + Math.sqrt(36 - 1.44)], wB = [-2.5, -2], wC = [2.5, -2];
  const wX = lerp(wA, wB, 4 / 6), wY = lerp(wB, wC, 2 / 5), wZ = lerp(wC, wA, 3 / 7), wP = meet(wA, wY, wC, wX);
  const [A, B, C, X, Y, Z, P] = [wA, wB, wC, wX, wY, wZ, wP].map(at);
  const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  // a label beside the middle of piece pq, pushed away from the triangle's middle
  const beside = (p, q, d) => {
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
    if (n[0] * (m[0] - G[0]) + n[1] * (m[1] - G[1]) < 0) n = [-n[0], -n[1]];
    return [+(m[0] + n[0] * d).toFixed(1), +(m[1] + n[1] * d + 6).toFixed(1)];
  };
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', LAV = '#C08CE8', TEAL = '#5CD0B3', W = '#FFFFFF';
  const seg = (a, p, q, color, w) => `<path data-a="${a}" pathLength="1" d="M${p} L${q}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const txt = (a, p, t, color, o = '') => `<text data-a="${a}" x="${+p[0].toFixed(1)}" y="${+p[1].toFixed(1)}" text-anchor="middle" fill="${color}"${o}>${t}</text>`;
  const dot = (a, p, r = 4.5) => `<circle data-a="${a}" cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${W}"/>`;
  // the right column: the three ratios by name (they fly into the theorem), then by number, and the product 1
  const cols = [330, 376, 422], r1 = 116, r2 = 178;
  const frac = (a, x, y, top, bot, color, fly) => `<g data-a="${a}" fill="${color}" font-size="17">
      <text x="${x}" y="${y - 6}" text-anchor="middle"${fly ? ` data-fly-src="${top}"` : ''}>${top}</text>
      <path d="M${x - 15} ${y} H${x + 15}" stroke="${color}" stroke-width="1.4"/>
      <text x="${x}" y="${y + 17}" text-anchor="middle"${fly ? ` data-fly-src="${bot}"` : ''}>${bot}</text></g>`;
  const cdot = (a, x, y) => `<circle data-a="${a}" cx="${x}" cy="${y}" r="1.8" fill="${W}"/>`;
  const name = (n, c) => `<span data-fly="${n}" class="${c}">${n}</span>`;
  const sf = (a, b, c) => `<span class="s-frac">${name(a, c)}${name(b, c)}</span>`;
  window.LESSON_SUMMARY = {
    key: `${sf('AX', 'XB', 'c-gold')} · ${sf('BY', 'YC', 'c-pink')} · ${sf('CZ', 'ZA', 'c-lav')} = <span class="c-teal">1</span>`,
    keep: [
      'A <b>cevian</b> runs from a corner of a triangle to a point on the side across. In △NWR, NY and WK are cevians; OE is not, since O is not a corner.',
      'Read the ratios going around: <span class="c-gold">AX/XB</span>, <span class="c-pink">BY/YC</span>, <span class="c-lav">CZ/ZA</span>. The three cevians meet exactly when their product is <span class="c-teal">1</span>, so pieces 4, 2, 2, 3, 3, 4 meet: <span class="c-gold">4/2</span> · <span class="c-pink">2/3</span> · <span class="c-lav">3/4</span> = 1.',
      'The proof goes both ways. Lines through B and C parallel to AY make four pairs of similar triangles whose lengths cancel; for the converse, the cevian AY′ through P lands on Y itself.',
      'Ratios multiply; they don’t add. In △POI, <span class="c-gold">1/2</span> · <span class="c-pink">1/3</span> · <span class="c-lav">IA/AP</span> = 1 gives IA = 6 · AP, not 5 · AP.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${seg('ab', A, X, GOLD, 4)}${seg('ab', X, B, GOLD, 4)}
        ${seg('bc', B, Y, PINK, 4)}${seg('bc', Y, C, PINK, 4)}
        ${seg('ca', C, Z, LAV, 4)}${seg('ca', Z, A, LAV, 4)}
        ${seg('cev', A, Y, W, 2)}${seg('cev', B, Z, W, 2)}${seg('cev', C, X, W, 2)}
        ${dot('corner', A)}${dot('corner', B)}${dot('corner', C)}
        ${txt('cornerL', [A[0], A[1] - 11], 'A', W)}${txt('cornerL', [B[0] - 12, B[1] + 18], 'B', W)}${txt('cornerL', [C[0] + 13, C[1] + 18], 'C', W)}
        ${dot('foot', X, 4)}${dot('foot', Y, 4)}${dot('foot', Z, 4)}
        ${txt('footL', [X[0] - 14, X[1] + 4], 'X', W, ' font-size="16"')}${txt('footL', [Y[0], Y[1] + 21], 'Y', W, ' font-size="16"')}${txt('footL', [Z[0] + 14, Z[1] + 2], 'Z', W, ' font-size="16"')}
        ${txt('lenAB', beside(A, X, 15), '4', W, ' font-size="17"')}${txt('lenAB', beside(X, B, 15), '2', W, ' font-size="17"')}
        ${txt('lenBC', [(B[0] + Y[0]) / 2, B[1] + 21], '2', W, ' font-size="17"')}${txt('lenBC', [(Y[0] + C[0]) / 2, C[1] + 21], '3', W, ' font-size="17"')}
        ${txt('lenCA', beside(C, Z, 15), '3', W, ' font-size="17"')}${txt('lenCA', beside(Z, A, 15), '4', W, ' font-size="17"')}
        ${frac('r1', cols[0], r1, 'AX', 'XB', GOLD, true)}${cdot('r2', 353, r1 + 2)}${frac('r2', cols[1], r1, 'BY', 'YC', PINK, true)}${cdot('r3', 399, r1 + 2)}${frac('r3', cols[2], r1, 'CZ', 'ZA', LAV, true)}
        ${txt('eq', [304, r2 + 8], '=', W)}${frac('n1', cols[0], r2, '4', '2', GOLD)}${cdot('n2', 353, r2 + 2)}${frac('n2', cols[1], r2, '2', '3', PINK)}${cdot('n3', 399, r2 + 2)}${frac('n3', cols[2], r2, '3', '4', LAV)}
        <text data-a="one" x="444" y="${r2 + 8}" fill="${TEAL}">= 1</text>
        <circle data-a="P" cx="${P[0]}" cy="${P[1]}" r="5.5" fill="${W}"/>${txt('P', [P[0] - 12, P[1] - 9], 'P', W, ' font-size="16"')}`,
      steps: [
        ['ab', 'draw', 0, 420], ['corner', 'pop', 0, 300], ['cornerL', 'fade', 100, 300], ['lenAB', 'fade', 300, 300],
        ['bc', 'draw', 380, 420], ['lenBC', 'fade', 680, 300],
        ['ca', 'draw', 760, 420], ['lenCA', 'fade', 1060, 300], ['foot', 'pop', 420, 300], ['footL', 'fade', 520, 300],
        ['r1', 'fade', 1200, 300], ['r2', 'fade', 1330, 300], ['r3', 'fade', 1460, 300],
        ['eq', 'fade', 1650, 250], ['n1', 'fade', 1700, 300], ['n2', 'fade', 1800, 300], ['n3', 'fade', 1900, 300], ['one', 'pop', 2100, 350],
        ['cev', 'draw', 2250, 550], ['P', 'pop', 2700, 300],
      ],
      end: 3000,
    },
    parts: [
      { title: 'A new theorem in the 1600s', beat: 'euclid-known', still: 'ceva-new' },
      { title: 'What a cevian is', beat: 'cevian-word', still: 'which-cevian' },
      { title: 'Meet or miss?', beat: 'six-pieces', still: 'meet-or-miss' },
      { title: 'Three ratios, one product', beat: 'three-ratios', still: 'ceva-card' },
      { title: 'If they meet, the product is 1', beat: 'two-ways', still: 'sim-4' },
      { title: 'If the product is 1, they meet', beat: 'converse-need', still: 'two-products' },
      { title: '4, 2, 2, 3, 3, 4 answered', beat: 'hook-resolved' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'which-cevian', q: 'Which of NY, WK and OE are cevians?', opts: { nywk: 'NY and WK', all: 'All three', oe: 'Only OE' }, right: 'nywk' },
      { beat: 'hook-q', q: 'Pieces 4, 2, 2, 3, 3, 4: do cevians meet?', opts: { yes: 'Yes, they meet', no: 'No, they miss', cant: 'Can’t tell without drawing' }, right: 'yes', see: 'hook-resolved' },
      { beat: 'proof-idea', q: 'Tool that ties lengths by equal ratios', opts: { sim: 'Similar triangles', cong: 'Congruent triangles', pyth: 'The Pythagorean Theorem' }, right: 'sim' },
      { beat: 'your-turn', q: 'Your turn: IA is how many times AP?', opts: { n5: '5', n6: '6', n16: '1/6', n15: '1.5' }, right: 'n6', see: 'your-turn-why' },
    ],
  };
})();
