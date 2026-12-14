// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's signal figure with legs 3 and 4:
// leg a (gold) and leg b (lavender) around the right angle, the hypotenuse c (periwinkle), then a square on each side, the
// small ones counted out in 9 and 16 unit squares, the tilted one in 25, and 9 + 16 = 25. "a²", "b²" and "c²" fly into the formula.
(function () {
  const u = 26, C = [150, 205];
  const P = (x, y) => [C[0] + x * u, C[1] - y * u]; // world units (y up) to the figure's pixels
  const B = P(3, 0), A = P(0, 4), sqA = [C, B, P(3, -3), P(0, -3)], sqB = [C, A, P(-4, 4), P(-4, 0)], sqC = [A, B, P(7, 3), P(4, 7)];
  const poly = (pts) => 'M' + pts.map((p) => p.join(' ')).join(' L') + ' Z';
  const mid = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  // unit-square grid lines inside a square [p, q, q + n, p + n] of n cells a side
  const cells = (sq, n) => {
    const [p, q, , s] = sq, d = [(q[0] - p[0]) / n, (q[1] - p[1]) / n], e = [(s[0] - p[0]) / n, (s[1] - p[1]) / n], out = [];
    for (let k = 1; k < n; k++) {
      out.push(`M${p[0] + d[0] * k} ${p[1] + d[1] * k} L${s[0] + d[0] * k} ${s[1] + d[1] * k}`);
      out.push(`M${p[0] + e[0] * k} ${p[1] + e[1] * k} L${q[0] + e[0] * k} ${q[1] + e[1] * k}`);
    }
    return out.join('');
  };
  const [ma, mb, mc] = [mid(sqA), mid(sqB), mid(sqC)];
  const sup = (v, rest) => `<tspan data-fly-src="${v}2"><tspan font-style="italic">${v}</tspan><tspan dy="-8" font-size="13">2</tspan></tspan><tspan dy="8">${rest}</tspan>`;
  const halo = 'stroke="#000000" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';
  const it = (v) => `<i>${v}</i>`;
  const g = (s) => `<span class="c-gold">${s}</span>`, l = (s) => `<span class="c-lav">${s}</span>`, p = (s) => `<span class="c-peri">${s}</span>`, t = (s) => `<span class="c-teal">${s}</span>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="c2">${p(`${it('c')}<sup>2</sup>`)}</span> = <span data-fly="a2">${g(`${it('a')}<sup>2</sup>`)}</span> + <span data-fly="b2">${l(`${it('b')}<sup>2</sup>`)}</span>`,
    keep: [
      `In a right triangle, the square on the ${p(`hypotenuse ${it('c')}`)}, the side across from the right angle, equals the squares on the legs ${g(it('a'))} and ${l(it('b'))} together. With legs ${g('3')} and ${l('4')}: ${g('9')} + ${l('16')} = ${p('25')}, so ${p(it('c'))} = 5.`,
      `It holds for every right triangle: fill a square of side ${g(it('a'))} + ${l(it('b'))} with four copies of the triangle in two ways. One way leaves ${p(`${it('c')}²`)} uncovered, the other ${g(`${it('a')}²`)} and ${l(`${it('b')}²`)}, so ${t(`4${it('T')}`)} + ${p(`${it('c')}²`)} = ${t(`4${it('T')}`)} + ${g(`${it('a')}²`)} + ${l(`${it('b')}²`)}.`,
      `The converse is true too: if ${p(`${it('c')}²`)} = ${g(`${it('a')}²`)} + ${l(`${it('b')}²`)}, the triangle is right, with the right angle across from ${p(it('c'))}. With sides ${g('3')} and ${l('4')}, ${p(`${it('c')}²`)} reaches 25 only at 90°.`,
      `To find a missing side, the hypotenuse’s square goes alone: squares of 225 and ${p('289')}, with ${p('289')} on the hypotenuse, give ${g(`${it('x')}²`)} + 225 = ${p('289')}, so ${g(`${it('x')}²`)} = 64 and ${g(it('x'))} = 8.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="sqA" d="${poly(sqA)}" fill="#F0AC5F" fill-opacity="0.28" stroke="#FFFFFF" stroke-width="1.5"/>
        <path data-a="sqB" d="${poly(sqB)}" fill="#C08CE8" fill-opacity="0.28" stroke="#FFFFFF" stroke-width="1.5"/>
        <path data-a="sqC" d="${poly(sqC)}" fill="#8C93F5" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="1.5"/>
        <path data-a="gA" d="${cells(sqA, 3)}" stroke="#888888" stroke-width="1" fill="none"/>
        <path data-a="gB" d="${cells(sqB, 4)}" stroke="#888888" stroke-width="1" fill="none"/>
        <path data-a="gC" d="${cells(sqC, 5)}" stroke="#888888" stroke-width="1" stroke-opacity="0.7" fill="none"/>
        <path data-a="rt" d="M${C[0]} ${C[1] - 11} H${C[0] + 11} V${C[1]}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <path data-a="a" pathLength="1" d="M${C} L${B}" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="b" pathLength="1" d="M${C} L${A}" stroke="#C08CE8" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="c" pathLength="1" d="M${A} L${B}" stroke="#8C93F5" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="n3" x="${C[0] + 41}" y="${C[1] - 6}" text-anchor="middle" fill="#F0AC5F" font-size="15">3</text>
        <text data-a="n4" x="${C[0] + 8}" y="${C[1] - 48}" fill="#C08CE8" font-size="15">4</text>
        <text data-a="n5" x="${C[0] + 33}" y="${C[1] - 33}" text-anchor="middle" fill="#8C93F5" font-size="15">5</text>
        <text data-a="lA" x="${ma[0]}" y="${ma[1] + 6}" text-anchor="middle" fill="#F0AC5F" font-size="20" ${halo}>${sup('a', ' = 9')}</text>
        <text data-a="lB" x="${mb[0]}" y="${mb[1] + 6}" text-anchor="middle" fill="#C08CE8" font-size="20" ${halo}>${sup('b', ' = 16')}</text>
        <text data-a="lC" x="${mc[0]}" y="${mc[1] + 6}" text-anchor="middle" fill="#8C93F5" font-size="21" ${halo}>${sup('c', ' = 25')}</text>
        <text data-a="sum" x="335" y="268" text-anchor="middle" font-size="22"><tspan fill="#F0AC5F">9</tspan><tspan fill="#FFFFFF"> + </tspan><tspan fill="#C08CE8">16</tspan><tspan fill="#FFFFFF"> = </tspan><tspan fill="#8C93F5">25</tspan></text>`,
      steps: [['a', 'draw', 0, 420], ['n3', 'fade', 250, 250], ['b', 'draw', 320, 460], ['n4', 'fade', 620, 250], ['rt', 'fade', 700, 200],
        ['c', 'draw', 780, 520], ['n5', 'fade', 1150, 250], ['sqA', 'fade', 1200, 350], ['sqB', 'fade', 1350, 350], ['sqC', 'fade', 1500, 400],
        ['gA', 'fade', 1750, 300], ['lA', 'fade', 1900, 300], ['gB', 'fade', 2000, 300], ['lB', 'fade', 2150, 300], ['gC', 'fade', 2250, 300],
        ['lC', 'fade', 2400, 300], ['sum', 'fade', 2550, 350]],
      end: 2950,
    },
    parts: [
      { title: 'A signal for Mars', beat: 'mars', still: 'signal' },
      { title: 'A square on each side', beat: 'figure', still: 'square-areas' },
      { title: 'Legs 3 and 4, counted', beat: 'simplest', still: 'add' },
      { title: 'Other legs, the same match', beat: 'drag' },
      { title: 'One square, filled two ways', beat: 'need', still: 'equal' },
      { title: 'The converse: right only at 90°', beat: 'angle-drag', still: 'converse-angle' },
      { title: 'Finding a missing side', beat: 'example', still: 'example-solve' },
      { title: 'Your turn: area from the hypotenuse', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'compare-guess', q: 'Square on c vs. the two leg squares', opts: { bigger: 'The big square is bigger', smaller: 'The big square is smaller', equal: 'They’re equal' }, right: 'equal', see: 'resolve' },
      { beat: 'idea-guess', q: 'Side of the big square in the proof', opts: { apb: 'a + b', c: 'c', twoa: '2a' }, right: 'apb', see: 'square1' },
      { beat: 'your-turn', q: 'Your turn: area with hypotenuse 10', opts: { n10: '10', n15: '15', n30: '30' }, right: 'n15', see: 'your-turn-why' },
    ],
  };
})();
