// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's circle with its
// inscribed polygons: a white circle, a regular hexagon and then a 12-gon inside it (vertex up, as the lesson draws them),
// the pink rim they close in on (the circumference c), the gold radius r, and the violet disk (the area α). On the right
// the two theorems, c ÷ d = π, and the radius-3 circle's exact answers. "c" and "r" fly from the figure, "α" from its
// formula, into the key.
(function () {
  const C = [150, 152], R = 118;
  const pt = (deg, r = R) => [+(C[0] + r * Math.cos(deg * Math.PI / 180)).toFixed(1), +(C[1] - r * Math.sin(deg * Math.PI / 180)).toFixed(1)];
  const ngon = (n) => 'M' + Array.from({ length: n }, (_, i) => pt(90 + 360 * i / n).join(' ')).join(' L') + ' Z';
  const ring = `M${C[0]} ${C[1] - R} A${R} ${R} 0 1 0 ${C[0]} ${C[1] + R} A${R} ${R} 0 1 0 ${C[0]} ${C[1] - R}`;
  const grid = [];
  for (let x = 15; x <= 460; x += 20) grid.push(`M${x} 6 V294`);
  for (let y = 12; y <= 292; y += 20) grid.push(`M10 ${y} H460`);
  const it = (t, color) => `<tspan fill="${color}" font-style="italic">${t}</tspan>`;
  const PINK = '#EE8FC6', GOLD = '#F0AC5F', PERI = '#8C93F5';
  const c = '<span class="c-pink"><i>c</i></span>', r = '<span class="c-gold"><i>r</i></span>', d = '<span class="c-gold"><i>d</i></span>';
  const al = '<span class="c-peri"><i>α</i></span>';
  const cl = pt(42, R + 16);
  window.LESSON_SUMMARY = {
    key: `<span style="white-space:nowrap"><span data-fly="c">${c}</span> = 2π<span data-fly="r">${r}</span></span> <span class="c-gray">and</span> <span style="white-space:nowrap"><span data-fly="alpha">${al}</span> = π${r}<sup>2</sup></span>`,
    keep: [
      `The <span class="c-pink">circumference</span> of a circle is the limit of the perimeters of its inscribed regular polygons, and its <span class="c-peri">area</span> is the limit of their areas. As the sides go 3, 6, 12, 24, … 10000, both <i>N</i> and <i>M</i> close in on π ≈ 3.1415926536.`,
      `Circumference Theorem: ${c} = 2π${r}. A diameter is two radii, so ${c} ÷ ${d} = π for every circle. The earth, 93 million miles from the sun, travels about 2π(93 million) ≈ 584 million miles a year.`,
      `Circle Area Theorem: ${al} = π${r}². For radius 3, ${c} = 6π and ${al} = 9π: square the radius first, and leave π as a symbol to keep the answer exact.`,
      `Areas of circles compare like the squares of their radii. Radii 6 and 8 give circumferences in the ratio 3 : 4 but areas in the ratio 9 : 16.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <circle data-a="disk" cx="${C[0]}" cy="${C[1]}" r="${R}" fill="${PERI}" fill-opacity="0.38" stroke="none"/>
        <path data-a="circ" pathLength="1" d="${ring}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <path data-a="hex" pathLength="1" d="${ngon(6)}" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="miter" fill="none"/>
        <path data-a="dodec" pathLength="1" d="${ngon(12)}" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="miter" fill="none"/>
        <text data-a="nL" x="${C[0]}" y="${C[1] + R + 22}" text-anchor="middle" fill="#888888" font-size="13">6 sides, 12 sides, …</text>
        <path data-a="rim" pathLength="1" d="${ring}" stroke="${PINK}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="cL" x="${cl[0]}" y="${cl[1]}" fill="${PINK}" font-size="20" font-style="italic"><tspan data-fly-src="c">c</tspan></text>
        <path data-a="rad" pathLength="1" d="M${C[0]} ${C[1]} V${C[1] - R}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle data-a="O" cx="${C[0]}" cy="${C[1]}" r="4.5" fill="#FFFFFF"/>
        <text data-a="rL" x="${C[0] + 10}" y="${C[1] - R / 2 + 4}" fill="${GOLD}" font-size="20" font-style="italic"><tspan data-fly-src="r">r</tspan></text>
        <text data-a="cF" x="378" y="78" text-anchor="middle" fill="#FFFFFF" font-size="22">${it('c', PINK)} = 2π${it('r', GOLD)}</text>
        <text data-a="dF" x="378" y="112" text-anchor="middle" fill="#FFFFFF" font-size="16">${it('c', PINK)} ÷ ${it('d', GOLD)} = π</text>
        <text data-a="aF" x="378" y="160" text-anchor="middle" fill="#FFFFFF" font-size="22"><tspan fill="${PERI}" font-style="italic" data-fly-src="alpha">α</tspan> = π${it('r', GOLD)}²</text>
        <text data-a="ex" x="378" y="222" text-anchor="middle" fill="#888888" font-size="14">radius 3:</text>
        <text data-a="ex" x="378" y="244" text-anchor="middle" fill="#888888" font-size="14">${it('c', PINK)} = 6π, ${it('α', PERI)} = 9π</text>`,
      steps: [['grid', 'fade', 0, 400], ['circ', 'draw', 100, 600], ['hex', 'draw', 550, 500], ['nL', 'fade', 700, 300], ['dodec', 'draw', 950, 500],
        ['rim', 'draw', 1400, 650], ['cL', 'fade', 1800, 300], ['O', 'pop', 1900, 250], ['rad', 'draw', 1950, 350], ['rL', 'fade', 2150, 250],
        ['cF', 'fade', 2200, 300], ['dF', 'fade', 2350, 250], ['disk', 'fade', 2400, 450], ['aF', 'fade', 2550, 300], ['ex', 'fade', 2750, 250]],
      end: 3000,
    },
    parts: [
      { title: 'How far does the earth travel?', beat: 'orbit' },
      { title: 'Circumference: a limit of perimeters', beat: 'need', still: 'circ-def' },
      { title: 'N closes in on π: c = 2πr', beat: 'recall', still: 'c-theorem' },
      { title: 'c ÷ d = π for every circle', beat: 'c-over-2r', still: 'every-circle' },
      { title: 'Area: M closes in on π, so α = πr²', beat: 'area-polys', still: 'area-theorem' },
      { title: 'π, and a circle with radius 3', beat: 'pi-digits', still: 'radius-3-area' },
      { title: 'Your turn: radii 6 and 8', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the earth: 584 million miles', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'idea', q: 'How to pin down the distance around', opts: { square: 'One square drawn around it', polys: 'Polygons inside, with more and more sides', string: 'Wrap a string around it, then measure' }, right: 'polys' },
      { beat: 'perimeters-q', q: 'Perimeters as the sides grow', opts: { grow: 'Grow without end', limit: 'Close in on a limit' }, right: 'limit' },
      { beat: 'pool-q', q: 'π from the pool’s 30 and 10', opts: { p314: 'About 3.14', p10: '10', three: '3' }, right: 'three' },
      { beat: 'area-q', q: 'The limit M approaches', opts: { twopi: '2π', none: 'It keeps growing', pi: 'π, like N' }, right: 'pi' },
      { beat: 'your-turn', q: 'Your turn: area ratio, radii 6 and 8', opts: { r34: '3 : 4', r916: '9 : 16', r2764: '27 : 64' }, right: 'r916', see: 'your-turn-why' },
    ],
  };
})();
