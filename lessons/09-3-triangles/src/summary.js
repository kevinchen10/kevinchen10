// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's △ABC (base AC = 7 gold,
// altitude BD = 4.5 pink, 42 px to a unit): the triangle, its base, the altitude dropping to D, the two right triangles it
// makes (teal and lavender), then the dashed rectangle each one is half of, and α = ½ · 7 · 4.5 = 15.75. "α", "b" and "h"
// fly into the formula.
(function () {
  const A = [90, 250], C = [384, 250], B = [203, 61], D = [203, 250], TL = [A[0], B[1]], TR = [C[0], B[1]], grid = [];
  for (let x = 20; x <= 450; x += 21) grid.push(`M${x} 14 V290`);
  for (let y = 19; y <= 290; y += 21) grid.push(`M20 ${y} H450`);
  const fly = (name, cls, v) => `<span data-fly="${name}"><span class="${cls}"><i>${v}</i></span></span>`;
  const P = (p) => p.join(' ');
  const tri = (pts, fill, op, a) => `<path data-a="${a}" d="M${pts.map(P).join(' L')} Z" fill="${fill}" fill-opacity="${op}" stroke="none"/>`;
  const strip = {
    inside: '<path d="M4 36 L22 6 L58 36 Z" stroke-width="1.8"/><path d="M4 36 H58" stroke="#F0AC5F"/><path d="M22 6 V36" stroke="#EE8FC6"/>',
    side: '<path d="M12 6 L12 36 L56 36 Z" stroke-width="1.8"/><path d="M12 36 H56" stroke="#F0AC5F"/><path d="M12 6 V36" stroke="#EE8FC6"/>',
    outside: '<path d="M2 36 L58 6 L38 36 Z" stroke-width="1.8"/><path d="M2 36 H38" stroke="#F0AC5F"/><path d="M40 36 H56" stroke="#888888" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M58 6 V36" stroke="#EE8FC6"/>',
  };
  window.LESSON_SUMMARY = {
    key: `${fly('a', 'c-teal', 'α')} = <span class="s-frac"><span>1</span><span>2</span></span> ${fly('b', 'c-gold', 'b')} ${fly('h', 'c-pink', 'h')}`,
    keep: [
      'A right triangle is half of the rectangle built on its legs, so its area is half the two legs multiplied. That is why the mainsail needs only two edges: <span class="c-teal">α</span> = ½ · <span class="c-pink">mast</span> · <span class="c-gold">boom</span>.',
      'Any triangle: the <span class="c-pink">altitude</span> to a <span class="c-gold">base</span> splits it into two right triangles, and their areas add up to <span class="c-teal">α</span> = ½ <span class="c-gold">b</span> <span class="c-pink">h</span>. Any side can be the base, and the rule holds whether the altitude lies inside, along a side or outside.',
      'Same base and same altitude give the same area: sliding B along a line parallel to AC kept the area at <span class="c-teal">15.75</span>. The 5, 5, 6 and 5, 5, 8 cm triangles tie at <span class="c-teal">12</span> square centimeters, and 5, 5, 10 lies flat with area 0.',
      'A rhombus’s diagonals are perpendicular, so its area is half of the diagonals multiplied: GERA, with <span class="c-gold">EA = 4</span> and <span class="c-pink">GR = 7</span>, has area ½ · 4 · 7 = <span class="c-teal">14</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${tri([A, TL, B], '#5CD0B3', 0.12, 'ghost')}${tri([B, TR, C], '#C08CE8', 0.12, 'ghost')}
        ${tri([A, D, B], '#5CD0B3', 0.35, 'p1')}${tri([B, D, C], '#C08CE8', 0.35, 'p2')}
        <path data-a="rect" d="M${P(A)} L${P(TL)} L${P(TR)} L${P(C)} M${P(B)} L${P(D)}" stroke="#888888" stroke-width="1.5" stroke-dasharray="5 5" fill="none"/>
        <path data-a="tri" pathLength="1" d="M${P(A)} L${P(B)} L${P(C)} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="base" pathLength="1" d="M${P(A)} L${P(C)}" stroke="#F0AC5F" stroke-width="4.5" stroke-linecap="round" fill="none"/>
        <path data-a="alt" pathLength="1" d="M${P(B)} L${P(D)}" stroke="#EE8FC6" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${D[0]} ${D[1] - 13} H${D[0] + 13} V${D[1]}" stroke="#EE8FC6" stroke-width="1.5" fill="none"/>
        <text data-a="bL" x="${(A[0] + C[0]) / 2}" y="${A[1] + 28}" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="b" font-style="italic">b</tspan> = 7</text>
        <text data-a="hL" x="${D[0] + 10}" y="170" fill="#EE8FC6"><tspan data-fly-src="h" font-style="italic">h</tspan> = 4.5</text>
        <text data-a="aL" x="${C[0]}" y="${B[1] - 18}" text-anchor="end" font-size="17" fill="#5CD0B3"><tspan data-fly-src="a" font-style="italic">α</tspan> = ½ · <tspan fill="#F0AC5F">7</tspan> · <tspan fill="#EE8FC6">4.5</tspan> = 15.75</text>`,
      steps: [['grid', 'fade', 0, 500], ['tri', 'draw', 100, 700], ['base', 'draw', 650, 450], ['bL', 'fade', 950, 300],
        ['alt', 'draw', 1050, 450], ['sq', 'fade', 1400, 200], ['hL', 'fade', 1450, 300], ['p1', 'fade', 1650, 350], ['p2', 'fade', 1850, 350],
        ['rect', 'fade', 2100, 400], ['ghost', 'fade', 2100, 450], ['aL', 'fade', 2450, 400]],
      end: 2900,
    },
    strip: [
      { svg: strip.inside, value: 'inside', label: 'the altitude falls inside', beat: 'split' },
      { svg: strip.side, value: 'a side', label: 'a right triangle’s leg', beat: 'right-tri' },
      { svg: strip.outside, value: 'outside', label: 'past an obtuse angle', beat: 'outside-guess' },
    ],
    parts: [
      { title: 'How few edges for a sail?', beat: 'yacht', still: 'right-angle' },
      { title: 'Half of a rectangle', beat: 'right-tri', still: 'halves' },
      { title: 'Where the altitude falls', beat: 'not-right', still: 'three-cases' },
      { title: 'Half of base times altitude', beat: 'split', still: 'area-thm' },
      { title: 'Slide B, same area', beat: 'live-base', still: 'corollary' },
      { title: 'A rhombus: half the diagonals', beat: 'rhombus', still: 'rhombus-num' },
      { title: 'Your turn: 5, 5 and 6, 8 or 10', beat: 'your-turn', still: 'your-turn-tie' },
      { title: 'Back to the sail', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'sail-guess', q: 'Edges needed for the mainsail’s area', opts: { one: '1 edge', two: '2 edges', three: 'All 3 edges' }, right: 'two', see: 'resolve' },
      { beat: 'idea-guess', q: '△ABC and its turned copy make…', opts: { rect: 'A rectangle', bigger: 'A bigger triangle', trap: 'A trapezoid' }, right: 'rect' },
      { beat: 'outside-guess', q: 'Where the altitude from B lands', opts: { inside: 'Inside AC', outside: 'Past C, on line AC', 'at-c': 'Exactly at C' }, right: 'outside' },
      { beat: 'your-turn', q: 'Your turn: the largest area', opts: { t6: '5, 5, 6', t8: '5, 5, 8', t10: '5, 5, 10', tie: 'Two of them tie' }, right: 'tie', see: 'your-turn-tie' },
    ],
  };
})();
