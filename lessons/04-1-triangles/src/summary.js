// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's △ABC taken apart into its
// six parts: the corners first, then its three sides (violet, the color of a side in focus), then its three angles (teal),
// and last the dashed arrow from ∠C to the side opposite it; "sides" and "angles" fly into the statement.
(function () {
  const k = 42, cx = 235, cy = 164, ox = 0.25, oy = 0.55; // △ABC's world units (y up) to the hero's pixels
  const P = (p) => [+(cx + (p[0] - ox) * k).toFixed(1), +(cy - (p[1] - oy) * k).toFixed(1)];
  const A = P([-3, -1.5]), B = P([3.5, -1.5]), C = P([0.8, 2.6]);
  const grid = [];
  for (let x = 15; x <= 455; x += 20) grid.push(`M${x} 8 V292`);
  for (let y = 12; y <= 292; y += 20) grid.push(`M15 ${y} H455`);
  // the arc of the angle at V between its sides toward p and q, radius r
  const arc = (V, p, q, r) => {
    const u = (w) => { const d = Math.hypot(w[0] - V[0], w[1] - V[1]); return [V[0] + (r * (w[0] - V[0])) / d, V[1] + (r * (w[1] - V[1])) / d]; };
    const s = u(p), e = u(q), cross = (p[0] - V[0]) * (q[1] - V[1]) - (p[1] - V[1]) * (q[0] - V[0]);
    return `M${s[0].toFixed(1)} ${s[1].toFixed(1)} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
  };
  const side = (p, q) => `<path data-a="side" pathLength="1" d="M${p} L${q}" stroke="#8C93F5" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  const ang = (d) => `<path data-a="ang" pathLength="1" d="${d}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  const foot = [C[0], A[1] - 8], top = [C[0], C[1] + 36];
  window.LESSON_SUMMARY = {
    key: '<span class="c-white">6 parts</span> = 3 <span data-fly="sides"><span class="c-peri">sides</span></span> + 3 <span data-fly="angles"><span class="c-teal">angles</span></span>',
    keep: [
      'Every triangle has six parts: three <span class="c-peri">sides</span> and three <span class="c-teal">angles</span>. In △ABC, side <span class="c-peri">AB</span> is included between <span class="c-teal">∠A</span> and <span class="c-teal">∠B</span>, and opposite <span class="c-teal">∠C</span>, the one angle it misses.',
      'By its sides a triangle is scalene (no equal sides), isosceles (<span class="c-gold">at least two</span> equal) or equilateral (all three). So every equilateral triangle is also isosceles, but not the other way around.',
      'By its angles it is acute (<span class="c-teal">every</span> angle acute), right (one 90° angle) or obtuse (one angle over 90°). △FEB is obtuse: ∠B is 115.7°, even though its other two angles are acute.',
      'Three parts can fix a whole triangle: △OCT and △DEC both have a <span class="c-gold">3 cm</span> side between a <span class="c-teal">60°</span> and a <span class="c-lav">95°</span> angle, so they are the same size and shape.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${side(A, B)}${side(B, C)}${side(C, A)}
        ${ang(arc(A, B, C, 26))}${ang(arc(B, C, A, 26))}${ang(arc(C, A, B, 26))}
        <circle data-a="pts" cx="${A[0]}" cy="${A[1]}" r="5" fill="#FFFFFF"/><circle data-a="pts" cx="${B[0]}" cy="${B[1]}" r="5" fill="#FFFFFF"/><circle data-a="pts" cx="${C[0]}" cy="${C[1]}" r="5" fill="#FFFFFF"/>
        <g data-a="names" fill="#FFFFFF" font-style="italic"><text x="${A[0] - 20}" y="${A[1] + 8}" text-anchor="middle">A</text><text x="${B[0] + 20}" y="${B[1] + 10}" text-anchor="middle">B</text><text x="${C[0]}" y="${C[1] - 16}" text-anchor="middle">C</text></g>
        <text data-a="sideL" x="${(A[0] + C[0]) / 2 - 22}" y="${(A[1] + C[1]) / 2 - 12}" text-anchor="end" fill="#8C93F5">3 <tspan data-fly-src="sides">sides</tspan></text>
        <text data-a="angL" x="${(B[0] + C[0]) / 2 + 22}" y="${(B[1] + C[1]) / 2 - 12}" fill="#5CD0B3">3 <tspan data-fly-src="angles">angles</tspan></text>
        <g data-a="opp" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"><path d="M${top} L${foot}" stroke-dasharray="6 5"/><path d="M${foot[0] - 6} ${foot[1] - 8} L${foot} L${foot[0] + 6} ${foot[1] - 8}"/></g>
        <text data-a="oppL" x="${C[0]}" y="${A[1] + 34}" text-anchor="middle" fill="#FFFFFF" font-size="16"><tspan fill="#5CD0B3">∠C</tspan> is opposite <tspan fill="#8C93F5">AB</tspan></text>`,
      steps: [['grid', 'fade', 0, 450], ['pts', 'pop', 150, 320], ['names', 'fade', 300, 300],
        ['side', 'draw', 500, 900], ['sideL', 'fade', 1150, 320],
        ['ang', 'draw', 1450, 500], ['angL', 'fade', 1850, 320],
        ['opp', 'fade', 2200, 400], ['oppL', 'fade', 2450, 400]],
      end: 2900,
    },
    strip: [
      { svg: '<path d="M5 37 H57 L20 7 Z"/>', value: 'scalene', label: 'no two sides equal', beat: 'scalene' },
      { svg: '<path d="M18 37 H44 L31 3 Z"/><path d="M20.8 18.6 L28.2 21.4 M33.8 21.4 L41.2 18.6" stroke="#F0AC5F" stroke-width="2"/>', value: 'isosceles', label: 'at least two equal', beat: 'isosceles' },
      { svg: '<path d="M12 37 H50 L31 4 Z"/><path d="M18 18.5 L25 22.5 M37 22.5 L44 18.5 M31 33 V41" stroke="#F0AC5F" stroke-width="2"/>', value: 'equilateral', label: 'all three equal', beat: 'equilateral' },
    ],
    parts: [
      { title: 'Triangles in a star', beat: 'solid', still: 'pieces' },
      { title: 'Six parts: sides and angles', beat: 'polygon', still: 'six' },
      { title: 'Included and opposite', beat: 'included-side', still: 'opp-guess' },
      { title: 'Named by sides', beat: 'scalene', still: 'side-defs' },
      { title: 'Named by angles', beat: 'angle-kinds', still: 'angle-defs' },
      { title: 'Legs and hypotenuse', beat: 'legs', still: 'right-parts' },
      { title: 'Your turn: matching recipes', beat: 'recipes', still: 'your-turn' },
      { title: 'The star’s triangles, named', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'opp-guess', q: 'Side opposite ∠A', opts: { AB: 'AB', BC: 'BC', CA: 'CA' }, right: 'BC' },
      { beat: 'iso-guess', q: 'Is equilateral △GHI isosceles?', opts: { yes: 'Yes', no: 'No' }, right: 'yes', see: 'confess' },
      { beat: 'rev-guess', q: 'Must an isosceles triangle be equilateral?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
      { beat: 'kind-guess', q: '△FEB by its angles', opts: { acute: 'acute', right: 'right', obtuse: 'obtuse' }, right: 'obtuse' },
      { beat: 'your-turn', q: 'Your turn: which two recipes match?', opts: { 'oct-nov': '△OCT and △NOV', 'oct-dec': '△OCT and △DEC', 'nov-dec': '△NOV and △DEC', none: 'No two match' }, right: 'oct-dec', see: 'your-turn-why' },
    ],
  };
})();
