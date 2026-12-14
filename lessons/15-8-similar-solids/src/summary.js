// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's boxes A (2 by 1 by 1.5) and
// B (4 by 2 by 3), drawn at 40 px a unit with the depth slanting up to the right: A, then B and its dimensions, k = 2 (teal);
// a pink copy of A slides into B's corner and B fills with 2 · 2 · 2 = 8 copies (volume, pink); last, the front faces turn
// periwinkle and B's covers 2 · 2 = 4 of A's (surface area). "area" and "volume" fly into the formula.
(function () {
  const WHITE = '#FFFFFF', GRAY = '#888888', TEAL = '#5CD0B3', PINK = '#EE8FC6', PERI = '#8C93F5';
  const s = 40, dx = 0.42, dy = 0.26, base = 232;
  // a point of a box whose front-bottom-left corner is at (ox, oy): x right, y back, z up
  const pr = (ox, oy, x, y, z) => [+(ox + s * (x + y * dx)).toFixed(1), +(oy - s * (z + y * dy)).toFixed(1)];
  const box = (ox, [l, w, h], oy = base) => {
    const p = (x, y, z) => pr(ox, oy, x, y, z);
    const P = { a: p(0, 0, 0), b: p(l, 0, 0), c: p(l, w, 0), d: p(0, w, 0), e: p(0, 0, h), f: p(l, 0, h), g: p(l, w, h), k: p(0, w, h) };
    const poly = (...q) => `M${q.map((n) => P[n]).join(' L')} Z`;
    return {
      P,
      edges: `M${P.a} L${P.b} L${P.f} L${P.e} Z M${P.e} L${P.k} L${P.g} L${P.f} M${P.b} L${P.c} L${P.g}`,
      hidden: `M${P.d} L${P.a} M${P.d} L${P.c} M${P.d} L${P.k}`,
      front: poly('a', 'b', 'f', 'e'), top: poly('e', 'f', 'g', 'k'), right: poly('b', 'c', 'g', 'f'),
      // B cut in halves along each dimension: the lines on its three visible faces
      halves: (() => {
        const m = (x, y, z) => p(x, y, z).join(' ');
        return [
          `M${m(l / 2, 0, 0)} L${m(l / 2, 0, h)} L${m(l / 2, w, h)}`, `M${m(0, 0, h / 2)} L${m(l, 0, h / 2)} L${m(l, w, h / 2)}`,
          `M${m(0, w / 2, h)} L${m(l, w / 2, h)} L${m(l, w / 2, 0)}`,
        ].join(' ');
      })(),
    };
  };
  const A = box(40, [2, 1, 1.5]), B = box(190, [4, 2, 3]);
  const copy = box(0, [2, 1, 1.5], 0); // drawn at its own corner (0, 0): the move carries it from A to B's corner
  const line = (a, d, color, width, extra = '') => `<path data-a="${a}" d="${d}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" fill="none"${extra}/>`;
  const txt = (a, x, y, body, o = '', fill = WHITE) => `<text data-a="${a}" x="${x}" y="${y}" fill="${fill}" ${o}>${body}</text>`;
  const it = (t, c) => `<tspan font-style="italic" fill="${c}">${t}</tspan>`;
  const k = '<span class="c-teal"><i>k</i></span>';
  const nw = (t) => `<span style="white-space:nowrap">${t}</span>`;
  const V = (t) => `<span class="c-pink">${t}</span>`, SA = (t) => `<span class="c-peri">${t}</span>`;
  window.LESSON_SUMMARY = {
    key: `${nw(`<span data-fly="area"><span class="c-peri">area</span></span> <span class="c-gray">ratio</span> = ${k}<sup>2</sup>`)} &nbsp; ${nw(`<span data-fly="vol"><span class="c-pink">volume</span></span> <span class="c-gray">ratio</span> = ${k}<sup>3</sup>`)}`,
    keep: [
      `Similar solids have the same shape: every dimension of one is the matching dimension of the other times one number, the ratio ${k}. Box B (4 by 2 by 3) is box A (2 by 1 by 1.5) with ${k} = 2. All spheres are similar; cylinders and cones only when height and radius share one ratio.`,
      `${V('Volumes')} are in the ratio ${k}<sup>3</sup>: B holds 2 · 2 · 2 = 8 copies of A, and growing B to ${k} = 3 or 4 fills it with 27 or 64.`,
      `${SA('Surface areas')} are in the ratio ${k}<sup>2</sup>: each face of B is twice as long and twice as wide, so it covers 4 of A’s matching faces. Bones 3 times as long are 9 times as strong but carry 27 times the weight.`,
      `Gulliver, 12 times as tall, eats like 12<sup>3</sup> = 1,728 Lilliputians, yet his suit takes only 12<sup>2</sup> = 144 times the cloth. The 12 in can holds 1.5<sup>3</sup> ≈ 3.4 times the 8 in can’s food for 3 times the price: the better buy.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="bfill" d="${B.front} ${B.top} ${B.right}" fill="${PINK}" fill-opacity="0.28" stroke="none"/>
        <path data-a="afront" d="${A.front}" fill="${PERI}" fill-opacity="0.45" stroke="none"/>
        <path data-a="bfront" d="${B.front}" fill="${PERI}" fill-opacity="0.42" stroke="none"/>
        ${line('ahid', A.hidden, GRAY, 1.2, ' stroke-dasharray="4 4"')}
        ${line('bhid', B.hidden, GRAY, 1.3, ' stroke-dasharray="5 4"')}
        ${line('halves', B.halves, PINK, 1.4, ' stroke-opacity="0.9"')}
        ${line('aBox', A.edges, WHITE, 2, ' pathLength="1"')}
        ${line('bBox', B.edges, WHITE, 2.2, ' pathLength="1"')}
        <g data-a="copy" data-from="${A.P.a.join(' ')}" data-to="${B.P.a.join(' ')}" data-leave style="opacity:0"><path d="${copy.front} ${copy.top} ${copy.right}" fill="${PINK}" fill-opacity="0.45" stroke="${PINK}" stroke-width="1.8" stroke-linejoin="round"/></g>
        ${txt('aName', 88, 152, it('A', WHITE), 'text-anchor="middle" style="font-size:18px"')}
        ${txt('bName', 287, 82, it('B', WHITE), 'text-anchor="middle" style="font-size:18px"')}
        ${txt('aDims', 80, 252, '2', 'text-anchor="middle" style="font-size:15px"')}
        ${txt('aDims', 134, 238, '1', 'style="font-size:15px"')}
        ${txt('aDims', 32, 208, '1.5', 'text-anchor="end" style="font-size:15px"')}
        ${txt('bDims', 270, 252, '4', 'text-anchor="middle" style="font-size:15px"')}
        ${txt('bDims', 372, 238, '2', 'style="font-size:15px"')}
        ${txt('bDims', 392, 166, '3', 'style="font-size:15px"')}
        ${txt('kL', 40, 44, `${it('k', TEAL)}<tspan fill="${TEAL}"> = 2</tspan><tspan dx="12" fill="${GRAY}" style="font-size:14px">4 ÷ 2 = 2 ÷ 1 = 3 ÷ 1.5</tspan>`)}
        ${txt('volL', 455, 290, `<tspan data-fly-src="vol">volume</tspan> × 2³ = 8`, 'text-anchor="end" style="font-size:17px"', PINK)}
        ${txt('areaL', 20, 290, `<tspan data-fly-src="area">area</tspan> × 2² = 4`, 'style="font-size:17px"', PERI)}`,
      steps: [
        ['aBox', 'draw', 0, 550], ['ahid', 'fade', 250, 300], ['aName', 'fade', 350, 250], ['aDims', 'fade', 450, 300],
        ['bBox', 'draw', 550, 650], ['bhid', 'fade', 850, 300], ['bName', 'fade', 950, 250], ['bDims', 'fade', 1050, 300],
        ['kL', 'fade', 1200, 350],
        ['copy', 'move', 1350, 650], ['bfill', 'fade', 1900, 350], ['halves', 'fade', 1900, 350], ['volL', 'fade', 2050, 300],
        ['afront', 'fade', 2300, 300], ['bfront', 'fade', 2350, 300], ['areaL', 'fade', 2500, 300],
      ],
      end: 2850,
    },
    parts: [
      { title: 'Gulliver’s food', beat: 'gulliver', still: 'food-q' },
      { title: 'Same shape, any size', beat: 'same-shape', still: 'cyl-q' },
      { title: 'One ratio k for every dimension', beat: 'similar-def', still: 'ratio-k' },
      { title: 'Similar cones, and one that isn’t', beat: 'cones-sim', still: 'cones-not' },
      { title: '8 copies of A: volumes by k³', beat: 'double-need', still: 'double-q' },
      { title: 'The suit: surface areas by k²', beat: 'suit-need', still: 'area-b' },
      { title: 'Strong bones, heavy bodies', beat: 'bones', still: 'heavy' },
      { title: 'Your turn: the better can', beat: 'cans', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'food-q', q: 'Gulliver’s food: enough for how many?', opts: { f12: '12 Lilliputians', f144: '144 Lilliputians', f1728: '1,728 Lilliputians' }, right: 'f1728', see: 'resolve' },
      { beat: 'cyl-q', q: 'Are any two cylinders similar?', opts: { yes: 'Yes, always', no: 'No, not always' }, right: 'no' },
      { beat: 'double-q', q: 'Copies of A that fill B', opts: { c2: '2 copies', c4: '4 copies', c8: '8 copies' }, right: 'c8' },
      { beat: 'area-q', q: 'B’s surface area, times A’s', opts: { a2: '2 times', a4: '4 times', a8: '8 times' }, right: 'a4' },
      { beat: 'suit-q', q: 'Cloth for Gulliver’s suit, times', opts: { c12: '12 times', c144: '144 times', c1728: '1,728 times' }, right: 'c144' },
      { beat: 'heavy-q', q: 'Which skeleton bears its weight better?', opts: { small: 'The small animal’s', big: 'The big animal’s', same: 'Both equally well' }, right: 'small' },
      { beat: 'your-turn', q: 'Your turn: the better buy', opts: { large: 'The large can', colossal: 'The colossal can', same: 'Equally good buys' }, right: 'colossal', see: 'your-turn-why' },
    ],
  };
})();
