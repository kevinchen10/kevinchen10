// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's ABCD: the white outline
// with its equal sides ticked (AB = AD, CB = CD), diagonal AC in gray, then the teal △ABC and the lavender △ADC slide in
// from apart and meet at AC, as the two pieces do in the "adds up" step. On the right, bars like the lesson's: the two
// halves equal (part (a)), and the whole's bar the two end to end (part (b)). The bar labels fly into the key.
(function () {
  const teal = '#5CD0B3', lav = '#C08CE8', gray = '#888888', white = '#FFFFFF';
  const A = [24, 150], B = [140, 229], C = [256, 150], D = [140, 71];
  const pt = (p) => `${p[0]} ${p[1]}`;
  const tri = (p, q, r) => `M${pt(p)} L${pt(q)} L${pt(r)} Z`;
  // n tick marks across the middle of pq
  const ticks = (p, q, n) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], v = [-u[1], u[0]];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], f = (x) => +x.toFixed(1);
    let d = '';
    for (let k = 0; k < n; k++) {
      const s = (k - (n - 1) / 2) * 4.5, c = [m[0] + u[0] * s, m[1] + u[1] * s];
      d += `M${f(c[0] - v[0] * 6)} ${f(c[1] - v[1] * 6)} L${f(c[0] + v[0] * 6)} ${f(c[1] + v[1] * 6)}`;
    }
    return d;
  };
  const name = (s, x, y) => `<text data-a="names" x="${x}" y="${y}" text-anchor="middle" fill="${white}" style="font-size:16px">${s}</text>`;
  // the bars: labels at x = 288, bars from x = 360; a half is 50 long, the whole 100
  const X0 = 360, HALF = 50;
  const track = (y, len) => `<rect data-a="tracks" x="${X0}" y="${y - 6}" width="${len}" height="12" fill="none" stroke="${gray}" stroke-width="1"/>`;
  const bar = (a, y, x, len, color) => `<path data-a="${a}" pathLength="1" d="M${x} ${y} H${x + len}" stroke="${color}" stroke-width="12" fill="none"/>`;
  const label = (a, src, s, y, color) => `<text data-a="${a}" x="288" y="${y + 6}" fill="${color}" style="font-size:16px"><tspan data-fly-src="${src}">${s}</tspan></text>`;
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const nb = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const aABC = c('teal', 'α△ABC'), aADC = c('lav', 'α△ADC');
  window.LESSON_SUMMARY = {
    key: `${c('gray', '(a)')} ${nb(`${c('teal', '△ABC')} ≅ ${c('lav', '△ADC')}`)} ${nb(`⇒ ${aABC} = ${aADC}`)}<br>` +
      `${c('gray', '(b)')} ${nb(`<span data-fly="abcd">αABCD</span> = <span data-fly="abc">${aABC}</span> + <span data-fly="adc">${aADC}</span>`)}`,
    keep: [
      'A <i>polygonal region</i> is made of a finite number of triangular regions that don’t overlap, sharing only edges or corners. A hexagon cuts into 6 triangles from its center; a six-pointed star into 12.',
      'The Area Postulate gives every polygonal region a positive area, with two rules: (a) congruent triangles have regions of equal area; (b) a region cut into pieces that don’t overlap has the sum of their areas.',
      `In ABCD, AB = AD and CB = CD, so diagonal AC cuts it into congruent ${c('teal', '△ABC')} and ${c('lav', '△ADC')}. By (a) their areas are equal, and by (b) αABCD is their sum.`,
      `Part (a) runs one way only: ${c('gold', '△SUL')} and ${c('pink', '△TAN')} have equal areas, but TN = 8 is longer than every side of △SUL, so they are not congruent.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<g data-a="loM" data-from="0 26" data-to="0 0"><path data-a="lo" d="${tri(A, B, C)}" fill="${teal}" fill-opacity="0.35" stroke="none"/></g>
        <g data-a="upM" data-from="0 -26" data-to="0 0"><path data-a="up" d="${tri(A, D, C)}" fill="${lav}" fill-opacity="0.35" stroke="none"/></g>
        <path data-a="quad" pathLength="1" d="M${pt(A)} L${pt(B)} L${pt(C)} L${pt(D)} Z" stroke="${white}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        ${name('A', A[0] - 2, A[1] + 22)}${name('B', B[0], B[1] + 24)}${name('C', C[0] + 2, C[1] + 22)}${name('D', D[0], D[1] - 12)}
        <path data-a="ticks" d="${ticks(A, B, 1)}${ticks(A, D, 1)}${ticks(C, B, 2)}${ticks(C, D, 2)}" stroke="${white}" stroke-width="1.5" fill="none"/>
        <path data-a="ac" pathLength="1" d="M${pt(A)} L${pt(C)}" stroke="${gray}" stroke-width="2" fill="none"/>
        ${track(104, 2 * HALF + 4)}${track(144, 2 * HALF + 4)}${track(198, 2 * HALF + 4)}
        ${label('abcL', 'abc', 'α△ABC', 104, teal)}${label('adcL', 'adc', 'α△ADC', 144, lav)}${label('abcdL', 'abcd', 'αABCD', 198, white)}
        ${bar('barLo', 104, X0 + 2, HALF, teal)}${bar('barUp', 144, X0 + 2, HALF, lav)}
        ${bar('sumLo', 198, X0 + 2, HALF, teal)}${bar('sumUp', 198, X0 + 2 + HALF, HALF, lav)}
        <text data-a="eqL" x="${X0 + HALF + 16}" y="130" fill="${gray}" style="font-size:14px">equal</text>
        <text data-a="sumL" x="${X0 + HALF + 2}" y="228" text-anchor="middle" fill="${gray}" style="font-size:14px">the sum</text>`,
      steps: [['quad', 'draw', 0, 700], ['names', 'fade', 450, 300], ['ticks', 'pop', 750, 300], ['ac', 'draw', 900, 400],
        ['lo', 'fade', 1150, 300], ['up', 'fade', 1150, 300], ['loM', 'move', 1150, 750], ['upM', 'move', 1150, 750],
        ['tracks', 'fade', 1500, 300], ['abcL', 'fade', 1500, 300], ['adcL', 'fade', 1600, 300], ['abcdL', 'fade', 1700, 300],
        ['barLo', 'draw', 1750, 400], ['barUp', 'draw', 1850, 400], ['eqL', 'fade', 2150, 300],
        ['sumLo', 'draw', 2250, 350], ['sumUp', 'draw', 2550, 350], ['sumL', 'fade', 2750, 250]],
      end: 3000,
    },
    parts: [
      { title: 'How big is a state?', beat: 'map', still: 'map-size' },
      { title: 'Shapes cut into triangles', beat: 'triangle', still: 'regions' },
      { title: 'Congruent copies, equal areas', beat: 'area-idea', still: 'same-shape' },
      { title: 'Pieces add up, no overlaps', beat: 'adds-up' },
      { title: 'The Area Postulate', beat: 'postulate' },
      { title: 'Splitting ABCD at AC', beat: 'alpha', still: 'kite-sum' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Hawaii in triangles', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'your-turn', q: 'Equal areas: are △SUL and △TAN congruent?', opts: { yes: 'Yes: equal areas make them congruent', no: 'No, they are not congruent', angles: 'Can\'t tell without the angles' }, right: 'no', see: 'your-turn-why' },
    ],
  };
})();
