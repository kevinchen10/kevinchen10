// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the first puzzle, built as the lesson
// builds it: the gray sketch first, then the given a (gold) and c (pink), the line ℓ with C on it, the perpendicular at C
// from its compass arcs, BC = a up it, the arc of radius c about B crossing ℓ at A (and A′), BA, and the right angle.
// 44 px to a unit: a = 3, c = 5, CA = 4. "sketch", "a" and "c" fly into the statement.
(function () {
  const u = 44, C = [250, 240], B = [C[0], C[1] - 3 * u], A = [C[0] + 4 * u, C[1]], A2 = [C[0] - 4 * u, C[1]];
  const R = Math.PI / 180, f = (n) => Math.round(n * 10) / 10;
  // an arc about (cx, cy) of radius r from heading h0 to h1 (screen degrees, y down)
  const arc = (cx, cy, r, h0, h1) => `M${f(cx + r * Math.cos(h0 * R))} ${f(cy + r * Math.sin(h0 * R))} A${r} ${r} 0 0 1 ${f(cx + r * Math.cos(h1 * R))} ${f(cy + r * Math.sin(h1 * R))}`;
  const r1 = 1.2 * u, r2 = 2 * u, U1 = [C[0] - r1, C[1]], U2 = [C[0] + r1, C[1]], hx = Math.atan2(-Math.sqrt(r2 * r2 - r1 * r1), r1) / R;
  const hA = Math.atan2(A[1] - B[1], A[0] - B[0]) / R, hA2 = 180 - hA;
  const perpArcs = [arc(C[0], C[1], r1, 166, 194), arc(C[0], C[1], r1, -14, 14), arc(U1[0], U1[1], r2, hx - 12, hx + 12), arc(U2[0], U2[1], r2, 180 - hx - 12, 180 - hx + 12)].join(' ');
  const cArcs = [arc(B[0], B[1], 5 * u, hA - 7, hA + 7), arc(B[0], B[1], 5 * u, hA2 - 7, hA2 + 7)].join(' ');
  const tick = (x, y) => `M${x} ${y - 6} V${y + 6}`;
  const dot = (p, fill = '#FFFFFF') => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${fill}"/>`;
  window.LESSON_SUMMARY = {
    key: '<span data-fly="sketch"><span class="c-gray">Sketch</span></span> → plan → build: <span style="white-space:nowrap">BC = <span data-fly="a"><span class="c-gold"><i>a</i></span></span>,</span> <span style="white-space:nowrap">BA = <span data-fly="c"><span class="c-pink"><i>c</i></span></span>,</span> <span style="white-space:nowrap">∠C = 90°</span>',
    keep: [
      'Start a construction with a quick sketch of the finished figure. It shows where the right angle sits and which given length joins which corners.',
      'A right triangle from leg <span class="c-gold"><i>a</i></span> and hypotenuse <span class="c-pink"><i>c</i></span>: construct the perpendicular to ℓ at C, mark B at distance <span class="c-gold"><i>a</i></span> up it, then an arc of radius <span class="c-pink"><i>c</i></span> about B finds A on ℓ.',
      'Watch for choices: sides <span class="c-gold"><i>x</i></span> and <span class="c-pink"><i>y</i></span> with altitude <span class="c-peri"><i>z</i></span> give two different triangles, one acute and one obtuse.',
      'A diameter makes a right angle: with BA = <span class="c-pink"><i>c</i></span> as a diameter, any C on the circle gives ∠C = 90°. And the centers on a triangle’s sides always form an equilateral <span class="c-teal">Napoleon’s triangle</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="sketch" pathLength="1" d="M38 100 H142 M50 100 V40 L130 100" stroke="#888888" stroke-width="1.5" stroke-linejoin="round" fill="none"/>
        <path data-a="sketchL" d="M50 92 H58 V100" stroke="#888888" stroke-width="1" fill="none"/>
        <text data-a="sketchL" x="41" y="75" text-anchor="end" font-size="13" fill="#F0AC5F" font-style="italic">a</text>
        <text data-a="sketchL" x="98" y="64" font-size="13" fill="#EE8FC6" font-style="italic">c</text>
        <text data-a="sketchL" x="90" y="124" text-anchor="middle" font-size="15" fill="#888888"><tspan data-fly-src="sketch">sketch</tspan></text>
        <path data-a="given" pathLength="1" d="M300 30 H432" stroke="#F0AC5F" stroke-width="3" fill="none"/>
        <path data-a="given" pathLength="1" d="M212 58 H432" stroke="#EE8FC6" stroke-width="3" fill="none"/>
        <path data-a="givenL" d="${tick(300, 30)} ${tick(432, 30)}" stroke="#F0AC5F" stroke-width="1.5" fill="none"/>
        <path data-a="givenL" d="${tick(212, 58)} ${tick(432, 58)}" stroke="#EE8FC6" stroke-width="1.5" fill="none"/>
        <text data-a="givenL" x="288" y="35" text-anchor="end" fill="#F0AC5F" font-style="italic">a</text>
        <text data-a="givenL" x="200" y="63" text-anchor="end" fill="#EE8FC6" font-style="italic">c</text>
        <path data-a="ell" pathLength="1" d="M30 ${C[1]} H456" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <text data-a="ellL" x="468" y="232" text-anchor="end" fill="#FFFFFF" font-style="italic">ℓ</text>
        <path data-a="perpArcs" d="${perpArcs}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="perp" pathLength="1" d="M${C[0]} ${C[1] + 12} V${B[1] - 16}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="BC" pathLength="1" d="M${C} L${B}" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="cArcs" d="${cArcs}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="CA" pathLength="1" d="M${C} L${A}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="BA" pathLength="1" d="M${B} L${A}" stroke="#EE8FC6" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${C[0] + 13} ${C[1]} V${C[1] - 13} H${C[0]}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <g data-a="Cpt">${dot(C)}</g><text data-a="Cpt" x="${C[0] - 8}" y="${C[1] + 22}" text-anchor="end" fill="#FFFFFF">C</text>
        <g data-a="Bpt">${dot(B)}</g><text data-a="Bpt" x="${B[0] - 12}" y="${B[1] + 5}" text-anchor="end" fill="#FFFFFF">B</text>
        <g data-a="Apt">${dot(A)}</g><text data-a="Apt" x="${A[0] + 4}" y="${A[1] + 24}" fill="#FFFFFF">A</text>
        <g data-a="Apt">${dot(A2, '#888888')}</g><text data-a="Apt" x="${A2[0] - 6}" y="${A2[1] + 22}" text-anchor="end" fill="#888888">A′</text>
        <text data-a="aL" x="${C[0] + 12}" y="205" fill="#F0AC5F" font-style="italic"><tspan data-fly-src="a">a</tspan> = 3</text>
        <text data-a="cL" x="352" y="160" fill="#EE8FC6" font-style="italic"><tspan data-fly-src="c">c</tspan> = 5</text>`,
      steps: [['sketch', 'draw', 0, 520], ['sketchL', 'fade', 380, 300],
        ['given', 'draw', 500, 420], ['givenL', 'fade', 700, 250],
        ['ell', 'draw', 950, 400], ['ellL', 'fade', 1150, 250], ['Cpt', 'pop', 1150, 250],
        ['perpArcs', 'fade', 1300, 300], ['perp', 'draw', 1450, 350],
        ['BC', 'draw', 1700, 350], ['Bpt', 'pop', 1950, 250], ['aL', 'fade', 1950, 250],
        ['cArcs', 'fade', 2150, 250], ['Apt', 'pop', 2300, 250], ['BA', 'draw', 2300, 450], ['cL', 'fade', 2550, 250],
        ['CA', 'draw', 2600, 300], ['sq', 'fade', 2700, 200]],
      end: 2950,
    },
    strip: [
      { svg: '<path d="M8 12 H32 M8 30 H56 M32 24 V36"/>', value: 'copy', label: 'a segment', beat: 'moves' },
      { svg: '<circle cx="31" cy="21" r="15"/><circle cx="31" cy="21" r="1.5"/>', value: 'circle', label: 'center and radius', beat: 'moves' },
      { svg: '<path d="M12 26 H50 M31 4 V40 M26 9 L36 15 M26 15 L36 9"/>', value: '⊥ bisector', label: 'of a segment', beat: 'moves' },
      { svg: '<path d="M8 36 H56 M8 36 L42 8 M8 36 L55 20"/>', value: 'bisector', label: 'of an angle', beat: 'moves' },
      { svg: '<path d="M6 32 H56 M31 32 V4 M31 26 H37 V32"/>', value: '⊥ line', label: 'at a point', beat: 'moves' },
    ],
    parts: [
      { title: 'Euclid’s equilateral triangle', beat: 'euclid' },
      { title: 'Five moves you know', beat: 'moves' },
      { title: 'A right triangle from a and c', beat: 'task', still: 'check' },
      { title: 'Two sides and an altitude', beat: 'two-task', still: 'two-shapes' },
      { title: 'Another way: a circle on BA', beat: 'another-way', still: 'another-c' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Napoleon’s triangle', beat: 'napoleon', still: 'napoleon-drag' },
      { title: 'What two tools can draw', beat: 'hook-resolved' },
    ],
    guesses: [
      { beat: 'where-a', q: 'Where is the third corner A?', opts: { fromb: 'On ℓ, at distance c from B', fromc: 'On ℓ, at distance c from C', froma: 'On ℓ, at distance a from C' }, right: 'fromb', see: 'step-4' },
      { beat: 'count-guess', q: 'How many differently shaped triangles?', opts: { one: '1', two: '2', four: '4' }, right: 'two', see: 'two-shapes' },
      { beat: 'your-turn', q: 'Your turn: why is ∠C a right angle?', opts: { semi: 'It’s inscribed in a semicircle', perp: 'We drew a perpendicular at C', iso: '△BMC is isosceles' }, right: 'semi', see: 'your-turn-why' },
      { beat: 'center-idea', q: 'Which center to construct?', opts: { any: 'Any: they’re all the same point', cen: 'Only the centroid', circ: 'Only the circumcenter' }, right: 'any', see: 'center-do' },
      { beat: 'notice-guess', q: 'The triangle of the three centers', opts: { equi: 'It’s equilateral', right: 'It has a right angle', sim: 'It’s similar to △ABC' }, right: 'equi', see: 'napoleon-drag' },
    ],
  };
})();
