// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof figure: quadrilateral ABCD
// with ∠A gold, ∠B pink, ∠C teal and ∠D lavender, then the periwinkle diagonal AC cuts it into two triangles, each 180°;
// together they give the four corners 360°, which flies into the Quadrilateral Angle Sum Theorem.
(function () {
  const RAD = Math.PI / 180, k = 40;
  // the lesson's ABCD (A(−3.6, −2.2), B(3.4, −2.6), C(2.2, 2.6), D(−1.8, 1.8)), 40 px to a unit
  const P = (x, y) => [235 + k * x, 162 - k * y];
  const A = P(-3.6, -2.2), B = P(3.4, -2.6), C = P(2.2, 2.6), D = P(-1.8, 1.8);
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const hd = (p, q) => Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD; // heading from p to q, counterclockwise from east
  const at = (c, r, h) => [c[0] + r * Math.cos(h * RAD), c[1] - r * Math.sin(h * RAD)];
  // ABCD runs counterclockwise, so each inside angle turns counterclockwise from the next vertex to the previous one
  const span = (V, next, prev) => { const h0 = hd(V, next); let h1 = hd(V, prev); while (h1 < h0) h1 += 360; return [h0, h1]; };
  const R = 26;
  const arcD = (c, [h0, h1]) => `M${f(at(c, R, h0))} A${R} ${R} 0 0 0 ${f(at(c, R, h1))}`;
  const mark = (name, c, hs, color) => `<path data-a="${name}F" d="M${f(c)} L${arcD(c, hs).slice(1)} Z" fill="${color}" fill-opacity="0.2" stroke="none"/>` +
    `<path data-a="${name}" pathLength="1" d="${arcD(c, hs)}" stroke="${color}" stroke-width="2.5" fill="none"/>`;
  const name = (s, p, dx, dy) => `<text data-a="names" x="${(p[0] + dx).toFixed(1)}" y="${(p[1] + dy).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" style="font-size:16px">${s}</text>`;
  const mid3 = (p, q, r) => [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3];
  const t1 = mid3(A, B, C), t2 = mid3(A, C, D);
  const ang = (c) => `∡<i>${c}</i>`;
  const gold = '#F0AC5F', pink = '#EE8FC6', teal = '#5CD0B3', lav = '#C08CE8';
  const chev = (x, y, dx, dy) => `M${x - 4 * dx - 4 * dy} ${y - 4 * dy + 4 * dx} L${x} ${y} L${x - 4 * dx + 4 * dy} ${y - 4 * dy - 4 * dx}`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-gold">${ang('A')}</span> + <span class="c-pink">${ang('B')}</span> + <span class="c-teal">${ang('C')}</span> + <span class="c-lav">${ang('D')}</span> = <span data-fly="s360">360°</span>`,
    keep: [
      'A quadrilateral ABCD has four sides, four vertices and four angles. Two sides that share a vertex are consecutive; two that never touch are opposite, like BC and DA. Across from ∠B sits ∠D.',
      'Five special names: a parallelogram has both pairs of opposite sides <span class="c-gold">parallel</span>, a trapezoid exactly one pair, a rhombus four <span class="c-teal">equal sides</span>, a rectangle four <span class="c-lav">equal angles</span>, and a square both.',
      'The <span class="c-peri">diagonal AC</span> cuts a convex quadrilateral into two triangles, so its four angles add up to 180° + 180° = 360°. In a dented (concave) one the diagonal can run outside, so the lesson sticks to convex shapes.',
      'Rectangle Corollary: four <span class="c-lav">equal angles</span> share 360°, so each is 360° ÷ 4 = 90°. BOLT, with four equal angles, must be a rectangle, but not necessarily a square.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="t1" d="M${f(A)} L${f(B)} L${f(C)} Z" fill="#FFFFFF" fill-opacity="0.1" stroke="none"/>
        <path data-a="t2" d="M${f(A)} L${f(C)} L${f(D)} Z" fill="#FFFFFF" fill-opacity="0.1" stroke="none"/>
        <path data-a="quad" pathLength="1" d="M${f(A)} L${f(B)} L${f(C)} L${f(D)} Z" stroke="#FFFFFF" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
        ${name('A', A, -14, 16)}${name('B', B, 14, 20)}${name('C', C, 8, -12)}${name('D', D, -12, -10)}
        ${mark('mA', A, span(A, B, D), gold)}${mark('mB', B, span(B, C, A), pink)}${mark('mC', C, span(C, D, B), teal)}${mark('mD', D, span(D, A, C), lav)}
        <path data-a="ac" pathLength="1" d="M${f(A)} L${f(C)}" stroke="#8C93F5" stroke-width="2.5" fill="none"/>
        <text data-a="t1L" x="${(t1[0] + 10).toFixed(1)}" y="${(t1[1] + 10).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" style="font-size:16px">180°</text>
        <text data-a="t2L" x="${(t2[0] - 8).toFixed(1)}" y="${(t2[1] + 2).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" style="font-size:16px">180°</text>
        <text data-a="sum" x="16" y="30" fill="#FFFFFF" style="font-size:16px"><tspan fill="${gold}">∡A</tspan> + <tspan fill="${pink}">∡B</tspan> + <tspan fill="${teal}">∡C</tspan> + <tspan fill="${lav}">∡D</tspan> = <tspan data-fly-src="s360">360°</tspan></text>`,
      steps: [['quad', 'draw', 0, 800], ['names', 'fade', 500, 300],
        ['mA', 'draw', 800, 300], ['mAF', 'fade', 800, 300], ['mB', 'draw', 920, 300], ['mBF', 'fade', 920, 300],
        ['mC', 'draw', 1040, 300], ['mCF', 'fade', 1040, 300], ['mD', 'draw', 1160, 300], ['mDF', 'fade', 1160, 300],
        ['ac', 'draw', 1450, 500],
        ['t1', 'fade', 1950, 300], ['t1L', 'pop', 2000, 300], ['t2', 'fade', 2250, 300], ['t2L', 'pop', 2300, 300],
        ['sum', 'fade', 2550, 400]],
      end: 3000,
    },
    strip: [
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="${chev(26, 36, 1, 0)} ${chev(40, 6, 1, 0)}" stroke="${gold}" stroke-width="1.8"/><path d="${chev(14.0, 18.9, 0.42, -0.9)} ${chev(48.4, 22.3, 0.42, -0.9)}" stroke="${pink}" stroke-width="1.8"/>`, value: 'parallelogram', label: 'two parallel pairs', beat: 'parallelogram' },
      { svg: `<path d="M4 36 H58 L44 6 H18 Z"/><path d="${chev(34, 36, 1, 0)} ${chev(34, 6, 1, 0)}" stroke="${gold}" stroke-width="1.8"/>`, value: 'trapezoid', label: 'exactly one parallel pair', beat: 'trapezoid' },
      { svg: `<path d="M4 21 L31 4 L58 21 L31 38 Z"/><path d="M15.2 9.5 L19.8 16.5 M42.2 9.5 L46.8 16.5 M15.2 32.5 L19.8 25.5 M42.2 32.5 L46.8 25.5" stroke="${teal}" stroke-width="1.8"/>`, value: 'rhombus', label: 'four equal sides', beat: 'rhombus' },
      { svg: `<path d="M6 6 H56 V36 H6 Z"/><path d="M6 13 A7 7 0 0 0 13 6 M49 6 A7 7 0 0 0 56 13 M56 29 A7 7 0 0 0 49 36 M13 36 A7 7 0 0 0 6 29" stroke="${lav}" stroke-width="1.8"/>`, value: 'rectangle', label: 'four equal angles', beat: 'rectangle' },
      { svg: `<path d="M16 6 H46 V36 H16 Z"/><path d="M16 13 A7 7 0 0 0 23 6 M39 6 A7 7 0 0 0 46 13 M46 29 A7 7 0 0 0 39 36 M23 36 A7 7 0 0 0 16 29" stroke="${lav}" stroke-width="1.8"/><path d="M31 2 V10 M31 32 V40 M12 21 H20 M42 21 H50" stroke="${teal}" stroke-width="1.8"/>`, value: 'square', label: 'equal sides and equal angles', beat: 'square' },
    ],
    parts: [
      { title: 'Four-sided frames', beat: 'window', still: 'two-outlines' },
      { title: 'Vertices, sides and angles', beat: 'quadrilateral', still: 'sides-angles' },
      { title: 'Consecutive or opposite', beat: 'consecutive', still: 'opposite' },
      { title: 'Five special names', beat: 'marks', still: 'square' },
      { title: 'Two triangles make 360°', beat: 'triangle-sum', still: 'pieces' },
      { title: 'A dent breaks the diagonal', beat: 'confess', still: 'convex' },
      { title: 'Each rectangle angle is 90°', beat: 'rect-guess', still: 'corollary' },
      { title: 'Your turn: name BOLT', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'opp-side', q: 'Side opposite BC', opts: { AB: 'AB', BC: 'BC', CD: 'CD', DA: 'DA' }, right: 'DA' },
      { beat: 'opp-angle', q: 'Angle opposite ∠B', opts: { A: '∠A', B: '∠B', C: '∠C', D: '∠D' }, right: 'D' },
      { beat: 'sum-guess', q: 'Sum of a quadrilateral’s four angles', opts: { d180: '180°', d270: '270°', d360: '360°', dep: 'It depends on the shape' }, right: 'd360', see: 'pieces' },
      { beat: 'rect-guess', q: 'Each angle of a rectangle', opts: { d45: '45°', d90: '90°', d120: '120°', dep: 'It depends on the rectangle' }, right: 'd90' },
      { beat: 'your-turn', q: 'Your turn: BOLT has four equal angles', opts: { rect: 'Rectangle', square: 'Square', rhom: 'Rhombus' }, right: 'rect', see: 'your-turn-why' },
    ],
  };
})();
