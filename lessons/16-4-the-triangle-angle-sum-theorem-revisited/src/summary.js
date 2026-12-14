// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof of the Lobachevskian Angle Sum
// Theorem: △ABC with its summit BC drawn bent, the midpoints D and E on line FH, AG perpendicular to it, the legs BF and CH that
// make the Saccheri quadrilateral BFHC, its summit angles split into ∡1 (teal), ∡2, ∡3 and ∡4 (gold), then the congruent pairs
// △ADG ≅ △BDF (teal) and △AEG ≅ △CEH (gold) that move ∡1 to ∡5 and ∡4 to ∡6 at A, and last the sum under 180°. "∡5", "∡6" and
// the final sum fly into the key.
(function () {
  const WHITE = '#FFFFFF', TEAL = '#5CD0B3', GOLD = '#F0AC5F', GRAY = '#888888';
  const A = [190, 36], B = [55, 256], C = [325, 256], D = [122.5, 146], E = [257.5, 146], G = [190, 146], F = [55, 146], H = [325, 146], grid = [];
  for (let x = 20; x <= 450; x += 20) grid.push(`M${x} 8 V292`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M20 ${y} H450`);
  const seg = (name, p, q, color = WHITE, w = 2.5) => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const name = (n, x, y, s) => `<text data-a="${n}" x="${x}" y="${y}" text-anchor="middle" fill="${WHITE}">${s}</text>`;
  const num = (n, x, y, s, color) => `<text data-a="${n}" x="${x}" y="${y}" text-anchor="middle" fill="${color}" style="font-size:14px">${s}</text>`;
  const arc = (n, d, color) => `<path data-a="${n}" pathLength="1" d="${d}" stroke="${color}" stroke-width="2.5" fill="none"/>`;
  const ang = (v) => `∡<i>${v}</i>`;
  window.LESSON_SUMMARY = {
    key: '<span style="white-space:nowrap"><span data-fly="a5"><span class="c-teal">∡5</span></span> + <span data-fly="a6"><span class="c-gold">∡6</span></span> + ∡2 + ∡3</span> = '
      + `<span data-fly="sum"><span style="white-space:nowrap">${ang('A')} + ${ang('B')} + ${ang('C')} &lt; 180°</span></span>`,
    keep: [
      'In Lobachevskian geometry every triangle’s angles add to less than 180°. On △ABC build the Saccheri quadrilateral BFHC: its two acute summit angles, together under 180°, hold ∡B and ∡C plus <span class="c-teal">∡1</span> and <span class="c-gold">∡4</span>, which equal <span class="c-teal">∡5</span> and <span class="c-gold">∡6</span>, the two halves of ∡A.',
      'A diagonal splits a quadrilateral into two triangles, so its angles add to less than 360°. Facts that needed exactly 180° fail: each angle of an equilateral triangle is under 60°, and an angle inscribed in a semicircle is under 90°.',
      'Similar triangles are always congruent, so there are no scale models. Supposing otherwise gives a quadrilateral DGHF whose angles add to exactly 360° (two linear pairs), but the quadrilateral rule says under 360°.',
      'Small triangles come close to 180° in both new geometries. So Gauss’s triangle of mountain tops, 180° and a few seconds, could not tell the geometries apart.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="quad" d="M${B} L${F} L${H} L${C} Q190 216 ${B} Z" fill="${WHITE}" fill-opacity="0.07" stroke="none"/>
        <path data-a="pairT" d="M${A} L${D} L${G} Z M${B} L${D} L${F} Z" fill="${TEAL}" fill-opacity="0.2" stroke="none"/>
        <path data-a="pairG" d="M${A} L${E} L${G} Z M${C} L${E} L${H} Z" fill="${GOLD}" fill-opacity="0.2" stroke="none"/>
        ${seg('tri', A, B)}${seg('tri', A, C)}
        <path data-a="tri" pathLength="1" d="M${B} Q190 216 ${C}" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        ${name('names', A[0], A[1] - 10, 'A')}${name('names', B[0] - 12, B[1] + 16, 'B')}${name('names', C[0] + 12, C[1] + 16, 'C')}
        ${seg('fh', F, H, WHITE, 2)}
        <circle data-a="mids" cx="${D[0]}" cy="${D[1]}" r="4" fill="${WHITE}"/><circle data-a="mids" cx="${E[0]}" cy="${E[1]}" r="4" fill="${WHITE}"/>
        ${name('midN', D[0] - 9, D[1] - 9, 'D')}${name('midN', E[0] + 9, E[1] - 9, 'E')}
        ${seg('ag', A, G, WHITE, 2)}
        <path data-a="sqG" d="M${G[0]} ${G[1] - 13} H${G[0] + 13} V${G[1]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        ${name('gN', G[0], G[1] + 18, 'G')}
        <path data-a="ticks" d="M88.75 140 V152 M156.25 140 V152 M222 140 V152 M226 140 V152 M289.25 140 V152 M293.25 140 V152" stroke="${WHITE}" stroke-width="1.8" fill="none"/>
        ${seg('legs', F, B)}${seg('legs', H, C)}
        <circle data-a="ends" cx="${F[0]}" cy="${F[1]}" r="4" fill="${WHITE}"/><circle data-a="ends" cx="${H[0]}" cy="${H[1]}" r="4" fill="${WHITE}"/>
        ${name('endN', F[0] - 13, F[1] + 5, 'F')}${name('endN', H[0] + 14, H[1] + 5, 'H')}
        <path data-a="sqFH" d="M${F[0]} ${F[1] + 13} H${F[0] + 13} V${F[1]} M${H[0]} ${H[1] + 13} H${H[0] - 13} V${H[1]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        ${arc('a14', 'M55 226 A30 30 0 0 1 70.7 230.4', TEAL)}${arc('a14', 'M325 226 A30 30 0 0 0 309.3 230.4', GOLD)}
        ${arc('a23', 'M70.7 230.4 A30 30 0 0 1 83.8 247.5', WHITE)}${arc('a23', 'M309.3 230.4 A30 30 0 0 0 296.2 247.5', WHITE)}
        ${num('n14', 66, 216, '1', TEAL)}${num('n14', 314, 216, '4', GOLD)}${num('n23', 92, 236, '2', WHITE)}${num('n23', 288, 236, '3', WHITE)}
        ${arc('a5', 'M174.3 61.6 A30 30 0 0 0 190 66', TEAL)}${num('n5', 179, 85, '5', TEAL)}
        ${arc('a6', 'M190 66 A30 30 0 0 0 205.7 61.6', GOLD)}${num('n6', 201, 85, '6', GOLD)}
        <text data-a="eq5" x="402" y="92" text-anchor="middle" fill="${TEAL}">∡1 = <tspan data-fly-src="a5">∡5</tspan></text>
        <text data-a="eq6" x="402" y="120" text-anchor="middle" fill="${GOLD}">∡4 = <tspan data-fly-src="a6">∡6</tspan></text>
        <text data-a="sumL" x="190" y="294" text-anchor="middle" fill="${WHITE}" style="font-size:19px"><tspan data-fly-src="sum">∡<tspan font-style="italic">A</tspan> + ∡<tspan font-style="italic">B</tspan> + ∡<tspan font-style="italic">C</tspan> &lt; 180°</tspan></text>
        <text data-a="acute" x="402" y="182" text-anchor="middle" fill="${GRAY}" style="font-size:14px">acute summit angles:</text>
        <text data-a="acute" x="402" y="202" text-anchor="middle" style="font-size:14px"><tspan fill="${TEAL}">∡1</tspan><tspan fill="${GRAY}">+∡2+∡3+</tspan><tspan fill="${GOLD}">∡4</tspan></text>
        <text data-a="acute" x="402" y="220" text-anchor="middle" fill="${GRAY}" style="font-size:14px">&lt; 180°</text>`,
      steps: [['grid', 'fade', 0, 400], ['tri', 'draw', 100, 600], ['names', 'fade', 400, 300],
        ['mids', 'pop', 700, 250], ['midN', 'fade', 750, 250], ['fh', 'draw', 850, 350], ['ag', 'draw', 950, 300], ['sqG', 'fade', 1150, 200], ['gN', 'fade', 1150, 200],
        ['ticks', 'fade', 1250, 250], ['ends', 'pop', 1250, 250], ['endN', 'fade', 1300, 250], ['legs', 'draw', 1350, 350], ['sqFH', 'fade', 1600, 200], ['quad', 'fade', 1650, 300],
        ['a14', 'draw', 1800, 300], ['a23', 'draw', 1800, 300], ['n14', 'fade', 1950, 250], ['n23', 'fade', 1950, 250], ['acute', 'fade', 2000, 300],
        ['pairT', 'fade', 2200, 300], ['a5', 'draw', 2250, 300], ['n5', 'fade', 2350, 200], ['eq5', 'fade', 2300, 250],
        ['pairG', 'fade', 2400, 300], ['a6', 'draw', 2450, 300], ['n6', 'fade', 2550, 200], ['eq6', 'fade', 2500, 250], ['sumL', 'fade', 2650, 300]],
      end: 2950,
    },
    strip: [
      { svg: '<path d="M31 5 L56 37 L6 37 Z"/>', value: '180°', label: 'Euclidean', beat: 'predictions' },
      { svg: '<path d="M31 5 Q37 25 56 37 Q31 30 6 37 Q25 25 31 5 Z"/>', value: 'under 180°', label: 'Lobachevskian', beat: 'th3-done' },
      { svg: '<path d="M31 4 Q51 14 56 35 Q31 42 6 35 Q11 14 31 4 Z"/>', value: 'over 180°', label: 'Riemannian, as on a sphere', beat: 'size' },
    ],
    parts: [
      { title: 'Gauss’s triangle of mountain tops', beat: 'mountains', still: 'seconds' },
      { title: 'Under 180°, from BFHC', beat: 'th3-need', still: 'th3-done' },
      { title: 'Quadrilaterals: under 360°', beat: 'quad-cor', still: 'quad-done' },
      { title: 'Old facts that fail', beat: 'equi-q', still: 'exterior' },
      { title: 'Small triangles, nearly 180°', beat: 'size' },
      { title: 'Similar means congruent', beat: 'sim-q', still: 'th4-contra' },
      { title: 'Your turn: angle in a semicircle', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to Gauss, then the stars', beat: 'resolve', still: 'stars' },
    ],
    guesses: [
      { beat: 'lob-q', q: 'Angle sum in Lobachevskian geometry', opts: { less: 'Less than 180°', eq: 'Exactly 180°', more: 'More than 180°' }, right: 'less', see: 'th3-done' },
      { beat: 'gauss-q', q: 'What Gauss’s measurement showed', opts: { riem: 'Riemannian: the sum was over 180°', euc: 'Euclidean: the sum was about 180°', none: 'Nothing certain yet' }, right: 'none', see: 'resolve' },
      { beat: 'th3-idea', q: 'What to build on △ABC', opts: { bfhc: 'The Saccheri quadrilateral BFHC again', par: 'A parallel to BC through A', alt: 'An altitude from A to BC' }, right: 'bfhc' },
      { beat: 'th3-pick', q: 'Which angle equals ∠1?', opts: { a5: '∠5', a6: '∠6', a2: '∠2' }, right: 'a5' },
      { beat: 'equi-q', q: 'Each angle of an equilateral triangle', opts: { lt: 'Less than 60°', eq: 'Exactly 60°', gt: 'More than 60°' }, right: 'lt' },
      { beat: 'sim-q', q: 'Similar but not congruent?', opts: { yes: 'Yes, at any size', no: 'No, never' }, right: 'no', see: 'th4-done' },
      { beat: 'your-turn', q: 'Your turn: ∡ALB in a semicircle', opts: { lt: 'Less than 90°', eq: 'Still exactly 90°', gt: 'More than 90°' }, right: 'lt', see: 'your-turn-why' },
    ],
  };
})();
