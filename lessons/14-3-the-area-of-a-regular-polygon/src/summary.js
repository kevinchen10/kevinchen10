// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the derivation's regular pentagon
// ABCDE in its gray circle: the gold radii cut it into five violet slices, slice AOB gets its base s and its altitude, the
// teal apothem h; the pink rim (the perimeter) gives α = ½ρh; the lavender half central angle and the cosine turn the
// radius r into the apothem, which gives α = Mr², and the turtle's pentagon comes out near 238 cm². "α", "ρ", "h" and "r"
// fly into the formula.
(function () {
  const C = [160, 150], R = 120;
  const at = (deg, r = R) => [+(C[0] + r * Math.cos(deg * Math.PI / 180)).toFixed(1), +(C[1] + r * Math.sin(deg * Math.PI / 180)).toFixed(1)];
  // screen angles (y down): D at the top, then clockwise C, B, A, E; side AB at the bottom, G its midpoint
  const P = { D: at(-90), C: at(-18), B: at(54), A: at(126), E: at(198) };
  const RING = ['D', 'C', 'B', 'A', 'E'];
  const G = [C[0], P.A[1]];
  const a0 = at(126, 26), a1 = at(90, 26);
  const name = (t, x, y, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="#FFFFFF" font-size="15">${t}</text>`;
  const slice = (i) => `<path data-a="sl${i}" d="M${C} L${P[RING[i]]} L${P[RING[(i + 1) % 5]]} Z" fill="#8C93F5" fill-opacity="0.25" stroke="none"/>`;
  const half = '<span class="s-frac"><span>1</span><span>2</span></span>';
  const al = '<span class="c-peri"><i>α</i></span>', rho = '<span class="c-pink"><i>ρ</i></span>', h = '<span class="c-teal"><i>h</i></span>', r = '<span class="c-gold"><i>r</i></span>';
  const it = (t, color) => `<tspan fill="${color}" font-style="italic">${t}</tspan>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="alpha">${al}</span> = ${half}<span data-fly="rho">${rho}</span><span data-fly="h">${h}</span> = <i>M</i><span data-fly="r">${r}</span><sup>2</sup>`,
    keep: [
      `Radii from the center cut a regular polygon into <i>n</i> congruent slices. Each slice has base <i>s</i> and altitude the <span class="c-teal">apothem</span> ${h}, so ${al} = <i>n</i> · ½<i>s</i>${h} = ½${rho}${h}: half the <span class="c-pink">perimeter</span> times the apothem.`,
      `In right triangle AOG the cosine of <span class="c-lav">180°/<i>n</i></span> turns the <span class="c-gold">radius</span> into the apothem: ${h} = ${r} cos <span class="c-lav">180°/<i>n</i></span>. With ${rho} and ${h} in terms of ${r}, ${al} = <i>M</i>${r}², where <i>M</i> = <i>n</i> sin <span class="c-lav">180°/<i>n</i></span> cos <span class="c-lav">180°/<i>n</i></span> depends only on <i>n</i>.`,
      `The turtle’s pentagon with radius 10 cm: <i>M</i> = 5 sin 36° cos 36°, so ${al} ≈ 500(0.588)(0.809) ≈ 238 cm². A square with side 6 has radius 3√2 and <i>M</i> = 2, so ${al} = 2 · 18 = 36, just as 6² says.`,
      `Polygons with the same number of sides have the same <i>M</i>. The small hexagon in the window has radius ${r} cos 30°, so it lets in (cos 30°)² = ¾ of the light.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="circ" pathLength="1" d="M${C[0]} ${C[1] - R} A${R} ${R} 0 1 1 ${C[0]} ${C[1] + R} A${R} ${R} 0 1 1 ${C[0]} ${C[1] - R}" stroke="#888888" stroke-width="1.5" fill="none"/>
        ${[0, 1, 2, 3, 4].map(slice).join('')}
        <path data-a="aob" d="M${C} L${P.B} L${P.A} Z" fill="#8C93F5" fill-opacity="0.3" stroke="none"/>
        <path data-a="pent" pathLength="1" d="M${P.D} L${P.C} L${P.B} L${P.A} L${P.E} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        ${RING.map((n) => `<path data-a="rad" pathLength="1" d="M${C} L${P[n]}" stroke="#F0AC5F" stroke-width="2.5" stroke-linecap="round" fill="none"/>`).join('')}
        <path data-a="rim" pathLength="1" d="M${P.D} L${P.C} L${P.B} L${P.A} L${P.E} Z" stroke="#EE8FC6" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
        <path data-a="apo" pathLength="1" d="M${C} L${G}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${G[0]} ${G[1] - 10} H${G[0] + 10} V${G[1]}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <path data-a="ang" pathLength="1" d="M${a0} A26 26 0 0 0 ${a1}" stroke="#C08CE8" stroke-width="2.5" fill="none"/>
        ${Object.values(P).map((p) => `<circle data-a="dots" cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#FFFFFF"/>`).join('')}
        <g data-a="names">${name('D', P.D[0], P.D[1] - 10, 'middle')}${name('C', P.C[0] + 11, P.C[1] + 2, 'start')}${name('B', P.B[0] + 8, P.B[1] + 17, 'start')}${name('A', P.A[0] - 8, P.A[1] + 17, 'end')}${name('E', P.E[0] - 11, P.E[1] + 2, 'end')}</g>
        <circle data-a="O" cx="${C[0]}" cy="${C[1]}" r="4.5" fill="#FFFFFF"/>
        <text data-a="O" x="${C[0] + 9}" y="${C[1] - 8}" fill="#FFFFFF" font-size="15">O</text>
        <circle data-a="G" cx="${G[0]}" cy="${G[1]}" r="3.5" fill="#FFFFFF"/>
        <text data-a="G" x="${G[0] - 7}" y="${G[1] - 8}" text-anchor="end" fill="#FFFFFF" font-size="14">G</text>
        <text data-a="sL" x="${G[0]}" y="${G[1] + 18}" text-anchor="middle" fill="#FFFFFF" font-size="15" font-style="italic">s</text>
        <text data-a="hL" x="${G[0] + 9}" y="${(C[1] + G[1]) / 2 + 12}" fill="#5CD0B3" font-size="18" font-style="italic"><tspan data-fly-src="h">h</tspan></text>
        <text data-a="rL" x="${(C[0] + P.A[0]) / 2 - 10}" y="${(C[1] + P.A[1]) / 2 - 2}" text-anchor="end" fill="#F0AC5F" font-size="18" font-style="italic"><tspan data-fly-src="r">r</tspan></text>
        <text data-a="halfF" x="388" y="96" text-anchor="middle" fill="#FFFFFF" font-size="21"><tspan fill="#8C93F5" font-style="italic" data-fly-src="alpha">α</tspan> = ½<tspan fill="#EE8FC6" font-style="italic" data-fly-src="rho">ρ</tspan>${it('h', '#5CD0B3')}</text>
        <text data-a="cosF" x="388" y="136" text-anchor="middle" fill="#FFFFFF" font-size="15">${it('h', '#5CD0B3')} = ${it('r', '#F0AC5F')} cos <tspan fill="#C08CE8">180°/<tspan font-style="italic">n</tspan></tspan></text>
        <text data-a="mrF" x="388" y="178" text-anchor="middle" fill="#FFFFFF" font-size="21">${it('α', '#8C93F5')} = <tspan font-style="italic">M</tspan>${it('r', '#F0AC5F')}²</text>
        <text data-a="ex" x="388" y="230" text-anchor="middle" fill="#888888" font-size="14">5 sides, radius 10 cm:</text>
        <text data-a="ex" x="388" y="252" text-anchor="middle" fill="#888888" font-size="14"><tspan fill="#8C93F5">α</tspan> ≈ 238 cm²</text>`,
      steps: [['circ', 'draw', 0, 500], ['pent', 'draw', 150, 550], ['dots', 'pop', 550, 250], ['names', 'fade', 620, 250], ['O', 'pop', 750, 250],
        ['rad', 'draw', 850, 350], ['sl0', 'fade', 1000, 250], ['sl1', 'fade', 1100, 250], ['sl2', 'fade', 1200, 250], ['sl3', 'fade', 1300, 250], ['sl4', 'fade', 1400, 250],
        ['aob', 'fade', 1550, 250], ['sL', 'fade', 1550, 250], ['apo', 'draw', 1600, 300], ['sq', 'fade', 1850, 200], ['G', 'pop', 1850, 200], ['hL', 'fade', 1900, 250],
        ['rim', 'draw', 2000, 450], ['halfF', 'fade', 2300, 300], ['ang', 'draw', 2450, 250], ['rL', 'fade', 2450, 250], ['cosF', 'fade', 2550, 250],
        ['mrF', 'fade', 2650, 300], ['ex', 'fade', 2750, 250]],
      end: 3000,
    },
    parts: [
      { title: 'A map on twenty triangles', beat: 'map', still: 'map-a' },
      { title: 'Guess the pentagon’s area', beat: 'known', still: 'pent-q' },
      { title: 'Five slices from the center', beat: 'idea', still: 'slices' },
      { title: 'Half the perimeter times the apothem', beat: 'one-slice', still: 'rho-h' },
      { title: 'The cosine gives the apothem', beat: 'need-r', still: 'h-r' },
      { title: 'Every polygon: α = Mr²', beat: 'substitute', still: 'theorem' },
      { title: 'Doubling the sides', beat: 'doubling-q' },
      { title: 'Your turn: the hexagon window', beat: 'window', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'idea', q: 'How to cut the pentagon', opts: { center: 'Radii from the center to every corner', corner: 'Diagonals from one corner', strips: 'Straight strips across it' }, right: 'center', see: 'slices' },
      { beat: 'h-q', q: 'h over r in right △AOG', opts: { cos: 'The cosine of ∠AOG', sin: 'The sine of ∠AOG' }, right: 'cos' },
      { beat: 'doubling-q', q: 'The area as the sides keep doubling', opts: { doubles: 'It doubles each time', equal: 'It grows by equal amounts', smaller: 'It grows by smaller and smaller amounts' }, right: 'smaller' },
      { beat: 'your-turn', q: 'Your turn: the small hexagon’s light', opts: { half: '½ as much', twothirds: '⅔ as much', threeq: '¾ as much' }, right: 'threeq', see: 'your-turn-ratio' },
    ],
  };
})();
