// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the machine's proof as a chain of letters:
// teal a (the push) hooks, link by link, through b to f, to gold g (the breeze); a tick marks each step as certain, a bracket names
// the six premises, one long arrow joins a straight to g, and the conclusion a → g is stamped a theorem, its a and g flying into the key.
// No strip: the lesson's proofs are one kind of thing, not a set of cases.
(function () {
  const A = '<i class="c-teal">a</i>', G = '<i class="c-gold">g</i>';
  const TEAL = '#5CD0B3', GOLD = '#F0AC5F', GRAY = '#888888', WHITE = '#FFFFFF';
  // seven stations a to g in one row
  const Y = 116, R = 15, XS = [35, 102, 168, 235, 302, 368, 435];
  const color = (k) => (k === 0 ? TEAL : k === 6 ? GOLD : WHITE);
  const node = (k) => `<g data-a="n${k}"><circle cx="${XS[k]}" cy="${Y}" r="${R}" stroke="${color(k)}" stroke-width="2.5" fill="none"/>
    <text x="${XS[k]}" y="${Y + 6}" text-anchor="middle" fill="${color(k)}" font-style="italic" style="font-size:18px">${'abcdefg'[k]}</text></g>`;
  // the link from station k to k + 1, with its arrowhead
  const link = (k) => { const x0 = XS[k] + R + 3, x1 = XS[k + 1] - R - 3;
    return `<path data-a="l${k}" pathLength="1" d="M${x0} ${Y} H${x1} M${x1 - 6} ${Y - 4.5} L${x1} ${Y} L${x1 - 6} ${Y + 4.5}" stroke="${WHITE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; };
  // a tick over each link: that step always works
  const tick = (k) => { const x = (XS[k] + XS[k + 1]) / 2;
    return `<path data-a="tick" d="M${x - 5} ${Y - 18} L${x - 1} ${Y - 14} L${x + 6} ${Y - 23}" stroke="${GRAY}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; };
  const big = (x, s, c, src) => `<text x="${x}" y="250" text-anchor="middle" fill="${c}" style="font-size:30px"${s === '→' ? '' : ' font-style="italic"'}>${src ? `<tspan data-fly-src="${src}">${s}</tspan>` : s}</text>`;
  window.LESSON_SUMMARY = {
    key: `${A} → <i>b</i>, <i>b</i> → <i>c</i>, …, <i>f</i> → ${G}, <span class="c-gray">so</span> <span data-fly="a">${A}</span> → <span data-fly="g">${G}</span>`,
    keep: [
      'A direct proof is a chain of if-thens in which each then-part is the next if-part. The machine’s six steps chain from <span class="c-teal">the push</span> (<i class="c-teal">a</i>) to <span class="c-gold">the breeze</span> (<i class="c-gold">g</i>).',
      `The if-thens it starts from are its premises; where they lead, ${A} → ${G}, is its conclusion. A statement shown true by deduction like this, from statements we accept, is a theorem.`,
      'A missing link must start where the link before it ends and end where the next begins. A chain starts where no link ends: <span class="c-teal">Dallas</span> first, <span class="c-gold">rows of yellow taxis</span> last.',
      'To untangle a puzzle, write each statement as an if-then, flip any that won’t hook on (its contrapositive), then put them in order: if you are <span class="c-teal">a baby</span>, <span class="c-gold">you cannot manage a crocodile</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="brace" d="M${XS[0]} 74 V66 H${XS[6]} V74" stroke="${GRAY}" stroke-width="1.5" fill="none"/>
        <text data-a="brace" x="235" y="54" text-anchor="middle" fill="${GRAY}" style="font-size:15px">six premises</text>
        ${XS.map((_, k) => node(k)).join('')}
        ${XS.slice(0, 6).map((_, k) => link(k) + tick(k)).join('')}
        <path data-a="jump" pathLength="1" d="M${XS[0]} ${Y + R + 6} Q235 260 ${XS[6] - 6} ${Y + R + 8}" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="jumpHead" d="M${XS[6] - 17} ${Y + R + 11} L${XS[6] - 6} ${Y + R + 8} L${XS[6] - 9} ${Y + R + 19}" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <g data-a="concl">${big(158, 'a', TEAL, 'a')}${big(198, '→', WHITE)}${big(238, 'g', GOLD, 'g')}</g>
        <g data-a="thm"><rect x="272" y="226" width="96" height="34" stroke="${WHITE}" stroke-width="1.6" fill="none"/>
          <text x="320" y="249" text-anchor="middle" fill="${WHITE}" style="font-size:18px">theorem</text></g>
        <text data-a="conclL" x="198" y="284" text-anchor="middle" fill="${GRAY}" style="font-size:15px">the conclusion</text>`,
      steps: [['n0', 'pop', 0, 350],
        ...[0, 1, 2, 3, 4, 5].flatMap((k) => [[`l${k}`, 'draw', 300 + k * 220, 260], [`n${k + 1}`, 'pop', 480 + k * 220, 300]]),
        ['tick', 'pop', 1700, 350], ['brace', 'fade', 1850, 400], ['jump', 'draw', 2050, 500], ['jumpHead', 'fade', 2500, 150],
        ['concl', 'fade', 2400, 350], ['conclL', 'fade', 2550, 300], ['thm', 'pop', 2600, 300]],
      end: 2950,
    },
    parts: [
      { title: 'A machine for keeping cool', beat: 'puzzle', still: 'run-on' },
      { title: 'Certain steps, certain breeze', beat: 'always', still: 'certain' },
      { title: 'Six if-thens that hook together', beat: 'events', still: 'hook' },
      { title: 'Premises, conclusion, theorem', beat: 'collapse', still: 'direct-proof' },
      { title: 'The eclipse’s missing link', beat: 'eclipse', still: 'missing' },
      { title: 'Dallas: links in order', beat: 'order', still: 'first-link' },
      { title: 'Babies and crocodiles', beat: 'scrambled', still: 'croc-done' },
      { title: 'Your turn: the driver’s car', beat: 'driver', still: 'car-chain' },
    ],
    guesses: [
      { beat: 'sure-guess', q: 'Sure, without a rerun, of a breeze?', opts: { links: 'Yes: every step always works, so the whole run does.', tests: 'No: only many test runs could tell us.' }, right: 'links', see: 'certain' },
      { beat: 'missing', q: 'Which link fills the eclipse gap?', opts: { m1: 'If the sky becomes dark, crickets think it is night.', m2: 'If the sky becomes dark, the temperature drops.', m3: 'If crickets chirp, the sun comes back.' }, right: 'm1' },
      { beat: 'flip-idea', q: 'Which rewrite keeps the crocodile meaning?', opts: { cv: 'If you are not despised, you can manage a crocodile.', cp: 'If you are despised, you cannot manage a crocodile.', iv: 'If you cannot manage a crocodile, you are despised.' }, right: 'cp', see: 'flip' },
      { beat: 'your-turn', q: 'Your turn: a cheap front-wheel drive?', opts: { yes: 'Yes, it makes sense.', no: 'No, it contradicts the beliefs.' }, right: 'no', see: 'car-chain' },
    ],
  };
})();
