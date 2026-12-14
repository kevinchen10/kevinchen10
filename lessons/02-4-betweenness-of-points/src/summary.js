// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the ruler figure of the theorem: A, B
// and C at 4, 5 and 7 (teal coordinates, 4 < 5 < 7 says B is between), then the gold parts AB = 1 and BC = 2 lifted end to
// end, then the pink whole AC = 3 above them, and 1 + 2 = 3. "AB", "BC" and "AC" fly into the theorem.
(function () {
  const U = 56, Y = 176, x = (c) => 235 + (c - 5.5) * U;        // px per unit, the line, a coordinate's x
  const A = x(4), B = x(5), C = x(7), GOLD = 108, PINK = 62;     // the points, the heights of the gold and pink bars
  const ticks = [], nums = [];
  for (let k = 2; k <= 9; k++) {
    ticks.push(`M${x(k)} ${Y + 2} V${Y + 14}`);
    const on = k === 4 || k === 5 || k === 7;
    nums.push(`<text x="${x(k)}" y="${Y + 32}" text-anchor="middle" fill="${on ? '#5CD0B3' : '#888888'}" style="font-size:13px">${k}</text>`);
  }
  const pt = (px, name, c) => `<circle data-a="pts" cx="${px}" cy="${Y}" r="5.5" fill="#FFFFFF"/>
    <text data-a="names" x="${px}" y="${Y - 13}" text-anchor="middle" font-style="italic" fill="#FFFFFF">${name}</text>
    <text data-a="coords" x="${px}" y="${Y - 35}" text-anchor="middle" fill="#5CD0B3" style="font-size:13px">${c}</text>`;
  const bar = (a, p, q, y, color) => `<path data-a="${a}" pathLength="1" d="M${p} ${y} H${q}" stroke="${color}" stroke-width="7" fill="none"/>`;
  const tag = (a, p, q, y, color, src, n) => `<text data-a="${a}" x="${(p + q) / 2}" y="${y - 12}" text-anchor="middle" fill="${color}" style="font-size:15px"><tspan data-fly-src="${src}" font-style="italic">${src}</tspan> = ${n}</text>`;
  const gold = (s) => `<span class="c-gold"><i>${s}</i></span>`, pink = (s) => `<span class="c-pink"><i>${s}</i></span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const tl = (s) => `<span class="c-teal"><i>${s}</i></span>`;
  window.LESSON_SUMMARY = {
    key: `If <i>A</i>-<i>B</i>-<i>C</i>, then <span data-fly="AB">${gold('AB')}</span> + <span data-fly="BC">${gold('BC')}</span> = <span data-fly="AC">${pink('AC')}</span>`,
    keep: [
      '“Between” needs collinear points. Las Vegas sits nearly on the line from San Francisco to Santa Fe, but St. Louis, Minneapolis and Denver make a triangle, so none of them is between.',
      `<i>A</i>-<i>B</i>-<i>C</i> means <i>B</i> is between <i>A</i> and <i>C</i>: its coordinate is between theirs, ${nw(`${tl('a')} &lt; ${tl('b')} &lt; ${tl('c')}`)} or ${nw(`${tl('a')} &gt; ${tl('b')} &gt; ${tl('c')}`)}. The “or” lets the ruler run either way, as in ${nw('<span class="c-teal">4 &lt; 5 &lt; 7</span>')} and ${nw('<span class="c-teal">7 &gt; 6 &gt; 4</span>')}.`,
      `The proof adds the <span class="c-gold">parts</span>, ${nw('<span class="c-gold">(<i>b</i> − <i>a</i>) + (<i>c</i> − <i>b</i>)</span>')}, and gets ${nw('<i>c</i> − <i>a</i>')}, which is ${pink('AC')}. For <i>Y</i>, <i>A</i> and <i>P</i> at 1, 3 and 7: ${nw('<span class="c-gold">2 + 4</span> = <span class="c-pink">6</span>')}.`,
      `On the map, ${nw('<span class="c-gold">417 + 516 = 933</span>')} miles, not <span class="c-pink">923</span>, so Las Vegas is only nearly between San Francisco and Santa Fe. Going by way of Minneapolis, far off the line from St. Louis to Denver, adds 369 miles.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="line" pathLength="1" d="M18 ${Y} H452" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <g data-a="ruler"><rect x="${x(2) - 22}" y="${Y + 2}" width="${x(9) - x(2) + 44}" height="42" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path d="${ticks.join('')}" stroke="#888888" stroke-width="1.2" fill="none"/>${nums.join('')}</g>
        ${pt(A, 'A', 4)}${pt(B, 'B', 5)}${pt(C, 'C', 7)}
        <text data-a="ineq" x="235" y="${Y + 82}" text-anchor="middle" fill="#5CD0B3">4 &lt; 5 &lt; 7</text>
        ${bar('ab', A, B - 1, GOLD, '#F0AC5F')}${bar('bc', B + 1, C, GOLD, '#F0AC5F')}${bar('ac', A, C, PINK, '#EE8FC6')}
        ${tag('abL', A, B, GOLD, '#F0AC5F', 'AB', 1)}${tag('bcL', B, C, GOLD, '#F0AC5F', 'BC', 2)}${tag('acL', A, C, PINK, '#EE8FC6', 'AC', 3)}
        <text data-a="sum" x="235" y="${Y + 112}" text-anchor="middle"><tspan fill="#F0AC5F">1 + 2</tspan><tspan fill="#FFFFFF"> = </tspan><tspan fill="#EE8FC6">3</tspan></text>`,
      steps: [['line', 'draw', 0, 500], ['ruler', 'fade', 200, 450], ['pts', 'pop', 500, 300], ['names', 'fade', 650, 300], ['coords', 'fade', 850, 300],
        ['ineq', 'fade', 1050, 350], ['ab', 'draw', 1350, 350], ['abL', 'fade', 1500, 250], ['bc', 'draw', 1650, 450], ['bcL', 'fade', 1900, 250],
        ['ac', 'draw', 2100, 500], ['acL', 'fade', 2400, 250], ['sum', 'fade', 2550, 350]],
      end: 2900,
    },
    parts: [
      { title: 'Which city is in between?', beat: 'upside-down', still: 'between-guess' },
      { title: 'Straight, or by way of Las Vegas', beat: 'two-trips', still: 'detour' },
      { title: 'Coordinates on a ruler', beat: 'abc-line', still: 'other-way' },
      { title: 'The definition of betweenness', beat: 'dash', still: 'definition' },
      { title: 'The parts add up to the whole', beat: 'parts', still: 'theorem' },
      { title: 'Proving AB + BC = AC', beat: 'why-prove', still: 'proof' },
      { title: 'Your turn: Y, P and A', beat: 'your-turn', still: 'your-sum' },
      { title: 'Las Vegas, only nearly between', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'between-guess', q: 'Which city is in between?', opts: { sf: 'San Francisco', lv: 'Las Vegas', sfe: 'Santa Fe' }, right: 'lv' },
      { beat: 'no-between', q: 'St. Louis, Minneapolis, Denver: which is between?', opts: { stl: 'St. Louis', min: 'Minneapolis', den: 'Denver', none: 'None of them' }, right: 'none' },
      { beat: 'detour', q: 'How much longer is the gold path?', opts: { d10: 'about 10 miles', d100: 'about 100 miles', d500: 'about 500 miles' }, right: 'd10' },
      { beat: 'other-way', q: 'Ruler turned around: is B still between?', opts: { yes: 'Yes.', no: 'No.' }, right: 'yes' },
      { beat: 'proof', q: 'The reason for step 5', opts: { subst: 'Substitution', refl: 'Reflexive', mult: 'Multiplication' }, right: 'subst' },
      { beat: 'your-turn', q: 'Your turn: which of Y, P, A is between?', opts: { Y: 'Y', P: 'P', A: 'A' }, right: 'A' },
    ],
  };
})();
