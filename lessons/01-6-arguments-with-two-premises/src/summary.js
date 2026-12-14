// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the Tiger-Lily's argument as circles and
// letters: teal "soft bed" inside gold "asleep" (a → b), then gold inside pink "don't talk" (b → c); the gold b that ends one
// premise and starts the other is ringed, a rule is drawn, and the conclusion a → c appears, its a and c flying into the key.
// The strip is the lesson's four pairs of premises: two that chain (one only after a contrapositive) and two that give nothing.
(function () {
  const A = '<i class="c-teal">a</i>', B = '<i class="c-gold">b</i>', C = '<i class="c-pink">c</i>';
  const TEAL = '#5CD0B3', GOLD = '#F0AC5F', PINK = '#EE8FC6', GRAY = '#888888', WHITE = '#FFFFFF';
  const P = [140, 170], RP = 112, G = [122, 186], RG = 78, T = [106, 206], RT = 34; // pink, gold, teal: teal inside gold inside pink
  const circ = (name, c, r, color) => `<circle data-a="${name}" pathLength="1" cx="${c[0]}" cy="${c[1]}" r="${r}" transform="rotate(-90 ${c[0]} ${c[1]})" stroke="${color}" stroke-width="3" fill="none"/>`;
  // one line of letters on the right: three glyphs at fixed places, so the ring can sit exactly on b
  const X = [330, 370, 410];
  const glyph = (x, y, s, color, src) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" style="font-size:26px"${s === '→' ? '' : ' font-style="italic"'}>${src ? `<tspan data-fly-src="${src}">${s}</tspan>` : s}</text>`;
  const row = (name, y, l, lc, r, rc, src) => `<g data-a="${name}">${glyph(X[0], y, l, lc, src && 'a')}${glyph(X[1], y, '→', WHITE)}${glyph(X[2], y, r, rc, src && 'c')}</g>`;
  // the strip's tiny pictures: colored dots for the phrases, arrows for the if-thens
  const dot = (x, y, color) => `<circle cx="${x}" cy="${y}" r="4" fill="${color}" stroke="none"/>`;
  const arr = (x0, x1, y = 21) => { const s = Math.sign(x1 - x0); return `<path d="M${x0} ${y} H${x1} M${x1 - 4 * s} ${y - 3.5} L${x1} ${y} L${x1 - 4 * s} ${y + 3.5}" stroke-width="1.8"/>`; };
  window.LESSON_SUMMARY = {
    key: `${A} → ${B} <span class="c-gray">and</span> ${B} → ${C}, <span class="c-gray">so</span> <span data-fly="a">${A}</span> → <span data-fly="c">${C}</span>`,
    keep: [
      'An argument starts from its premises and ends in a conclusion. The Tiger-Lily’s: if <span class="c-teal">the bed is too soft</span>, the flowers are <span class="c-gold">asleep</span>; if they are <span class="c-gold">asleep</span>, they <span class="c-pink">don’t talk</span>. So a soft bed means flowers that don’t talk.',
      `Two premises chain when the conclusion of one is the hypothesis of the other, like ${B} here. Then ${A} → ${B} and ${B} → ${C} give ${A} → ${C}: a syllogism. In circles, <span class="c-teal">teal</span> inside <span class="c-gold">gold</span> inside <span class="c-pink">pink</span> puts teal inside pink.`,
      'Valid means: if the premises are true, the conclusion must be. “If you live in <span class="c-teal">Whangamata</span>, you live in <span class="c-gold">Auckland</span>” is false, yet the map argument is still valid.',
      'Rewriting a premise as its contrapositive can make two premises chain, as with Who’s Who. Premises that end in the same phrase (Captain Spaulding), or a word with two meanings (“nothing” in the breadcrumbs), give no conclusion.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${circ('gold', G, RG, GOLD)}${circ('teal', T, RT, TEAL)}${circ('pink', P, RP, PINK)}
        <g data-a="goldL"><text x="${G[0]}" y="${G[1] - RG + 24}" text-anchor="middle" fill="${GOLD}" style="font-size:15px">asleep</text>
          <text x="186" y="130" fill="${GOLD}" font-style="italic" style="font-size:19px">b</text></g>
        <g data-a="tealL"><text x="${T[0]}" y="${T[1] + 5}" text-anchor="middle" fill="${TEAL}" style="font-size:13px">soft bed</text>
          <text x="140" y="180" fill="${TEAL}" font-style="italic" style="font-size:19px">a</text></g>
        <g data-a="pinkL"><text x="${P[0]}" y="${P[1] - RP - 10}" text-anchor="middle" fill="${PINK}" style="font-size:15px">don’t talk</text>
          <text x="226" y="92" fill="${PINK}" font-style="italic" style="font-size:19px">c</text></g>
        ${row('p1', 104, 'a', TEAL, 'b', GOLD)}
        ${row('p2', 154, 'b', GOLD, 'c', PINK)}
        <circle data-a="link" cx="${X[2]}" cy="96" r="15" stroke="${GRAY}" stroke-width="1.8" fill="none"/>
        <circle data-a="link" cx="${X[0]}" cy="146" r="15" stroke="${GRAY}" stroke-width="1.8" fill="none"/>
        <path data-a="rule" pathLength="1" d="M300 176 H440" stroke="${WHITE}" stroke-width="1.6" fill="none"/>
        ${row('concl', 214, 'a', TEAL, 'c', PINK, true)}
        <text data-a="syl" x="${X[1]}" y="262" text-anchor="middle" fill="${WHITE}" style="font-size:22px">syllogism</text>`,
      steps: [['gold', 'draw', 0, 550], ['goldL', 'fade', 400, 300], ['teal', 'draw', 250, 450], ['tealL', 'fade', 600, 300], ['p1', 'fade', 750, 350],
        ['pink', 'draw', 1000, 600], ['pinkL', 'fade', 1400, 300], ['p2', 'fade', 1500, 350], ['link', 'pop', 1900, 350],
        ['rule', 'draw', 2150, 350], ['concl', 'fade', 2350, 350], ['syl', 'fade', 2550, 350]],
      end: 2900,
    },
    strip: [
      { svg: dot(6, 21, TEAL) + arr(11, 26) + dot(31, 21, GOLD) + arr(36, 51) + dot(56, 21, PINK), value: '<b class="c-white">chains</b>', label: 'as written: the soft bed', beat: 'drop-middle' },
      { svg: dot(6, 25, TEAL) + arr(11, 26, 25) + dot(31, 25, GOLD) + arr(36, 51, 25) + dot(56, 25, PINK) + `<path d="M36 15 Q43.5 5 51 15" stroke="${GRAY}" stroke-width="1.5"/>`, value: '<b class="c-white">chains</b>', label: 'after a contrapositive: Who’s Who', beat: 'who-chain' },
      { svg: dot(6, 21, TEAL) + arr(11, 26) + dot(31, 21, PINK) + arr(51, 36) + dot(56, 21, GOLD), value: '<b class="c-gray">no conclusion</b>', label: 'both end in one phrase: Spaulding', beat: 'spaulding-circles' },
      { svg: dot(4, 21, TEAL) + arr(8, 17) + dot(21, 21, GOLD) + `<path d="M26 21 H29 M34 21 H37" stroke="${GRAY}" stroke-width="1.8"/>` + dot(41, 21, WHITE) + arr(45, 54) + dot(58, 21, PINK), value: '<b class="c-gray">no conclusion</b>', label: '“nothing” means two things', beat: 'bread-rewrite' },
    ],
    parts: [
      { title: 'The Tiger-Lily’s two if-thens', beat: 'garden', still: 'third' },
      { title: 'Circles inside circles', beat: 'circles', still: 'combine' },
      { title: 'Premises, conclusion, syllogism', beat: 'premises', still: 'chain-rule' },
      { title: 'Valid with a false premise', beat: 'map', still: 'true-premises' },
      { title: 'A contrapositive makes them chain', beat: 'who', still: 'who-chain' },
      { title: 'Your turn: Captain Spaulding', beat: 'spaulding', still: 'spaulding-circles' },
      { title: '“Nothing” means two things', beat: 'bread', still: 'bread-rewrite' },
      { title: 'Back to the garden', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'follows-guess', q: 'Both premises true: must the third be?', opts: { must: 'It must be true.', 'not-necessarily': 'Not necessarily.' }, right: 'must', see: 'drop-middle' },
      { beat: 'who-guess', q: 'Who’s Who: can anything be concluded?', opts: { none: 'No conclusion.', flip: 'Yes, after rewriting one.' }, right: 'flip', see: 'who-chain' },
      { beat: 'who-idea', q: 'Which rewrite always means the same?', opts: { converse: 'Its converse', inverse: 'Its inverse', contra: 'Its contrapositive' }, right: 'contra', see: 'who-contra' },
      { beat: 'your-turn', q: 'Your turn: what follows for Spaulding?', opts: { o1: 'If he’s in the jungle, there are too many cheetahs.', o2: 'If there are too many cheetahs, he’s in the jungle.', o3: 'No conclusion.' }, right: 'o3', see: 'spaulding-circles' },
      { beat: 'breadcrumbs', q: 'What went wrong with the breadcrumbs?', opts: { 'false-premise': 'A premise is false.', 'two-meanings': '“Nothing” means two things.', 'valid-true': 'Nothing went wrong: it’s valid.' }, right: 'two-meanings', see: 'bread-rewrite' },
    ],
  };
})();
