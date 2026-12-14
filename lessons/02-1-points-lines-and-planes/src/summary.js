// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero tells the lesson's two big postulates in
// order: the points A and B come first, then the one white line through them (rule one); then C, off that line (its gray gap
// as in the lesson), and last the lavender plane M that holds all three (rule two), with the line lying flat in it (rule three).
// The lavender words "point", "line" and "plane" fly into the key. The strip is the three postulates, each a tiny picture.
(function () {
  const LAV = '#C08CE8', WHITE = '#FFFFFF', GRAY = '#888888';
  const A = [124, 219], B = [300, 168], C = [236, 112];
  // the line through A and B, cut at the plane's edges, with an arrowhead at each end ("keeps going")
  const d = [B[0] - A[0], B[1] - A[1]], len = Math.hypot(d[0], d[1]), u = [d[0] / len, d[1] / len], nrm = [-u[1], u[0]];
  const at = (t) => [A[0] + u[0] * t, A[1] + u[1] * t];
  const E0 = at(-60), E1 = at(292);
  const r = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const head = (E, s) => { const b = [E[0] - s * u[0] * 12, E[1] - s * u[1] * 12]; return `M${r([b[0] + nrm[0] * 6, b[1] + nrm[1] * 6])} L${r(E)} L${r([b[0] - nrm[0] * 6, b[1] - nrm[1] * 6])}`; };
  // the foot of C on the line, for the gap mark
  const tC = (C[0] - A[0]) * u[0] + (C[1] - A[1]) * u[1], F = at(tC);
  // plane M in oblique view, like the lesson's boards
  const M = [[28, 270], [360, 270], [446, 82], [114, 82]];
  const dot = (name, p) => `<circle data-a="${name}" cx="${p[0]}" cy="${p[1]}" r="5.5" fill="${WHITE}"/>`;
  const letter = (name, s, x, y) => `<text data-a="${name}" x="${x}" y="${y}" fill="${WHITE}" font-style="italic" style="font-size:17px">${s}</text>`;
  // the strip's tiny pictures: white points and lines, a lavender plane
  const sDot = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="#FFFFFF" stroke="none"/>`;
  const sPlane = `<path d="M3 38 H45 L59 6 H17 Z" stroke="${LAV}" stroke-width="1.6" fill="${LAV}" fill-opacity="0.18"/>`;
  window.LESSON_SUMMARY = {
    key: `Two <span data-fly="point"><span class="c-lav">points</span></span> determine one <span data-fly="line"><span class="c-lav">line</span></span>.<br>Three noncollinear points determine one <span data-fly="plane"><span class="c-lav">plane</span></span>.`,
    keep: [
      'A <span class="c-lav">point</span> is an exact place with no size, a <span class="c-lav">line</span> is perfectly straight and endless both ways, and a <span class="c-lav">plane</span> is an endless flat surface. They are undefined terms: postulates, rules accepted without proof, say how they behave.',
      'Two posts pin a tight string, so two points determine exactly one <span class="c-lav">line</span>. Three noncollinear points determine exactly one <span class="c-lav">plane</span>; three points in a row don’t, since a plane can turn around their line like a door.',
      'A <span class="c-lav">line</span> through two points of a <span class="c-lav">plane</span> lies in that plane. Two different lines cross at most once: crossing twice would put two lines through the same two points.',
      'Each pair of points gives one <span class="c-peri">line</span>. With no three in a row, 3 points give 3 lines, 4 give 6, 5 give 10, and 10 points give 10 × 9 ÷ 2 = <span class="c-peri">45</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="fill" d="M${M.map(r).join(' L')} Z" fill="${LAV}" fill-opacity="0.13" stroke="none"/>
        <path data-a="plane" pathLength="1" d="M${M.map(r).join(' L')} Z" stroke="${LAV}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="line" pathLength="1" d="M${r(E0)} L${r(E1)}" stroke="${WHITE}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="heads" d="${head(E0, -1)} ${head(E1, 1)}" stroke="${WHITE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="gap" d="M${r(C)} L${r(F)}" stroke="${GRAY}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
        ${dot('ab', A)}${dot('ab', B)}${dot('c', C)}
        ${letter('abL', 'A', A[0] - 6, A[1] + 26)}${letter('abL', 'B', B[0] - 6, B[1] + 26)}${letter('cL', 'C', C[0] + 11, C[1] - 6)}
        <text data-a="pointL" x="${A[0]}" y="${A[1] - 16}" text-anchor="middle" fill="${LAV}" style="font-size:18px"><tspan data-fly-src="point">point</tspan></text>
        <text data-a="lineL" x="${r(at(250)).split(' ')[0]}" y="${(at(250)[1] - 16).toFixed(1)}" text-anchor="middle" fill="${LAV}" style="font-size:18px"><tspan data-fly-src="line">line</tspan></text>
        <text data-a="planeL" x="128" y="112" fill="${LAV}" style="font-size:18px"><tspan data-fly-src="plane">plane</tspan> <tspan font-style="italic">M</tspan></text>`,
      steps: [['ab', 'pop', 0, 320], ['abL', 'fade', 150, 300], ['pointL', 'fade', 350, 300],
        ['line', 'draw', 550, 650], ['heads', 'fade', 1100, 200], ['lineL', 'fade', 1150, 300],
        ['c', 'pop', 1450, 320], ['cL', 'fade', 1550, 300], ['gap', 'fade', 1700, 350],
        ['plane', 'draw', 2050, 650], ['fill', 'fade', 2300, 450], ['planeL', 'fade', 2550, 300]],
      end: 2900,
    },
    strip: [
      { svg: `<path d="M3 33 L59 9"/>${sDot(17, 27)}${sDot(45, 15)}`, value: 'one line', label: 'through any 2 points', beat: 'rule1' },
      { svg: `${sPlane}${sDot(18, 30)}${sDot(42, 28)}${sDot(33, 14)}`, value: 'one plane', label: 'through 3 noncollinear points', beat: 'rule2' },
      { svg: `${sPlane}<path d="M11 31 L50 13"/>${sDot(20, 27)}${sDot(41, 17)}`, value: 'in the plane', label: 'the line through 2 of its points', beat: 'flat' },
    ],
    parts: [
      { title: 'Two posts pin a string', beat: 'nazca', still: 'posts' },
      { title: 'Two points, one line', beat: 'point', still: 'rule1' },
      { title: 'Collinear or not', beat: 'abc' },
      { title: 'Three points, one plane', beat: 'plane', still: 'hinge' },
      { title: 'A line stays in its plane', beat: 'flat' },
      { title: 'Two lines cross at most once', beat: 'cross', still: 'once' },
      { title: 'Counting the lines', beat: 'count' },
      { title: 'Your turn: ten points', beat: 'your-turn' },
    ],
    guesses: [
      { beat: 'posts', q: 'Posts that stop the string swinging', opts: { one: '1 post', two: '2 posts', three: '3 posts' }, right: 'two' },
      { beat: 'abc', q: 'One line through A, B and C?', opts: { yes: 'Yes, one line can.', no: 'No line can.' }, right: 'no' },
      { beat: 'your-turn', q: 'Your turn: lines through 10 points', opts: { n45: '45', n50: '50', n90: '90', n100: '100' }, right: 'n45' },
    ],
  };
})();
