// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's two-point figure, in its
// colors: the mirror ℓ lavender, A and B white, segment AB teal; gray segments AA′ and BB′ cross ℓ at right angles and are
// halved there (ticks and square corners), so the gold images A′ and B′ land as far beyond ℓ; then A′B′ draws in teal,
// just as long. "perpendicular bisector", "AB" and "A′B′" fly into the key.
(function () {
  const f = (n) => +n.toFixed(1);
  const lav = '#C08CE8', teal = '#5CD0B3', gold = '#F0AC5F', gray = '#888888', white = '#FFFFFF';
  // the lesson's points: A(−4, 2.2), B(−2.4, −1.2) and their images through ℓ (x = 0); 40 px to a unit
  const Wp = (x, y) => [235 + 40 * x, 150 - 40 * y];
  const A = Wp(-4, 2.2), B = Wp(-2.4, -1.2), A1 = Wp(4, 2.2), B1 = Wp(2.4, -1.2), C = Wp(0, 2.2), D = Wp(0, -1.2);
  const P = (p) => `${f(p[0])} ${f(p[1])}`;
  // n ticks across a horizontal segment at x
  const ticks = (x, y, n) => (n === 1 ? [0] : [-2.5, 2.5]).map((o) => `M${f(x + o)} ${y - 6} V${y + 6}`).join(' ');
  const mid = (a, b) => (a + b) / 2;
  // a square corner on ℓ at y, opening toward +x and up (s = -1) or down (s = 1)
  const sq = (y, s) => `M235 ${y + s * 10} H245 V${y}`;
  const dot = (name, p, color) => `<circle data-a="${name}" cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="${color}"/>`;
  const name = (a, s, p, dx, dy) => `<text data-a="${a}" x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="middle" fill="${white}" style="font-size:15px">${pr(s)}</text>`;
  // a prime set as a raised small stroke, as the lesson's labels show it (the bare ′ glyph sits low in the figure's font)
  const pr = (s) => s.replace(/′(.?)/g, (m, nx) => `<tspan dy="-6" style="font-size:12px">′</tspan>${nx ? `<tspan dy="6">${nx}</tspan>` : ''}`);
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const ell = c('lav', '<i>ℓ</i>');
  window.LESSON_SUMMARY = {
    key: `${ell} is the <span data-fly="pb">perpendicular bisector</span> of <i>AA′</i>,<br>and <span data-fly="ab">${c('teal', '<i>AB</i>')}</span> = <span data-fly="ab1">${c('teal', '<i>A′B′</i>')}</span>`,
    keep: [
      `The ${c('gold', 'image')} <i>P′</i> of a point <i>P</i> through a line ${ell} is the point for which ${ell} is the perpendicular bisector of <i>PP′</i>. A point on ${ell} is its own image.`,
      `To construct <i>P′</i>: an arc about <i>P</i> cuts ${ell} at <i>A</i> and <i>B</i>; arcs of the same radius ${c('pink', '<i>r</i>')} about <i>A</i> and <i>B</i> cross at <i>P′</i>.`,
      `Reflection Distance Theorem: reflecting two points through a line keeps the distance between them, ${c('teal', '<i>AB</i> = <i>A′B′</i>')}. Dragging only suggested it; the proof used S.A.S. twice, with corners on the mirror.`,
      `A mirror swaps left and right: a clock that seems to read 12:20 in a mirror really reads ${c('gold', '11:40')}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="mirror" pathLength="1" d="M235 290 V12" stroke="${lav}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="heads" d="M228 22 L235 12 L242 22 M228 280 L235 290 L242 280" stroke="${lav}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="ellL" x="249" y="26" fill="${lav}" font-style="italic" style="font-size:17px">ℓ</text>
        <path data-a="join" pathLength="1" d="M${P(A)} L${P(A1)}" stroke="${gray}" stroke-width="1.5" fill="none"/>
        <path data-a="join" pathLength="1" d="M${P(B)} L${P(B1)}" stroke="${gray}" stroke-width="1.5" fill="none"/>
        <path data-a="marks" d="${ticks(mid(A[0], C[0]), A[1], 1)} ${ticks(mid(C[0], A1[0]), A[1], 1)} ${ticks(mid(B[0], D[0]), B[1], 2)} ${ticks(mid(D[0], B1[0]), B[1], 2)} ${sq(C[1], 1)} ${sq(D[1], -1)}" stroke="${white}" stroke-width="1.5" fill="none"/>
        <path data-a="ab" pathLength="1" d="M${P(A)} L${P(B)}" stroke="${teal}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="ab1" pathLength="1" d="M${P(A1)} L${P(B1)}" stroke="${teal}" stroke-width="3" stroke-linecap="round" fill="none"/>
        ${dot('ptsAB', A, white)}${dot('ptsAB', B, white)}
        ${name('namesAB', 'A', A, -12, -10)}${name('namesAB', 'B', B, -4, 24)}
        ${dot('ptsA1B1', A1, gold)}${dot('ptsA1B1', B1, gold)}
        ${name('namesA1B1', 'A′', A1, 14, -10)}${name('namesA1B1', 'B′', B1, 4, 24)}
        <text data-a="abL" x="${f(mid(A[0], B[0]) - 8)}" y="${f(mid(A[1], B[1]) + 5)}" text-anchor="end" fill="${teal}" style="font-size:15px"><tspan data-fly-src="ab">AB</tspan> = 3.8</text>
        <text data-a="ab1L" x="${f(mid(A1[0], B1[0]) + 8)}" y="${f(mid(A1[1], B1[1]) + 5)}" text-anchor="start" fill="${teal}" style="font-size:15px"><tspan data-fly-src="ab1">${pr('A′B')}<tspan dy="-6" style="font-size:12px">′</tspan></tspan><tspan dy="6"> = 3.8</tspan></text>
        <text data-a="pbL" x="247" y="268" text-anchor="start" fill="${white}" style="font-size:14px"><tspan data-fly-src="pb">perpendicular bisector</tspan></text>`,
      steps: [['mirror', 'draw', 0, 600], ['heads', 'fade', 450, 250], ['ellL', 'fade', 500, 300],
        ['ptsAB', 'pop', 400, 300], ['namesAB', 'fade', 550, 300], ['ab', 'draw', 750, 450], ['abL', 'fade', 1100, 300],
        ['join', 'draw', 1250, 650], ['marks', 'fade', 1750, 300], ['pbL', 'fade', 1850, 350],
        ['ptsA1B1', 'pop', 1850, 300], ['namesA1B1', 'fade', 1950, 300], ['ab1', 'draw', 2150, 450], ['ab1L', 'fade', 2500, 300]],
      end: 2800,
    },
    parts: [
      { title: 'Two views of one countryside', beat: 'woodcut', still: 'windmill' },
      { title: 'A point and its image', beat: 'pairs', still: 'image' },
      { title: 'The mirror halves CC′ square', beat: 'segments', still: 'perp-bisector' },
      { title: 'The reflection of a point', beat: 'toward', still: 'definition' },
      { title: 'Three arcs find P′', beat: 'need', still: 'c-is-p' },
      { title: 'A reflection keeps distance', beat: 'two-points', still: 'theorem' },
      { title: 'Proof by S.A.S. twice', beat: 'confess', still: 'sas-2' },
      { title: 'Your turn: the mirror clock', beat: 'clock', still: 'clock-why' },
    ],
    guesses: [
      { beat: 'segments', q: 'How ℓ crosses CC′ and WW′', opts: { half: 'It cuts each in half', square: 'It crosses each at a right angle', both: 'Both: in half and at a right angle' }, right: 'both' },
      { beat: 'idea', q: 'What makes ℓ the perpendicular bisector of PC', opts: { one: 'One point of ℓ equally far from P and C', two: 'Two points of ℓ equally far from P and C', same: 'C as far from ℓ as P is' }, right: 'two' },
      { beat: 'two-points', q: 'A′B′ compared with AB', opts: { longer: 'A′B′ is longer', equal: 'They are equal', shorter: 'A′B′ is shorter', depends: 'It depends where A and B are' }, right: 'equal', see: 'drag-two' },
      { beat: 'clock', q: 'Your turn: the real time on the clock', opts: { t1240: '12:40', t1140: '11:40', t1120: '11:20' }, right: 't1140', see: 'clock-why' },
    ],
  };
})();
