// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero tells the lesson in one picture: at the left the
// compass construction (two gray circles, the white triangle, its three equal sides ticked), which is the reasoning; at the right the
// island, 12 km a side at 20 px to a km, the surfer's house at D with its three gold paths straight across to the beaches, more pins that
// all read 10.4, and the white "?" spot no one measured. "measuring" and "reasoning" fly into the statement.
(function () {
  // the island: A (0, 0) to B (12, 0), C on top; world km to px
  const P = (x, y) => [205 + 20 * x, 270 - 20 * y].map((v) => Math.round(v * 10) / 10);
  const H = 6 * Math.sqrt(3);
  const A = P(0, 0), B = P(12, 0), C = P(6, H), D = P(3.356, 2.845);
  const fAB = P(3.356, 0), fCA = P(2.071, 3.587), fBC = P(8.607, 5.877);
  const pins = [P(6.2, 7.2), P(9.2, 1.6)], Q = P(6.6, 3.8);
  // the sea: one ring around the island, 12% larger about its center
  const ctr = P(6, H / 3), ring = [A, B, C].map(([x, y]) => [ctr[0] + (x - ctr[0]) * 1.12, ctr[1] + (y - ctr[1]) * 1.12].map((v) => Math.round(v * 10) / 10));
  // the construction: segment A1B1, a circle around each end through the other, C1 where they cross
  const r = 58, A1 = [58, 216], B1 = [116, 216], C1 = [87, Math.round((216 - r * Math.sqrt(3) / 2) * 10) / 10];
  const gold = '#F0AC5F';
  const pinDot = ([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${gold}"/>`;
  const pinLab = ([x, y]) => `<text x="${x}" y="${y + 19}" text-anchor="middle" fill="${gold}" style="font-size:14px">10.4</text>`;
  window.LESSON_SUMMARY = {
    key: '<span data-fly="measuring"><span class="c-gray">Measuring</span></span> <span class="c-gray">suggests.</span> <span data-fly="reasoning"><span class="c-white">Reasoning</span></span> <span class="c-white">makes sure.</span>',
    keep: [
      'With only a straightedge and a <span class="c-gray">compass</span>, two circles of the same size build an equilateral triangle: <i>C</i> is on both circles, so <i>CA</i> and <i>CB</i> are each as long as <i>AB</i>.',
      'The <span class="c-teal">spotter</span> wants the least total path to the island’s three corners. The lowest total we measured, about <span class="c-teal">20.8&nbsp;km</span>, is at the center; the corners are the worst, at <span class="c-teal">24&nbsp;km</span>.',
      'The <span class="c-gold">surfer</span>’s paths go straight across to his beaches, meeting each one at a right angle: perpendicular, the shortest way. Every spot we measured gave him the same total, <span class="c-gold">10.4&nbsp;km</span>.',
      'There are infinitely many spots, so no amount of measuring can show the surfer’s total is <span class="c-gold">10.4&nbsp;km</span> at all of them. Only reasoning, steps that show why, can.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<circle data-a="circA" pathLength="1" cx="${A1[0]}" cy="${A1[1]}" r="${r}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <circle data-a="circB" pathLength="1" cx="${B1[0]}" cy="${B1[1]}" r="${r}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="tri1" pathLength="1" d="M${A1} L${B1} L${C1} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="ticks" d="M87 211.5 V220.5 M68.6 188.7 L76.4 193.2 M97.6 193.2 L105.4 188.7" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <text data-a="reasonL" x="${(A1[0] + B1[0]) / 2}" y="292" text-anchor="middle" fill="#FFFFFF"><tspan data-fly-src="reasoning">reasoning</tspan></text>
        <path data-a="ring" d="M${ring[0]} L${ring[1]} L${ring[2]} Z" stroke="#333333" stroke-width="1.3" stroke-linejoin="round" fill="none"/>
        <path data-a="isl" pathLength="1" d="M${A} L${B} L${C} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <g data-a="abc" fill="#FFFFFF" font-style="italic" style="font-size:17px"><text x="${A[0] - 13}" y="${A[1] + 14}" text-anchor="middle">A</text><text x="${B[0] + 13}" y="${B[1] + 14}" text-anchor="middle">B</text><text x="${C[0]}" y="${C[1] - 9}" text-anchor="middle">C</text></g>
        <path data-a="paths" pathLength="1" d="M${D} L${fAB}" stroke="${gold}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="paths" pathLength="1" d="M${D} L${fCA}" stroke="${gold}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="paths" pathLength="1" d="M${D} L${fBC}" stroke="${gold}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="marks" d="M${fAB[0] + 9} ${fAB[1]} V${fAB[1] - 9} H${fAB[0]} M${fCA[0] + 4.5} ${fCA[1] - 7.8} L${fCA[0] + 12.3} ${fCA[1] - 3.3} L${fCA[0] + 7.8} ${fCA[1] + 4.5} M${fBC[0] + 4.5} ${fBC[1] + 7.8} L${fBC[0] - 3.3} ${fBC[1] + 12.3} L${fBC[0] - 7.8} ${fBC[1] + 4.5}" stroke="#FFFFFF" stroke-width="1.4" fill="none"/>
        <g data-a="house">${pinDot(D)}</g>
        <text data-a="dL" x="${D[0] + 8}" y="${D[1] + 22}" fill="${gold}" style="font-size:14px"><tspan font-style="italic">D</tspan> 10.4</text>
        <text data-a="sumL" x="8" y="30" fill="${gold}" style="font-size:16px">1.5 + 2.8 + 6.1 = 10.4 km</text>
        <g data-a="pins">${pins.map(pinDot).join('')}</g>
        <g data-a="pinL">${pins.map(pinLab).join('')}</g>
        <text data-a="everyL" x="8" y="54" fill="${gold}" style="font-size:16px">every pin: 10.4 km</text>
        <text data-a="measL" x="${C[0]}" y="295" text-anchor="middle" fill="#888888"><tspan data-fly-src="measuring">measuring</tspan></text>
        <circle data-a="q" cx="${Q[0]}" cy="${Q[1]}" r="6" fill="#FFFFFF"/>
        <text data-a="qL" x="${Q[0] + 11}" y="${Q[1] + 9}" fill="#FFFFFF" style="font-size:26px">?</text>`,
      steps: [['circA', 'draw', 0, 520], ['circB', 'draw', 260, 520], ['tri1', 'draw', 700, 520], ['ticks', 'fade', 1150, 250],
        ['ring', 'fade', 1000, 400], ['isl', 'draw', 1050, 600], ['abc', 'fade', 1450, 250],
        ['house', 'pop', 1600, 300], ['paths', 'draw', 1700, 420], ['marks', 'fade', 2050, 220], ['dL', 'fade', 2050, 250], ['sumL', 'fade', 2120, 300],
        ['pins', 'pop', 2250, 300], ['pinL', 'fade', 2350, 250], ['everyL', 'fade', 2400, 300], ['measL', 'fade', 2450, 300],
        ['q', 'pop', 2600, 300], ['qL', 'fade', 2650, 250], ['reasonL', 'fade', 2700, 300]],
      end: 3000,
    },
    parts: [
      { title: 'Two tools and a segment', beat: 'euclid' },
      { title: 'A triangle from two circles', beat: 'compass', still: 'where-circles' },
      { title: 'The island and two sailors', beat: 'island' },
      { title: 'The spotter’s least path', beat: 'spotter', still: 'spotter-reveal' },
      { title: 'Straight across to a beach', beat: 'surfer' },
      { title: 'The surfer: 10.4 km everywhere?', beat: 'surfer-guess', still: 'confess' },
      { title: 'Measuring is not proving', beat: 'not-proof' },
      { title: 'Your turn: the worst spot', beat: 'your-turn' },
    ],
    guesses: [],
  };
})();
