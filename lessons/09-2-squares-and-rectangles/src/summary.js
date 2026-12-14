// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the 8-by-5 rectangle from the middle
// of the lesson: its outline and unit grid, the base b = 8 (gold) and the altitude h = 5 (pink), then its 5 rows of 8 unit
// squares filling teal with the running count 8, 16, 24, 32, 40, and α = 8 · 5 = 40. "α", "b" and "h" fly into the formula.
(function () {
  const u = 40, x0 = 80, x1 = x0 + 8 * u, yT = 50, yB = yT + 5 * u, cells = [], rows = [], sums = [];
  for (let k = 1; k < 8; k++) cells.push(`M${x0 + k * u} ${yT} V${yB}`);
  for (let k = 1; k < 5; k++) cells.push(`M${x0} ${yT + k * u} H${x1}`);
  for (let k = 0; k < 5; k++) {
    const y = yB - (k + 1) * u;
    rows.push(`<rect data-a="r${k + 1}" x="${x0}" y="${y}" width="${8 * u}" height="${u}" fill="#5CD0B3" fill-opacity="0.35"/>`);
    sums.push(`<text data-a="r${k + 1}" x="${x1 + 10}" y="${y + u / 2 + 6}" fill="#5CD0B3" font-size="16">${8 * (k + 1)}</text>`);
  }
  const ab = '<span data-fly="a"><span class="c-teal"><i>α</i></span></span>';
  window.LESSON_SUMMARY = {
    key: `${ab} = <span data-fly="b"><span class="c-gold"><i>b</i></span></span> <span data-fly="h"><span class="c-pink"><i>h</i></span></span><span class="c-gray" style="margin:0 .6em">and</span><span class="c-teal"><i>α</i></span> = <span class="c-gold"><i>s</i></span><sup>2</sup>`,
    keep: [
      'A rectangle’s area is its <span class="c-gold">base</span> times its <span class="c-pink">altitude</span>. The 8-by-5 rectangle holds <span class="c-pink">5</span> rows of <span class="c-gold">8</span> unit squares, so its area is <span class="c-teal">40</span> square units.',
      'Counting can’t handle a side like √6, so <span class="c-teal">α</span> = <span class="c-gold">b</span> <span class="c-pink">h</span> is taken as the Rectangle Area Postulate. A square’s base and altitude are both its side <span class="c-gold">s</span>, so its area is <span class="c-teal">α</span> = <span class="c-gold">s</span>².',
      '<span class="c-peri">Perimeter</span> adds the sides, <span class="c-peri">ρ</span> = 2<span class="c-gold">b</span> + 2<span class="c-pink">h</span>; area multiplies them. With perimeter 20, a 6-by-4 rectangle has area 24, but the 5-by-5 square has 25.',
      'Area units are squared: a square yard is 3 feet by 3 feet, so it holds 9 square feet. The 28-by-15-yard court covers <span class="c-teal">420</span> square yards, or <span class="c-teal">3,780</span> square feet.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${rows.join('')}
        <path data-a="cells" d="${cells.join('')}" stroke="#888888" stroke-width="1" fill="none"/>
        <path data-a="outline" pathLength="1" d="M${x0} ${yB} H${x1} V${yT} H${x0} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="base" pathLength="1" d="M${x0} ${yB} H${x1}" stroke="#F0AC5F" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="alt" pathLength="1" d="M${x0} ${yB} V${yT}" stroke="#EE8FC6" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${x0} ${yB - 16} H${x0 + 16} V${yB}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <text data-a="bL" x="${(x0 + x1) / 2}" y="${yB + 28}" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="b" font-style="italic">b</tspan> = 8</text>
        <text data-a="hL" x="${x0 - 10}" y="${(yT + yB) / 2 + 6}" text-anchor="end" fill="#EE8FC6"><tspan data-fly-src="h" font-style="italic">h</tspan> = 5</text>
        ${sums.join('')}
        <text data-a="aL" x="${(x0 + x1) / 2}" y="${yT - 16}" text-anchor="middle" fill="#5CD0B3"><tspan data-fly-src="a" font-style="italic">α</tspan> = <tspan fill="#F0AC5F">8</tspan> · <tspan fill="#EE8FC6">5</tspan> = 40</text>`,
      steps: [['outline', 'draw', 0, 650], ['cells', 'fade', 450, 450], ['base', 'draw', 850, 450], ['bL', 'fade', 1050, 300], ['alt', 'draw', 1150, 400],
        ['sq', 'fade', 1150, 250], ['hL', 'fade', 1350, 300], ['r1', 'fade', 1550, 250], ['r2', 'fade', 1750, 250], ['r3', 'fade', 1950, 250],
        ['r4', 'fade', 2150, 250], ['r5', 'fade', 2350, 250], ['aL', 'fade', 2500, 400]],
      end: 2950,
    },
    parts: [
      { title: 'How big is the court?', beat: 'court' },
      { title: 'Counting unit squares', beat: 'three-squared', still: 'rows' },
      { title: 'Base times altitude', beat: 'base-altitude', still: 'formula' },
      { title: 'Halves, then a side of √6', beat: 'half', still: 'strips' },
      { title: 'A square’s area is s²', beat: 'square-guess', still: 'corollary' },
      { title: 'Same perimeter, different areas', beat: 'perim-20', still: 'perim-why' },
      { title: 'Back to the court', beat: 'resolve' },
      { title: 'Your turn: square feet', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'court-guess', q: 'Square yards that cover the court', opts: { n43: '43 sq yd', n86: '86 sq yd', n420: '420 sq yd' }, right: 'n420', see: 'resolve' },
      { beat: 'small-guess', q: 'Unit squares in the 8-by-5 rectangle', opts: { n13: '13', n26: '26', n40: '40' }, right: 'n40', see: 'rows' },
      { beat: 'square-guess', q: 'Area of a square with side s', opts: { 'four-s': '4s', 's-sq': 's²', 'two-s': '2s' }, right: 's-sq', see: 'corollary' },
      { beat: 'your-turn', q: 'Your turn: the court in square feet', opts: { n140: '140 sq ft', n1260: '1,260 sq ft', n3780: '3,780 sq ft' }, right: 'n3780', see: 'your-turn-why' },
    ],
  };
})();
