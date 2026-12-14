// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the kite of the opening, drawn to scale:
// the kite climbs its 500 ft of string (periwinkle, the hypotenuse) at 35° (teal), its height drops (gold, dashed, the opposite
// leg) and the ground runs under it (lavender, the adjacent leg). The words "opposite", "adjacent" and "hypotenuse" fly into the
// two formulas; two smaller 35° triangles inside (faint gold legs) show the ratio does not care how much string is out, and
// sin 35° = h ÷ 500 gives the height, about 287 ft.
(function () {
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`, it = (s) => `<i>${s}</i>`;
  const fly = (n, s) => `<span data-fly="${n}">${s}</span>`;
  const frac = (a, b) => `<span class="s-frac"><span>${a}</span><span>${b}</span></span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const GOLD = '#F0AC5F', TEAL = '#5CD0B3', LAV = '#C08CE8', PERI = '#8C93F5', GRAY = '#888888', WHITE = '#FFFFFF';
  const T35 = Math.tan(35 * Math.PI / 180), r1 = (v) => +v.toFixed(1);
  // A where the string leaves the reel, C straight under the kite, B the kite (BC = AC · tan 35°)
  const A = [110, 252], C = [400, 252], B = [400, r1(252 - 290 * T35)];
  const onAB = (x) => [x, r1(A[1] - (x - A[0]) * T35)];
  const K0 = onAB(170);
  const arcEnd = [r1(A[0] + 42 * Math.cos(35 * Math.PI / 180)), r1(A[1] - 42 * Math.sin(35 * Math.PI / 180))];
  const seg = (name, p, q, col, w = 3.5, extra = '') => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"${extra}/>`;
  // a tiny triangle for the strip: the two sides the ratio uses in color, the third faint
  const mini = (ac, bc, ab) => `<path d="M6 36 L54 36" stroke="${ac}"/><path d="M54 36 L54 8" stroke="${bc}"/><path d="M6 36 L54 8" stroke="${ab}"/><path d="M15 36 A9 9 0 0 0 13.8 31.5" stroke="${TEAL}" stroke-width="1.5"/>`;
  const FAINT = '#3a3a3a';
  window.LESSON_SUMMARY = {
    key: `${nw(`sin ${sp('teal', it('A'))} = ${frac(fly('opp', sp('gold', 'opposite')), fly('hyp', sp('peri', 'hypotenuse')))}`)}<br>${nw(`cos ${sp('teal', it('A'))} = ${frac(fly('adj', sp('lav', 'adjacent')), fly('hyp', sp('peri', 'hypotenuse')))}`)}`,
    keep: [
      `In a right triangle, the sine of an acute angle is the ${sp('gold', 'opposite leg')} ÷ the ${sp('peri', 'hypotenuse')}, and the cosine is the ${sp('lav', 'adjacent leg')} ÷ the ${sp('peri', 'hypotenuse')}. The two acute angles trade legs, so sin <i>A</i> = cos <i>B</i>: sin ${sp('teal', '30°')} = cos ${sp('pink', '60°')} = ½.`,
      `Right triangles with the same angle are similar, so each ratio depends only on the angle. Let out more string at ${sp('teal', '35°')} and ${sp('gold', 'height')} ÷ ${sp('peri', 'string')} stays 0.574, ${sp('lav', 'ground')} ÷ ${sp('peri', 'string')} stays 0.819.`,
      `Know the ${sp('peri', 'hypotenuse')} and an angle, and the sine finds a leg: the kite is ${sp('peri', '500')} · sin ${sp('teal', '35°')} ≈ ${sp('gold', '287 ft')} high. Know a leg and want the ${sp('peri', 'hypotenuse')}, and you divide: the crow flies ${sp('gold', '25')} ÷ sin ${sp('teal', '20°')}, about ${sp('peri', '73 ft')}.`,
      `Pick the ratio whose two sides are the one you know and the one you want. The totem pole’s ${sp('lav', '100 ft')} and its ${sp('gold', 'height')} are both legs, so the tangent finds it: about ${sp('gold', '81 ft')}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="ground" d="M20 ${A[1]} H460" stroke="${GRAY}" stroke-width="1.5" fill="none"/>
        <g data-a="flier" stroke="${GRAY}" stroke-width="2" fill="none" stroke-linecap="round"><circle cx="82" cy="212" r="4"/><path d="M82 216 V231 M74 223 L82 217 L95 230 M76 252 L82 231 L88 252"/><circle cx="${A[0] + 1}" cy="${A[1] - 5}" r="5"/></g>
        <path data-a="inner" pathLength="1" d="M190 ${A[1]} V${onAB(190)[1]}" stroke="${GOLD}" stroke-opacity="0.5" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="inner" pathLength="1" d="M300 ${A[1]} V${onAB(300)[1]}" stroke="${GOLD}" stroke-opacity="0.5" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        ${seg('string', A, B, PERI)}
        <g data-a="kite" data-from="${K0[0]} ${K0[1]}" data-to="${B[0]} ${B[1]}" transform="translate(${B[0]} ${B[1]})"><path d="M0 -12 L8 -1 L0 15 L-8 -1 Z" stroke="${GRAY}" stroke-width="2" fill="${GRAY}" fill-opacity="0.15"/><path d="M0 15 L5 21 L3 26 L9 33" stroke="${GRAY}" stroke-width="1.5" fill="none"/></g>
        <g data-a="ang"><path d="M${A[0] + 42} ${A[1]} A42 42 0 0 0 ${arcEnd}" stroke="${TEAL}" stroke-width="2" fill="none"/><text x="158" y="242" fill="${TEAL}" style="font-size:15px">35°</text></g>
        <g data-a="strL"><text x="0" y="0" fill="${PERI}" text-anchor="middle" transform="translate(266 166) rotate(-35)" style="font-size:15px">500 ft</text></g>
        <path data-a="bc" d="M${B} L${C}" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6" fill="none"/>
        ${seg('ac', A, C, LAV)}
        <path data-a="sq" d="M${C[0] - 14} ${C[1]} V${C[1] - 14} H${C[0]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <text data-a="oppL" x="410" y="160" fill="${GOLD}"><tspan data-fly-src="opp">opposite</tspan></text>
        <text data-a="adjL" x="255" y="277" text-anchor="middle" fill="${LAV}"><tspan data-fly-src="adj">adjacent</tspan></text>
        <text data-a="hypL" x="226" y="156" text-anchor="end" fill="${PERI}"><tspan data-fly-src="hyp">hypotenuse</tspan></text>
        <text data-a="note" x="20" y="34" fill="${GRAY}" style="font-size:15px">height ÷ string = 0.574 at any length</text>
        <text data-a="hL" x="390" y="196" text-anchor="end" fill="${GOLD}" style="font-size:17px;font-style:italic">h</text>
        <text data-a="eq1" x="20" y="68" fill="${WHITE}" style="font-size:20px">sin <tspan fill="${TEAL}">35°</tspan> = <tspan fill="${GOLD}" font-style="italic">h</tspan> ÷ <tspan fill="${PERI}">500</tspan></text>
        <text data-a="eq2" x="20" y="98" fill="${WHITE}" style="font-size:20px"><tspan fill="${GOLD}" font-style="italic">h</tspan> ≈ <tspan fill="${PERI}">500</tspan> · 0.574 ≈ <tspan fill="${GOLD}">287 ft</tspan></text>`,
      steps: [
        ['ground', 'fade', 0, 400], ['flier', 'fade', 100, 400], ['string', 'draw', 250, 900], ['kite', 'move', 330, 900],
        ['ang', 'fade', 1050, 300], ['strL', 'fade', 1200, 300], ['bc', 'fade', 1350, 350], ['ac', 'draw', 1450, 450], ['sq', 'fade', 1800, 200],
        ['oppL', 'fade', 1900, 250], ['adjL', 'fade', 2000, 250], ['hypL', 'fade', 2100, 250],
        ['inner', 'draw', 2250, 350], ['note', 'fade', 2300, 300], ['eq1', 'fade', 2500, 300], ['hL', 'fade', 2500, 300], ['eq2', 'fade', 2700, 300],
      ],
      end: 3000,
    },
    strip: [
      { svg: mini(FAINT, GOLD, PERI), value: 'sin <i>A</i>', label: 'opposite ÷ hypotenuse', beat: 'sine-def' },
      { svg: mini(LAV, FAINT, PERI), value: 'cos <i>A</i>', label: 'adjacent ÷ hypotenuse', beat: 'cos-def' },
      { svg: mini(LAV, GOLD, FAINT), value: 'tan <i>A</i>', label: 'opposite ÷ adjacent', beat: 'three-ratios' },
    ],
    parts: [
      { title: 'A kite on 500 feet of string', beat: 'kite', still: 'kite-triangle' },
      { title: 'More string, same ratio', beat: 'idea-guess', still: 'why-same' },
      { title: 'Sine: opposite over hypotenuse', beat: 'roles', still: 'sine-def' },
      { title: 'Cosine, and sin A = cos B', beat: 'cos-def', still: 'sin-cos-link' },
      { title: 'Exact values at 45°, 30°, 60°', beat: 'exact-45', still: 'exact-60' },
      { title: 'The table, forward and backward', beat: 'drag-angle', still: 'table' },
      { title: 'Which ratio? The totem pole', beat: 'which-ratio', still: 'totem-value' },
      { title: 'Your turn: the crow’s flight', beat: 'your-turn', still: 'your-turn-divide' },
    ],
    guesses: [
      { beat: 'height-guess', q: 'The kite’s height on 500 ft of string', opts: { k290: 'about 290 ft', k350: 'about 350 ft', k500: '500 ft' }, right: 'k290', see: 'resolve' },
      { beat: 'idea-guess', q: 'More string at 35°: height ÷ string?', opts: { same: 'It stays the same', up: 'It gets bigger', down: 'It gets smaller' }, right: 'same' },
      { beat: 'sine-guess', q: 'sin A in △GAM', opts: { gm_am: 'GM/AM', ag_am: 'AG/AM', gm_ag: 'GM/AG' }, right: 'gm_am' },
      { beat: 'sin-cos-link', q: 'How sin A and cos B compare', opts: { equal: 'They’re equal', bigger: 'sin A is bigger', sum1: 'They add up to 1' }, right: 'equal' },
      { beat: 'exact-45', q: 'sin 45°', opts: { r2: '1/√2', half: '1/2', one: '1' }, right: 'r2' },
      { beat: 'backward-guess', q: 'The angle whose cosine is 0.927', opts: { a22: '22°', a43: '43°', a68: '68°' }, right: 'a22' },
      { beat: 'which-ratio', q: 'The ratio for the totem pole’s height', opts: { sin: 'sine', cos: 'cosine', tan: 'tangent' }, right: 'tan' },
      { beat: 'your-turn', q: 'Your turn: the crow’s flight', opts: { f9: 'about 9 ft', f69: 'about 69 ft', f73: 'about 73 ft' }, right: 'f73', see: 'your-turn-why' },
    ],
  };
})();
