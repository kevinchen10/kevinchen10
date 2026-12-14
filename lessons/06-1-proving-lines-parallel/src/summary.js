// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's crossing: ℓ₁ and ℓ₂ level,
// the lavender transversal t heading 65° through A and B, the gold ∠2 at A sliding down t onto ∠6 at B (equal corresponding
// angles), then the parallel marks; "∡2", "∡6" and "ℓ₁ ∥ ℓ₂" fly into the statement of the Corresponding Angles Test.
(function () {
  const RAD = Math.PI / 180, u = [Math.cos(65 * RAD), -Math.sin(65 * RAD)];
  const A = [268, 100], B = [212, 220], L = 34, R = 436, r = 26;
  const at = (P, k) => `${(P[0] + k * u[0]).toFixed(1)} ${(P[1] + k * u[1]).toFixed(1)}`;
  // the arc of ∠2 (or ∠6) about the origin: from the line's right-hand ray round to t's upward ray
  const arc = `M${r} 0 A${r} ${r} 0 0 0 ${(r * u[0]).toFixed(1)} ${(r * u[1]).toFixed(1)}`;
  const wedge = `M0 0 L${r} 0 A${r} ${r} 0 0 0 ${(r * u[0]).toFixed(1)} ${(r * u[1]).toFixed(1)} Z`;
  const heads = (y) => `M${L + 9} ${y - 6} L${L} ${y} L${L + 9} ${y + 6} M${R - 9} ${y - 6} L${R} ${y} L${R - 9} ${y + 6}`;
  const chev = (x, y) => `M${x - 6} ${y - 7} L${x + 3} ${y} L${x - 6} ${y + 7}`;
  const m = (n) => `<tspan data-fly-src="m${n}">∡${n}</tspan>`;
  const corner = (P, n) => `<g transform="translate(${P[0]} ${P[1]})"><path data-a="fill${n}" d="${wedge}" fill="#F0AC5F" fill-opacity="0.22" stroke="none"/>` +
    `<path data-a="arc${n}" pathLength="1" d="${arc}" stroke="#F0AC5F" stroke-width="3.5" stroke-linecap="round" fill="none"/></g>`;
  window.LESSON_SUMMARY = {
    key: `If <span data-fly="m2"><span class="c-gold">∡2</span></span> = <span data-fly="m6"><span class="c-gold">∡6</span></span>, then <span data-fly="par">ℓ<sub>1</sub> ∥ ℓ<sub>2</sub></span>`,
    keep: [
      'No walk along two lines can prove they never meet: lines go on forever. A <span class="c-lav">transversal</span> checks in one place, crossing both lines and making 8 angles.',
      'If the <span class="c-gold">corresponding angles</span> are equal, like ∠2 and ∠6, the lines are parallel. The proof is indirect: if the lines met at C, ∠2 would be an exterior angle of △ABC, so ∡2 > ∡6.',
      'Three more tests follow: equal <span class="c-pink">alternate interior</span> angles, <span class="c-peri">same-side interior</span> angles that add to 180°, or two lines both perpendicular to a third line.',
      'Find the transversal first. If ∡2 = ∡3 and both angles sit on line <span class="c-lav">a</span>, then <span class="c-lav">a</span> is the transversal and c ∥ k.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="l1" pathLength="1" d="M${L} ${A[1]} H${R}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="l2" pathLength="1" d="M${L} ${B[1]} H${R}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="heads" d="${heads(A[1])}${heads(B[1])}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="names" x="${R - 14}" y="${A[1] - 12}" text-anchor="end" fill="#FFFFFF">ℓ₁</text>
        <text data-a="names" x="${R - 14}" y="${B[1] - 12}" text-anchor="end" fill="#FFFFFF">ℓ₂</text>
        <path data-a="t" pathLength="1" d="M${at(B, -78)} L${at(A, 72)}" stroke="#C08CE8" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="tHead" d="M${at(A, 72)} m-9.6 6.6 l9.6 -6.6 l1.2 11.6 M${at(B, -78)} m9.6 -6.6 l-9.6 6.6 l-1.2 -11.6" stroke="#C08CE8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="tName" x="${(A[0] + 60 * u[0] - 16).toFixed(1)}" y="${(A[1] + 60 * u[1]).toFixed(1)}" text-anchor="end" fill="#C08CE8" font-style="italic">t</text>
        <circle data-a="pts" cx="${A[0]}" cy="${A[1]}" r="5" fill="#FFFFFF"/><circle data-a="pts" cx="${B[0]}" cy="${B[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="pts" x="${A[0] - 12}" y="${A[1] - 10}" text-anchor="end" fill="#FFFFFF" font-style="italic">A</text>
        <text data-a="pts" x="${B[0] + 4}" y="${B[1] + 24}" fill="#FFFFFF" font-style="italic">B</text>
        ${corner(A, 2)}
        <text data-a="lab2" x="${A[0] + 32}" y="${A[1] - 26}" fill="#F0AC5F">${m(2)} = 65°</text>
        <g data-a="slideOn"><g data-a="slide" data-from="${A[0]} ${A[1]}" data-to="${B[0]} ${B[1]}" data-leave style="opacity:0"><path d="${wedge}" fill="#F0AC5F" fill-opacity="0.35" stroke="#F0AC5F" stroke-width="2"/></g></g>
        ${corner(B, 6)}
        <text data-a="lab6" x="${B[0] + 32}" y="${B[1] - 26}" fill="#F0AC5F">${m(6)} = 65°</text>
        <path data-a="marks" d="${chev(124, A[1])}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="marks" d="${chev(124, B[1])}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="par" x="104" y="${(A[1] + B[1]) / 2 + 7}" text-anchor="middle" fill="#FFFFFF"><tspan data-fly-src="par">ℓ₁ ∥ ℓ₂</tspan></text>`,
      steps: [['l1', 'draw', 0, 600], ['l2', 'draw', 120, 600], ['heads', 'fade', 600, 250], ['names', 'fade', 650, 300],
        ['t', 'draw', 700, 550], ['tHead', 'fade', 1150, 200], ['tName', 'fade', 1150, 300], ['pts', 'pop', 1150, 300],
        ['arc2', 'draw', 1350, 350], ['fill2', 'fade', 1350, 350], ['lab2', 'fade', 1500, 300],
        ['slideOn', 'fade', 1650, 80], ['slide', 'move', 1700, 700], ['arc6', 'draw', 2250, 250], ['fill6', 'fade', 2250, 300], ['lab6', 'fade', 2300, 300],
        ['marks', 'pop', 2500, 300], ['par', 'fade', 2600, 300]],
      end: 2900,
    },
    strip: [
      { svg: '<path d="M2 9 H60 M2 33 H60"/><path d="M36 3 L26 39" stroke="#C08CE8"/><path d="M41.3 9 A7 7 0 0 0 36.2 2.3" stroke="#F0AC5F"/><path d="M34.7 33 A7 7 0 0 0 29.6 26.3" stroke="#F0AC5F"/>', value: 'equal', label: 'corresponding angles', beat: 'theorem' },
      { svg: '<path d="M2 9 H60 M2 33 H60"/><path d="M36 3 L26 39" stroke="#C08CE8"/><path d="M27.3 9 A7 7 0 0 0 32.4 15.7" stroke="#EE8FC6"/><path d="M34.7 33 A7 7 0 0 0 29.6 26.3" stroke="#EE8FC6"/>', value: 'equal', label: 'alternate interior angles', beat: 'alt-name' },
      { svg: '<path d="M2 9 H60 M2 33 H60"/><path d="M36 3 L26 39" stroke="#C08CE8"/><path d="M41.3 9 A7 7 0 0 1 32.4 15.7" stroke="#8C93F5"/><path d="M34.7 33 A7 7 0 0 0 29.6 26.3" stroke="#8C93F5"/>', value: 'sum 180°', label: 'same-side interior angles', beat: 'same-side-name' },
      { svg: '<path d="M2 9 H60 M2 33 H60"/><path d="M31 3 V39" stroke="#C08CE8"/><path d="M37 9 V15 H31 M37 33 V27 H31" stroke-width="1.6"/>', value: 'both ⊥ t', label: 'perpendicular to one line', beat: 'two-perp-name' },
    ],
    parts: [
      { title: 'Lines that seem to meet', beat: 'horizon', still: 'walk' },
      { title: 'A transversal makes 8 angles', beat: 'crossing', still: 'eight-angles' },
      { title: 'Corresponding, alternate, same-side', beat: 'corresponding', still: 'same-side' },
      { title: 'Turn ℓ₂ until ∡6 = 65°', beat: 'predict', still: 'turn-l2' },
      { title: 'Suppose they meet at C', beat: 'suppose', still: 'contradiction' },
      { title: 'Three more tests', beat: 'alt-test', still: 'two-perp-name' },
      { title: 'Find the transversal', beat: 'four-lines', still: 'four-lines-answer' },
      { title: 'Your turn', beat: 'your-turn' },
    ],
    guesses: [
      { beat: 'walk', q: 'Prove “never meet” by walking beside them?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
      { beat: 'predict', q: 'Where they meet when ∡6 = 65°', opts: { near: 'Closer to B', far: 'Farther to the right', never: 'Nowhere' }, right: 'never', see: 'turn-l2' },
      { beat: 'bigger', q: 'In △ABC, ∡2 compared with ∡6', opts: { two: '∡2 is larger', six: '∡6 is larger', same: 'They’re equal' }, right: 'two' },
      { beat: 'same-side-test', q: 'Given ∡4 + ∡6 = 180°: why ∡2 = ∡6?', opts: { supp: 'Both are supplements of ∠4', vert: 'They are vertical angles', alt: 'They are alternate interior angles' }, right: 'supp' },
      { beat: 'your-turn', q: 'Your turn: if ∡2 = ∡3, which lines are ∥?', opts: { ya: 'y ∥ a', ck: 'c ∥ k', yk: 'y ∥ k', ac: 'a ∥ c' }, right: 'ck' },
    ],
  };
})();
