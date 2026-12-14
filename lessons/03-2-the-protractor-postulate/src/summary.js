// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is ∠COD from the absolute-value step:
// a half protractor (gray) with its center on O, rays OC and OD crossing it at the teal coordinates 20 and 90, the gold
// arc of the 70° between them, and ∡COD = |20 − 90| = 70°. The coordinates 20 and 90 fly into the formula as a and b.
(function () {
  const O = [215, 258], R1 = 125, R2 = 150, RAD = Math.PI / 180;
  const P = (r, deg) => [+(O[0] + r * Math.cos(deg * RAD)).toFixed(1), +(O[1] - r * Math.sin(deg * RAD)).toFixed(1)];
  const ticks = [], nums = [];
  for (let d = 0; d <= 180; d += 10) ticks.push(`M${P(R2 - (d % 30 ? 6 : 10), d)} L${P(R2, d)}`);
  for (let d = 0; d <= 180; d += 30) if (d !== 90) nums.push(`<text x="${P(R2 - 21, d)[0]}" y="${P(R2 - 21, d)[1] + 4}" text-anchor="middle" fill="#888888" style="font-size:11px">${d}</text>`);
  const band = `M${O[0] - R2} ${O[1]} A${R2} ${R2} 0 0 1 ${O[0] + R2} ${O[1]} M${O[0] - R1} ${O[1]} A${R1} ${R1} 0 0 1 ${O[0] + R1} ${O[1]} M${O[0] - R2 - 12} ${O[1]} H${O[0] + R2 + 12}`;
  const C = P(190, 20), D = P(180, 90), ray = (tip, deg) => {
    const h = (s) => [+(tip[0] + 11 * Math.cos((deg + 180 + s) * RAD)).toFixed(1), +(tip[1] - 11 * Math.sin((deg + 180 + s) * RAD)).toFixed(1)];
    return `M${O} L${tip} M${h(-32)} L${tip} L${h(32)}`;
  };
  const a0 = P(46, 20), a1 = P(46, 90), aL = P(70, 55);
  const nw = (t) => `<span style="white-space:nowrap">${t}</span>`;
  const a = '<span class="c-teal"><i>a</i></span>', b = '<span class="c-teal"><i>b</i></span>';
  window.LESSON_SUMMARY = {
    key: `<span class="c-gold">∡<i>AOB</i></span> = |<span data-fly="a">${a}</span> − <span data-fly="b">${b}</span>|`,
    keep: [
      `A full turn is 360°. Put a protractor’s center on the vertex and each side crosses it at a number, its <span class="c-teal">coordinate</span>; sides at <span class="c-teal">50</span> and <span class="c-teal">160</span> make an angle of ${nw('160 − 50 = <span class="c-gold">110°</span>')}.`,
      `Subtract in either order and drop the minus sign: rays at <span class="c-teal">20</span> and <span class="c-teal">90</span> give ${nw('<span class="c-gold">∡COD</span> = |20 − 90|')} ${nw('= |−70| = <span class="c-gold">70°</span>')}. A measure is never negative and never more than 180°.`,
      'An angle’s size is how wide it opens, not how long its sides are drawn: ∠Y, at <span class="c-gold">55°</span>, is larger than ∠X, at <span class="c-gold">40°</span>, though ∠X has the longer sides.',
      `One degree is 60 minutes and one minute is 60 seconds, so ${nw('<span class="c-gold">20.7°</span> = <span class="c-gold">20°42′</span>')} and ${nw('<span class="c-gold">9.5°</span> = <span class="c-gold">9°30′</span>')}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="band" pathLength="1" d="${band}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="ticks" d="${ticks.join(' ')}" stroke="#888888" stroke-width="1.2" fill="none"/>
        <g data-a="nums">${nums.join('')}</g>
        <path data-a="wedge" d="M${O} L${a0} A46 46 0 0 0 ${a1} Z" fill="#F0AC5F" fill-opacity="0.16" stroke="none"/>
        <path data-a="rayC" pathLength="1" d="${ray(C, 20)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="rayD" pathLength="1" d="${ray(D, 90)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle data-a="O" cx="${O[0]}" cy="${O[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="O" x="${O[0]}" y="${O[1] + 25}" text-anchor="middle" fill="#FFFFFF" font-style="italic">O</text>
        <text data-a="nC" x="${C[0] + 10}" y="${C[1] + 6}" fill="#FFFFFF" font-style="italic">C</text>
        <text data-a="nD" x="${D[0] - 26}" y="${D[1] + 10}" fill="#FFFFFF" font-style="italic">D</text>
        <text data-a="cC" x="${P(R2 + 16, 14)[0]}" y="${P(R2 + 16, 14)[1] + 6}" text-anchor="middle" fill="#5CD0B3"><tspan data-fly-src="a">20</tspan></text>
        <text data-a="cD" x="${P(R2 + 16, 84)[0] + 6}" y="${P(R2 + 16, 84)[1] + 4}" text-anchor="middle" fill="#5CD0B3"><tspan data-fly-src="b">90</tspan></text>
        <path data-a="arc" pathLength="1" d="M${a0} A46 46 0 0 0 ${a1}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="m" x="${aL[0] + 6}" y="${aL[1] + 2}" text-anchor="middle" fill="#F0AC5F">70°</text>
        <text data-a="eq" x="16" y="34" fill="#FFFFFF"><tspan fill="#F0AC5F">∡<tspan font-style="italic">COD</tspan></tspan> = |<tspan fill="#5CD0B3">20</tspan> − <tspan fill="#5CD0B3">90</tspan>| = <tspan fill="#F0AC5F">70°</tspan></text>`,
      steps: [['band', 'draw', 0, 750], ['ticks', 'fade', 350, 450], ['nums', 'fade', 550, 400], ['O', 'pop', 800, 300],
        ['rayC', 'draw', 950, 500], ['nC', 'fade', 1350, 250], ['rayD', 'draw', 1150, 500], ['nD', 'fade', 1550, 250],
        ['cC', 'fade', 1500, 350], ['cD', 'fade', 1700, 350], ['wedge', 'fade', 2000, 400], ['arc', 'draw', 2000, 450], ['m', 'fade', 2350, 300], ['eq', 'fade', 2450, 400]],
      end: 2850,
    },
    strip: [
      { svg: '<path d="M6 36 H58 M6 36 L48 12"/>', value: '&lt; 90°', label: 'acute', beat: 'kinds' },
      { svg: '<path d="M14 36 H58 M14 36 V4 M14 27 H23 V36"/>', value: '90°', label: 'right', beat: 'right-angle' },
      { svg: '<path d="M32 36 H60 M32 36 L6 12"/>', value: '&gt; 90°', label: 'obtuse', beat: 'obtuse' },
      { svg: '<path d="M4 34 H58 M31 34 V33"/>', value: '180°', label: 'straight', beat: 'straight-angle' },
    ],
    parts: [
      { title: 'How high is the landing plane?', beat: 'landing', still: 'three-degrees' },
      { title: '360 degrees in a full turn', beat: 'full-turn', still: 'ten' },
      { title: 'Coordinates and measure', beat: 'ring', still: 'measure' },
      { title: 'Half a protractor, turned', beat: 'half', still: 'zero-side' },
      { title: 'The Protractor Postulate', beat: 'cod', still: 'cod-bars' },
      { title: 'How wide, not how long', beat: 'xy', still: 'stretch' },
      { title: 'Minutes and seconds', beat: 'minutes', still: 'convert' },
      { title: 'A true 3° drawing, to scale', beat: 'confess', still: 'height' },
    ],
    guesses: [
      { beat: 'aob', q: 'How many degrees is ∠AOB?', opts: { d50: '50°', d110: '110°', d160: '160°', d250: '250°' }, right: 'd110' },
      { beat: 'longer', q: 'Which angle has the larger measure?', opts: { X: '∠X', Y: '∠Y', same: 'The same size' }, right: 'Y' },
      { beat: 'your-turn', q: 'Your turn: 9.5° in degrees and minutes', opts: { m5: '9°5′', m30: '9°30′', m50: '9°50′' }, right: 'm30' },
    ],
  };
})();
