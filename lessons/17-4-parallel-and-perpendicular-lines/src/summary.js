// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the runner from the opening and the end, on
// its grid (12.6 px to a square): the upper arm AB and the thigh CD draw with their teal slopes 4/5, a ghost of AB slides down onto
// CD, then the shin DE draws with its lavender slope −5/4 and the right angle at D; "parallel" and "perpendicular" fly into the key.
(function () {
  const s = 12.6, X0 = 78, Y0 = 226;
  const P = ([x, y]) => [+(X0 + x * s).toFixed(1), +(Y0 - y * s).toFixed(1)];
  const A = P([8, 12]), B = P([3, 8]), C = P([5, 4]), D = P([0, 0]), E = P([-4, 5]);
  const poly = (pts) => 'M' + pts.map((p) => P(p).join(' ')).join(' L');
  const grid = [];
  for (let x = -5; x <= 15; x++) grid.push(`M${P([x, -4])[0]} ${P([0, -4])[1]} V${P([0, 17])[1]}`);
  for (let y = -4; y <= 17; y++) grid.push(`M${P([-5, 0])[0]} ${P([0, y])[1]} H${P([15, 0])[0]}`);
  // the right angle at D, 11 px along DC and along DE
  const u = (p) => { const dx = p[0] - D[0], dy = p[1] - D[1], L = Math.hypot(dx, dy); return [dx / L * 11, dy / L * 11]; };
  const uc = u(C), ue = u(E), f = (n) => +n.toFixed(1);
  const sq = `M${f(D[0] + uc[0])} ${f(D[1] + uc[1])} L${f(D[0] + uc[0] + ue[0])} ${f(D[1] + uc[1] + ue[1])} L${f(D[0] + ue[0])} ${f(D[1] + ue[1])}`;
  const head = P([9.5, 15]);
  const m1 = '<span class="c-teal"><i>m</i><sub>1</sub></span>', m2 = '<span class="c-lav"><i>m</i><sub>2</sub></span>';
  const seg = (a, b) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
  const dot = (p) => `<circle data-a="pts" cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#FFFFFF"/>`;
  const name = (t, p, dx, dy, anchor = 'middle') => `<text data-a="names" x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="${anchor}" fill="#FFFFFF" font-size="15">${t}</text>`;
  const tag = (a, t, p, color, anchor = 'middle') => `<text data-a="${a}" x="${p[0]}" y="${p[1]}" text-anchor="${anchor}" fill="${color}" font-size="16">${t}</text>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="par"><span class="c-white">parallel</span></span>: ${m1} = ${m2}<br><span data-fly="perp"><span class="c-white">perpendicular</span></span>: ${m1}&thinsp;${m2} = −1`,
    keep: [
      'Two lines that aren’t vertical are parallel exactly when their slopes are equal: <span style="white-space:nowrap">' + m1 + ' = ' + m2 + '</span>. The runner’s upper arm AB and thigh CD both have slope <span class="c-teal">4/5</span>.',
      'They are perpendicular exactly when their slopes multiply to −1. To get a perpendicular slope, flip the slope over and change its sign: <span class="c-teal">4/5</span> becomes <span class="c-lav">−5/4</span>.',
      'Flipping without the sign change fails: <span class="c-teal">3/5</span> · 5/3 = +1, not −1. So LN needs slope <span class="c-lav">−5/3</span> to be perpendicular to JK, which puts N at (18, −27), not (18, 23).',
      'A vertical line has no slope, so both rules leave it out. A vertical and a horizontal line are perpendicular, but there is no product to take.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <g data-a="body" stroke="#888888" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.6">
          <path d="${poly([[-5, -4], [15, -4]])}" stroke-width="1.5"/><path d="${seg(C, A)}"/><path d="${poly([[3, 8], [4.5, 5.5]])}"/>
          <path d="${poly([[5, 4], [10, 2], [10, -4]])}"/><path d="${poly([[8, 12], [12, 10], [14, 13]])}"/><circle cx="${head[0]}" cy="${head[1]}" r="${f(1.6 * s)}"/></g>
        <path data-a="ab" pathLength="1" d="${seg(B, A)}" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="cd" pathLength="1" d="${seg(D, C)}" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="de" pathLength="1" d="${seg(E, D)}" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <g data-a="ghostIn"><g data-a="ghost" data-from="${B[0]} ${B[1]}" data-to="${D[0]} ${D[1]}" data-leave style="opacity:0"><path d="M0 0 L${f(A[0] - B[0])} ${f(A[1] - B[1])}" stroke="#5CD0B3" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="7 6" fill="none"/></g></g>
        <path data-a="sq" d="${sq}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        ${[A, B, C, D, E].map(dot).join('')}
        ${name('A', A, 3, -11)}${name('B', B, -10, 5, 'end')}${name('C', C, 10, 5, 'start')}${name('D', D, 0, 22)}${name('E', E, -6, -9, 'end')}
        ${tag('abT', '4/5', P([4.5, 10.7]), '#5CD0B3')}${tag('cdT', '4/5', P([3.6, 1.1]), '#5CD0B3')}${tag('deT', '−5/4', [54, 222], '#C08CE8', 'end')}
        <text data-a="parT" x="292" y="56" fill="#888888" font-size="15">AB and CD</text>
        <text data-a="parEq" x="292" y="84" fill="#FFFFFF"><tspan fill="#5CD0B3">4/5</tspan> = <tspan fill="#5CD0B3">4/5</tspan></text>
        <text data-a="parW" x="292" y="112" fill="#FFFFFF"><tspan data-fly-src="par">parallel</tspan></text>
        <text data-a="perpT" x="292" y="164" fill="#888888" font-size="15">CD and DE</text>
        <text data-a="perpEq" x="292" y="192" fill="#FFFFFF"><tspan fill="#5CD0B3">4/5</tspan> · (<tspan fill="#C08CE8">−5/4</tspan>) = −1</text>
        <text data-a="perpW" x="292" y="220" fill="#FFFFFF"><tspan data-fly-src="perp">perpendicular</tspan></text>`,
      steps: [['grid', 'fade', 0, 450], ['body', 'fade', 120, 450], ['pts', 'pop', 300, 300], ['names', 'fade', 380, 300],
        ['ab', 'draw', 420, 420], ['abT', 'fade', 760, 260], ['cd', 'draw', 760, 420], ['cdT', 'fade', 1080, 260],
        ['ghostIn', 'fade', 1060, 40], ['ghost', 'move', 1100, 700], ['parT', 'fade', 1250, 250], ['parEq', 'fade', 1350, 300], ['parW', 'fade', 1550, 300],
        ['de', 'draw', 1650, 420], ['deT', 'fade', 1980, 260], ['sq', 'fade', 2050, 220],
        ['perpT', 'fade', 2150, 250], ['perpEq', 'fade', 2250, 300], ['perpW', 'fade', 2450, 300]],
      end: 2750,
    },
    strip: [
      { svg: '<path d="M6 32 L30 8 M30 38 L54 14"/>', value: `${m1} = ${m2}`, label: 'parallel', beat: 'card-par' },
      { svg: '<path d="M10 36 L40 6 M14 10 L44 40"/><path d="M28.5 17.5 L32 21 L28.5 24.5" stroke-width="1.5"/>', value: `${m1}&thinsp;${m2} = −1`, label: 'perpendicular', beat: 'card-perp' },
      { svg: '<path d="M31 3 V39 M6 21 H56"/>', value: 'no product', label: 'vertical with horizontal', beat: 'nonvertical' },
    ],
    parts: [
      { title: 'Slopes on a runner’s limbs', beat: 'runner', still: 'puzzle' },
      { title: 'Parallel lines turn together', beat: 'direction', still: 'par-explore' },
      { title: 'Why parallel means m₁ = m₂', beat: 'need-par', still: 'asa-guess' },
      { title: 'Perpendicular slopes multiply to −1', beat: 'perp-explore', still: 'product-guess' },
      { title: 'The proof with an altitude', beat: 'need-perp', still: 'product' },
      { title: 'Vertical lines left out', beat: 'nonvertical' },
      { title: 'Your turn: find N', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the runner', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'ab-cd', q: 'Slopes of AB and CD', opts: { both: 'both 4/5', flip: '4/5 and 5/4', neg: '4/5 and −4/5' }, right: 'both' },
      { beat: 'cd-de', q: 'Slope of the shin DE', opts: { m54: '−5/4', m45: '−4/5', p54: '5/4' }, right: 'm54' },
      { beat: 'idea-par', q: 'How to make two slopes plainly equal', opts: { tri: 'Equal runs, then show the rises equal', meet: 'Find where the lines meet', long: 'Make the lines equally long' }, right: 'tri' },
      { beat: 'asa-guess', q: 'What △PQR and △STU are', opts: { asa: 'They\'re congruent, by A.S.A.', sim: 'Similar, but not congruent', none: 'Nothing yet' }, right: 'asa' },
      { beat: 'product-guess', q: 'm₁ times m₂ for perpendicular lines', opts: { m1: '−1', p1: '1', zero: '0', dep: 'It depends on the lines' }, right: 'm1' },
      { beat: 'which-result', q: 'The result that ties FK, GK and KH', opts: { alt: 'The Altitude Mean Corollary', pyth: 'The Pythagorean Theorem', mid: 'The Midsegment Theorem' }, right: 'alt', see: 'mean-eq' },
      { beat: 'your-turn', q: 'Your turn: y for N(18, y)', opts: { m27: 'y = −27', p23: 'y = 23', m11: 'y = −11', p7: 'y = 7' }, right: 'm27', see: 'your-turn-why' },
    ],
  };
})();
