// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's "four statements, two diagrams"
// picture: at the left the true-to-life diagram (gold "I breathe" around teal "I sleep") with a → b and its contrapositive under
// it, at the right the swapped diagram with the converse and the inverse. Each pair gets its bracket and the words "logically
// equivalent"; the left pair's words fly into the statement.
(function () {
  const a = '<tspan fill="#5CD0B3" font-style="italic">a</tspan>', b = '<tspan fill="#F0AC5F" font-style="italic">b</tspan>';
  const A = '<span class="c-teal"><i>a</i></span>', B = '<span class="c-gold"><i>b</i></span>';
  const L = [118, 106], Rt = [352, 106], RB = 78, RS = 37; // the two diagrams' centers, the big and small radii
  const small = (c) => [c[0] - 22, c[1] + 14]; // the inner circle sits low and to the left, as in the lesson
  // a circle drawn on from its top
  const ring = (name, c, r, color, w = 3) => `<circle data-a="${name}" pathLength="1" cx="${c[0]}" cy="${c[1]}" r="${r}" transform="rotate(-90 ${c[0]} ${c[1]})" stroke="${color}" stroke-width="${w}" fill="none"/>`;
  const row = (name, x, y, s) => `<text data-a="${name}" x="${x}" y="${y}" text-anchor="middle" fill="#FFFFFF" style="font-size:16px">${s}</text>`;
  const name = (n, x, y, s) => `<text data-a="${n}" x="${x}" y="${y}" fill="#888888" style="font-size:12px">${s}</text>`;
  const bracket = (n, x) => `<path data-a="${n}" pathLength="1" d="M${x - 6} 203 H${x} V248 H${x - 6}" stroke="#FFFFFF" stroke-width="2" fill="none"/>`;
  window.LESSON_SUMMARY = {
    key: `${A} → ${B} <span class="c-gray">and</span> not ${B} → not ${A} <span class="c-gray">are</span> <span data-fly="eq"><span class="c-white">logically equivalent</span></span>`,
    keep: [
      `From an if-then ${A} → ${B} come three more. Swap the halves: the converse, ${B} → ${A}. Deny both halves: the inverse, not ${A} → not ${B}. Swap and deny: the contrapositive, not ${B} → not ${A}.`,
      `A statement and its contrapositive draw the same Euler diagram, so they are both true or both false. “If <span class="c-teal">I sleep</span>, then <span class="c-gold">I breathe</span>” and “If I do not breathe, then I do not sleep” always agree, wherever the small circle goes.`,
      `The converse and the inverse can be false even when the original is true. You are breathing and awake, so “If <span class="c-gold">I breathe</span>, then <span class="c-teal">I sleep</span>” is false for you. They share the other diagram, so they too are both true or both false.`,
      `Swapping the halves can change what a sentence says. The Hatter is right: “I see what I eat” is true, but its converse, “I eat what I see”, is not. And a <span class="c-teal">101 °F</span> <span class="c-gold">fever</span> breaks the converse and the inverse of “If your temperature is more than 102 °F, you have a fever”.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${ring('bigL', L, RB, '#F0AC5F')}${ring('smallL', small(L), RS, '#5CD0B3')}
        <g data-a="labL"><text x="48" y="34" text-anchor="middle" fill="#F0AC5F" style="font-size:13px">I breathe</text>
          <text x="${small(L)[0]}" y="${small(L)[1] - RS - 7}" text-anchor="middle" fill="#5CD0B3" style="font-size:13px">I sleep</text></g>
        ${row('origL', 110, 216, `${a} → ${b}`)}${name('origL', 172, 214, 'original')}
        ${row('contraL', 110, 242, `not ${b} → not ${a}`)}${name('contraL', 172, 240, 'contrapositive')}
        ${bracket('brL', 166)}
        <text data-a="eqL" x="110" y="274" text-anchor="middle" fill="#FFFFFF" style="font-size:14px"><tspan data-fly-src="eq">logically equivalent</tspan></text>
        ${ring('bigR', Rt, RB, '#5CD0B3')}${ring('smallR', small(Rt), RS, '#F0AC5F')}
        <g data-a="labR"><text x="284" y="34" text-anchor="middle" fill="#5CD0B3" style="font-size:13px">I sleep</text>
          <text x="${small(Rt)[0]}" y="${small(Rt)[1] - RS - 7}" text-anchor="middle" fill="#F0AC5F" style="font-size:13px">I breathe</text></g>
        ${row('convR', 344, 216, `${b} → ${a}`)}${name('convR', 406, 214, 'converse')}
        ${row('invR', 344, 242, `not ${a} → not ${b}`)}${name('invR', 406, 240, 'inverse')}
        ${bracket('brR', 400)}
        <text data-a="eqR" x="344" y="274" text-anchor="middle" fill="#FFFFFF" style="font-size:14px">logically equivalent</text>`,
      steps: [['bigL', 'draw', 0, 650], ['smallL', 'draw', 350, 500], ['labL', 'fade', 600, 300], ['origL', 'fade', 850, 300], ['contraL', 'fade', 1100, 300],
        ['brL', 'draw', 1350, 300], ['eqL', 'fade', 1500, 300],
        ['bigR', 'draw', 1550, 600], ['smallR', 'draw', 1850, 450], ['labR', 'fade', 2050, 300], ['convR', 'fade', 2250, 300], ['invR', 'fade', 2400, 300],
        ['brR', 'draw', 2550, 250], ['eqR', 'fade', 2650, 300]],
      end: 2950,
    },
    parts: [
      { title: '“I see what I eat” or “I eat what I see”?', beat: 'tea-party', still: 'same-guess' },
      { title: 'Swap the halves: the converse', beat: 'dormouse-says', still: 'swap' },
      { title: 'A true statement, a false converse', beat: 'lamps', still: 'which-real' },
      { title: 'Swap and deny: the contrapositive', beat: 'outside', still: 'contrapositive' },
      { title: 'Move the circle: they never split', beat: 'any-picture', still: 'equivalent-name' },
      { title: 'Deny only: the inverse', beat: 'inverse', still: 'inverse-equiv' },
      { title: 'Four statements, two diagrams', beat: 'letters', still: 'four' },
      { title: 'Your turn: a fever', beat: 'fever', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'same-guess', q: '“I see what I eat” vs “I eat what I see”', opts: { same: 'They say the same thing.', different: 'They say different things.' }, right: 'different' },
      { beat: 'converse-guess', q: 'Is “If I breathe, then I sleep” true for you?', opts: { true: 'The converse is true for you.', false: 'The converse is false for you.' }, right: 'false' },
      { beat: 'outside', q: 'Where can someone not breathing be?', opts: { a: 'Inside “I sleep”', b: 'In “I breathe”, outside “I sleep”', out: 'Outside both circles' }, right: 'out' },
      { beat: 'your-turn', q: 'Which must be true?', opts: { f1: '1. If you have a fever, your temperature is more than 102 °F.', f2: '2. If your temperature is not more than 102 °F, you have no fever.', f3: '3. If you have no fever, your temperature is not more than 102 °F.' }, right: 'f3' },
    ],
  };
})();
