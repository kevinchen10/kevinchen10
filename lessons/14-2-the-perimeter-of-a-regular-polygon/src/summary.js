// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the derivation's regular pentagon
// ABCDE in its gray circle: the radii OA and OB (gold), the apothem OG cutting AB in half (teal), the half central angle at
// O (lavender), then the side found from the radius, and the turtle's pink walk around it: the perimeter. "ρ" and "r" fly
// into the formula.
(function () {
  const C = [160, 150], R = 120;
  const at = (deg, r = R) => [+(C[0] + r * Math.cos(deg * Math.PI / 180)).toFixed(1), +(C[1] + r * Math.sin(deg * Math.PI / 180)).toFixed(1)];
  // screen angles (y down): D at the top, then clockwise C, B, A, E; side AB at the bottom, G its midpoint
  const P = { D: at(-90), C: at(-18), B: at(54), A: at(126), E: at(198) };
  const G = [C[0], P.A[1]];
  const a0 = at(126, 26), a1 = at(90, 26);
  const t1 = (P.A[0] + G[0]) / 2, t2 = (G[0] + P.B[0]) / 2;
  const name = (t, x, y, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="#FFFFFF" font-size="15">${t}</text>`;
  const frac = '<span class="s-frac"><span class="c-lav">180°</span><span class="c-lav"><i>n</i></span></span>';
  window.LESSON_SUMMARY = {
    key: `<span data-fly="rho"><span class="c-pink"><i>ρ</i></span></span> = 2<i>N</i><span data-fly="r"><span class="c-gold"><i>r</i></span></span>, &nbsp;<i>N</i> = <i>n</i> sin ${frac}`,
    keep: [
      'A regular polygon with <i>n</i> sides of length <i>s</i> has perimeter <span class="c-pink">ρ</span> = <i>ns</i>. The turtle’s pentagon with 10 cm sides is 5 · 10 = 50 cm around.',
      'When only the <span class="c-gold">radius</span> is known, the <span class="c-teal">apothem</span> cuts the side in half and makes a right triangle with angle <span class="c-lav">180°/<i>n</i></span> at the center. Its sine turns the radius into the side: <i>s</i> = 2<span class="c-gold"><i>r</i></span> sin <span class="c-lav">180°/<i>n</i></span>.',
      'So every regular polygon has <span class="c-pink">ρ</span> = 2<i>N</i><span class="c-gold"><i>r</i></span>. A pentagon with radius 10 cm has <span class="c-pink">ρ</span> = 100 sin 36° ≈ 58.78 cm; a hexagon with radius 7 has <i>N</i> = 3 and <span class="c-pink">ρ</span> = 42.',
      'Doubling the sides in the same circle adds less and less (+3.02, +0.77, +0.20), since <i>N</i> hardly grows past 50 sides. Tripling the <span class="c-gold">radius</span> triples the perimeter.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="circ" pathLength="1" d="M${C[0]} ${C[1] - R} A${R} ${R} 0 1 1 ${C[0]} ${C[1] + R} A${R} ${R} 0 1 1 ${C[0]} ${C[1] - R}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="pent" pathLength="1" d="M${P.D} L${P.C} L${P.B} L${P.A} L${P.E} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="walk" pathLength="1" d="M${P.D} L${P.C} L${P.B} L${P.A} L${P.E} Z" stroke="#EE8FC6" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
        <path data-a="rad" pathLength="1" d="M${C} L${P.A}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="rad" pathLength="1" d="M${C} L${P.B}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="apo" pathLength="1" d="M${C} L${G}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${G[0]} ${G[1] - 10} H${G[0] + 10} V${G[1]} M${t1} ${G[1] - 6} V${G[1] + 6} M${t2} ${G[1] - 6} V${G[1] + 6}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="ang" pathLength="1" d="M${a0} A26 26 0 0 0 ${a1}" stroke="#C08CE8" stroke-width="2.5" fill="none"/>
        ${Object.values(P).map((p) => `<circle data-a="dots" cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#FFFFFF"/>`).join('')}
        <g data-a="names">${name('D', P.D[0], P.D[1] - 10, 'middle')}${name('C', P.C[0] + 11, P.C[1] + 2, 'start')}${name('B', P.B[0] + 8, P.B[1] + 17, 'start')}${name('A', P.A[0] - 8, P.A[1] + 17, 'end')}${name('E', P.E[0] - 11, P.E[1] + 2, 'end')}</g>
        <circle data-a="O" cx="${C[0]}" cy="${C[1]}" r="4.5" fill="#FFFFFF"/>
        <text data-a="O" x="${C[0] + 9}" y="${C[1] - 8}" fill="#FFFFFF" font-size="15">O</text>
        <circle data-a="G" cx="${G[0]}" cy="${G[1]}" r="3.5" fill="#FFFFFF"/>
        <text data-a="G" x="${G[0] - 7}" y="${G[1] - 8}" text-anchor="end" fill="#FFFFFF" font-size="14">G</text>
        <text data-a="rL" x="${(C[0] + P.A[0]) / 2 - 10}" y="${(C[1] + P.A[1]) / 2 - 2}" text-anchor="end" fill="#F0AC5F" font-size="18" font-style="italic"><tspan data-fly-src="r">r</tspan></text>
        <text data-a="sL" x="${G[0]}" y="${G[1] + 18}" text-anchor="middle" fill="#FFFFFF" font-size="15" font-style="italic">s</text>
        <text data-a="side" x="388" y="96" text-anchor="middle" fill="#FFFFFF" font-size="16"><tspan font-style="italic">s</tspan> = 2<tspan fill="#F0AC5F" font-style="italic">r</tspan> sin <tspan fill="#C08CE8">180°/<tspan font-style="italic">n</tspan></tspan></text>
        <text data-a="rho" x="388" y="152" text-anchor="middle" fill="#FFFFFF" font-size="21"><tspan fill="#EE8FC6" font-style="italic" data-fly-src="rho">ρ</tspan> = <tspan font-style="italic">ns</tspan> = 2<tspan font-style="italic">N</tspan><tspan fill="#F0AC5F" font-style="italic">r</tspan></text>
        <text data-a="ex" x="388" y="222" text-anchor="middle" fill="#888888" font-size="14">5 sides, radius 10 cm:</text>
        <text data-a="ex" x="388" y="244" text-anchor="middle" fill="#888888" font-size="14"><tspan fill="#EE8FC6">ρ</tspan> ≈ 58.78 cm</text>`,
      steps: [['circ', 'draw', 0, 550], ['pent', 'draw', 150, 600], ['dots', 'pop', 600, 250], ['names', 'fade', 700, 250],
        ['O', 'pop', 850, 250], ['rad', 'draw', 950, 350], ['rL', 'fade', 1200, 250], ['apo', 'draw', 1350, 300], ['sq', 'fade', 1600, 200],
        ['G', 'pop', 1600, 200], ['sL', 'fade', 1650, 250], ['ang', 'draw', 1750, 250], ['side', 'fade', 1900, 300],
        ['walk', 'draw', 2100, 550], ['rho', 'fade', 2450, 300], ['ex', 'fade', 2650, 250]],
      end: 2950,
    },
    parts: [
      { title: 'The turtle’s pentagon', beat: 'turtle', still: 'pentagon-run' },
      { title: 'Perimeter is n times s', beat: 'distance-q', still: 'rho-ns' },
      { title: 'Only the radius is given', beat: 'radius-pent', still: 'half-angle' },
      { title: 'The sine finds the side', beat: 'sine-q', still: 'times-2' },
      { title: 'The perimeter theorem', beat: 'substitute', still: 'theorem' },
      { title: 'Hexagon check, turtle’s walk', beat: 'hexagon', still: 'resolve' },
      { title: 'Doubling the sides', beat: 'doubling', still: 'doubling-q' },
      { title: 'Your turn: the greatest perimeter', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'distance-q', q: 'How far the turtle walked', opts: { d10: '10 cm', d50: '50 cm', d72: '72 cm' }, right: 'd50' },
      { beat: 'idea', q: 'The segment that finds s from r', opts: { apothem: 'The apothem from O to AB', diag: 'The diagonal from A to C', third: 'A third radius, OC' }, right: 'apothem' },
      { beat: 'sine-q', q: 'AG over OA in right △AOG', opts: { sin: 'The sine of ∠AOG', cos: 'The cosine of ∠AOG' }, right: 'sin' },
      { beat: 'doubling-q', q: 'The perimeter as the sides keep doubling', opts: { doubles: 'It doubles each time', equal: 'It grows by equal amounts', smaller: 'It grows by smaller and smaller amounts' }, right: 'smaller' },
      { beat: 'your-turn', q: 'Your turn: the greatest perimeter', opts: { a: '50 sides, radius 4', b: '200 sides, radius 4', c: '50 sides, radius 12' }, right: 'c', see: 'your-turn-why' },
    ],
  };
})();
