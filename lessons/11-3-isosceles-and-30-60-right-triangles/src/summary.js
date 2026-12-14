// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero sets the lesson's two special right
// triangles side by side, in the lesson's colors (legs a gold, the longer leg b lavender, the hypotenuse c periwinkle,
// 45° and 30° teal, 60° pink): on the left, half a square, legs a and a, then its hypotenuse a√2; on the right, the
// 30°-60° triangle, then its copy flipped over the longer leg, which closes an equilateral triangle, so the hypotenuse is
// 2a and the longer leg a√3. "a√2", "a√3" and "2a" fly into the formula.
(function () {
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`, it = (s) => `<i>${s}</i>`;
  const a = sp('gold', it('a')), b = sp('lav', it('b')), c = sp('peri', it('c'));
  const deg = (n) => `${n}<sup>∘</sup>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const fly = (n, s) => `<span data-fly="${n}">${s}</span>`;
  const lbl = (x, y, fill, s, o = '') => `<text x="${x}" y="${y}" fill="${fill}" ${o}>${s}</text>`;
  const ang = (x, y, fill, s, o = '') => `<text x="${x}" y="${y}" fill="${fill}" style="font-family:var(--text-serif);font-size:14px" ${o}>${s}</text>`;
  const A_ = '<tspan font-style="italic">a</tspan>', MID = 'text-anchor="middle"';
  // an angle mark at P, radius r, from direction d0 to d1 (degrees, SVG's y-down sense)
  const arc = (P, r, d0, d1, col) => {
    const pt = (d) => [P[0] + r * Math.cos(d * Math.PI / 180), P[1] + r * Math.sin(d * Math.PI / 180)].map((v) => +v.toFixed(1));
    return `<path d="M${pt(d0)} A${r} ${r} 0 0 ${d1 > d0 ? 1 : 0} ${pt(d1)}" stroke="${col}" stroke-width="2" fill="none"/>`;
  };
  const seg = (name, p, q, col, w = 3.5, o = '') => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none" ${o}/>`;
  // left: the isosceles right triangle, C the right angle
  const iC = [30, 255], iB = [160, 255], iA = [30, 125];
  // right: the 30°-60° triangle ABC (shorter leg CB = 80), and D, where the flipped copy lands (CD = CB)
  const C = [345, 255], B = [445, 255], A = [345, 82], D = [245, 255];
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', TEAL = '#5CD0B3', LAV = '#C08CE8', PERI = '#8C93F5', GRAY = '#888888', WHITE = '#FFFFFF';
  window.LESSON_SUMMARY = {
    key: `${nw(`${sp('teal', deg(45))}${sp('gray', ',')} ${sp('teal', deg(45))}${sp('gray', ':')}&ensp;${c} = ${fly('r2', `${a}√2`)}`)}<br>${nw(`${sp('teal', deg(30))}${sp('gray', ',')} ${sp('pink', deg(60))}${sp('gray', ':')}&ensp;${b} = ${fly('r3', `${a}√3`)}${sp('gray', ',')}`)} ${nw(`${c} = ${fly('two', `2${a}`)}`)}`,
    keep: [
      `Half a square is an <b>isosceles right triangle</b>: its acute angles are both ${sp('teal', '45°')}, and its ${sp('peri', 'hypotenuse')} is √2 times a ${sp('gold', 'leg')}. So a square’s ${sp('peri', 'diagonal')} is √2 times its side.`,
      `In a ${sp('teal', '30°')}-${sp('pink', '60°')} right triangle, the ${sp('peri', 'hypotenuse')} is twice the ${sp('gold', 'shorter leg')}, and the ${sp('lav', 'longer leg')} is √3 times it. Flip a copy over the longer leg and the two make an equilateral triangle; that is the reason.`,
      `The tablet’s square has side ${sp('gold', '30')}, so its ${sp('peri', 'diagonal')} is ${sp('gold', '30')}√2, about 42.4: its makers knew the rule about 1700 B.C.`,
      `With a ${sp('gold', 'shorter leg')} of ${sp('gold', '4')}, the ${sp('lav', 'longer leg')} is ${sp('gold', '4')}√3, about 6.9, and the ${sp('peri', 'hypotenuse')} is 8. A leg can’t be 8: the hypotenuse faces 90°, the largest angle, so it is the longest side.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${seg('ileg', iC, iB, GOLD)}${seg('ileg', iC, iA, GOLD)}
        <path data-a="isq" d="M${iC[0]} ${iC[1] - 14} H${iC[0] + 14} V${iC[1]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <g data-a="iaL">${lbl(95, 279, GOLD, A_, MID)}${lbl(16, 196, GOLD, A_, MID)}</g>
        <g data-a="i45">${arc(iA, 24, 90, 45, TEAL)}${arc(iB, 24, 180, 225, TEAL)}${ang(35, 168, TEAL, '45°')}${ang(126, 249, TEAL, '45°', 'text-anchor="end"')}</g>
        ${seg('ihyp', iA, iB, PERI)}
        ${lbl(104, 182, PERI, `<tspan data-fly-src="r2">${A_}√2</tspan>`, 'data-a="r2L"')}
        ${seg('tleg', C, B, GOLD)}${seg('tlong', C, A, LAV)}
        <path data-a="tsq" d="M${C[0]} ${C[1] - 13} H${C[0] + 13} V${C[1]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <g data-a="tang">${arc(A, 30, 90, 60, TEAL)}${arc(B, 24, 180, 240, PINK)}${ang(350, 138, TEAL, '30°')}${ang(418, 247, PINK, '60°', 'text-anchor="end"')}</g>
        ${seg('thyp', A, B, PERI)}
        <g data-a="taL">${lbl(395, 279, GOLD, A_, MID)}</g>
        <g data-a="fold"><path d="M377 200 Q345 176 313 200" stroke="${GRAY}" stroke-width="1.8" fill="none"/><path d="M311 189 L313 200 L324 198" stroke="${GRAY}" stroke-width="1.8" fill="none" stroke-linejoin="round"/></g>
        ${seg('copy', C, D, GOLD, 3.5, 'stroke-opacity="0.75"')}${seg('copy', D, A, PERI, 3.5, 'stroke-opacity="0.75"')}
        <g data-a="cang">${arc(D, 24, 0, -60, PINK)}${arc(A, 30, 90, 120, TEAL)}${ang(272, 247, PINK, '60°')}${ang(340, 138, TEAL, '30°', 'text-anchor="end"')}</g>
        <g data-a="ticks"><path d="M${(C[0] + D[0]) / 2} 248 V262 M${(C[0] + B[0]) / 2} 248 V262" stroke="${WHITE}" stroke-width="2"/>${lbl(295, 279, GOLD, A_, MID)}</g>
        ${lbl(410, 162, PERI, `<tspan data-fly-src="two">2${A_}</tspan>`, 'data-a="twoL"')}
        ${lbl(338, 234, LAV, `<tspan data-fly-src="r3">${A_}√3</tspan>`, 'text-anchor="end" data-a="r3L"')}`,
      steps: [
        ['ileg', 'draw', 0, 450], ['isq', 'fade', 300, 200], ['iaL', 'fade', 350, 250], ['i45', 'fade', 550, 300],
        ['ihyp', 'draw', 750, 450], ['r2L', 'fade', 1100, 300],
        ['tleg', 'draw', 1150, 350], ['tlong', 'draw', 1300, 400], ['tsq', 'fade', 1450, 200], ['thyp', 'draw', 1550, 400],
        ['tang', 'fade', 1700, 300], ['taL', 'fade', 1700, 300],
        ['fold', 'fade', 1950, 300], ['copy', 'draw', 2150, 450], ['cang', 'fade', 2400, 250], ['ticks', 'pop', 2450, 250],
        ['twoL', 'fade', 2600, 250], ['r3L', 'fade', 2700, 250],
      ],
      end: 3000,
    },
    parts: [
      { title: 'A square on a clay tablet', beat: 'clay', still: 'tablet' },
      { title: 'Half a square: 45° and 45°', beat: 'two-triangles', still: 'angles-45' },
      { title: 'The hypotenuse is the leg times √2', beat: 'simplest', still: 'theorem-iso' },
      { title: 'The 30°-60° right triangle', beat: 'thirty-sixty', still: 'need-3060' },
      { title: 'Flip it: an equilateral triangle', beat: 'idea-3060', still: 'double' },
      { title: 'The longer leg is √3 times', beat: 'sub', still: 'theorem-3060' },
      { title: 'Your turn: shorter leg 4', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'What the tablet knew', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'diagonal-guess', q: 'Diagonal of a square with side 30', opts: { d30: '30', d42: 'about 42.4', d60: '60' }, right: 'd42', see: 'resolve' },
      { beat: 'idea-3060', q: 'The triangle and its flipped copy make…', opts: { eq: 'An equilateral triangle', sq: 'A square', iso: 'An isosceles right triangle' }, right: 'eq', see: 'equilateral' },
      { beat: 'your-turn', q: 'Longer leg when the shorter is 4', opts: { r3: '4√3 (about 6.9)', eight: '8', r2: '4√2 (about 5.7)' }, right: 'r3', see: 'your-turn-why' },
    ],
  };
})();
