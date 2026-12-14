// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the trial's diagram: the fact as circles
// (teal "guilty" inside gold "color-blind", in the gray box of "outside both"), then the two suspects placed in it. Mr. Black's dot
// runs into the gold ring and splits into two dashed "?" rings (he may be in either place: invalid); Miss White's dot lands outside
// both circles (forced: valid). Her word "valid" flies into the statement. The strip is the lesson's four patterns.
(function () {
  const A = '<span class="c-teal"><i>a</i></span>', B = '<span class="c-gold"><i>b</i></span>';
  const ia = '<i class="c-teal">a</i>', ib = '<i class="c-gold">b</i>';
  const C = [318, 150], R = 100; // the gold circle
  const T = [C[0] - 0.28 * R, C[1] + 0.18 * R], RT = 0.48 * R; // the teal circle inside it, low and to the left, as in the lesson
  const RING = [C[0] + 0.5 * R, C[1] + 0.5 * R], OUT = [C[0] + 1.15 * R, C[1] + 0.85 * R]; // a spot in the gold ring; outside both
  const BOX = [C[0] - 1.45 * R, C[1] - 1.2 * R, 2.9 * R, 2.4 * R];
  const circ = (name, c, r, color) => `<circle data-a="${name}" pathLength="1" cx="${c[0]}" cy="${c[1]}" r="${r}" transform="rotate(-90 ${c[0]} ${c[1]})" stroke="${color}" stroke-width="3" fill="none"/>`;
  const maybe = (c) => `<g data-a="maybe"><circle cx="${c[0]}" cy="${c[1]}" r="11" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 3" fill="none"/>
    <text x="${c[0]}" y="${c[1] + 5}" text-anchor="middle" fill="#FFFFFF" style="font-size:13px">?</text></g>`;
  // a tiny pattern for the strip: gold b around teal a, a white dot, and a dashed ring where the dot might also be
  const mini = (dot, ring) => `<circle cx="31" cy="21" r="17" stroke="#F0AC5F" stroke-width="2"/><circle cx="27" cy="24" r="8" stroke="#5CD0B3" stroke-width="2"/>`
    + (ring ? `<circle cx="${ring[0]}" cy="${ring[1]}" r="4.6" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="2.2 1.6"/>` : '')
    + `<circle cx="${dot[0]}" cy="${dot[1]}" r="3" fill="#FFFFFF" stroke="none"/>`;
  window.LESSON_SUMMARY = {
    key: `From ${A} → ${B}: ${A}, so ${B} <span class="c-gray">and</span> not ${B}, so not ${A} <span class="c-gray">are</span> <span data-fly="valid"><span class="c-white">valid</span></span>`,
    keep: [
      'A deduction is <span class="c-white">valid</span> when its conclusion must be true whenever the sentences before it are true. If the sentences before it can be true while the conclusion is false, it is <span class="c-gray">invalid</span>.',
      'The court’s fact: if a person is <span class="c-teal">guilty</span>, then he or she is <span class="c-gold">color-blind</span>. Miss White is not <span class="c-gold">color-blind</span>, so she is not <span class="c-teal">guilty</span>. That is valid: it rests on the contrapositive, which is equivalent to the fact.',
      `Mr. Black is <span class="c-gold">color-blind</span>, so he is <span class="c-teal">guilty</span>? Invalid: “${B}, so ${A}” is the converse error. “Not ${A}, so not ${B}” is the inverse error, as in “the class isn’t <span class="c-teal">boring</span>, so the students will pay attention”.`,
      'Invalid does not mean false. Mr. Black might still be <span class="c-teal">guilty</span>; being <span class="c-gold">color-blind</span> just can’t prove it.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<rect data-a="box" x="${BOX[0]}" y="${BOX[1]}" width="${BOX[2]}" height="${BOX[3]}" stroke="#888888" stroke-width="1.5" fill="none"/>
        ${circ('gold', C, R, '#F0AC5F')}${circ('teal', T, RT, '#5CD0B3')}
        <text data-a="goldL" x="${BOX[0] + 8}" y="${BOX[1] + 20}" fill="#F0AC5F" style="font-size:15px">color-blind <tspan font-style="italic">b</tspan></text>
        <text data-a="tealL" x="${T[0]}" y="${T[1] - RT - 9}" text-anchor="middle" fill="#5CD0B3" style="font-size:15px">guilty <tspan font-style="italic">a</tspan></text>
        <g data-a="mb"><text x="10" y="96" fill="#FFFFFF" style="font-size:19px">Mr. Black</text></g>
        <text data-a="bv" x="10" y="121" fill="#888888" style="font-size:18px">invalid</text>
        <g data-a="mw"><text x="10" y="196" fill="#FFFFFF" style="font-size:19px">Miss White</text></g>
        <text data-a="wv" x="10" y="221" fill="#FFFFFF" style="font-size:18px"><tspan data-fly-src="valid">valid</tspan></text>
        ${maybe(T)}${maybe(RING)}
        <g data-a="blackDot" data-from="122 89" data-to="${RING[0]} ${RING[1]}" data-leave style="opacity:0"><circle r="6" fill="#FFFFFF"/></g>
        <g data-a="whiteDot" data-from="134 189" data-to="${OUT[0]} ${OUT[1]}" transform="translate(${OUT[0]} ${OUT[1]})"><circle r="6" fill="#FFFFFF"/></g>`,
      steps: [['mb', 'fade', 0, 300], ['mw', 'fade', 120, 300], ['box', 'fade', 200, 400], ['gold', 'draw', 250, 600], ['goldL', 'fade', 650, 300],
        ['teal', 'draw', 600, 450], ['tealL', 'fade', 900, 300], ['blackDot', 'move', 1100, 850], ['maybe', 'pop', 1800, 350], ['bv', 'fade', 2000, 300],
        ['whiteDot', 'move', 2050, 600], ['wv', 'fade', 2550, 300]],
      end: 2900,
    },
    strip: [
      { svg: mini([27, 24]), value: '<span class="c-white">valid</span>', label: `${ia}, so ${ib}`, beat: 'pattern-1' },
      { svg: mini([42, 12], [27, 24]), value: '<span class="c-gray">converse error</span>', label: `${ib}, so ${ia}`, beat: 'pattern-2' },
      { svg: mini([42, 12], [55, 38]), value: '<span class="c-gray">inverse error</span>', label: `not ${ia}, so not ${ib}`, beat: 'pattern-3' },
      { svg: mini([55, 38]), value: '<span class="c-white">valid</span>', label: `not ${ib}, so not ${ia}`, beat: 'pattern-4' },
    ],
    parts: [
      { title: 'Must Mr. Black be guilty?', beat: 'trial', still: 'black-guess' },
      { title: 'The fact as circles', beat: 'as-if-then', still: 'regions' },
      { title: 'Placing the two suspects', beat: 'place-black', still: 'place-white' },
      { title: 'Drag a person through the circles', beat: 'break-it' },
      { title: 'When a deduction is valid', beat: 'argument', still: 'which-valid' },
      { title: 'Converse or contrapositive?', beat: 'fold-idea', still: 'two-arguments' },
      { title: 'Four patterns, two errors', beat: 'letters', still: 'patterns' },
      { title: 'Your turn: the boring class', beat: 'classroom', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'black-guess', q: 'Must the jury find Mr. Black guilty?', opts: { guilty: 'Yes, he must be guilty.', 'not-necessarily': 'Not necessarily.' }, right: 'not-necessarily', see: 'black-why' },
      { beat: 'place-black', q: 'Where does Mr. Black belong?', opts: { a: 'Inside “guilty”', b: 'In “color-blind”, outside “guilty”', out: 'Outside both circles' }, right: 'b', see: 'black-why' },
      { beat: 'place-white', q: 'Where does Miss White belong?', opts: { a: 'Inside “guilty”', b: 'In “color-blind”, outside “guilty”', out: 'Outside both circles' }, right: 'out' },
      { beat: 'your-turn', q: 'Your turn: is the class argument valid?', opts: { valid: 'Valid: they will pay attention.', converse: 'Invalid: the converse error.', inverse: 'Invalid: the inverse error.' }, right: 'inverse' },
    ],
  };
})();
