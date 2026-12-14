// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's trapezoid proof, 40 px to a
// unit: ABCD with base AD = b = 8 (gold), top base BC = a = 3 (lavender), altitude BE = h = 3.5 (pink); diagonal BD cuts it
// into △ABD (teal) and △CDB (lavender), BC is extended to F and DF = BE (pink) is the second triangle's altitude, then
// α = ½ · 3.5 · (3 + 8) = 19.25. "a", "b" and "h" fly into the trapezoid formula.
(function () {
  const X = (x) => 230 + 40 * x, Y = (y) => 225 - 40 * (y + 2);
  const pt = (p) => [X(p[0]), Y(p[1])];
  const A = pt([-4, -2]), D = pt([4, -2]), B = pt([-2, 1.5]), C = pt([1, 1.5]), E = pt([-2, -2]), F = pt([4, 1.5]);
  const P = (p) => p.join(' '), grid = [];
  for (let x = 30; x <= 450; x += 20) grid.push(`M${x} 15 V285`);
  for (let y = 25; y <= 285; y += 20) grid.push(`M30 ${y} H450`);
  const fly = (name, cls, v) => `<span data-fly="${name}"><span class="${cls}"><i>${v}</i></span></span>`;
  const tri = (pts, fill, a) => `<path data-a="${a}" d="M${pts.map(P).join(' L')} Z" fill="${fill}" fill-opacity="0.35" stroke="none"/>`;
  const shape = {
    tri: '<path d="M4 36 L22 6 L58 36 Z" stroke-width="1.8"/><path d="M4 36 H58" stroke="#F0AC5F"/>',
    trap: '<path d="M4 36 L16 8 L36 8 L58 36 Z" stroke-width="1.8"/><path d="M4 36 H58" stroke="#F0AC5F"/><path d="M16 8 H36" stroke="#C08CE8"/>',
    para: '<path d="M2 36 L16 8 L60 8 L46 36 Z" stroke-width="1.8"/><path d="M2 36 H46" stroke="#F0AC5F"/><path d="M16 8 H60" stroke="#C08CE8"/>',
  };
  window.LESSON_SUMMARY = {
    key: `<span class="c-teal"><i>α</i></span>▱ = <span class="c-gold"><i>b</i></span> <span class="c-pink"><i>h</i></span><span class="c-gray" style="margin:0 .6em">and</span><span class="c-teal"><i>α</i></span> = <span class="s-frac"><span>1</span><span>2</span></span> ${fly('h', 'c-pink', 'h')} (${fly('a', 'c-lav', 'a')} + ${fly('b', 'c-gold', 'b')})`,
    keep: [
      'A parallelogram’s area is a <span class="c-gold">base</span> times the <span class="c-pink">altitude</span> drawn to it. Diagonal BD cuts ▱ABCD into two congruent triangles, each ½\u00a0·\u00a0<span class="c-gold">AD</span>\u00a0·\u00a0<span class="c-pink">BE</span>, so with <span class="c-gold">AD\u00a0=\u00a06</span> and <span class="c-pink">BE\u00a0=\u00a03.5</span> its area is <span class="c-teal">21</span>.',
      'A trapezoid’s two triangles aren’t congruent, so add them: ½\u00a0<span class="c-pink">h</span>\u00a0<span class="c-gold">b</span> + ½\u00a0<span class="c-pink">h</span>\u00a0<span class="c-lav">a</span> = ½\u00a0<span class="c-pink">h</span>(<span class="c-lav">a</span>\u00a0+\u00a0<span class="c-gold">b</span>). With <span class="c-gold">b\u00a0=\u00a08</span>, <span class="c-lav">a\u00a0=\u00a03</span> and <span class="c-pink">h\u00a0=\u00a03.5</span> that is <span class="c-teal">19.25</span>. Set <span class="c-lav">a</span>\u00a0=\u00a00 for a triangle, <span class="c-lav">a</span>\u00a0=\u00a0<span class="c-gold">b</span> for a parallelogram.',
      'Leaning keeps the area, not the perimeter: sliding B kept ▱ABCD at <span class="c-teal">21</span> while <span class="c-peri">ρ</span> grew from 19. ▱RAVE and ▱HOLS share <span class="c-peri">ρ\u00a0=\u00a020</span> but have areas <span class="c-teal">18</span> and <span class="c-teal">14</span>.',
      'That is why the two fish are the same size: each slanted cell keeps its rectangle’s <span class="c-gold">base</span> 1.5 and <span class="c-pink">altitude</span> 1.2, so its area.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${tri([A, B, D], '#5CD0B3', 'p1')}${tri([C, D, B], '#C08CE8', 'p2')}
        <path data-a="ext" d="M${P(C)} L${P(F)}" stroke="#888888" stroke-width="1.5" stroke-dasharray="5 5" fill="none"/>
        <path data-a="diag" pathLength="1" d="M${P(B)} L${P(D)}" stroke="#888888" stroke-width="1.8" fill="none"/>
        <path data-a="trap" pathLength="1" d="M${P(A)} L${P(B)} L${P(C)} L${P(D)} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="base" pathLength="1" d="M${P(A)} L${P(D)}" stroke="#F0AC5F" stroke-width="4.5" stroke-linecap="round" fill="none"/>
        <path data-a="top" pathLength="1" d="M${P(B)} L${P(C)}" stroke="#C08CE8" stroke-width="4.5" stroke-linecap="round" fill="none"/>
        <path data-a="alt" pathLength="1" d="M${P(B)} L${P(E)}" stroke="#EE8FC6" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${E[0]} ${E[1] - 12} H${E[0] + 12} V${E[1]}" stroke="#EE8FC6" stroke-width="1.5" fill="none"/>
        <path data-a="df" pathLength="1" d="M${P(D)} L${P(F)}" stroke="#EE8FC6" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="sq2" d="M${F[0] - 12} ${F[1]} V${F[1] + 12} H${F[0]}" stroke="#EE8FC6" stroke-width="1.5" fill="none"/>
        <text data-a="bL" x="${(A[0] + D[0]) / 2}" y="${A[1] + 28}" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="b" font-style="italic">b</tspan> = 8</text>
        <text data-a="aL" x="${(B[0] + C[0]) / 2}" y="${B[1] - 12}" text-anchor="middle" fill="#C08CE8"><tspan data-fly-src="a" font-style="italic">a</tspan> = 3</text>
        <text data-a="hL" x="${B[0] + 10}" y="${(B[1] + E[1]) / 2 + 5}" fill="#EE8FC6"><tspan data-fly-src="h" font-style="italic">h</tspan> = 3.5</text>
        <text data-a="hL2" x="${D[0] + 10}" y="${(D[1] + F[1]) / 2 + 5}" fill="#EE8FC6"><tspan font-style="italic">h</tspan></text>
        <text data-a="aF" x="235" y="38" text-anchor="middle" font-size="17" fill="#5CD0B3"><tspan font-style="italic">α</tspan> = ½ · <tspan fill="#EE8FC6">3.5</tspan> · (<tspan fill="#C08CE8">3</tspan> + <tspan fill="#F0AC5F">8</tspan>) = 19.25</text>`,
      steps: [['grid', 'fade', 0, 500], ['trap', 'draw', 100, 700], ['base', 'draw', 650, 450], ['bL', 'fade', 950, 300],
        ['top', 'draw', 1000, 300], ['aL', 'fade', 1200, 300], ['alt', 'draw', 1300, 400], ['sq', 'fade', 1600, 200], ['hL', 'fade', 1650, 300],
        ['diag', 'draw', 1800, 400], ['p1', 'fade', 2000, 350], ['p2', 'fade', 2150, 350],
        ['ext', 'fade', 2250, 300], ['df', 'draw', 2350, 350], ['sq2', 'fade', 2600, 200], ['hL2', 'fade', 2600, 250], ['aF', 'fade', 2550, 400]],
      end: 3000,
    },
    strip: [
      { svg: shape.tri, value: 'a = 0', label: 'a triangle: ½ h b', beat: 'trap-tri' },
      { svg: shape.trap, value: 'a < b', label: 'a trapezoid: ½ h(a + b)', beat: 'trap-thm' },
      { svg: shape.para, value: 'a = b', label: 'a parallelogram: h b', beat: 'trap-para' },
    ],
    parts: [
      { title: 'Two fish on a grid', beat: 'nature', still: 'fish2' },
      { title: 'Altitudes between parallel lines', beat: 'para', still: 'same-height' },
      { title: 'Base times altitude', beat: 'para-guess', still: 'para-thm' },
      { title: 'Lean it: same area, more perimeter', beat: 'shear-drag', still: 'perim-guess' },
      { title: 'Half the altitude times both bases', beat: 'trapezoid', still: 'trap-thm' },
      { title: 'One formula, three shapes', beat: 'trap-morph', still: 'trap-para' },
      { title: 'Your turn: same perimeter, same area?', beat: 'your-turn' },
      { title: 'Back to the fish', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'size-guess', q: 'How the two fish compare in size', opts: { first: 'The first is bigger', slanted: 'The slanted one is bigger', same: 'They’re the same size' }, right: 'same', see: 'resolve' },
      { beat: 'para-guess', q: 'Area of ▱ABCD', opts: { ab: 'AB · AD', adbe: 'AD · BE', half: '½ · AD · BE' }, right: 'adbe', see: 'cancel' },
      { beat: 'perim-guess', q: 'Leaning ▱ABCD: its perimeter', opts: { same: 'It stays the same', grows: 'It grows', shrinks: 'It shrinks' }, right: 'grows' },
      { beat: 'trap-guess', q: 'Area of trapezoid ABCD', opts: { ah: 'a · h', bh: 'b · h', half: '½ · h(a + b)', full: 'h(a + b)' }, right: 'half', see: 'trap-letters' },
      { beat: 'your-turn', q: 'Equal perimeters: must areas be equal?', opts: { yes: 'Yes, always', no: 'No, not always', rect: 'Only for rectangles' }, right: 'no', see: 'your-turn-why' },
    ],
  };
})();
