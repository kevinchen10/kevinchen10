// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lopsided paper plane as △ABC: the
// paper, the front edges BA = 7 in (gold) and BC = 8 in (pink), the center line BD (white) bisecting the nose angle into ∡1 and ∡2
// (lavender), then the back edge cut at D into AD (periwinkle) and DC (teal), 7 to 8. "AD", "DC", "AB" and "BC" fly into the
// theorem. Coordinates are the lesson's plane (nose at (-4, 0), halves of 25°), 36 px to an inch.
(function () {
  const S = 36, X = 254, Y = 150; // model (x, y), y up, to the SVG
  const p = (x, y) => [Math.round((X + S * x) * 10) / 10, Math.round((Y - S * y) * 10) / 10];
  const B = p(-4, 0), A = p(2.344, 2.958), C = p(3.25, -3.381), D = p(2.767, 0);
  const R = 30, rad = Math.PI / 180;
  const at = (r, deg) => [Math.round((B[0] + r * Math.cos(deg * rad)) * 100) / 100, Math.round((B[1] - r * Math.sin(deg * rad)) * 100) / 100];
  const tick = (deg) => { const a = at(R - 5, deg), b = at(R + 5, deg); return `M${a} L${b}`; };
  const grid = [];
  for (let x = 20; x <= 450; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M20 ${y} H450`);
  const lav = '#C08CE8';
  window.LESSON_SUMMARY = {
    key: '<span class="s-frac"><span data-fly="AD"><span class="c-peri">AD</span></span><span data-fly="DC"><span class="c-teal">DC</span></span></span> = <span class="s-frac"><span data-fly="AB"><span class="c-gold">AB</span></span><span data-fly="BC"><span class="c-pink">BC</span></span></span>',
    keep: [
      'An angle’s bisector cuts the opposite side in the ratio of the other two sides. The lopsided plane’s front edges, <span class="c-gold">7 in</span> and <span class="c-pink">8 in</span>, cut its back edge 7 to 8.',
      'Each piece goes with the side it touches. In △OER, <span class="c-peri">OV = 18</span> sits next to <span class="c-gold">RO</span>, so RO gets the shorter length: RO = 30 mm and RE = 45 mm.',
      'Why it’s true: draw the line through C parallel to BD and extend AB to meet it at E. The Side-Splitter Theorem gives AD/DC = AB/BE, and △BCE is isosceles, so <span class="c-pink">BE = BC</span>.',
      'When the two sides are equal, the ratio is 1, so the bisector meets the opposite side at its midpoint, like the center line of a symmetric plane.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="paper" d="M${B} L${A} L${C} Z" fill="#888888" fill-opacity="0.2" stroke="none"/>
        <path data-a="BA" pathLength="1" d="M${B} L${A}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="BC" pathLength="1" d="M${B} L${C}" stroke="#EE8FC6" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="lBA" x="${(B[0] + A[0]) / 2 - 30}" y="${(B[1] + A[1]) / 2 - 16}" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="AB">AB</tspan> = 7 in</text>
        <text data-a="lBC" x="${(B[0] + C[0]) / 2 - 18}" y="${(B[1] + C[1]) / 2 + 26}" text-anchor="middle" fill="#EE8FC6"><tspan data-fly-src="BC">BC</tspan> = 8 in</text>
        <text data-a="names" x="${B[0] - 10}" y="${B[1] + 6}" text-anchor="end" font-style="italic" fill="#FFFFFF">B</text>
        <text data-a="names" x="${A[0]}" y="${A[1] - 10}" text-anchor="middle" font-style="italic" fill="#FFFFFF">A</text>
        <text data-a="names" x="${C[0] + 4}" y="${C[1] + 20}" text-anchor="middle" font-style="italic" fill="#FFFFFF">C</text>
        <path data-a="BD" pathLength="1" d="M${B} L${D}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="arcs" pathLength="1" d="M${at(R, 0)} A${R} ${R} 0 0 0 ${at(R, 25)}" stroke="${lav}" stroke-width="2.5" fill="none"/>
        <path data-a="arcs" pathLength="1" d="M${at(R, 0)} A${R} ${R} 0 0 1 ${at(R, -25)}" stroke="${lav}" stroke-width="2.5" fill="none"/>
        <path data-a="ticks" d="${tick(12.5)} ${tick(-12.5)}" stroke="${lav}" stroke-width="2" fill="none"/>
        <text data-a="ticks" x="${at(R + 14, 15)[0]}" y="${at(R + 14, 15)[1] + 4}" text-anchor="middle" font-size="14" fill="${lav}">1</text>
        <text data-a="ticks" x="${at(R + 14, -15)[0]}" y="${at(R + 14, -15)[1] + 5}" text-anchor="middle" font-size="14" fill="${lav}">2</text>
        <path data-a="AD" pathLength="1" d="M${A} L${D}" stroke="#8C93F5" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="DC" pathLength="1" d="M${D} L${C}" stroke="#5CD0B3" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle data-a="dD" cx="${D[0]}" cy="${D[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="dD" x="${D[0] + 10}" y="${D[1] + 18}" font-style="italic" fill="#FFFFFF">D</text>
        <text data-a="lAD" x="${(A[0] + D[0]) / 2 + 14}" y="${(A[1] + D[1]) / 2 + 4}" fill="#8C93F5"><tspan data-fly-src="AD">AD</tspan></text>
        <text data-a="lDC" x="${(D[0] + C[0]) / 2 + 14}" y="${(D[1] + C[1]) / 2 + 4}" fill="#5CD0B3"><tspan data-fly-src="DC">DC</tspan></text>
        <text data-a="ratio" x="40" y="262" fill="#FFFFFF"><tspan fill="#8C93F5">AD</tspan> : <tspan fill="#5CD0B3">DC</tspan> = <tspan fill="#F0AC5F">7</tspan> : <tspan fill="#EE8FC6">8</tspan></text>`,
      steps: [['grid', 'fade', 0, 400], ['paper', 'fade', 100, 500], ['BA', 'draw', 200, 500], ['BC', 'draw', 350, 550], ['lBA', 'fade', 650, 300],
        ['lBC', 'fade', 800, 300], ['names', 'fade', 700, 400], ['BD', 'draw', 1050, 600], ['arcs', 'draw', 1500, 350], ['ticks', 'fade', 1750, 300],
        ['AD', 'draw', 2000, 350], ['DC', 'draw', 2150, 400], ['dD', 'pop', 2050, 300], ['lAD', 'fade', 2300, 300], ['lDC', 'fade', 2400, 300],
        ['ratio', 'fade', 2500, 400]],
      end: 2900,
    },
    parts: [
      { title: 'Paper planes, straight and lopsided', beat: 'contest', still: 'lopsided' },
      { title: 'Drag B: the two ratios match', beat: 'drag-apex' },
      { title: 'The Angle Bisector Theorem', beat: 'theorem' },
      { title: 'Not similar, so try a parallel', beat: 'similar-try', still: 'extend' },
      { title: 'Proof: △BCE is isosceles', beat: 'split', still: 'iso-sides' },
      { title: 'Solving △AON', beat: 'aon', still: 'aon-solve' },
      { title: 'Your turn: △OER', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the plane’s back edge', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'edges-guess', q: 'How D splits the plane’s back edge', opts: { equal: 'AD = DC', r78: 'AD/DC = 7/8', r87: 'AD/DC = 8/7' }, right: 'r78', see: 'resolve' },
      { beat: 'similar-try', q: 'Are △ABD and △DBC similar?', opts: { no: 'Not necessarily', aa: 'Yes, by A.A.', sas: 'Yes, by S.A.S. Similarity' }, right: 'no' },
      { beat: 'isosceles-guess', q: 'What kind of triangle is △BCE?', opts: { iso: 'Isosceles', equi: 'Equilateral', right: 'Right' }, right: 'iso', see: 'iso-sides' },
      { beat: 'your-turn', q: 'Your turn: RO and RE in △OER', opts: { r30: 'RO = 30, RE = 45', r45: 'RO = 45, RE = 30', r375: 'Both 37.5' }, right: 'r30', see: 'your-turn-why' },
    ],
  };
})();
