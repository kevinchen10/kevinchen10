// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof figure: △ABC with ∠A gold,
// ∠B pink and ∠C periwinkle, then the one line DE through C parallel to AB; a gold copy of ∠A travels up side AC and lands
// as ∠1, a pink copy of ∠B travels up side BC and lands as ∠3, and ∠1, ∠2, ∠3 fill the straight angle at C: 180°, which
// flies into the Triangle Angle Sum Theorem.
(function () {
  const RAD = Math.PI / 180, k = 40;
  // the lesson's coordinates (A(−3, −1.5), B(3, −1.5), C(0.6, 2.2), line DE at y = 2.2), 40 px to a unit
  const P = (x, y) => [215 + k * x, 190 - k * y];
  const A = P(-3, -1.5), B = P(3, -1.5), C = P(0.6, 2.2), D = P(-4.6, 2.2), E = P(5.4, 2.2);
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const hd = (p, q) => Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD; // heading from p to q, counterclockwise from east
  const at = (c, r, h) => [c[0] + r * Math.cos(h * RAD), c[1] - r * Math.sin(h * RAD)];
  const hA = [0, hd(A, C)], hB = [hd(B, C), 180], hC = [hd(C, A) + 360, hd(C, B) + 360];
  const h1 = [180, hC[0]], h3 = [hC[1], 360];
  const R = 30;
  // an angle mark: its arc (counterclockwise from h0 to h1) and its light wedge, at vertex c
  const arcD = (c, [h0, h1x], r = R) => `M${f(at(c, r, h0))} A${r} ${r} 0 0 0 ${f(at(c, r, h1x))}`;
  const wedgeD = (c, hs, r = R) => `M${f(c)} L${arcD(c, hs, r).slice(1)} Z`;
  const mark = (name, c, hs, color) => `<path data-a="${name}F" d="${wedgeD(c, hs)}" fill="${color}" fill-opacity="0.18" stroke="none"/>` +
    `<path data-a="${name}" pathLength="1" d="${arcD(c, hs)}" stroke="${color}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
  // a copy of a mark drawn about the origin, so a move can carry it (turned half a turn) from its vertex to C
  const copy = (name, from, hs, color) => `<g data-a="${name}On"><g data-a="${name}" data-from="${f(from)}" data-to="${f(C)}" data-rot="180" data-leave style="opacity:0">` +
    `<path d="${wedgeD([0, 0], hs)}" fill="${color}" fill-opacity="0.4" stroke="${color}" stroke-width="2"/></g></g>`;
  const chev = (x, y) => `M${x - 6} ${y - 6} L${x + 2} ${y} L${x - 6} ${y + 6}`;
  const head = (p, dir) => `M${p[0] - dir * 9} ${p[1] - 6} L${p[0]} ${p[1]} L${p[0] - dir * 9} ${p[1] + 6}`;
  const L = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const name = (s, p, dx, dy) => `<text data-a="names" x="${(p[0] + dx).toFixed(1)}" y="${(p[1] + dy).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-style="italic" style="font-size:16px">${s}</text>`;
  const num = (a, s, c, h, color) => `<text data-a="${a}" x="${at(c, R + 12, h)[0].toFixed(1)}" y="${(at(c, R + 12, h)[1] + 5).toFixed(1)}" text-anchor="middle" fill="${color}" style="font-size:14px">${s}</text>`;
  const ang = (c) => `∡<i>${c}</i>`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-gold">${ang('A')}</span> + <span class="c-pink">${ang('B')}</span> + <span class="c-peri">${ang('C')}</span> = <span data-fly="s180">180°</span>`,
    keep: [
      'The three angles of every triangle add to exactly 180°. Measuring only comes close: rounded readouts like 41 + 61 + 79 can add to 181. The proof shows the sum is exact for every shape.',
      'The proof draws the one line DE through C parallel to AB. Alternate interior angles copy <span class="c-gold">∠A</span> to ∠1 and <span class="c-pink">∠B</span> to ∠3, and ∠1, <span class="c-peri">∠2</span>, ∠3 fill the straight angle at C.',
      'Three corollaries follow. If two angles of one triangle equal two of another, the third angles are equal. The acute angles of a right triangle add to 90°. Each angle of an equilateral triangle is 60°.',
      'An <span class="c-lav">exterior angle</span> equals its two remote interior angles together: <span class="c-lav">∡2</span> = <span class="c-gold">∡A</span> + <span class="c-pink">∡B</span>. In SAIL, <span class="c-lav">−25x</span> = (<span class="c-gold">35 − x</span>) + (<span class="c-pink">x + 65</span>), so x = −4.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="tri" pathLength="1" d="M${f(A)} L${f(B)} L${f(C)} Z" stroke="#FFFFFF" stroke-width="2.5" ${L}/>
        ${name('A', A, -14, 18)}${name('B', B, 14, 18)}${name('C', C, 0, -14)}
        ${mark('mA', A, hA, '#F0AC5F')}${mark('mB', B, hB, '#EE8FC6')}${mark('m2', C, hC, '#8C93F5')}
        ${num('n2', '2', C, (hC[0] + hC[1]) / 2, '#8C93F5')}
        <path data-a="de" pathLength="1" d="M${f(D)} L${f(E)}" stroke="#FFFFFF" stroke-width="2.5" ${L}/>
        <path data-a="deHead" d="${head(D, -1)} ${head(E, 1)}" stroke="#FFFFFF" stroke-width="2.5" ${L}/>
        <text data-a="deHead" x="${D[0] + 14}" y="${D[1] - 12}" fill="#FFFFFF" font-style="italic" style="font-size:16px">D</text>
        <text data-a="deHead" x="${E[0] - 14}" y="${E[1] - 12}" text-anchor="end" fill="#FFFFFF" font-style="italic" style="font-size:16px">E</text>
        <path data-a="par" d="${chev(95, D[1])} ${chev(167, A[1])}" stroke="#FFFFFF" stroke-width="2" ${L}/>
        <text data-a="par" x="${D[0] + 4}" y="${D[1] + 26}" fill="#888888" style="font-size:13px">DE ∥ AB</text>
        ${copy('cA', A, hA, '#F0AC5F')}${copy('cB', B, hB, '#EE8FC6')}
        ${mark('m1', C, h1, '#F0AC5F')}${num('n1', '1', C, (h1[0] + h1[1]) / 2, '#F0AC5F')}
        ${mark('m3', C, h3, '#EE8FC6')}${num('n3', '3', C, (h3[0] + h3[1]) / 2, '#EE8FC6')}
        <text data-a="sum" x="${C[0]}" y="${C[1] - 46}" text-anchor="middle" fill="#FFFFFF" style="font-size:16px"><tspan fill="#F0AC5F">∡1</tspan> + <tspan fill="#8C93F5">∡2</tspan> + <tspan fill="#EE8FC6">∡3</tspan> = <tspan data-fly-src="s180">180°</tspan></text>`,
      steps: [['tri', 'draw', 0, 700], ['names', 'fade', 450, 300],
        ['mA', 'draw', 650, 300], ['mAF', 'fade', 650, 300], ['mB', 'draw', 750, 300], ['mBF', 'fade', 750, 300], ['m2', 'draw', 850, 300], ['m2F', 'fade', 850, 300], ['n2', 'fade', 950, 250],
        ['de', 'draw', 1150, 450], ['deHead', 'fade', 1450, 200], ['par', 'pop', 1500, 300],
        ['cAOn', 'fade', 1700, 60], ['cA', 'move', 1720, 600], ['m1', 'draw', 2200, 220], ['m1F', 'fade', 2200, 250], ['n1', 'fade', 2250, 200],
        ['cBOn', 'fade', 1950, 60], ['cB', 'move', 1970, 600], ['m3', 'draw', 2450, 220], ['m3F', 'fade', 2450, 250], ['n3', 'fade', 2500, 200],
        ['sum', 'fade', 2600, 400]],
      end: 3000,
    },
    strip: [
      { svg: '<path d="M3 36 L27 36 L11 10 Z M35 36 L59 36 L43 10 Z"/><path d="M9 36 A6 6 0 0 0 6.2 30.9 M41 36 A6 6 0 0 0 38.2 30.9" stroke="#F0AC5F"/><path d="M21 36 A6 6 0 0 1 23.6 30.9 M53 36 A6 6 0 0 1 55.6 30.9" stroke="#EE8FC6"/><path d="M8.4 15.3 A6 6 0 0 0 14.2 15.1 M40.4 15.3 A6 6 0 0 0 46.2 15.1" stroke="#8C93F5"/>', value: 'equal', label: 'third angles', beat: 'third-angles' },
      { svg: '<path d="M8 36 L56 36 L8 6 Z"/><path d="M8 29 H15 V36" stroke-width="1.6"/><path d="M47 36 A9 9 0 0 1 48.4 31.2" stroke="#F0AC5F"/><path d="M8 15 A9 9 0 0 0 15.6 10.8" stroke="#EE8FC6"/>', value: '90°', label: 'acute angles of a right triangle', beat: 'right-cor' },
      { svg: '<path d="M10 37 L52 37 L31 5 Z"/><path d="M28 21 L34 19 M18 22 L23 24 M39 24 L44 22" stroke-width="1.6"/>', value: '60°', label: 'each angle, equilateral', beat: 'sixty' },
      { svg: '<path d="M4 34 H58"/><path d="M4 34 L20 8 L40 34" /><path d="M48 34 A8 8 0 0 0 35.5 27.6" stroke="#C08CE8"/>', value: '∡A + ∡B', label: 'exterior angle', beat: 'exterior-theorem' },
    ],
    parts: [
      { title: 'Surveyors check their triangles', beat: 'meades', still: 'check-idea' },
      { title: 'Measuring comes close to 180°', beat: 'meet-abc', still: 'confess' },
      { title: 'One parallel line through C', beat: 'need-proof', still: 'three-at-c' },
      { title: 'Copies of ∠A and ∠B fill 180°', beat: 'match-a', still: 'substitute' },
      { title: 'Equal third angles', beat: 'two-triangles', still: 'third-angles' },
      { title: 'Right and equilateral triangles', beat: 'right-tri', still: 'right-any' },
      { title: 'The exterior angle is a sum', beat: 'exterior-recall', still: 'exterior-cancel' },
      { title: 'Your turn: find x in SAIL', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'sum-guess', q: 'What a triangle’s three angles add to', opts: { d90: '90°', d180: '180°', d360: '360°', dep: 'It depends on the triangle' }, right: 'd180', see: 'substitute' },
      { beat: 'which-tool', q: 'Fact that makes equal angles at two points', opts: { vert: 'Vertical angles', pair: 'A linear pair', par: 'Parallel lines and a transversal' }, right: 'par' },
      { beat: 'match-a', q: 'Which angle at C equals ∠A?', opts: { 1: '∠1', 2: '∠2', 3: '∠3' }, right: '1' },
      { beat: 'right-tri', q: 'Right △JIB: ∡I + ∡B', opts: { d45: '45°', d90: '90°', d180: '180°' }, right: 'd90', see: 'right-cor' },
      { beat: 'exterior-guess', q: 'The exterior angle ∡2 equals', opts: { sum: '∡A + ∡B', one: '180° − ∡A − ∡B', a: '∡A' }, right: 'sum', see: 'exterior-cancel' },
      { beat: 'your-turn', q: 'Your turn: x in SAIL', opts: { xm4: 'x = −4', x4: 'x = 4', none: 'x can’t be found' }, right: 'xm4', see: 'your-turn-why' },
    ],
  };
})();
