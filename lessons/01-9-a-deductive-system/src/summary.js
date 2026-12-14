// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's building of blocks: the
// lavender undefined terms and teal postulates rise first as the base, then the white definitions, then the gold theorems on
// top, each kind's legend word appearing as its blocks land, and the title last. The four legend words fly into the key,
// which pairs each base piece with what is built from it. The strip is the same four kinds of pieces, each a tiny building
// with its own block lit.
(function () {
  const LAV = '#C08CE8', TEAL = '#5CD0B3', GOLD = '#F0AC5F', WHITE = '#FFFFFF', GRAY = '#888888';
  const COL = { u: LAV, p: TEAL, d: WHITE, t: GOLD };
  // the building: six columns 45 wide from x 14, rows 44 tall standing on y 262 (the lesson's own block layout)
  const X0 = 14, U = 45, BH = 44, BASE = 262, G = 2.5;
  const BLOCKS = [['u1', 'u', 0, 0, 0], ['u2', 'u', 1, 1, 0], ['u3', 'u', 2, 2, 0], ['p1', 'p', 3, 3, 0], ['p2', 'p', 4, 4, 0], ['p3', 'p', 5, 5, 0],
    ['d1', 'd', 0, 1, 1], ['d2', 'd', 2, 2, 1], ['t1', 't', 3, 4, 1], ['t2', 't', 2, 3, 2]];
  const block = ([id, kind, c0, c1, row]) => {
    const x0 = X0 + c0 * U + G, x1 = X0 + (c1 + 1) * U - G, y1 = BASE - row * BH - G, y0 = y1 - BH + 2 * G, c = COL[kind];
    return `<path data-a="${id}" d="M${x0} ${y0} H${x1} V${y1} H${x0} Z" stroke="${c}" stroke-width="2" fill="${c}" fill-opacity="${kind === 'd' ? 0.1 : 0.2}"/>`;
  };
  // the legend beside it: a small swatch and the kind's name, which flies into the key
  const LX = 300, LY = 172, LS = 28;
  const legend = (name, k, c, word, src) => `<g data-a="${name}"><path d="M${LX} ${LY + k * LS - 7} h14 v14 h-14 Z" stroke="${c}" stroke-width="1.8" fill="${c}" fill-opacity="0.25"/>
    <text x="${LX + 22}" y="${LY + k * LS + 5.5}" fill="${c}" style="font-size:16px"><tspan data-fly-src="${src}">${word}</tspan></text></g>`;
  // the strip's tiny buildings: two blocks at the base, two above, one on top; the kind's own blocks lit, the rest faint
  const mini = (lit) => [['u', 2, 29, 28], ['p', 33, 60, 28], ['d', 2, 29, 15], ['t', 33, 60, 15], ['t', 17, 44, 2]]
    .map(([k, x0, x1, y0]) => { const on = k === lit, c = on ? COL[k] : '#444444'; return `<path d="M${x0} ${y0} H${x1} V${y0 + 11} H${x0} Z" stroke="${c}" stroke-width="1.6" fill="${on ? c : 'none'}" fill-opacity="0.25"/>`; }).join('');
  const T0 = { u: 0, p: 650, d: 1300, t: 1800 };
  window.LESSON_SUMMARY = {
    key: `<span data-fly="und"><span class="c-lav">undefined terms</span></span> <span class="c-gray">→</span> <span data-fly="def"><span class="c-white">definitions</span></span><br><span data-fly="post"><span class="c-teal">postulates</span></span> <span class="c-gray">→</span> <span data-fly="thm"><span class="c-gold">theorems</span></span>`,
    keep: [
      'Definitions can’t go on forever: “cycle” is defined with “circle”, and “circle” with “cycle” again. So a few <span class="c-lav">undefined terms</span> are left undefined, and every other word is defined from them.',
      'Proofs can’t go on forever either, so <span class="c-teal">postulates</span> are accepted without proof. <span class="c-gold">Theorems</span> are proved from them: two postulates of a credit-card agreement chain into “If you go past your credit limit, the fee is added to your new balance.”',
      'Like a game’s rules, postulates should be <b>sufficient</b>, covering every case, and <b>consistent</b>, never contradicting each other. The first dice rules left out sums 4, 5, 6, 8, 9 and 10; the second made every double both win and lose.',
      'Change a <span class="c-teal">postulate</span> and the <span class="c-gold">theorems</span> built on it change too. In the Mr. Boddy mystery the four facts act as postulates, and “Colonel Mustard did it” is a theorem, proved by supposing he didn’t.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${BLOCKS.map(block).join('')}
        ${legend('legU', 0, LAV, 'undefined terms', 'und')}${legend('legP', 1, TEAL, 'postulates', 'post')}${legend('legD', 2, WHITE, 'definitions', 'def')}${legend('legT', 3, GOLD, 'theorems', 'thm')}
        <text data-a="title" x="${LX}" y="140" fill="${WHITE}" style="font-size:21px">deductive system</text>
        <path data-a="ground" pathLength="1" d="M${X0 - 4} ${BASE + 4} H${X0 + 6 * U + 4}" stroke="${GRAY}" stroke-width="1.5" fill="none"/>`,
      steps: [['ground', 'draw', 0, 400],
        ['u1', 'fade', T0.u + 150, 420], ['u2', 'fade', T0.u + 270, 420], ['u3', 'fade', T0.u + 390, 420], ['legU', 'fade', T0.u + 550, 350],
        ['p1', 'fade', T0.p + 150, 420], ['p2', 'fade', T0.p + 270, 420], ['p3', 'fade', T0.p + 390, 420], ['legP', 'fade', T0.p + 550, 350],
        ['d1', 'fade', T0.d + 150, 420], ['d2', 'fade', T0.d + 270, 420], ['legD', 'fade', T0.d + 450, 350],
        ['t1', 'fade', T0.t + 150, 420], ['t2', 'fade', T0.t + 420, 420], ['legT', 'fade', T0.t + 620, 350],
        ['title', 'fade', 2550, 400]],
      end: 3000,
    },
    strip: [
      { svg: mini('u'), value: '<b class="c-lav">undefined terms</b>', label: 'never defined', beat: 'undefined' },
      { svg: mini('p'), value: '<b class="c-teal">postulates</b>', label: 'accepted without proof', beat: 'postulates' },
      { svg: mini('d'), value: '<b class="c-white">definitions</b>', label: 'say what a new word means', beat: 'build' },
      { svg: mini('t'), value: '<b class="c-gold">theorems</b>', label: 'proved by logic', beat: 'theorems' },
    ],
    parts: [
      { title: 'Definitions that go in circles', beat: 'dictionary', still: 'circular' },
      { title: 'Where defining and proving stop', beat: 'card', still: 'postulates' },
      { title: 'Blocks of a deductive system', beat: 'base', still: 'system' },
      { title: 'Two postulates prove a theorem', beat: 'card-kinds', still: 'card-theorem' },
      { title: 'Rules that cover every roll', beat: 'game', still: 'sufficient' },
      { title: 'Rules that never clash', beat: 'rules2', still: 'consistent' },
      { title: 'Change a postulate, change the theorems', beat: 'confess', still: 'swap' },
      { title: 'Your turn: who killed Mr. Boddy?', beat: 'boddy', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'italian', q: 'Can the Italian dictionary teach you?', opts: { keep: 'Yes, if I keep looking.', known: 'Not unless I already know some words.' }, right: 'known' },
      { beat: 'sufficient', q: 'A sum neither dice rule covers', opts: Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((v) => [String(v), String(v)])), right: ['4', '5', '6', '8', '9', '10'] },
      { beat: 'consistent', q: 'A roll where two rules disagree', opts: Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap((r) => [1, 2, 3, 4, 5, 6].map((c) => [`${r}-${c}`, `${r} and ${c}`]))), right: [1, 2, 3, 4, 5, 6].map((n) => `${n}-${n}`), see: 'consistent-name' },
      { beat: 'your-turn', q: 'Your turn: who killed Mr. Boddy?', opts: { scarlet: 'Miss Scarlet.', mustard: 'Colonel Mustard.', unknown: 'We can’t tell.' }, right: 'mustard' },
    ],
  };
})();
