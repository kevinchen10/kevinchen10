// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's top view: the real car
// (white, 48 px to a meter) with its gold lengths 560 and 200 cm, the pink model on its roof at 1/20 size (10 by 28 cm), the
// twenty pink copies of the model's width stacked along the car's, then the proportion 200/10 = 560/28 with its gray
// extremes and means and the two equal products. "200 · 28" and "10 · 560" fly into a d and b c in the formula.
(function () {
  const it = (v) => `<i>${v}</i>`;
  const g = (x) => `<span class="c-gold">${x}</span>`, p = (x) => `<span class="c-pink">${x}</span>`;
  const t = (x) => `<span class="c-teal">${x}</span>`, l = (x) => `<span class="c-lav">${x}</span>`, gr = (x) => `<span class="c-gray">${x}</span>`;
  const fr = (a, b) => `<span class="s-frac"><span>${a}</span><span>${b}</span></span>`;
  const nw = (x) => `<span style="white-space:nowrap">${x}</span>`; // a short formula never breaks across lines
  const a = g(it('a')), b = p(it('b')), c = g(it('c')), d = p(it('d'));
  const bL = l(it('b'));

  // the top view: world meters (the car is 5.6 by 2, its hood on the right), 48 px to a meter, y up
  const S = 48, X0 = 24, Y0 = 154;
  const P = (q) => `${+(X0 + S * q[0]).toFixed(2)} ${+(Y0 - S * q[1]).toFixed(2)}`;
  const homo = (q, s) => [2.8 + (q[0] - 2.8) * s, 1 + (q[1] - 1) * s];
  const roundRect = (x0, y0, x1, y1, r, n = 6) => {
    const pts = [];
    const corner = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const an = (a0 + 90 * i / n) * Math.PI / 180; pts.push([cx + r * Math.cos(an), cy + r * Math.sin(an)]); } };
    corner(x1 - r, y0 + r, -90); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, 90); corner(x0 + r, y0 + r, 180);
    return pts;
  };
  const BODY = roundRect(0, 0, 5.6, 2, 0.4);
  const INNER = [[[4.4, 0.2], [4.4, 1.8], [3.85, 1.68], [3.85, 0.32]], [[3.85, 0.32], [3.85, 1.68], [1.95, 1.68], [1.95, 0.32]],
    [[1.95, 0.32], [1.95, 1.68], [1.45, 1.55], [1.45, 0.45]]];
  const WHEELS = [1.1, 4.5].flatMap((cx) => [[[cx - 0.36, -0.1], [cx + 0.36, -0.1], [cx + 0.36, 0.14], [cx - 0.36, 0.14]],
    [[cx - 0.36, 1.86], [cx + 0.36, 1.86], [cx + 0.36, 2.1], [cx - 0.36, 2.1]]]);
  const path = (pts, s = 1) => 'M' + pts.map((q) => P(homo(q, s))).join(' L') + ' Z';
  const M = 1 / 20;
  // where things sit in px
  const top = Y0 - S * 2, right = X0 + S * 5.6;           // 58, 292.8
  const mx0 = X0 + S * homo([0, 0], M)[0], mx1 = X0 + S * homo([5.6, 0], M)[0];
  const my0 = Y0 - S * homo([0, 2], M)[1], my1 = Y0 - S * homo([0, 0], M)[1];
  // the twenty copies of the model's width, stacked along the car's right side
  const cx = right + 7, step = (Y0 - top) / 20;
  const copies = [`M${cx} ${top} V${Y0}`, ...Array.from({ length: 21 }, (_, i) => `M${cx - 2.5} ${+(top + i * step).toFixed(2)} H${cx + 2.5}`)].join(' ');
  // the gold dimension lines, with end ticks
  const dimH = (y, x0, x1) => `M${x0} ${y} H${x1} M${x0} ${y - 5} V${y + 5} M${x1} ${y - 5} V${y + 5}`;
  const dimV = (x, y0, y1) => `M${x} ${y0} V${y1} M${x - 5} ${y0} H${x + 5} M${x - 5} ${y1} H${x + 5}`;
  const mcx = (mx0 + mx1) / 2, mcy = (my0 + my1) / 2;
  // the proportion below the car: two stacked fractions, gray tags above and below like the lesson's
  const F1 = 62, F2 = 150, NUM = 236, BAR = 243, DEN = 264;
  const fs = (n) => `style="font-size:${n}px"`; // the shared style sets every text's size, so each one says its own
  const num = (x, y, v, col) => `<text x="${x}" y="${y}" text-anchor="middle" ${fs(20)} fill="${col}">${v}</text>`;
  const tagT = (x, y, w) => `<text x="${x}" y="${y}" text-anchor="middle" ${fs(12)} fill="#888888">${w}</text>`;
  const GOLD = '#F0AC5F', PINK = '#EE8FC6';

  window.LESSON_SUMMARY = {
    key: `${gr('If')} ${fr(a, b)} = ${fr(c, d)}${gr(',')} ${gr('then')} ${nw(`<span data-fly="ad">${a}&thinsp;${d}</span> = <span data-fly="bc">${b}&thinsp;${c}</span>`)}`,
    keep: [
      `A ratio compares by dividing: the car is ${g('200')} cm wide and the model ${p('10')} cm, a ratio of ${nw(`${g('200')}/${p('10')} = ${t('20')}`)}. Use one unit for both lengths: ${g('72')}/${p('48')} in inches and ${g('6')}/${p('4')} in feet both give ${t('1.5')}.`,
      `Two equal ratios make a proportion: ${nw(`${g('200')}/${p('10')} = ${g('560')}/${p('28')}`)}. Every length of the car is ${t('20')} times the model’s, so their lengths are proportional and the model is similar to the car: the same shape, smaller.`,
      `In ${nw(`${it('a')}/${it('b')} = ${it('c')}/${it('d')}`)} the extremes’ product equals the means’: ${nw(`${it('a')}&thinsp;${it('d')} = ${it('b')}&thinsp;${it('c')}`)}. So ${nw(`${g('200')}/${p('10')} = ${g('560')}/${p(it('x'))}`)} gives ${nw(`${g('200')}${p(it('x'))} = 5,600`)} and ${nw(`${p(it('x'))} = ${p('28')}`)} cm, and 22/7 ≠ 355/113 because ${nw('22 · 113 = 2,486')} but ${nw('7 · 355 = 2,485')}.`,
      `When both means are the same number, ${nw(`${it('a')}/${bL} = ${bL}/${it('c')}`)}, ${bL} is the geometric mean: ${nw(`${bL}² = ${it('a')}${it('c')}`)}, so ${nw(`${bL} = √(${it('a')}${it('c')})`)}. Between 4 and 25 it is ${nw(`√100 = ${l('10')}`)}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${WHEELS.map((w) => `<path data-a="wheels" d="${path(w)}" fill="#555555" stroke="#FFFFFF" stroke-width="1.2"/>`).join('')}
        <path data-a="body" pathLength="1" d="${path(BODY)}" fill="#000000" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"/>
        ${INNER.map((q) => `<path data-a="inner" pathLength="1" d="${path(q)}" fill="none" stroke="#FFFFFF" stroke-width="1.4"/>`).join('')}
        <path data-a="len" pathLength="1" d="${dimH(top - 16, X0, right)}" stroke="${GOLD}" stroke-width="1.5" fill="none"/>
        <text data-a="lenL" x="${(X0 + right) / 2}" y="${top - 23}" text-anchor="middle" ${fs(15)} fill="${GOLD}">560 cm</text>
        <path data-a="wid" pathLength="1" d="${dimV(right + 18, top, Y0)}" stroke="${GOLD}" stroke-width="1.5" fill="none"/>
        <text data-a="widL" x="${right + 27}" y="${(top + Y0) / 2 + 5}" ${fs(15)} fill="${GOLD}">200 cm</text>
        <path data-a="model" d="${path(BODY, M)}" fill="none" stroke="${PINK}" stroke-width="1.6"/>
        <path data-a="model" d="${INNER.map((q) => path(q, M)).join(' ')}" fill="none" stroke="${PINK}" stroke-width="0.8"/>
        <path data-a="leader" pathLength="1" d="M${mcx} ${my1 + 3} V${Y0 + 26}" stroke="#888888" stroke-width="1" fill="none"/>
        <text data-a="modelL" x="${mcx}" y="${Y0 + 42}" text-anchor="middle" ${fs(14)} fill="${PINK}">the model: 10 cm by 28 cm</text>
        <path data-a="copies" pathLength="1" d="${copies}" stroke="${PINK}" stroke-width="1.5" fill="none"/>
        <g data-a="prop">${num(F1, NUM, 200, GOLD)}${num(F1, DEN, 10, PINK)}${num(F2, NUM, 560, GOLD)}${num(F2, DEN, 28, PINK)}
          <path d="M${F1 - 22} ${BAR} H${F1 + 22} M${F2 - 22} ${BAR} H${F2 + 22}" stroke="#FFFFFF" stroke-width="1.5"/>
          <text x="${(F1 + F2) / 2}" y="${BAR + 7}" text-anchor="middle" ${fs(20)} fill="#FFFFFF">=</text></g>
        <g data-a="tags">${tagT(F1, NUM - 22, 'extreme')}${tagT(F1, DEN + 18, 'mean')}${tagT(F2, NUM - 22, 'mean')}${tagT(F2, DEN + 18, 'extreme')}</g>
        <text data-a="ext" x="214" y="${NUM}" ${fs(19)} fill="#FFFFFF"><tspan data-fly-src="ad"><tspan fill="${GOLD}">200</tspan> · <tspan fill="${PINK}">28</tspan></tspan> = 5,600<tspan dx="8" fill="#888888" style="font-size:13px">extremes</tspan></text>
        <text data-a="means" x="214" y="${DEN}" ${fs(19)} fill="#FFFFFF"><tspan data-fly-src="bc"><tspan fill="${PINK}">10</tspan> · <tspan fill="${GOLD}">560</tspan></tspan> = 5,600<tspan dx="8" fill="#888888" style="font-size:13px">means</tspan></text>`,
      steps: [['body', 'draw', 0, 650], ['wheels', 'fade', 250, 300], ['inner', 'draw', 400, 450],
        ['len', 'draw', 750, 380], ['lenL', 'fade', 900, 250], ['wid', 'draw', 950, 330], ['widL', 'fade', 1100, 250],
        ['model', 'pop', 1300, 320], ['leader', 'draw', 1400, 250], ['modelL', 'fade', 1550, 250], ['copies', 'draw', 1700, 450],
        ['prop', 'fade', 2000, 320], ['tags', 'fade', 2200, 250], ['ext', 'fade', 2350, 300], ['means', 'fade', 2550, 300]],
      end: 2900,
    },
    parts: [
      { title: 'The photo’s tiny model', beat: 'photo', still: 'true-size' },
      { title: 'How long is the model?', beat: 'measures', still: 'model-guess' },
      { title: 'Ratio: compare by dividing', beat: 'ratio', still: 'units-feet' },
      { title: 'Equal ratios make a proportion', beat: 'same-ratio', still: 'proportional' },
      { title: 'Means and extremes', beat: 'terms', still: 'products-guess' },
      { title: 'Why ad = bc, then x = 28', beat: 'need-fractions', still: 'cancel' },
      { title: 'The geometric mean of 4 and 25', beat: 'same-means', still: 'geo-root' },
      { title: 'Your turn: 22/7 and 355/113', beat: 'pi', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'puzzle', q: 'Why the near car looks no bigger', opts: { model: 'The near car is a small model', same: 'The two cars are the same size', band: 'The band is painted narrower' }, right: 'model', see: 'true-size' },
      { beat: 'model-guess', q: 'Length of the 10 cm wide model', opts: { l28: '28 cm', l56: '56 cm', l370: '370 cm' }, right: 'l28' },
      { beat: 'which-means', q: 'The means of 7/11 = 21/33', opts: { m1121: '11 and 21', m733: '7 and 33', m721: '7 and 21' }, right: 'm1121' },
      { beat: 'products-guess', q: 'Means’ product vs. extremes’ product', opts: { eq: 'They’re equal', mb: 'The means’ product is bigger', eb: 'The extremes’ product is bigger' }, right: 'eq' },
      { beat: 'clear-idea', q: 'Multiply a/b = c/d by what?', opts: { bd: 'b · d', b: 'b', ad: 'a · d' }, right: 'bd', see: 'cancel' },
      { beat: 'same-means', q: 'The b that makes 4/b = b/25', opts: { g10: '10', g145: '14.5', g21: '21' }, right: 'g10', see: 'geo-root' },
      { beat: 'your-turn', q: 'Your turn: is 22/7 = 355/113?', opts: { yes: 'Yes', no: 'No', cant: 'Can’t tell without a calculator' }, right: 'no', see: 'your-turn-why' },
    ],
  };
})();
