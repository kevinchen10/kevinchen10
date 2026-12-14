// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's sorting of Muggs's story:
// the three conclusion cards from the "which is guaranteed?" step, in that step's order, then the three bins drawn white as in
// the lesson; each card drops into its bin (forty to true, eleven to false, the Major to not certain), and under each bin comes the
// reason and the words that settle it: "40+ names", the purple "almost eleven", and the two pictures of the Major's shot (a miss and
// a graze). The bins' names "true", "false" and "not certain" fly into the statement.
(function () {
  const C = [80, 235, 390], BW = 148, TOP = 98, BOT = 292, LAND = 186;
  // a conclusion card, drawn about (0, 0) and carried from the top row into its bin
  const card = (name, text, from, to) => `<g data-a="${name}In"><g data-a="${name}" data-from="${from} 40" data-to="${to} ${LAND}" transform="translate(${to} ${LAND})">` +
    `<rect x="-71" y="-15" width="142" height="30" rx="2" stroke="#888888" stroke-width="1.3" fill="#000000"/>` +
    `<text x="0" y="5" text-anchor="middle" fill="#FFFFFF" style="font-size:13px">${text}</text></g></g>`;
  const bin = (x) => `<rect data-a="bins" pathLength="1" x="${x - BW / 2}" y="${TOP}" width="${BW}" height="${BOT - TOP}" stroke="#888888" stroke-width="1.5" fill="none"/>`;
  const head = (x, word, src) => `<text x="${x}" y="${TOP + 26}" text-anchor="middle" fill="#FFFFFF" style="font-size:17px"><tspan data-fly-src="${src}">${word}</tspan></text>`;
  const why = (name, x, text) => `<text data-a="${name}" x="${x}" y="${LAND + 40}" text-anchor="middle" fill="#888888" style="font-size:13px">${text}</text>`;
  // one small picture of the Major's shot: the gun at the left, the dog at the right, the dashed shot going wide or reaching him
  const shot = (x, hit) => `<rect x="${x}" y="240" width="44" height="30" stroke="#555555" stroke-width="1" fill="none"/>` +
    `<path d="M${x + 6} 262 L${x + 12} 262" stroke="#FFFFFF" stroke-width="2" fill="none"/>` +
    `<path d="M${x + 27} 260 H${x + 38} V266 H${x + 27} Z M${x + 38} 260 L${x + 41} 257" stroke="#FFFFFF" stroke-width="1.3" fill="none"/>` +
    `<path d="M${x + 13} 261 L${hit ? `${x + 30} 260` : `${x + 42} 245`}" stroke="#888888" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>` +
    `<text x="${x + 22}" y="285" text-anchor="middle" fill="#888888" style="font-size:11px">${hit ? 'hit' : 'miss'}</text>`;
  const fly = (src, word) => `<span data-fly="${src}"><span class="c-white">${word}</span></span>`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-gray">Taken literally, a conclusion is</span> ${fly('true', 'true')}<span class="c-gray">,</span> ${fly('false', 'false')} <span class="c-gray">or</span> ${fly('unsure', 'not certain')}<span class="c-gray">.</span>`,
    keep: [
      'Take a passage literally: exactly what its words say, nothing added. A conclusion is <span class="c-white">true</span> when the words guarantee it: the list of people Muggs bit reached forty or more names, so at least forty were bitten.',
      'It is <span class="c-white">false</span> when the words rule it out. Muggs lived to be <span class="c-lav">almost eleven</span>, so “Muggs was eleven when he died” is false.',
      'It is <span class="c-white">not certain</span> when the words fit both ways. The two-picture test: the Major’s shot could miss or only graze, and nothing in the story breaks either way.',
      'Swapping the ends of an if-then makes a new claim. The story says if <span class="c-peri">bitten</span>, then <span class="c-pink">got candy</span>; “everyone who <span class="c-pink">got candy</span> had been <span class="c-peri">bitten</span>” is not certain. Treating not certain as true is the usual mistake.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${C.map(bin).join('')}
        <g data-a="heads">${head(C[0], 'true', 'true')}${head(C[1], 'false', 'false')}${head(C[2], 'not certain', 'unsure')}</g>
        ${card('forty', 'At least forty bitten.', C[1], C[0])}
        ${card('eleven', 'Eleven when he died.', C[2], C[1])}
        ${card('missed', 'The Major missed.', C[0], C[2])}
        ${why('whyT', C[0], 'guaranteed')}
        ${why('whyF', C[1], 'ruled out')}
        ${why('whyU', C[2], 'fits both ways')}
        <text data-a="evT" x="${C[0]}" y="262" text-anchor="middle" fill="#FFFFFF" style="font-size:16px">40+ names</text>
        <text data-a="evF" x="${C[1]}" y="262" text-anchor="middle" fill="#C08CE8" style="font-size:16px">almost eleven</text>
        <g data-a="evU">${shot(C[2] - 50, false)}${shot(C[2] + 6, true)}</g>
        <text data-a="lit" x="235" y="68" text-anchor="middle" fill="#888888" style="font-size:16px">Muggs’s story, taken literally</text>`,
      steps: [['missedIn', 'fade', 0, 380], ['fortyIn', 'fade', 120, 380], ['elevenIn', 'fade', 240, 380],
        ['bins', 'draw', 500, 600], ['heads', 'fade', 900, 300],
        ['forty', 'move', 1250, 650], ['whyT', 'fade', 1850, 280], ['evT', 'fade', 1950, 280],
        ['eleven', 'move', 1550, 650], ['whyF', 'fade', 2150, 280], ['evF', 'fade', 2250, 280],
        ['missed', 'move', 1850, 650], ['whyU', 'fade', 2450, 280], ['evU', 'fade', 2550, 300],
        ['lit', 'fade', 2600, 350]],
      end: 3000,
    },
    parts: [
      { title: 'Told what comes next', beat: 'dinner', still: 'conclusion' },
      { title: 'Muggs’s story in four pictures', beat: 'muggs', still: 'muggs-all' },
      { title: 'Guaranteed or ruled out', beat: 'literally', still: 'false-bin' },
      { title: 'The two-picture test', beat: 'missed-open', still: 'two-pictures' },
      { title: 'The candy card swaps the arrow', beat: 'candy-card', still: 'confess' },
      { title: 'The trolls and the daylight', beat: 'wizard', still: 'trolls' },
      { title: 'Your turn: four troll cards', beat: 'your-turn' },
      { title: 'Who is Peg?', beat: 'peg' },
    ],
    guesses: [
      { beat: 'which-sure', q: 'Which conclusion is guaranteed?', opts: { missed: 'The Major missed when he fired.', forty: 'The dog bit at least forty people.', eleven: 'Muggs was eleven when he died.' }, right: 'forty' },
    ],
  };
})();
