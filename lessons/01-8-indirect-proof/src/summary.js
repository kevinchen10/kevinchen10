// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the doors proof: on the left the wall,
// doors A and B, the young man, the two signs and the king's rule (teal, the hypothesis a); on the right the proof's chain,
// box by box. "Suppose the lady is not in room B" (periwinkle, not b) puts an imagined, dashed lady behind door A; both
// signs come out true; a zigzag marks the clash with the rule; the gold "So the lady is in room B" (b) closes the chain.
// Then the supposition is struck out, the imagined lady leaves and door B is framed gold. "not b", "a" and "b" fly into
// the key, which is the lesson's own pattern row. No strip: the lesson's proofs are one method, not a set of kinds.
(function () {
  const PERI = '#8C93F5', TEAL = '#5CD0B3', GOLD = '#F0AC5F', GRAY = '#888888', WHITE = '#FFFFFF';
  // the chain: five rows down the right side, boxes 244 wide centered on CX
  const CX = 288, X0 = 166, X1 = 410, BH = 30;
  const box = (name, y, c) => `<path data-a="${name}" pathLength="1" d="M${X0} ${y} H${X1} V${y + BH} H${X0} Z" stroke="${c}" stroke-width="1.6" fill="none"/>`;
  const say = (name, y, s, c) => `<text data-a="${name}" x="${CX}" y="${y + 20}" text-anchor="middle" fill="${c}" style="font-size:14.5px">${s}</text>`;
  const arrow = (name, y0, y1) => `<path data-a="${name}" pathLength="1" d="M${CX} ${y0} V${y1} M${CX - 4} ${y1 - 5} L${CX} ${y1} L${CX + 4} ${y1 - 5}" stroke="${GRAY}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const Y = [36, 86, 136, 234]; // box tops: the supposition, two steps, the conclusion
  const zig = [[CX, 169]];
  for (let k = 1; k < 8; k++) zig.push([CX + (k % 2 ? -5 : 5), 169 + k * 2.75]);
  zig.push([CX, 191]);
  // the door scene on the left: the ground at y 262, doors A and B with arched tops
  const G = 262, door = (cx, r) => `M${cx - r} ${G} V200 A${r} ${r} 0 0 1 ${cx + r} 200 V${G}`;
  window.LESSON_SUMMARY = {
    key: `Suppose <span data-fly="notb"><span class="c-peri">not <i>b</i></span></span> → … → contradiction with <span data-fly="a"><i class="c-teal">a</i></span>, <span class="c-gray">so</span> <span data-fly="b"><i class="c-gold">b</i></span>`,
    keep: [
      'An indirect proof has three steps: <span class="c-peri">suppose the opposite</span> of what you want to prove, reason until you reach a contradiction, then conclude that <span class="c-gold">what you wanted is true</span>. Its Latin name is <i>reductio ad absurdum</i>.',
      'The doors: suppose <span class="c-peri">the lady is not in room B</span>. Then she is in room A and both signs are true, which breaks <span class="c-teal">the king’s rule</span>. So <span class="c-gold">the lady is in room B</span>, found without opening a door.',
      'To prove “if <i class="c-teal">a</i>, then <i class="c-gold">b</i>” indirectly, keep the hypothesis <i class="c-teal">a</i> and flip only the conclusion. The tailor proof starts: <span class="c-peri">suppose the tailor does not sew the pants first</span>.',
      'Football: if the Bears had scored 18, they would need <span class="c-peri">11</span> second-half points, and 6s and 7s can’t make 11 (one score is at most 7, two are at least 12). So <span class="c-gold">the Packers scored 18</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="ground" d="M0 ${G} H166" stroke="${GRAY}" stroke-width="1.5" fill="none"/>
        <path data-a="wall" pathLength="1" d="M10 ${G} V146 H156 V${G}" stroke="${WHITE}" stroke-width="2" fill="none"/>
        <path data-a="doors" pathLength="1" d="${door(46, 22)}" stroke="${WHITE}" stroke-width="2" fill="none"/>
        <path data-a="doors" pathLength="1" d="${door(120, 22)}" stroke="${WHITE}" stroke-width="2" fill="none"/>
        <text data-a="letters" x="46" y="166" text-anchor="middle" fill="${WHITE}" style="font-size:16px">A</text>
        <text data-a="letters" x="120" y="166" text-anchor="middle" fill="${WHITE}" style="font-size:16px">B</text>
        <g data-a="man" stroke="${WHITE}" stroke-width="1.8" stroke-linecap="round" fill="none"><circle cx="83" cy="224" r="5"/><path d="M83 229 V246 M83 234 L75 242 M83 234 L91 242 M83 246 L77 ${G} M83 246 L89 ${G}"/></g>
        <g data-a="rule"><text x="83" y="44" text-anchor="middle" fill="${TEAL}" style="font-size:14px">the king’s rule:</text>
          <text x="83" y="62" text-anchor="middle" fill="${TEAL}" style="font-size:13px">one sign true,</text>
          <text x="83" y="79" text-anchor="middle" fill="${TEAL}" style="font-size:13px">one sign false</text></g>
        <g data-a="signs"><path d="M12 96 H78 V124 H12 Z M88 96 H154 V124 H88 Z" stroke="${WHITE}" stroke-width="1.4" fill="none"/>
          <text x="45" y="115" text-anchor="middle" fill="${WHITE}" style="font-size:13px">Sign A</text>
          <text x="121" y="115" text-anchor="middle" fill="${WHITE}" style="font-size:13px">Sign B</text></g>
        <g data-a="ladyGo" data-from="0 0" data-to="0 0" data-leave style="opacity:0"><g data-a="lady" stroke="${WHITE}" stroke-width="1.5" stroke-dasharray="3 3" fill="none"><circle cx="46" cy="213" r="5"/><path d="M46 218 V225 L35 260 H57 L46 225"/></g></g>
        <path data-a="goldB" pathLength="1" d="${door(120, 27)}" stroke="${GOLD}" stroke-width="2.5" fill="none"/>
        ${box('b1', Y[0], PERI)}${say('t1', Y[0], 'Suppose the lady is not in room B.', PERI)}
        <text data-a="notbL" x="420" y="${Y[0] + 20}" fill="${PERI}" style="font-size:16px"><tspan data-fly-src="notb">not <tspan font-style="italic">b</tspan></tspan></text>
        ${arrow('ar1', 68, 84)}${box('b2', Y[1], GRAY)}${say('t2', Y[1], 'Then she is in room A.', WHITE)}
        ${arrow('ar2', 118, 134)}${box('b3', Y[2], GRAY)}${say('t3', Y[2], 'Then both signs are true.', WHITE)}
        <path data-a="zig" pathLength="1" d="M${zig.join(' L')}" stroke="${WHITE}" stroke-width="2" stroke-linejoin="round" fill="none"/>
        <text data-a="t4" x="${CX}" y="210" text-anchor="middle" fill="${WHITE}" style="font-size:14.5px">contradiction with <tspan fill="${TEAL}">the rule</tspan></text>
        <text data-a="aL" x="420" y="210" fill="${TEAL}" font-style="italic" style="font-size:17px"><tspan data-fly-src="a">a</tspan></text>
        ${arrow('ar3', 216, 232)}${box('b5', Y[3], GOLD)}${say('t5', Y[3], 'So the lady is in room B.', GOLD)}
        <text data-a="bL" x="420" y="${Y[3] + 20}" fill="${GOLD}" font-style="italic" style="font-size:17px"><tspan data-fly-src="b">b</tspan></text>
        <path data-a="strike" pathLength="1" d="M176 ${Y[0] + 15} H400" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
      steps: [['ground', 'fade', 0, 300], ['wall', 'draw', 0, 500], ['doors', 'draw', 200, 500], ['letters', 'fade', 450, 250], ['man', 'fade', 500, 300],
        ['rule', 'fade', 600, 350], ['signs', 'fade', 750, 350],
        ['b1', 'draw', 1000, 350], ['t1', 'fade', 1150, 300], ['notbL', 'fade', 1300, 250],
        ['ar1', 'draw', 1450, 150], ['b2', 'draw', 1550, 300], ['t2', 'fade', 1650, 250], ['lady', 'fade', 1650, 300],
        ['ar2', 'draw', 1850, 150], ['b3', 'draw', 1950, 300], ['t3', 'fade', 2050, 250],
        ['zig', 'draw', 2250, 250], ['t4', 'fade', 2350, 250], ['aL', 'fade', 2400, 250],
        ['ar3', 'draw', 2500, 120], ['b5', 'draw', 2560, 250], ['t5', 'fade', 2620, 250], ['bL', 'fade', 2680, 220],
        ['strike', 'draw', 2560, 300], ['ladyGo', 'move', 1750, 1050], ['goldB', 'draw', 2620, 330]],
      end: 3000,
    },
    parts: [
      { title: 'A lady, a tiger, two signs', beat: 'doors', still: 'rule' },
      { title: 'Door A breaks the rule', beat: 'door-guess', still: 'sign-a' },
      { title: 'Suppose she is not in room B', beat: 'suppose', still: 'indirect' },
      { title: 'Direct and indirect proofs', beat: 'doors-if', still: 'pattern' },
      { title: 'The tailor: what to suppose', beat: 'tailor', still: 'assume' },
      { title: 'Your turn: who scored 18?', beat: 'game', still: 'packers' },
      { title: 'Room B, without opening a door', beat: 'resolve', still: 'resolve-guess' },
    ],
    guesses: [
      { beat: 'door-guess', q: 'Where is the lady?', opts: { A: 'door A', B: 'door B' }, right: 'B', see: 'sign-a' },
      { beat: 'your-turn', q: 'Your turn: who scored the 18?', opts: { bears: 'The Bears.', packers: 'The Packers.' }, right: 'packers', see: 'eleven' },
    ],
  };
})();
