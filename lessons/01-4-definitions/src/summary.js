// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's duck circles: the gold circle of
// the definition (aquatic bird, flat bill, webbed feet) with the small teal "duck" circle inside it (a → b), then the converse
// (b → a), and the teal circle growing out to fill the gold one, so the two circles are one (a ↔ b), as in the one-circle beat.
// The figure's "word" and "definition" fly into the statement.
(function () {
  const C = [150, 172], R = 92; // the definition's circle
  const S0 = [128, 196], RS = 40; // the small duck circle inside it
  const A = '<span class="c-teal"><i>a</i></span>', B = '<span class="c-gold"><i>b</i></span>';
  const to = (x, y, arr = '→') => `${x}\u00a0${arr}\u00a0${y}`; // an arrow statement never breaks across lines
  const a = '<tspan fill="#5CD0B3" font-style="italic">a</tspan>', b = '<tspan fill="#F0AC5F" font-style="italic">b</tspan>';
  const row = (name, y, s, sub) => `<g data-a="${name}"><text x="378" y="${y}" text-anchor="middle" fill="#FFFFFF" style="font-size:22px">${s}</text>
          <text x="378" y="${y + 20}" text-anchor="middle" fill="#888888" style="font-size:13px">${sub}</text></g>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="word"><span class="c-teal">word</span></span> <span class="c-white">if and only if</span> <span data-fly="def"><span class="c-gold">definition</span></span><span class="c-gray">:</span> ${A} ↔ ${B}`,
    keep: [
      'In geometry a <span class="c-teal">word</span> and its <span class="c-gold">definition</span> mean exactly the same thing, so either can replace the other. A <span class="c-teal">duck</span> is <span class="c-gold">an aquatic bird with a flat bill and webbed feet</span>.',
      'So a definition works both ways: its converse must be true too. “If it is <span class="c-teal">New Year’s Day</span>, then it is <span class="c-gold">January 1</span>” turns around and stays true. “New Year’s Day is a holiday” does not, because July 4 is a holiday too.',
      `“${A} only if ${B}” means ${to(A, B)}, and “${A} if ${B}” means ${to(B, A)}. Every lodge <span class="c-teal">member</span> is <span class="c-gold">crazy about chocolate</span>, but loving chocolate does not make Kermit a member.`,
      `Both at once is “${A} if and only if ${B}”, “${A} iff ${B}”, or ${to(A, B, '↔')}: one circle. Definitions are written this way. A loose one that lets a goose count as a duck fails the converse test.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<circle data-a="gold" pathLength="1" cx="${C[0]}" cy="${C[1]}" r="${R}" transform="rotate(-90 ${C[0]} ${C[1]})" stroke="#F0AC5F" stroke-width="3" fill="none"/>
        <g data-a="goldL"><text x="${C[0]}" y="36" text-anchor="middle" fill="#F0AC5F" style="font-size:18px"><tspan data-fly-src="def">definition</tspan></text>
          <text x="${C[0]}" y="64" text-anchor="middle" fill="#F0AC5F" style="font-size:13px">aquatic bird, flat bill, webbed feet</text></g>
        <g data-a="small" data-from="${S0[0]} ${S0[1]}" data-to="${C[0]} ${C[1]}" data-leave transform="translate(${S0[0]} ${S0[1]})" style="opacity:0">
          <circle data-a="smallC" pathLength="1" cx="0" cy="0" r="${RS}" transform="rotate(-90)" stroke="#5CD0B3" stroke-width="3" fill="none"/>
          <text data-a="smallL" x="0" y="5" text-anchor="middle" fill="#5CD0B3" style="font-size:14px">duck</text>
        </g>
        <circle data-a="teal" pathLength="1" cx="${C[0]}" cy="${C[1]}" r="${R}" transform="rotate(-90 ${C[0]} ${C[1]})" stroke="#5CD0B3" stroke-width="3" fill="none"/>
        <g data-a="tealL"><text x="${C[0] - R - 8}" y="${C[1] + 40}" text-anchor="end" fill="#5CD0B3" style="font-size:18px"><tspan data-fly-src="word">word</tspan></text>
          <text x="${C[0] - R - 8}" y="${C[1] + 58}" text-anchor="end" fill="#5CD0B3" style="font-size:13px">duck</text></g>
        ${row('ab', 104, `${a} → ${b}`, 'every duck fits it')}
        ${row('ba', 174, `${b} → ${a}`, 'the converse: true too')}
        ${row('iff', 244, `${a} ↔ ${b}`, 'one circle')}`,
      steps: [['gold', 'draw', 0, 700], ['goldL', 'fade', 400, 350], ['smallC', 'draw', 700, 500], ['smallL', 'fade', 950, 300], ['ab', 'fade', 1150, 350],
        ['ba', 'fade', 1500, 350], ['small', 'move', 1800, 750], ['teal', 'draw', 1800, 800], ['tealL', 'fade', 2350, 300], ['iff', 'fade', 2500, 350]],
      end: 2850,
    },
    parts: [
      { title: '“Duck!”: one word, two meanings', beat: 'duck', still: 'two-meanings' },
      { title: 'What a definition says', beat: 'duck-bird', still: 'same-meaning' },
      { title: 'A definition works both ways', beat: 'as-if-then', still: 'one-circle' },
      { title: 'Test it by its converse', beat: 'test-idea', still: 'holiday' },
      { title: '“If” versus “only if”', beat: 'gift', still: 'only-if-picture' },
      { title: 'If and only if', beat: 'letters', still: 'double-arrow' },
      { title: 'A goose gets in', beat: 'goose', still: 'confess' },
      { title: 'Your turn: the lodge rule', beat: 'lodge', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'flip-guess', q: 'Must a definition’s converse be true?', opts: { must: 'Yes, it must be true.', 'might-not': 'No, it might be false.' }, right: 'must' },
      { beat: 'birthday', q: '“If” vs. “only if” birthday: same meaning?', opts: { same: 'They mean the same.', different: 'They mean different things.' }, right: 'different' },
      { beat: 'your-turn', q: 'Kermit loves chocolate: must they admit him?', opts: { must: 'They must let him in.', 'may-refuse': 'They may say no.' }, right: 'may-refuse' },
    ],
  };
})();
