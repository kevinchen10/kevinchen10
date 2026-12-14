// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the drag from the lesson at k = 3: pink △DEF
// first, then gold △ABC grown 3 times from the shared corner A, D (110 px to DE), then the 8 gray copies that fill it with △DEF
// (9 in all), then the readout: r = 3, the perimeters' ratio 3 (periwinkle ρ) and the areas' ratio 9 (teal α). "r", "ρ" and "α"
// fly into the two formulas.
(function () {
  const O = [30, 262], e = [110, 0], f = [76.4, -54.5];
  const P = (i, j) => [+(O[0] + i * e[0] + j * f[0]).toFixed(1), +(O[1] + i * e[1] + j * f[1]).toFixed(1)];
  const tri = (p, q, r) => `M${p} L${q} L${r} Z`;
  const A = P(0, 0), E = P(1, 0), F = P(0, 1), B = P(3, 0), C = P(0, 3);
  // the 9 copies of △DEF in △ABC: 6 pointing up, 3 pointing down; the first up one is △DEF itself. They pop in row by row
  // from the bottom, left to right, as [row, along, path].
  const cells = [];
  for (let i = 0; i <= 2; i++) for (let j = 0; i + j <= 2; j++) if (i || j) cells.push([j, 2 * i, tri(P(i, j), P(i + 1, j), P(i, j + 1))]);
  for (let i = 0; i <= 1; i++) for (let j = 0; i + j <= 1; j++) cells.push([j, 2 * i + 1, tri(P(i + 1, j), P(i, j + 1), P(i + 1, j + 1))]);
  const tiles = cells.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((c) => c[2]);
  const grid = [];
  for (let x = 10; x <= 460; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M10 ${y} H460`);
  const lav = (s) => `<span class="c-lav">${s}</span>`, peri = (s) => `<span class="c-peri">${s}</span>`, teal = (s) => `<span class="c-teal">${s}</span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const r = `<span data-fly="r">${lav('<i>r</i>')}</span>`;
  const frac = (top, bot) => `<span class="s-frac"><span>${top}</span><span>${bot}</span></span>`;
  const rho = (sub, fly) => `${fly ? `<span data-fly="rho">${peri('<i>ρ</i>')}</span>` : peri('<i>ρ</i>')}${peri(`<sub>${sub}</sub>`)}`;
  const alpha = (sub, fly) => `${fly ? `<span data-fly="alpha">${teal('<i>α</i>')}</span>` : teal('<i>α</i>')}${teal(`<sub>${sub}</sub>`)}`;
  window.LESSON_SUMMARY = {
    key: `${nw(`${frac(rho('big', true), rho('small'))} = ${r}`)}<span class="c-gray" style="margin:0 .6em">and</span>${nw(`${frac(alpha('big', true), alpha('small'))} = ${lav('<i>r</i>')}<sup>2</sup>`)}`,
    keep: [
      'When similar polygons have sides in ratio <span class="c-lav"><i>r</i></span>, their <span class="c-peri">perimeters</span> are in ratio <span class="c-lav"><i>r</i></span> too. The baseball diamond’s sides are <span class="c-lav">1.5</span> times softball’s, and so is its run around the bases: <span class="c-peri">360</span> feet against <span class="c-peri">240</span>.',
      'Their <span class="c-teal">areas</span> are in ratio <span class="c-lav"><i>r</i></span>², because an area grows both across and up. The diamonds’ areas, <span class="c-teal">8,100</span> and <span class="c-teal">3,600</span> square feet, are in ratio <span class="c-lav">1.5</span>² = 2.25, not 1.5.',
      'A trapezoid with perimeter <span class="c-peri">46</span> and area <span class="c-teal">108</span>, grown <span class="c-lav">2.5</span> times, has perimeter <span class="c-lav">2.5</span> · 46 = <span class="c-peri">115</span> and area <span class="c-lav">2.5</span>² · 108 = <span class="c-teal">675</span>, not 270.',
      'Any similar shapes on the sides of a 3-4-5 right triangle have areas in ratio 9 : 16 : 25, so the two smaller areas add up to the biggest, just as squares do.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="abcFill" d="${tri(A, B, C)}" fill="#5CD0B3" fill-opacity="0.1" stroke="none"/>
        <path data-a="defFill" d="${tri(A, E, F)}" fill="#5CD0B3" fill-opacity="0.22" stroke="none"/>
        ${tiles.map((d, k) => `<path data-a="t${k}" d="${d}" stroke="#888888" stroke-width="1.5" stroke-linejoin="round" fill="#5CD0B3" fill-opacity="0.08"/>`).join('')}
        <path data-a="abc" pathLength="1" d="${tri(A, B, C)}" stroke="#F0AC5F" stroke-width="3" stroke-linejoin="round" fill="none"/>
        <path data-a="def" pathLength="1" d="${tri(A, E, F)}" stroke="#EE8FC6" stroke-width="3" stroke-linejoin="round" fill="none"/>
        <g data-a="namesS" fill="#FFFFFF" font-size="15" font-style="italic" text-anchor="middle"><text x="${A[0] + 4}" y="${A[1] + 22}">A, D</text>
          <text x="${E[0]}" y="${E[1] + 22}">E</text><text x="${F[0] - 14}" y="${F[1] - 8}">F</text></g>
        <g data-a="namesB" fill="#FFFFFF" font-size="15" font-style="italic" text-anchor="middle"><text x="${B[0]}" y="${B[1] + 22}">B</text>
          <text x="${C[0]}" y="${C[1] - 12}">C</text></g>
        <text data-a="rL" x="322" y="62" fill="#FFFFFF"><tspan fill="#C08CE8" font-style="italic" data-fly-src="r">r</tspan> = 3</text>
        <text data-a="pL" x="322" y="94" fill="#FFFFFF"><tspan fill="#8C93F5" font-style="italic" data-fly-src="rho">ρ</tspan> ratio = 3</text>
        <text data-a="aL" x="322" y="126" fill="#FFFFFF"><tspan fill="#5CD0B3" font-style="italic" data-fly-src="alpha">α</tspan> ratio = 9</text>`,
      steps: [['grid', 'fade', 0, 500], ['def', 'draw', 150, 500], ['defFill', 'fade', 450, 300], ['namesS', 'fade', 550, 250],
        ['abc', 'draw', 850, 700], ['abcFill', 'fade', 1350, 300], ['namesB', 'fade', 1400, 250], ['rL', 'fade', 1500, 300],
        ...tiles.map((d, k) => [`t${k}`, 'pop', 1650 + k * 90, 280]),
        ['pL', 'fade', 2400, 300], ['aL', 'fade', 2650, 300]],
      end: 2950,
    },
    parts: [
      { title: 'Two diamonds, 90 and 60 feet', beat: 'diamonds', still: 'run' },
      { title: 'Grow a triangle k times', beat: 'scale-setup', still: 'scale-explore' },
      { title: 'Why perimeters go with r', beat: 'perim-setup', still: 'perim-sub' },
      { title: 'Why areas go with r²', beat: 'area-theorem', still: 'area-sq' },
      { title: 'Your turn: the big trapezoid', beat: 'trap', still: 'your-turn-up' },
      { title: 'Similar shapes on a right triangle', beat: 'pythagoras-squares', still: 'pythagoras-why' },
      { title: 'The diamonds: 2.25 times the area', beat: 'resolve', still: 'resolve-square' },
    ],
    guesses: [
      { beat: 'area-guess', q: 'Baseball diamond’s area vs softball’s', opts: { a15: '1.5 times', a225: '2.25 times', a3: '3 times' }, right: 'a225', see: 'resolve-square' },
      { beat: 'area-idea', q: 'How altitude CG compares with FH', opts: { same: 'Ratio r', eq: 'They\'re equal', sq: 'Ratio r²' }, right: 'same' },
      { beat: 'your-turn', q: 'Your turn: the big trapezoid’s area', opts: { a270: '270', a675: '675', a115: '115' }, right: 'a675', see: 'your-turn-why' },
      { beat: 'pythagoras-guess', q: 'Equilateral triangles: do the areas add up?', opts: { yes: 'Yes', no: 'No', sq: 'Only squares do that' }, right: 'yes', see: 'pythagoras-why' },
    ],
  };
})();
