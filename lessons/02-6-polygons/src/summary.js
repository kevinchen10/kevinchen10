// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's convex hexagon ABCDEF:
// its six white sides go around once, back to A, the vertices land, then from A the three teal diagonals cut it into
// four periwinkle triangles (the lesson's violet). "6 sides", "3 diagonals" and "4 triangles" are counted at the right,
// and "diagonals" and "triangles" fly into the rule n − 3 and n − 2.
(function () {
  const H = { A: [-3, -2.6], B: [1.5, -3.2], C: [4.2, -0.2], D: [3.0, 3.0], E: [-1.2, 3.4], F: [-4.4, 0.6] };
  const P = {};
  for (const k in H) P[k] = [Math.round(176 + 34 * H[k][0]), Math.round(150 - 34 * H[k][1])];
  const at = (k) => `${P[k][0]} ${P[k][1]}`;
  // where each vertex letter sits, pushed out from the middle
  const off = { A: [-14, 20], B: [8, 20], C: [12, 6], D: [10, -8], E: [-4, -12], F: [-18, 4] };
  const tri = (a, b, c, name) => `<path data-a="${name}" d="M${at(a)} L${at(b)} L${at(c)} Z" fill="#8C93F5" fill-opacity="0.28" stroke="none"/>`;
  const diag = (k, name) => `<path data-a="${name}" pathLength="1" d="M${at('A')} L${at(k)}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  const n = '<i>n</i>';
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const teal = (s) => `<span class="c-teal">${s}</span>`, peri = (s) => `<span class="c-peri">${s}</span>`;
  window.LESSON_SUMMARY = {
    key: `From one vertex of a convex ${n}-gon: ${nw(teal(`${n} − 3 <span data-fly="diag">diagonals</span>`))}, ${nw(peri(`${n} − 2 <span data-fly="tri">triangles</span>`))}`,
    keep: [
      `A polygon is ${n} points joined in order, the last back to the first, with sides that meet only at their endpoints. The same five points joined as 1, 3, 5, 2, 4 make a star, which is not a polygon: its sides cross.`,
      `Name a polygon by its vertices in order, so <i>MONK</i> and <i>ONKM</i> are the same loop, or by its number of sides: pentagon 5, hexagon 6, octagon 8, and ${n} sides make an ${n}-gon. The rabbit-duck is a 33-gon.`,
      `A ${teal('diagonal')} joins two vertices that are not neighbors. From one vertex, the vertex itself and its two neighbors get none, so there are ${nw(teal(`${n} − 3`))}, and they cut a convex polygon into ${peri(`${nw(`${n} − 2`)} triangles`)}: 3 and 4 in a hexagon, 5 and 6 in an octagon.`,
      `Convex means no dent: no side line cuts through the polygon. The ${'<span class="c-gold">perimeter</span>'} ${'<span class="c-gold">ρ</span>'} is the side lengths added up, so a square with side <i>a</i> has ${nw('<span class="c-gold">ρ</span> = 4<i>a</i>')}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${tri('A', 'B', 'C', 't1')}${tri('A', 'C', 'D', 't2')}${tri('A', 'D', 'E', 't3')}${tri('A', 'E', 'F', 't4')}
        <path data-a="sides" pathLength="1" d="M${at('A')} L${at('B')} L${at('C')} L${at('D')} L${at('E')} L${at('F')} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        ${diag('C', 'd1')}${diag('D', 'd2')}${diag('E', 'd3')}
        ${Object.keys(P).map((k) => `<circle data-a="pts" cx="${P[k][0]}" cy="${P[k][1]}" r="5" fill="#FFFFFF"/>`).join('')}
        ${Object.keys(P).map((k) => `<text data-a="names" x="${P[k][0] + off[k][0]}" y="${P[k][1] + off[k][1]}" text-anchor="middle" font-style="italic" fill="#FFFFFF" style="font-size:15px">${k}</text>`).join('')}
        <text data-a="sidesL" x="350" y="104" fill="#FFFFFF">6 sides</text>
        <text data-a="diagL" x="350" y="152" fill="#5CD0B3">3 <tspan data-fly-src="diag">diagonals</tspan></text>
        <text data-a="triL" x="350" y="200" fill="#8C93F5">4 <tspan data-fly-src="tri">triangles</tspan></text>`,
      steps: [['sides', 'draw', 0, 900], ['pts', 'pop', 500, 350], ['names', 'fade', 750, 300], ['sidesL', 'fade', 850, 300],
        ['d1', 'draw', 1150, 350], ['d2', 'draw', 1350, 350], ['d3', 'draw', 1550, 350], ['diagL', 'fade', 1800, 300],
        ['t1', 'fade', 1950, 300], ['t2', 'fade', 2050, 300], ['t3', 'fade', 2150, 300], ['t4', 'fade', 2250, 300], ['triL', 'fade', 2400, 300]],
      end: 2800,
    },
    strip: [
      { svg: '<path d="M18 37 L44 37 L56 21 L44 5 L18 5 L6 21 Z"/>', value: 'convex', label: 'no dent', beat: 'side-lines-cut' },
      { svg: '<path d="M6 37 L56 37 L31 4 L33 26 Z"/>', value: 'concave', label: 'caved in', beat: 'concave' },
    ],
    parts: [
      { title: 'A loop of 33 points', beat: 'dots' },
      { title: 'Vertices, sides and names', beat: 'triangle', still: 'four-points' },
      { title: 'Sides meet only at their ends', beat: 'ring', still: 'confess' },
      { title: 'Pentagons, n‑gons and diagonals', beat: 'names', still: 'diagonals' },
      { title: 'Convex or concave', beat: 'convex', still: 'side-lines-cut' },
      { title: 'Diagonals from one vertex', beat: 'fan5', still: 'pattern' },
      { title: 'Your turn: any n', beat: 'your-turn', still: 'n-triangles' },
      { title: 'Perimeter: ρ = 4a', beat: 'perimeter', still: 'four-a' },
    ],
    guesses: [
      { beat: 'rabbit-or-duck', q: 'What animal is it?', opts: { rabbit: 'A rabbit', duck: 'A duck' }, right: ['rabbit', 'duck'] },
      { beat: 'four-points', q: 'Quadrilaterals from four points', opts: { q1: '1', q2: '2', q3: '3', q4: '4' }, right: 'q3' },
      { beat: 'convex', q: 'Which polygon is caved in?', opts: { hex: 'The six-sided polygon', quad: 'The four-sided polygon' }, right: 'quad' },
      { beat: 'your-turn', q: 'Your turn: diagonals from V', opts: { n1: 'n − 1', n2: 'n − 2', n3: 'n − 3' }, right: 'n3' },
    ],
  };
})();
