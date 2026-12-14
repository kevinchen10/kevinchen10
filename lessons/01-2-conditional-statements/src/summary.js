// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's Ozarks diagram as the lesson finds it:
// the gold circle (people in the United States), the teal circle (people in the Ozarks) drawn apart beside it with the white dot of a
// person from the Ozarks, then the teal circle sliding inside the gold one, carrying the dot. The teal circle is shaded, as the ad's was
// at the end (the promise speaks only about it), and the words "hypothesis" and "conclusion" fly into the statement.
(function () {
  const G = [210, 160], RG = 112; // the gold circle
  const T0 = [400, 182], T1 = [179, 180], RT = 54; // the teal circle: apart, then inside
  window.LESSON_SUMMARY = {
    key: `If <span data-fly="hyp"><span class="c-teal">hypothesis</span></span>, then <span data-fly="con"><span class="c-gold">conclusion</span></span><span class="c-gray">:</span> <span class="c-teal"><i>a</i></span> → <span class="c-gold"><i>b</i></span>`,
    keep: [
      'A conditional statement is an if-then. In “If <span class="c-teal">we’re out of cars</span>, then <span class="c-gold">we’ll get you one from our competition</span>”, the part after “if” is the <span class="c-teal">hypothesis</span> and the part after “then” is the <span class="c-gold">conclusion</span>. With letters: <span class="c-teal"><i>a</i></span> → <span class="c-gold"><i>b</i></span>, read “<i>a</i> implies <i>b</i>”.',
      '“If” marks the hypothesis wherever it sits: in “It is cold outside if <span class="c-teal">it is snowing</span>”, the hypothesis is <span class="c-teal">it is snowing</span>. Some if-thens have no “if” at all: “No ghost has a shadow” means if a creature is a <span class="c-teal">ghost</span>, it has <span class="c-gold">no shadow</span>.',
      'In an Euler diagram the hypothesis gets the small circle, inside the big circle of the conclusion: everyone in the <span class="c-teal">Ozarks</span> lives in the <span class="c-gold">United States</span>. The gold ring around it holds the rest, so “if <span class="c-gold">no state income tax</span>, then <span class="c-teal">Texas</span>” is not shown.',
      'An if-then promises its conclusion only when its hypothesis is true. The ad promises a rival’s car only on days it is <span class="c-teal">out of cars</span>; on any other day it promises nothing.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<circle data-a="shade" cx="${T1[0]}" cy="${T1[1]}" r="${RT}" fill="#5CD0B3" fill-opacity="0.28" stroke="none"/>
        <circle data-a="gold" pathLength="1" cx="${G[0]}" cy="${G[1]}" r="${RG}" transform="rotate(-90 ${G[0]} ${G[1]})" stroke="#F0AC5F" stroke-width="3" fill="none"/>
        <text data-a="goldL" x="146" y="62" text-anchor="end" fill="#F0AC5F" style="font-size:13px">people in the United States</text>
        <g data-a="teal" data-from="${T0[0]} ${T0[1]}" data-to="${T1[0]} ${T1[1]}" transform="translate(${T1[0]} ${T1[1]})">
          <circle data-a="tealC" pathLength="1" cx="0" cy="0" r="${RT}" transform="rotate(-90)" stroke="#5CD0B3" stroke-width="3" fill="none"/>
          <text data-a="tealL" x="0" y="${-RT - 8}" text-anchor="middle" fill="#5CD0B3" style="font-size:13px">people in the Ozarks</text>
          <circle data-a="dot" cx="0" cy="0" r="6" fill="#FFFFFF"/>
        </g>
        <g data-a="conW"><text x="400" y="108" text-anchor="middle" fill="#F0AC5F" style="font-size:19px"><tspan data-fly-src="con">conclusion</tspan></text>
          <text x="400" y="128" text-anchor="middle" fill="#888888" style="font-size:12px">the big circle</text></g>
        <g data-a="hypW"><text x="400" y="202" text-anchor="middle" fill="#5CD0B3" style="font-size:19px"><tspan data-fly-src="hyp">hypothesis</tspan></text>
          <text x="400" y="222" text-anchor="middle" fill="#888888" style="font-size:12px">the small circle, inside</text></g>`,
      steps: [['gold', 'draw', 0, 700], ['goldL', 'fade', 450, 300], ['tealC', 'draw', 550, 550], ['tealL', 'fade', 900, 300], ['dot', 'pop', 1100, 300],
        ['teal', 'move', 1450, 850], ['shade', 'fade', 2300, 400], ['conW', 'fade', 2350, 300], ['hypW', 'fade', 2500, 300]],
      end: 2800,
    },
    parts: [
      { title: 'When does the ad’s promise apply?', beat: 'ad', still: 'when' },
      { title: 'Hypothesis and conclusion', beat: 'then', still: 'parts' },
      { title: 'Written a → b', beat: 'symbols', still: 'implies' },
      { title: 'One circle inside the other', beat: 'draw-it', still: 'regions' },
      { title: 'If-thens with no “if”', beat: 'hidden', still: 'ghost-circles' },
      { title: '“If” in the middle', beat: 'if-middle', still: 'your-turn' },
      { title: 'What the Texas diagram shows', beat: 'texas-fact', still: 'texas-ring' },
      { title: 'The ad’s promise as circles', beat: 'resolve', still: 'only-teal' },
    ],
    guesses: [
      { beat: 'when', q: 'Which half says when the promise applies?', opts: { a: 'we’re out of cars', b: 'we’ll get you one from our competition' }, right: 'a' },
      { beat: 'mars', q: 'The conclusion of the Mars ad', opts: { a: 'life is discovered on Mars', b: 'it will come as news to you' }, right: 'b' },
      { beat: 'ghost', q: 'Same as “No ghost has a shadow”', opts: { g1: 'If a creature is a ghost, it has no shadow.', g2: 'If a creature has no shadow, it is a ghost.' }, right: 'g1' },
      { beat: 'your-turn', q: 'Hypothesis of “cold if snowing”', opts: { a: 'it is snowing', b: 'It is cold outside' }, right: 'a' },
    ],
  };
})();
