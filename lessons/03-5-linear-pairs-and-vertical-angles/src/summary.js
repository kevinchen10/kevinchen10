// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof figure: the page's lines
// AB and CD crossing at O, 48 px to a unit. The vertical angles ∠1 and ∠3 come first (gold), then ∠2 between them (pink),
// then the two straight angles that link them: ∠1 + ∠2 along line AB, ∠2 + ∠3 along line CD, 180° each (gray).
// The numbers 1, 2 and 3 fly into the two statements.
(function () {
  const RAD = Math.PI / 180, U = 48, O = [235, 160];
  const r1 = (v) => +v.toFixed(1);
  // a point at distance r (px) from V along heading h (degrees, counterclockwise, y up)
  const P = (V, r, h) => [r1(V[0] + r * Math.cos(h * RAD)), r1(V[1] - r * Math.sin(h * RAD))];
  const head = (dx, dy) => Math.atan2(dy, dx) / RAD;
  // the page's points, relative to O = (0, 2.9)
  const hA = head(-3.2, 1.2), hB = head(3.2, -1.2), hD = head(2.6, 1.8), hC = head(-2.6, -1.8);
  const dA = Math.hypot(3.2, 1.2) * U, dD = Math.hypot(2.6, 1.8) * U;
  const A = P(O, dA, hA), B = P(O, dA, hB), C = P(O, dD, hC), D = P(O, dD, hD);
  const tA = P(O, dA * 1.24, hA), tB = P(O, dA * 1.24, hB), tC = P(O, dD * 1.24, hC), tD = P(O, dD * 1.24, hD);
  // an arrowhead at tip T pointing along heading h
  const tip = (T, h) => `M${P(T, 11, h + 150)} L${T} L${P(T, 11, h - 150)}`;
  // an arc at O from heading a counterclockwise to heading b, and its wedge
  const arc = (r, a, b) => `M${P(O, r, a)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${P(O, r, b)}`;
  const wedge = (r, a, b) => `M${O} L${P(O, r, a)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${P(O, r, b)} Z`;
  // ∠1 = ∠AOD (from D up to A), ∠2 = ∠DOB (from B up to D), ∠3 = ∠BOC (from C round to B)
  const a1 = [hD, hA], a2 = [hB, hD], a3 = [hC + 360, hB + 360];
  const mid = (a) => (a[0] + a[1]) / 2;
  const half = (r, a) => { const b = a + 180; return `M${P(O, r, a)} A${r} ${r} 0 1 0 ${P(O, r, b)}`; };
  const nw = (t) => `<span style="white-space:nowrap">${t}</span>`;
  const deg = '<sup>∘</sup>', sdeg = '<tspan dy="-7" style="font-size:11px">∘</tspan>';
  const m = '∡';
  const num = (n, color, at, fly) => `<text data-a="n${n}" x="${at[0]}" y="${at[1] + 6}" text-anchor="middle" fill="${color}" style="font-size:18px"><tspan data-fly-src="${fly}">${n}</tspan></text>`;
  const name = (t, p, dx, dy) => `<text x="${r1(p[0] + dx)}" y="${r1(p[1] + dy)}" text-anchor="middle" fill="#FFFFFF" font-style="italic" style="font-size:17px">${t}</text>`;
  const s1 = P(O, 84, mid([hB, hA])), s2 = P(O, 100, mid([hC + 360, hD + 360]));
  window.LESSON_SUMMARY = {
    key: `${nw(`<span data-fly="a1"><span class="c-gold">${m}1</span></span> + <span data-fly="a2"><span class="c-pink">${m}2</span></span> = 180${deg}`)}&ensp;${nw('linear pair')}<br>`
      + `${nw(`<span class="c-gold">${m}1</span> = <span data-fly="a3"><span class="c-gold">${m}3</span></span>`)}&ensp;${nw('vertical angles')}`,
    keep: [
      'Two angles that share a side, with their other sides opposite rays, are a <i>linear pair</i>. They always add up to 180° (the Linear Pair Theorem): with the shared side at <span class="c-teal"><i>b</i></span> on a protractor, the two measures are <span class="c-pink">180 − <i>b</i></span> and <span class="c-gold"><i>b</i></span>.',
      'If the two angles of a linear pair are equal, each is half of 180°: a right angle, 90° (the Equal Pair Theorem).',
      'Where two lines cross, the angles across from each other are <i>vertical angles</i>, and they are equal (the Vertical Angle Theorem). <span class="c-gold">∠1</span> and <span class="c-gold">∠3</span> are both supplements of <span class="c-pink">∠2</span>. That works for any size of <span class="c-pink">∠2</span>, so it covers every crossing, which three drags could not.',
      'The converse is false: supplementary angles need not be a linear pair. The ramp’s <span class="c-gold">23°</span> and a lone <span class="c-pink">157°</span> angle add up to 180° but share no side.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="w1" d="${wedge(36, ...a1)}" fill="#F0AC5F" fill-opacity="0.2" stroke="none"/>
        <path data-a="w3" d="${wedge(36, ...a3)}" fill="#F0AC5F" fill-opacity="0.2" stroke="none"/>
        <path data-a="w2" d="${wedge(36, ...a2)}" fill="#EE8FC6" fill-opacity="0.2" stroke="none"/>
        <path data-a="s12" pathLength="1" d="${half(66, hB)}" stroke="#888888" stroke-width="2" fill="none"/>
        <path data-a="s23" pathLength="1" d="${half(82, hC)}" stroke="#888888" stroke-width="2" fill="none"/>
        <text data-a="s12L" x="${s1[0]}" y="${s1[1]}" text-anchor="middle" fill="#888888" style="font-size:15px">180${sdeg}</text>
        <text data-a="s23L" x="${s2[0]}" y="${s2[1] + 6}" text-anchor="middle" fill="#888888" style="font-size:15px">180${sdeg}</text>
        <path data-a="ab" pathLength="1" d="M${tA} L${tB}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="cd" pathLength="1" d="M${tC} L${tD}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="tips" d="${tip(tA, hA)} ${tip(tB, hB)} ${tip(tC, hC)} ${tip(tD, hD)}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <g data-a="pts">${[A, B, C, D, O].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#FFFFFF"/>`).join('')}</g>
        <g data-a="names">${name('A', A, -4, -12)}${name('B', B, 4, 24)}${name('C', C, 6, 22)}${name('D', D, 2, -12)}${name('O', O, 9, 24)}</g>
        <path data-a="arc1" pathLength="1" d="${arc(36, ...a1)}" stroke="#F0AC5F" stroke-width="2.5" fill="none"/>
        <path data-a="arc3" pathLength="1" d="${arc(36, ...a3)}" stroke="#F0AC5F" stroke-width="2.5" fill="none"/>
        <path data-a="arc2" pathLength="1" d="${arc(36, ...a2)}" stroke="#EE8FC6" stroke-width="2.5" fill="none"/>
        ${num(1, '#F0AC5F', P(O, 52, mid(a1)), 'a1')}${num(3, '#F0AC5F', P(O, 52, mid(a3)), 'a3')}${num(2, '#EE8FC6', P(O, 52, mid(a2)), 'a2')}`,
      steps: [['ab', 'draw', 0, 500], ['cd', 'draw', 250, 500], ['tips', 'fade', 650, 250], ['pts', 'pop', 700, 250], ['names', 'fade', 750, 300],
        ['arc1', 'draw', 1000, 350], ['arc3', 'draw', 1000, 350], ['w1', 'fade', 1100, 300], ['w3', 'fade', 1100, 300], ['n1', 'fade', 1250, 250], ['n3', 'fade', 1250, 250],
        ['arc2', 'draw', 1550, 300], ['w2', 'fade', 1600, 300], ['n2', 'fade', 1750, 250],
        ['s12', 'draw', 1950, 450], ['s12L', 'fade', 2250, 250], ['s23', 'draw', 2400, 450], ['s23L', 'fade', 2700, 250]],
      end: 2950,
    },
    strip: [
      { svg: '<path d="M2 34 H60 M31 34 L46 8"/><path d="M39 34 A8 8 0 0 0 35 27.1" stroke="#F0AC5F"/><path d="M35 27.1 A8 8 0 0 0 23 34" stroke="#EE8FC6"/>', value: '180°', label: 'linear pair', beat: 'pair-theorem' },
      { svg: '<path d="M2 34 H60 M31 34 V6"/><path d="M25 34 V28 H31" stroke="#EE8FC6"/><path d="M31 28 H37 V34" stroke="#F0AC5F"/>', value: '90° each', label: 'equal linear pair', beat: 'equal-theorem' },
      { svg: '<path d="M8 8 L54 34 M8 34 L54 8"/><path d="M24 17.1 A8 8 0 0 0 24 24.9" stroke="#F0AC5F"/><path d="M38 17.1 A8 8 0 0 1 38 24.9" stroke="#F0AC5F"/>', value: 'equal', label: 'vertical angles', beat: 'vertical-theorem' },
    ],
    parts: [
      { title: 'A proof in Chinese', beat: 'page', still: 'vertical' },
      { title: 'A linear pair adds to 180°', beat: 'pair-line', still: 'pair-measures' },
      { title: 'An equal pair: 90° each', beat: 'equal-pair', still: 'equal-solve' },
      { title: 'Two lines, four angles', beat: 'lines' },
      { title: 'Why vertical angles are equal', beat: 'why-setup', still: 'why-step3' },
      { title: 'The converse is false', beat: 'converse' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Reading the whole page', beat: 'two-r', still: 'resolve' },
    ],
    guesses: [
      { beat: 'claim', q: 'What the page claims', opts: { vertical: 'Angles across O are equal', perp: 'The lines meet at right angles', pair: 'Side-by-side angles are equal' }, right: 'vertical' },
      { beat: 'why', q: 'The reason for step 4, ∡1 = ∡3', opts: { supp: 'Supplements of one angle are equal', comp: 'Complements of one angle are equal', subst: 'Substitution' }, right: 'supp' },
      { beat: 'converse', q: 'Supplementary means a linear pair?', opts: { true: 'True', false: 'False' }, right: 'false' },
      { beat: 'your-turn', q: 'Your turn: complementary vertical angles', opts: { d45: '45°', d90: '90°', d135: '135°' }, right: 'd45' },
      { beat: 'two-r', q: 'What 2∠R means on the page', opts: { right2: 'Two right angles: 180°', straight2: 'Two straight angles: 360°', twiceAOD: 'Twice ∠AOD' }, right: 'right2' },
    ],
  };
})();
