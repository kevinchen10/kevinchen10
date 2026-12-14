// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the deck of cards from the lesson: on the
// left the straight stack, a box with base B = 12 (4 by 3, teal) and height h = 5 (gold); on the right the same 10 cards,
// first stacked straight, then each slid a little so the deck leans like the oblique prism. Its altitude (gold) still
// measures 5, and both decks hold V = 12 · 5 = 60 (pink). "V", "B" and "h" fly into the formula.
// The 3D points use the lesson's own numbers (FIG.OBL, FIG.DECK: base 4 by 3, height 5, top slid 2.5), drawn in a parallel
// view turned like the lesson's (yaw −30°, pitch 20°).
(function () {
  const RAD = Math.PI / 180, yaw = -30 * RAD, pitch = 20 * RAD, s = 28, cx = 62, cy = 222;
  const P = ([x, y, z]) => {
    const xr = x * Math.cos(yaw) - y * Math.sin(yaw), yr = x * Math.sin(yaw) + y * Math.cos(yaw);
    return [+(cx + s * xr).toFixed(1), +(cy - s * (z * Math.cos(pitch) + yr * Math.sin(pitch))).toFixed(1)];
  };
  const poly = (q) => `M${q.map((p) => P(p).join(' ')).join(' L')} Z`;
  const line = (q) => `M${q.map((p) => P(p).join(' ')).join(' L')}`;
  const L = 4, Wd = 3, H = 5, N = 10, t = H / N, LEAN = 2.5, X0 = 6;
  // one card: a slab 4 by 3 by 0.5 at (ox, 0, z0), drawn as its three faces seen from this view (front, right side, top), opaque
  // so that the card above hides the top of the card below; teal for the bottom card (the base), pink for the rest
  const PINK = ['#472B3B', '#301D28', '#5F3950', '#EE8FC6'], TEAL = ['#1C3E36', '#122A24', '#255348', '#5CD0B3'];
  const card = (ox, z0, c) => {
    const z1 = z0 + t, k = `stroke="${c[3]}" stroke-width="0.8" stroke-opacity="0.75" stroke-linejoin="round"`;
    return `<path d="${poly([[ox, 0, z0], [ox + L, 0, z0], [ox + L, 0, z1], [ox, 0, z1]])}" fill="${c[0]}" ${k}/>` +
      `<path d="${poly([[ox + L, 0, z0], [ox + L, Wd, z0], [ox + L, Wd, z1], [ox + L, 0, z1]])}" fill="${c[1]}" ${k}/>` +
      `<path d="${poly([[ox, 0, z1], [ox + L, 0, z1], [ox + L, Wd, z1], [ox, Wd, z1]])}" fill="${c[2]}" ${k}/>`;
  };
  // card i of the leaning deck is slid i/9 of the lean: the bottom card sits on the base, the top card under the top face
  const shift = (i) => (LEAN * i) / (N - 1);
  const off = (sh) => [-(s * sh * Math.cos(yaw)).toFixed(1), +(s * sh * Math.sin(yaw) * Math.sin(pitch)).toFixed(1)];
  let cards = '';
  for (let i = 0; i < N; i++) {
    const c = i === 0 ? TEAL : PINK, [fx, fy] = off(shift(i));
    // the straight card on the left and its twin on the right appear together; then the right one slides into the lean
    cards += `<g data-a="c${i}">${card(0, i * t, c)}</g>`;
    cards += `<g data-a="c${i}"><g data-a="slide" data-from="${fx} ${fy}" data-to="0 0">${card(X0 + shift(i), i * t, c)}</g></g>`;
  }
  const Wt = 'stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"';
  const box = [line([[0, 0, 0], [L, 0, 0], [L, Wd, 0], [L, Wd, H], [0, Wd, H], [0, 0, H], [0, 0, 0]]), line([[L, 0, 0], [L, 0, H], [0, 0, H]]), line([[L, 0, H], [L, Wd, H]])].join(' ');
  const o = (x, y, z) => [X0 + x, y, z];
  const lean = [line([o(0, 0, 0), o(L, 0, 0), o(L, Wd, 0), o(L + LEAN, Wd, H), o(LEAN, Wd, H), o(LEAN, 0, H), o(0, 0, 0)]),
    line([o(L, 0, 0), o(L + LEAN, 0, H), o(LEAN, 0, H)]), line([o(L + LEAN, 0, H), o(L + LEAN, Wd, H)])].join(' ');
  // the box's height beside its front left edge; the leaning deck's altitude straight down its front face, square at the foot
  const hA = P([-0.45, 0, 0]), hB = P([-0.45, 0, H]), aA = P(o(LEAN, 0, H)), aB = P(o(LEAN, 0, 0));
  const sq = line([o(LEAN + 0.45, 0, 0), o(LEAN + 0.45, 0, 0.45), o(LEAN, 0, 0.45)]);
  const bL = P([L / 2, 0, 0]), bR = P(o(L / 2, 0, 0)), vL = P([L / 2, Wd / 2, H]), vR = P(o(LEAN + L / 2, Wd / 2, H)), a5 = P(o(LEAN, 0, H * 0.62));
  const txt = (p, dy, fill, body, anchor = 'middle', size = 16) => `<text x="${p[0]}" y="${+(p[1] + dy).toFixed(1)}" text-anchor="${anchor}" fill="${fill}" font-size="${size}">${body}</text>`;
  const it = (v, src) => `<tspan font-style="italic"${src ? ` data-fly-src="${src}"` : ''}>${v}</tspan>`;
  window.LESSON_SUMMARY = {
    key: '<span data-fly="V"><span class="c-pink"><i>V</i></span></span> = <span data-fly="B"><span class="c-teal"><i>B</i></span></span><span data-fly="h"><span class="c-gold"><i>h</i></span></span>',
    keep: [
      '<span class="c-pink">Volume</span> counts unit cubes: the booth, 3 by 3 feet and 7 feet high, holds 3 · 3 · 7 = <span class="c-pink">63</span> cubic feet, under 3 for each of its 22 students. Every box holds <span class="c-pink"><i>V</i></span> = <i>lwh</i>, even when its cubes don’t fit whole: a box 20 by 10 by 15 cm holds 20 · 10 · 15 = 3,000 cubic centimeters.',
      'The height of a prism is the length <span class="c-gold"><i>h</i></span> of an <span class="c-gold">altitude</span>: a segment perpendicular to both bases’ planes. A leaning lateral edge is longer, about 5.59 where <span class="c-gold"><i>h</i></span> = 5.',
      'Cavalieri’s Principle: <span class="c-teal">cross sections</span> of equal area at every height mean equal <span class="c-pink">volumes</span>. Like a deck of cards slid sideways, a leaning prism holds as much as a box with the same <span class="c-teal"><i>B</i></span> and <span class="c-gold"><i>h</i></span>, so every prism has <span class="c-pink"><i>V</i></span> = <span class="c-teal"><i>B</i></span><span class="c-gold"><i>h</i></span>.',
      'A cube with edge <i>e</i> holds <span class="c-pink"><i>e</i>³</span>. A cubic foot holds 12 · 12 · 12 = <span class="c-pink">1,728</span> cubic inches, not 144: that counts only one layer.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${cards}
        <path data-a="boxE" pathLength="1" d="${box}" ${Wt}/>
        <path data-a="leanE" pathLength="1" d="${lean}" ${Wt}/>
        <g data-a="BL">${txt(bL, 24, '#5CD0B3', `${it('B', 'B')} = 12`)}</g>
        <g data-a="BR">${txt(bR, 24, '#5CD0B3', `${it('B')} = 12`)}</g>
        <path data-a="hL" pathLength="1" d="M${hA.join(' ')} L${hB.join(' ')}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <g data-a="hLt">${txt([hA[0] - 8, (hA[1] + hB[1]) / 2], 5, '#F0AC5F', `${it('h', 'h')} = 5`, 'end')}</g>
        <path data-a="alt" pathLength="1" d="M${aA.join(' ')} L${aB.join(' ')}" stroke="#F0AC5F" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="${sq}" stroke="#F0AC5F" stroke-width="1.5" fill="none"/>
        <g data-a="a5">${txt([a5[0] + 7, a5[1]], 5, '#F0AC5F', '5', 'start')}</g>
        <g data-a="VL">${txt(vL, -34, '#EE8FC6', `${it('V', 'V')} = 60`)}</g>
        <g data-a="VR">${txt(vR, -34, '#EE8FC6', `${it('V')} = 60`)}</g>`,
      steps: [
        ['c0', 'fade', 0, 350], ['BL', 'fade', 200, 300], ['BR', 'fade', 200, 300],
        ...Array.from({ length: N - 1 }, (_, i) => [`c${i + 1}`, 'fade', 380 + i * 75, 260]),
        ['hL', 'draw', 700, 600], ['hLt', 'fade', 1000, 300], ['boxE', 'draw', 1150, 600],
        ['slide', 'move', 1350, 900], ['leanE', 'draw', 2150, 500],
        ['alt', 'draw', 2250, 400], ['sq', 'fade', 2550, 200], ['a5', 'fade', 2550, 250],
        ['VL', 'fade', 2400, 350], ['VR', 'fade', 2600, 350],
      ],
      end: 2950,
    },
    parts: [
      { title: '22 students in a phone booth', beat: 'booth' },
      { title: 'Fill the booth with cubic feet', beat: 'unit-cube', still: 'layers' },
      { title: 'Parts of cubes, then V = Bh', beat: 'not-whole', still: 'bh' },
      { title: 'The height of a leaning prism', beat: 'oblique-need', still: 'alt-out' },
      { title: 'A deck of cards, pushed straight', beat: 'deck', still: 'push-q' },
      { title: 'Cavalieri’s Principle', beat: 'cav-need', still: 'box-match' },
      { title: 'A cube holds e³', beat: 'cube-vol' },
      { title: 'Your turn: cubic inches', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'share-q', q: 'Cubic feet for each student', opts: { lt3: 'Fewer than 3 cubic feet', nine: 'About 9 cubic feet', twenty: 'About 20 cubic feet' }, right: 'lt3', see: 'resolve' },
      { beat: 'fill-q', q: '1-foot cubes to fill the booth', opts: { c63: '63', c21: '21', c13: '13' }, right: 'c63' },
      { beat: 'alt-q', q: 'The segment that measures the height', opts: { edge: 'the lateral edge', alt: 'the vertical segment', diag: 'the diagonal' }, right: 'alt' },
      { beat: 'push-q', q: 'The deck pushed straight: its volume', opts: { same: 'It stays the same', less: 'It gets smaller', more: 'It gets bigger' }, right: 'same' },
      { beat: 'cav-q', q: 'Equal cross sections: the volumes', opts: { equal: 'Their volumes are equal', upright: 'The upright one holds more', cant: 'We can’t compare them' }, right: 'equal' },
      { beat: 'your-turn', q: 'Your turn: cubic inches in a cubic foot', opts: { i1728: '1,728', i144: '144', i12: '12' }, right: 'i1728', see: 'your-turn-why' },
    ],
  };
})();
