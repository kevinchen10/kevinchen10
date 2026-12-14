// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's △ABC ∼ △EFD (△EFD is
// △ABC made 1.5 times as large and turned), 38 px to a unit: the two white triangles first, then their names, then the
// matching angles pair up in the lesson's colors (gold ∡A and ∡E, pink ∡B and ∡F, periwinkle ∡C and ∡D), then the teal
// ×1.5 scale tag, and last the statement △ABC ∼ △EFD, which flies into the formula above the angle and side equations.
(function () {
  const it = (v) => `<i>${v}</i>`;
  const g = (x) => `<span class="c-gold">${x}</span>`, p = (x) => `<span class="c-pink">${x}</span>`;
  const v = (x) => `<span class="c-peri">${x}</span>`, t = (x) => `<span class="c-teal">${x}</span>`;
  const fr = (a, b) => `<span class="s-frac"><span>${a}</span><span>${b}</span></span>`;
  const nw = (x) => `<span style="white-space:nowrap">${x}</span>`; // a short formula never breaks across lines
  const ang = (x) => `∡${it(x)}`;
  const angK = (x) => `<span style="font-family:KaTeX_AMS">∡</span>${it(x)}`; // in the formula, the angle sign as the lesson's TeX draws it
  const tri = (x) => `△${it(x)}`;

  // the figure: the lesson's world coordinates (y up), 38 px to a unit
  const S = 38, X = (x) => +(269 + S * x).toFixed(1), Y = (y) => +(147 - S * y).toFixed(1);
  const P = (q) => [X(q[0]), Y(q[1])];
  const A = P([-5.072, 1.5496]), B = P([-6, -1]), C = P([-3.6, -1]);
  const E = P([4.2, -2.2699]), F = P([4.2, 1.8]), D = P([0.8171, 0.5687]);
  const xy = (q) => `${q[0]} ${q[1]}`;
  // the arc at corner v between the directions of a and b, radius r (the short way round)
  const arc = (vx, a, b, r) => {
    const u = (q) => { const dx = q[0] - vx[0], dy = q[1] - vx[1], n = Math.hypot(dx, dy); return [dx / n, dy / n]; };
    const ua = u(a), ub = u(b), s = [vx[0] + r * ua[0], vx[1] + r * ua[1]], e = [vx[0] + r * ub[0], vx[1] + r * ub[1]];
    const sweep = ua[0] * ub[1] - ua[1] * ub[0] > 0 ? 1 : 0;
    return `M${+s[0].toFixed(1)} ${+s[1].toFixed(1)} A${r} ${r} 0 0 ${sweep} ${+e[0].toFixed(1)} ${+e[1].toFixed(1)}`;
  };
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', PERI = '#8C93F5', TEAL = '#5CD0B3', WHITE = '#FFFFFF';
  const fs = (n) => `style="font-size:${n}px"`;
  const name = (q, dx, dy, s, anchor = 'middle') => `<text x="${+(q[0] + dx).toFixed(1)}" y="${+(q[1] + dy).toFixed(1)}" text-anchor="${anchor}" ${fs(17)} fill="${WHITE}">${s}</text>`;
  const mark = (a, d, col) => `<path data-a="${a}" pathLength="1" d="${d}" stroke="${col}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;

  window.LESSON_SUMMARY = {
    key: `<span data-fly="sim">${nw(`${tri('ABC')} ∼ ${tri('EFD')}`)}</span><br>${nw(`${g(`${angK('A')} = ${angK('E')}`)},`)} ${nw(`${p(`${angK('B')} = ${angK('F')}`)},`)} ${nw(v(`${angK('C')} = ${angK('D')}`))}<br>${nw(`${fr(it('AB'), it('EF'))} = ${fr(it('BC'), it('FD'))} = ${fr(it('AC'), it('ED'))}`)}`,
    keep: [
      `Polygons are similar when their corners pair up so that matching angles are equal and matching sides are proportional. The ${g('27')} by ${g('36')} poster is similar to the ${p('3')} by ${p('4')} photo: the same right angles, and every side ${t('9')} times as long.`,
      `Both conditions count. Rhombuses PICK and FORD have every side ratio 2/3 but match in shape only when ${p(ang('F'))} = ${g(ang('P'))} = 60°. Parallelograms RATH and BONE have equal angles (${g('65°')} and ${v('115°')}), but ${nw('RA/BO = 2')} while ${nw('AT/ON = 1.5')}, so they are not similar.`,
      `The letter order pairs the corners: ${nw(`${tri('ABC')} ∼ ${tri('EFD')}`)} pairs A with E, B with F and C with D. Pair the sides out of order, as AB/ED ≈ 0.61 against 0.67 for the rest, and the proportion fails.`,
      `Congruent figures are similar figures whose ratio is 1. All equilateral triangles are similar (every angle 60°), and so are all squares.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="abc" pathLength="1" d="M${xy(B)} L${xy(C)} L${xy(A)} Z" stroke="${WHITE}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="efd" pathLength="1" d="M${xy(F)} L${xy(E)} L${xy(D)} Z" stroke="${WHITE}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <g data-a="names">${name(A, 0, -12, 'A')}${name(B, -12, 16, 'B')}${name(C, 12, 16, 'C')}${name(E, 12, 16, 'E')}${name(F, 12, -6, 'F')}${name(D, -12, 6, 'D', 'end')}</g>
        ${mark('aA', arc(A, B, C, 18), GOLD)}${mark('aE', arc(E, F, D, 24), GOLD)}
        ${mark('aB', arc(B, C, A, 22), PINK)}${mark('aF', arc(F, D, E, 26), PINK)}
        ${mark('aC', arc(C, A, B, 22), PERI)}${mark('aD', arc(D, E, F, 26), PERI)}
        <text data-a="k" x="${X(4.2) - 22}" y="${Y(-0.25)}" text-anchor="end" ${fs(17)} fill="${TEAL}">×1.5</text>
        <text data-a="stmt" x="235" y="276" text-anchor="middle" ${fs(22)} fill="${WHITE}"><tspan data-fly-src="sim">△<tspan font-style="italic">ABC</tspan> ∼ △<tspan font-style="italic">EFD</tspan></tspan></text>`,
      steps: [['abc', 'draw', 0, 650], ['efd', 'draw', 450, 750], ['names', 'fade', 1000, 350],
        ['aA', 'draw', 1250, 300], ['aE', 'draw', 1250, 300], ['aB', 'draw', 1550, 300], ['aF', 'draw', 1550, 300],
        ['aC', 'draw', 1850, 300], ['aD', 'draw', 1850, 300], ['k', 'fade', 2150, 300], ['stmt', 'fade', 2300, 400]],
      end: 2700,
    },
    parts: [
      { title: 'A photo grown 9 times', beat: 'cartoon', still: 'ratios' },
      { title: 'Same side ratios, different shapes', beat: 'confess', still: 'all-angles' },
      { title: 'Angles equal, sides proportional', beat: 'definition' },
      { title: 'The letter order pairs the corners', beat: 'order', still: 'side-eqs' },
      { title: 'Ratio 1 means congruent', beat: 'shrink', still: 'ratio-one' },
      { title: 'Matching pentagon corners', beat: 'pentagons', still: 'pentagon-guess' },
      { title: 'All equilateral triangles, all squares', beat: 'equilateral', still: 'squares' },
      { title: 'Your turn: RATH and BONE', beat: 'rath', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'nine-times', q: 'The poster for the 3 by 4 photo', opts: { p2736: '27 by 36 inches', p1213: '12 by 13 inches', p274: '27 by 4 inches' }, right: 'p2736', see: 'same-shape' },
      { beat: 'side-guess', q: 'The partner of BC in △EFD', opts: { fd: 'FD', ef: 'EF', ed: 'ED' }, right: 'fd', see: 'side-eqs' },
      { beat: 'fall-on', q: 'Where A lands on the big pentagon', opts: { H: 'corner H', I: 'corner I', J: 'corner J', F: 'corner F', G: 'corner G' }, right: 'H' },
      { beat: 'pentagon-guess', q: 'The angle of HIJFG equal to ∡C', opts: { j: '∡J', i: '∡I', f: '∡F' }, right: 'j' },
      { beat: 'your-turn', q: 'Your turn: is RATH ∼ BONE?', opts: { yes: 'Yes: the matching angles are equal', no: 'No: the matching sides aren’t proportional', size: 'No: BONE is smaller' }, right: 'no', see: 'your-turn-why' },
    ],
  };
})();
