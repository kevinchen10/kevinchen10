// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the theorem's figure, △ABC with D and E
// 0.4 of the way down its sides (40 px to a unit): the white triangle first, then the lavender parallel DE with its gray
// chevrons and BC's, then the four pieces in their colors (AD gold, DB pink, AE periwinkle, EC teal) with their names, which
// fly into the proportion. Colors are the lesson's roles: gold and pink the top and bottom pieces of the first side,
// periwinkle and teal those of the second side, lavender the parallel cut.
(function () {
  const it = (v) => `<i>${v}</i>`;
  const g = (x) => `<span class="c-gold">${x}</span>`, p = (x) => `<span class="c-pink">${x}</span>`;
  const v = (x) => `<span class="c-peri">${x}</span>`, t = (x) => `<span class="c-teal">${x}</span>`;
  const l = (x) => `<span class="c-lav">${x}</span>`, gr = (x) => `<span class="c-gray">${x}</span>`;
  const fr = (a, b) => `<span class="s-frac"><span>${a}</span><span>${b}</span></span>`;
  const sl = (a, b) => `${a}/${b}`;
  const nw = (x) => `<span style="white-space:nowrap">${x}</span>`; // a short formula never breaks across lines
  const fly = (name, x) => `<span data-fly="${name}">${x}</span>`;

  // the figure: world units of the lesson's △ABC (y up), 40 px to a unit
  const S = 40, X = (x) => +(235 + S * (x - 0.1)).toFixed(1), Y = (y) => +(30 + S * (4.4 - y)).toFixed(1);
  const P = (q) => [X(q[0]), Y(q[1])];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const A = P([-0.8, 4.4]), B = P([-4, -1.6]), C = P([4.2, -1.6]);
  const D = lerp(A, B, 0.4), E = lerp(A, C, 0.4);
  const xy = (q) => `${+q[0].toFixed(1)} ${+q[1].toFixed(1)}`;
  const seg = (a, b) => `M${xy(a)} L${xy(b)}`;
  const chev = (a, b) => { const m = lerp(a, b, 0.5); return `M${m[0] - 5} ${m[1] - 5} L${m[0] + 2} ${m[1]} L${m[0] - 5} ${m[1] + 5}`; };
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', PERI = '#8C93F5', TEAL = '#5CD0B3', LAV = '#C08CE8', GRAY = '#888888', WHITE = '#FFFFFF';
  const fs = (n) => `style="font-size:${n}px"`;
  const name = (q, dx, dy, s, anchor = 'middle') => `<text x="${+(q[0] + dx).toFixed(1)}" y="${+(q[1] + dy).toFixed(1)}" text-anchor="${anchor}" font-style="italic" ${fs(18)} fill="${WHITE}">${s}</text>`;
  const piece = (a, id, q, dx, dy, s, col, anchor) => `<text data-a="${a}" x="${+(q[0] + dx).toFixed(1)}" y="${+(q[1] + dy).toFixed(1)}" text-anchor="${anchor}" font-style="italic" ${fs(18)} fill="${col}"><tspan data-fly-src="${id}">${s}</tspan></text>`;
  const mAD = lerp(A, D, 0.5), mDB = lerp(D, B, 0.5), mAE = lerp(A, E, 0.5), mEC = lerp(E, C, 0.5);

  window.LESSON_SUMMARY = {
    key: `${gr('If')} ${l(it('DE'))} ∥ ${it('BC')}${gr(',')} ${gr('then')} ${nw(`${fr(fly('ad', g(it('AD'))), fly('db', p(it('DB'))))} = ${fr(fly('ae', v(it('AE'))), fly('ec', t(it('EC'))))}`)}`,
    keep: [
      `A line parallel to one side of a triangle cuts the other two sides in the same ratio, top piece over bottom piece: ${nw(`${l(it('DE'))} ∥ ${it('BC')}`)} gives ${nw(`${sl(g(it('AD')), p(it('DB')))} = ${sl(v(it('AE')), t(it('EC')))}`)}. A midsegment is the simplest case: both ratios are 1.`,
      `Why: △ADE and △DEB share the altitude from E, so their areas are in the ratio ${nw(sl(g(it('AD')), p(it('DB'))))}; in the same way △ADE and △DEC give ${nw(sl(v(it('AE')), t(it('EC'))))}. Since ${nw(`${l(it('DE'))} ∥ ${it('BC')}`)}, △DEB and △DEC have equal altitudes on the base ${l(it('DE'))}, so equal areas, and the two ratios are equal.`,
      `The corollary: the pieces are proportional to the whole sides too, ${nw(`${sl(g(it('AD')), it('AB'))} = ${sl(v(it('AE')), it('AC'))}`)} and ${nw(`${sl(p(it('DB')), it('AB'))} = ${sl(t(it('EC')), it('AC'))}`)}.`,
      `Pair the pieces the same way on both sides. The dam’s ${nw(`${sl(g('80'), p('160'))} = ${sl(v('100'), t(it('YM')))}`)} gives ${nw(`${t(it('YM'))} = ${t('200')} m`)}, and in △WNE ${nw(`${sl(g('12'), p(it('IN')))} = ${sl(v('18'), t('24'))}`)} gives ${nw(`${p(it('IN'))} = ${p('16')}`)}; flipping one side gives the wrong answer 9.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="base" pathLength="1" d="${seg(B, C)}" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="sides" pathLength="1" d="${seg(B, A)} L${xy(C)}" stroke="${WHITE}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
        <g data-a="names">${name(A, 0, -10, 'A')}${name(B, -10, 18, 'B')}${name(C, 10, 18, 'C')}${name(D, -12, 4, 'D', 'end')}${name(E, 12, 4, 'E', 'start')}</g>
        <path data-a="cut" pathLength="1" d="${seg(D, E)}" stroke="${LAV}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="chev" d="${chev(D, E)} ${chev(B, C)}" stroke="${GRAY}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="ad" pathLength="1" d="${seg(A, D)}" stroke="${GOLD}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="db" pathLength="1" d="${seg(D, B)}" stroke="${PINK}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="ae" pathLength="1" d="${seg(A, E)}" stroke="${PERI}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="ec" pathLength="1" d="${seg(E, C)}" stroke="${TEAL}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle data-a="pts" cx="${+D[0].toFixed(1)}" cy="${D[1]}" r="4.5" fill="${WHITE}"/><circle data-a="pts" cx="${+E[0].toFixed(1)}" cy="${E[1]}" r="4.5" fill="${WHITE}"/>
        ${piece('adL', 'ad', mAD, -12, 2, 'AD', GOLD, 'end')}
        ${piece('dbL', 'db', mDB, -14, 4, 'DB', PINK, 'end')}
        ${piece('aeL', 'ae', mAE, 12, 2, 'AE', PERI, 'start')}
        ${piece('ecL', 'ec', mEC, 14, 4, 'EC', TEAL, 'start')}`,
      steps: [['base', 'draw', 0, 450], ['sides', 'draw', 250, 650], ['names', 'fade', 700, 350],
        ['cut', 'draw', 950, 450], ['pts', 'pop', 950, 300], ['chev', 'fade', 1300, 300],
        ['ad', 'draw', 1550, 300], ['adL', 'fade', 1700, 250], ['db', 'draw', 1800, 350], ['dbL', 'fade', 1950, 250],
        ['ae', 'draw', 2100, 300], ['aeL', 'fade', 2250, 250], ['ec', 'draw', 2350, 350], ['ecL', 'fade', 2500, 250]],
      end: 2800,
    },
    parts: [
      { title: 'The dam’s hidden length', beat: 'johnstown', still: 'numbers' },
      { title: 'A midsegment: both ratios 1', beat: 'simplest', still: 'midsegment-ratio' },
      { title: 'Any parallel, same ratio', beat: 'general', still: 'theorem' },
      { title: 'Areas over a shared altitude', beat: 'need', still: 'ratio-1' },
      { title: 'Equal areas finish the proof', beat: 'bridge-need', still: 'chain' },
      { title: 'Pieces over whole sides', beat: 'corollary-guess', still: 'corollary' },
      { title: 'Your turn: find IN', beat: 'wne', still: 'your-turn-why' },
      { title: 'Back to the dam: 200 m', beat: 'resolve', still: 'resolve-solve' },
    ],
    guesses: [
      { beat: 'ym-guess', q: 'The dam’s wet length YM', opts: { y180: '180 m', y200: '200 m', y128: '128 m' }, right: 'y200', see: 'resolve-solve' },
      { beat: 'midsegment-ratio', q: 'FT/TS and FI/IW at the midpoints', opts: { r12: 'Both ½', r1: 'Both 1', r2: 'Both 2' }, right: 'r1' },
      { beat: 'idea-guess', q: 'Areas of △ADE and △DEB', opts: { ratio: 'Their ratio is AD/DB', same: 'They’re equal', cant: 'We can’t tell without EF' }, right: 'ratio', see: 'ratio-1' },
      { beat: 'bridge-guess', q: 'Areas of △DEB and △DEC', opts: { equal: 'They’re equal', deb: '△DEB is bigger', dec: '△DEC is bigger' }, right: 'equal' },
      { beat: 'corollary-guess', q: 'With DE ∥ BC, is AD/AB = AE/AC?', opts: { yes: 'Yes, always', no: 'No', mid: 'Only for a midsegment' }, right: 'yes' },
      { beat: 'your-turn', q: 'Your turn: IN in △WNE', opts: { n9: '9', n16: '16', n18: '18' }, right: 'n16', see: 'your-turn-why' },
    ],
  };
})();
