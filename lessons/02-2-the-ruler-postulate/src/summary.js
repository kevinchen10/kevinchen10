// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the dog's-mouth ruler from the opening:
// the lips A and B sit on a line, the gray ruler under them reads 6 and 9 (teal coordinates), the gold distance AB = 3 is
// braced, then the ruler slides 2 inches and the coordinates become 4 and 7 while AB stays 3. "AB" flies into the formula,
// and the new coordinates 4 and 7 fly in as a and b.
(function () {
  const U = 30, Y = 135, A = 190, B = 280, R0 = 70; // px per inch, the line, the lips, where the ruler's 0 ends up
  const ticks = [], nums = [];
  for (let k = 0; k <= 12; k++) {
    const x = R0 + k * U;
    ticks.push(`M${x} ${Y + 2} V${Y + 12}`);
    if (k < 12) ticks.push(`M${x + U / 2} ${Y + 2} V${Y + 7}`);
    nums.push(`<text x="${x}" y="${Y + 27}" text-anchor="middle" fill="#888888" style="font-size:13px">${k}</text>`);
  }
  const ruler = `<rect x="${R0 - 10}" y="${Y + 2}" width="${12 * U + 20}" height="30" stroke="#888888" stroke-width="1.5" fill="none"/>
    <path d="${ticks.join('')}" stroke="#888888" stroke-width="1.2" fill="none"/>${nums.join('')}`;
  const coord = (x, s, src) => `<text x="${x}" y="${Y - 43}" text-anchor="middle" fill="#5CD0B3">${src ? `<tspan data-fly-src="${src}">${s}</tspan>` : s}</text>`;
  const mid = (A + B) / 2, by = Y + 47;
  const a = '<span class="c-teal"><i>a</i></span>', b = '<span class="c-teal"><i>b</i></span>';
  window.LESSON_SUMMARY = {
    key: `<span data-fly="AB"><span class="c-gold"><i>AB</i></span></span> = |<span data-fly="a">${a}</span> − <span data-fly="b">${b}</span>| = |${b} − ${a}|`,
    keep: [
      'A point’s <span class="c-teal">coordinate</span> is the ruler number it sits on. Slide the ruler and the coordinates change (the lips went from <span class="c-teal">6</span> and <span class="c-teal">9</span> to <span class="c-teal">4</span> and <span class="c-teal">7</span>), but the <span class="c-gold">distance</span> stays <span class="c-gold">3</span>.',
      'A distance is never negative. Subtract the coordinates in either order and take the absolute value: from <span class="c-teal">13</span> to <span class="c-teal">8</span>, |8 − 13| = |−5| = <span class="c-gold">5</span>.',
      'Subtracting a negative adds. Points at <span class="c-teal">15</span> and <span class="c-teal">−15</span> are |15 − (−15)| = <span class="c-gold">30</span> apart, and <span class="c-gold">MA</span> = <span class="c-gold">13</span> but <span class="c-gold">AT</span> = <span class="c-gold">14</span>, even though they looked equal.',
      'The Ruler Postulate assumes a perfect ruler: every point gets exactly one real-number <span class="c-teal">coordinate</span>, every real number gets exactly one point, and any two points are one <span class="c-gold">distance</span> apart, |<i>a</i> − <i>b</i>|.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="line" pathLength="1" d="M22 ${Y} H448" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="arrows" d="M32 ${Y - 7} L20 ${Y} L32 ${Y + 7} M438 ${Y - 7} L450 ${Y} L438 ${Y + 7}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <g data-a="rulerIn"><g data-a="ruler" data-from="-60 0" data-to="0 0">${ruler}</g></g>
        <circle data-a="pts" cx="${A}" cy="${Y}" r="5.5" fill="#FFFFFF"/><circle data-a="pts" cx="${B}" cy="${Y}" r="5.5" fill="#FFFFFF"/>
        <text data-a="names" x="${A}" y="${Y - 14}" text-anchor="middle" font-style="italic" fill="#FFFFFF">A</text>
        <text data-a="names" x="${B}" y="${Y - 14}" text-anchor="middle" font-style="italic" fill="#FFFFFF">B</text>
        <g data-a="oldIn"><g data-a="old" data-from="0 0" data-to="0 0" data-leave style="opacity:0">${coord(A, '6')}${coord(B, '9')}</g></g>
        <g data-a="new">${coord(A, '4', 'a')}${coord(B, '7', 'b')}</g>
        <path data-a="brace" pathLength="1" d="M${A} ${by} Q${A} ${by + 10} ${A + 10} ${by + 10} H${mid - 8} Q${mid} ${by + 10} ${mid} ${by + 18} Q${mid} ${by + 10} ${mid + 8} ${by + 10} H${B - 10} Q${B} ${by + 10} ${B} ${by}" stroke="#F0AC5F" stroke-width="2" fill="none"/>
        <text data-a="abL" x="${mid}" y="${by + 44}" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="AB" font-style="italic">AB</tspan> = 3</text>
        <text data-a="eq" x="${mid}" y="${by + 76}" text-anchor="middle" fill="#FFFFFF">|<tspan fill="#5CD0B3">4</tspan> − <tspan fill="#5CD0B3">7</tspan>| = <tspan fill="#F0AC5F">3</tspan></text>`,
      steps: [['line', 'draw', 0, 500], ['arrows', 'fade', 400, 300], ['rulerIn', 'fade', 200, 450], ['pts', 'pop', 550, 300], ['names', 'fade', 700, 300],
        ['oldIn', 'fade', 850, 300], ['old', 'move', 850, 1250], ['brace', 'draw', 1000, 350], ['abL', 'fade', 1150, 300],
        ['ruler', 'move', 1350, 750], ['new', 'fade', 2000, 300], ['eq', 'fade', 2250, 350]],
      end: 2650,
    },
    parts: [
      { title: 'How wide is the dog’s mouth?', beat: 'mouth', still: 'how-wide' },
      { title: 'Slide the ruler', beat: 'slide', still: 'coordinate' },
      { title: 'Counting down: S to B', beat: 'stinkbug', still: 'backwards' },
      { title: 'Absolute value', beat: 'one-step', still: 'absolute' },
      { title: 'AB = |a − b|', beat: 'names', still: 'formula' },
      { title: 'Are MA and AT equal?', beat: 'mantis-line', still: 'mantis' },
      { title: 'A perfect ruler, four parts', beat: 'every-number', still: 'part4' },
      { title: 'Your turn', beat: 'your-turn' },
    ],
    guesses: [
      { beat: 'how-wide', q: 'How wide is the dog’s mouth?', opts: { three: '3 inches', nine: '9 inches', fifteen: '15 inches' }, right: 'three' },
      { beat: 'backwards', q: 'Distance from S to B', opts: { m5: '−5', p5: '5', p21: '21' }, right: 'p5' },
      { beat: 'mantis', q: 'Is MA = AT?', opts: { yes: 'Yes, MA = AT.', no: 'No.' }, right: 'no' },
      { beat: 'your-turn', q: 'Your turn: from −15 to 15', opts: { n0: '0', n15: '15', n30: '30' }, right: 'n30' },
    ],
  };
})();
