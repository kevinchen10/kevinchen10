// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the two bars of 7 + x = 4(x − 2):
// the equation, the bars' number line and the x-line under it; at x = 3 the teal bar (a = 7 + x) is 10 and the gold bar
// (b = 4(x − 2)) only 4; the gray dot slides to x = 5 while both bars grow to 12, and "12 = 12" lands: one number, two
// names. The bar names a and b fly into the statement.
(function () {
  const X0 = 80, U = 22, NL = 178, XL = 250, GB = 108, TB = 143; // world 0, px per unit, the two lines, the gold and teal bars
  const px = (w) => X0 + w * U;
  const nlTicks = [], nlNums = [], xlTicks = [], xlNums = [];
  for (let k = 0; k <= 16; k++) {
    nlTicks.push(`M${px(k)} ${NL - 5} V${NL + 5}`);
    if (k % 4 === 0) nlNums.push(`<text x="${px(k)}" y="${NL + 22}" text-anchor="middle" fill="#888888" style="font-size:13px">${k}</text>`);
  }
  // the x-line: x = 2 to 6 sits under world 0 to 16 (world 4x − 8), a tick every half
  for (let k = 0; k <= 8; k++) {
    xlTicks.push(`M${px(2 * k)} ${XL - 5} V${XL + 5}`);
    if (k % 2 === 0) xlNums.push(`<text x="${px(2 * k)}" y="${XL + 23}" text-anchor="middle" fill="#888888" style="font-size:13px">${2 + k / 2}</text>`);
  }
  const bar = (a, b, y, color, name) => `<path data-a="${name}" pathLength="1" d="M${px(a)} ${y} H${px(b)}" stroke="${color}" stroke-width="7" fill="none"/>`;
  const a = '<span class="c-teal"><i>a</i></span>', b = '<span class="c-gold"><i>b</i></span>', c = '<span class="c-pink"><i>c</i></span>';
  window.LESSON_SUMMARY = {
    key: `<span data-fly="a">${a}</span> = <span data-fly="b">${b}</span>: one number, two names`,
    keep: [
      '<span class="c-teal"><i>a</i></span> = <span class="c-gold"><i>b</i></span> means <i>a</i> and <i>b</i> name the same number. At <i>x</i> = 5, <span class="c-teal">7 + <i>x</i></span> and <span class="c-gold">4(<i>x</i> − 2)</span> are both 12.',
      `Reflexive: ${a} = ${a}. Symmetric: if ${a} = ${b}, then ${b} = ${a}. Transitive: if ${a} = ${b} and ${b} = ${c}, then ${a} = ${c}. A relation with all three, like “is the same color as,” is an equivalence relation; “is a friend of” is not transitive.`,
      'Add, subtract, multiply or divide both sides by the same number and they stay equal (never divide by 0). Every line that solved <span class="c-teal">7 + <i>x</i></span> = <span class="c-gold">4(<i>x</i> − 2)</span> had a property as its reason, so <i>x</i> = 5 is certain.',
      'If <span class="c-teal"><i>y</i></span> = <span class="c-gold">3</span>, then 3 can take <i>y</i>’s place: <i>x</i> − <i>y</i> = 10 becomes <i>x</i> − <span class="c-gold">3</span> = 10. Square roots need care: <i>x</i>² = 9 allows 3 or −3, and √9 means only 3.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<text data-a="eq" x="235" y="44" text-anchor="middle" fill="#FFFFFF" style="font-size:22px"><tspan fill="#5CD0B3">7 + <tspan font-style="italic">x</tspan></tspan> = <tspan fill="#F0AC5F">4(<tspan font-style="italic">x</tspan> − 2)</tspan></text>
        <path data-a="nl" pathLength="1" d="M${px(-1)} ${NL} H${px(17)}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <g data-a="nlTicks"><path d="${nlTicks.join('')}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>${nlNums.join('')}</g>
        <path data-a="xl" pathLength="1" d="M${px(0) - 12} ${XL} H${px(16) + 12}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <g data-a="xlTicks"><path d="${xlTicks.join('')}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>${xlNums.join('')}</g>
        <text data-a="xName" x="${px(0) - 28}" y="${XL + 5}" text-anchor="middle" font-style="italic" fill="#FFFFFF">x</text>
        <text data-a="names" x="${px(0) - 18}" y="${GB + 6}" text-anchor="middle" font-style="italic" fill="#F0AC5F"><tspan data-fly-src="b">b</tspan></text>
        <text data-a="names" x="${px(0) - 18}" y="${TB + 6}" text-anchor="middle" font-style="italic" fill="#5CD0B3"><tspan data-fly-src="a">a</tspan></text>
        ${bar(0, 10, TB, '#5CD0B3', 'teal3')}${bar(0, 4, GB, '#F0AC5F', 'gold3')}
        ${bar(9.9, 12, TB, '#5CD0B3', 'tealGrow')}${bar(3.9, 12, GB, '#F0AC5F', 'goldGrow')}
        <g data-a="dotIn"><g data-a="dot" data-from="${px(4) - px(12)} 0" data-to="0 0"><circle cx="${px(12)}" cy="${XL}" r="7" fill="#888888"/></g></g>
        <text data-a="x5" x="${px(12)}" y="${XL - 16}" text-anchor="middle" fill="#FFFFFF"><tspan font-style="italic">x</tspan> = 5</text>
        <g data-a="vals"><text x="${px(12) + 12}" y="${GB + 6}" fill="#F0AC5F" style="font-size:16px">12</text>
          <text x="${px(12) + 14}" y="${(GB + TB) / 2 + 6}" fill="#FFFFFF" style="font-size:16px">=</text>
          <text x="${px(12) + 12}" y="${TB + 6}" fill="#5CD0B3" style="font-size:16px">12</text></g>
        <path data-a="same" d="M${px(12)} ${GB - 14} V${NL}" stroke="#888888" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>`,
      steps: [['eq', 'fade', 0, 450], ['nl', 'draw', 250, 500], ['nlTicks', 'fade', 550, 300], ['xl', 'draw', 450, 500], ['xlTicks', 'fade', 750, 300],
        ['xName', 'fade', 750, 300], ['names', 'fade', 900, 300], ['teal3', 'draw', 1000, 480], ['gold3', 'draw', 1080, 320], ['dotIn', 'pop', 1350, 300],
        ['dot', 'move', 1650, 900], ['tealGrow', 'draw', 1650, 900], ['goldGrow', 'draw', 1650, 900], ['same', 'fade', 2500, 300],
        ['vals', 'fade', 2550, 350], ['x5', 'fade', 2550, 350]],
      end: 2900,
    },
    strip: [
      { svg: '<path d="M8 14 H54 M8 28 H54"/>', value: 'a = a', label: 'reflexive', beat: 'reflexive' },
      { svg: '<path d="M8 9 H54 M8 33 H54 M22 14 V28 M18 24 L22 28 L26 24 M40 28 V14 M36 18 L40 14 L44 18"/>', value: 'b = a', label: 'symmetric', beat: 'symmetric' },
      { svg: '<path d="M6 8 H48 M6 21 H48 M6 34 H48 M52 8 Q60 21 52 34"/>', value: 'a = c', label: 'transitive', beat: 'transitive' },
    ],
    parts: [
      { title: 'Precise, not a matter of opinion', beat: 'opinion' },
      { title: 'Two bars, one number', beat: 'equation', still: 'bars' },
      { title: 'Reflexive, symmetric, transitive', beat: 'reflexive', still: 'transitive' },
      { title: 'A reason for every line', beat: 'solve', still: 'which-property' },
      { title: 'The same to both sides', beat: 'any-number', still: 'multiply' },
      { title: 'Substitution', beat: 'substitution', still: 'substitute' },
      { title: 'Two square roots of 9', beat: 'square', still: 'squares' },
      { title: 'Relations that act like equals', beat: 'snails', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'which-property', q: 'Reason for line 4, 15 = 3x', opts: { add: 'Addition', sub: 'Subtraction', sym: 'Symmetric' }, right: 'add' },
      { beat: 'squares', q: 'If x² = 9, must x be 3?', opts: { yes: 'Yes.', no: 'No.' }, right: 'no' },
    ],
  };
})();
