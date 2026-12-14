// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the end car of the opening, drawn to
// scale: the leg AC along the track lavender, the 14-foot leg BC gold, the hypotenuse periwinkle, the 15° angle at A teal.
// The words "opposite" and "adjacent" appear on the legs and fly into the formula; then two smaller 15° ramps inside the
// car (faint gold legs) show that the ratio does not care about size, and tan 15° = 14 ÷ 52 ≈ 0.268 closes the figure.
(function () {
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`, it = (s) => `<i>${s}</i>`;
  const fly = (n, s) => `<span data-fly="${n}">${s}</span>`;
  const frac = (a, b) => `<span class="s-frac"><span>${a}</span><span>${b}</span></span>`;
  const GOLD = '#F0AC5F', TEAL = '#5CD0B3', LAV = '#C08CE8', PERI = '#8C93F5', GRAY = '#888888', WHITE = '#FFFFFF';
  const T15 = Math.tan(15 * Math.PI / 180);
  // A the low end, C the right angle, B the top of the ramp (BC = AC · tan 15°)
  const A = [30, 232], C = [370, 232], B = [370, +(232 - 340 * T15).toFixed(1)];
  const leg = (x) => `M${x} ${A[1]} V${+(A[1] - (x - A[0]) * T15).toFixed(1)}`;
  const arcEnd = [+(A[0] + 40 * Math.cos(15 * Math.PI / 180)).toFixed(1), +(A[1] - 40 * Math.sin(15 * Math.PI / 180)).toFixed(1)];
  const seg = (name, p, q, col, w = 3.5) => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const tri = (a, c, b) => `<path d="M${a} L${c}" stroke="${LAV}"/><path d="M${c} L${b}" stroke="${GOLD}"/><path d="M${a} L${b}" stroke="${PERI}"/>`;
  window.LESSON_SUMMARY = {
    key: `tan ${sp('teal', it('A'))} = ${frac(fly('opp', sp('gold', 'opposite')), fly('adj', sp('lav', 'adjacent')))} = ${frac(sp('gold', 'BC'), sp('lav', 'AC'))}`,
    keep: [
      `In a right triangle, the tangent of an acute angle is the ${sp('gold', 'opposite leg')} divided by the ${sp('lav', 'adjacent leg')}. The hypotenuse is not in it. Seen from the other acute angle the legs trade roles, so tan <i>B</i> = ${sp('lav', 'AC')} ÷ ${sp('gold', 'BC')}.`,
      `Right triangles with the same acute angle are similar (A.A.), so the ratio depends only on the angle, not the size: every ${sp('teal', '35°')} triangle gives 0.700, every ${sp('teal', '15°')} ramp 0.268.`,
      `Know an angle and one leg, and the tangent finds the other leg: tan ${sp('teal', '15°')} = ${sp('gold', '14')} ÷ ${sp('lav', '<i>x</i>')}, so the end car is ${sp('gold', '14')} ÷ 0.268, about ${sp('lav', '52 feet')} long.`,
      `Know both legs, and the table works backward: the palm tree gives ${sp('gold', '21')} ÷ ${sp('lav', '30')} = 0.700, which sits beside ${sp('teal', '35°')}, so the sun is about ${sp('teal', '35°')} up.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${seg('base', A, C, LAV)}
        <g data-a="wheels"><circle cx="95" cy="247" r="7" stroke="${GRAY}" stroke-width="2" fill="none"/><circle cx="305" cy="247" r="7" stroke="${GRAY}" stroke-width="2" fill="none"/></g>
        ${seg('bc', C, B, GOLD)}
        <path data-a="sq" d="M${C[0] - 14} ${C[1]} V${C[1] - 14} H${C[0]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <text data-a="bcL" x="382" y="215" fill="${GOLD}" style="font-size:16px">14 ft</text>
        ${seg('hyp', A, B, PERI)}
        <g data-a="ang"><path d="M${A[0] + 40} ${A[1]} A40 40 0 0 0 ${arcEnd}" stroke="${TEAL}" stroke-width="2" fill="none"/><text x="76" y="229" fill="${TEAL}" style="font-size:14px">15°</text></g>
        <text data-a="oppL" x="382" y="190" fill="${GOLD}"><tspan data-fly-src="opp">opposite</tspan></text>
        <text data-a="adjL" x="200" y="272" text-anchor="middle" fill="${LAV}"><tspan data-fly-src="adj">adjacent</tspan></text>
        <text data-a="hypL" x="190" y="170" text-anchor="middle" fill="${WHITE}" transform="rotate(-15 190 170)" style="font-size:15px">hypotenuse</text>
        <path data-a="inner" pathLength="1" d="${leg(150)}" stroke="${GOLD}" stroke-opacity="0.55" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="inner" pathLength="1" d="${leg(260)}" stroke="${GOLD}" stroke-opacity="0.55" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <text data-a="lenL" x="200" y="293" text-anchor="middle" fill="${LAV}" style="font-size:16px">≈ 52 ft</text>
        <text data-a="ratio" x="30" y="62" fill="${WHITE}" style="font-size:22px">tan <tspan fill="${TEAL}">15°</tspan> = <tspan fill="${GOLD}">14</tspan> ÷ <tspan fill="${LAV}">52</tspan> ≈ 0.268</text>
        <text data-a="sizeL" x="30" y="92" fill="${GRAY}" style="font-size:17px">same ratio for every 15° ramp</text>`,
      steps: [
        ['base', 'draw', 0, 500], ['wheels', 'pop', 300, 300], ['bc', 'draw', 500, 400], ['bcL', 'fade', 800, 250], ['sq', 'fade', 850, 200],
        ['hyp', 'draw', 950, 500], ['ang', 'fade', 1300, 300], ['oppL', 'fade', 1550, 300], ['adjL', 'fade', 1700, 300], ['hypL', 'fade', 1850, 250],
        ['inner', 'draw', 2050, 400], ['lenL', 'fade', 2200, 250], ['ratio', 'fade', 2400, 350], ['sizeL', 'fade', 2650, 300],
      ],
      end: 3000,
    },
    strip: [
      { svg: tri([4, 38], [56, 38], [56, 8]), value: '≈ 0.577', label: 'tan 30°, under 1', beat: 'tan30' },
      { svg: tri([13, 39], [49, 39], [49, 3]), value: '1', label: 'tan 45°, equal legs', beat: 'tan45' },
      { svg: tri([21, 39], [41, 39], [41, 4]), value: '≈ 1.732', label: 'tan 60°, over 1', beat: 'tan60' },
      { svg: tri([29, 40], [32, 40], [32, 1]), value: '≈ 57.29', label: 'tan 89°, huge', beat: 'table' },
    ],
    parts: [
      { title: 'Two trains, one track', beat: 'train-collision', still: 'end-car-triangle' },
      { title: 'Same angle, same ratio', beat: 'idea-guess', still: 'same-ratio' },
      { title: 'Opposite over adjacent', beat: 'opposite-adjacent', still: 'tangent-def' },
      { title: 'Exact tangents at 45°, 30°, 60°', beat: 'tan45', still: 'tan60' },
      { title: 'Bigger angle, bigger tangent', beat: 'drag-angle', still: 'table' },
      { title: 'A shadow from the sun’s angle', beat: 'elevation', still: 'shadow-divide' },
      { title: 'From a tangent back to an angle', beat: 'palm-guess', still: 'backward' },
      { title: 'Your turn: the street', beat: 'your-turn', still: 'your-turn-solve' },
    ],
    guesses: [
      { beat: 'length-guess', q: 'The end car’s length', opts: { l14: '14 ft', l24: '24 ft', l52: '52 ft' }, right: 'l52', see: 'resolve' },
      { beat: 'idea-guess', q: 'Two right triangles with 35°: similar?', opts: { yes: 'Yes, always', same: 'Only if the same size', no: 'Not always' }, right: 'yes' },
      { beat: 'roles-guess', q: 'The leg opposite ∠B', opts: { BC: 'Leg BC', AC: 'Leg AC' }, right: 'AC' },
      { beat: 'tan45', q: 'tan 45° in an isosceles right triangle', opts: { one: '1', half: '0.5', root2: '√2' }, right: 'one' },
      { beat: 'shadow-guess', q: 'The equation for the shadow x', opts: { ox: 'tan 40° = 70/x', xo: 'tan 40° = x/70', mul: 'x = 70 · tan 40°' }, right: 'ox' },
      { beat: 'palm-guess', q: 'The sun’s angle over the palm tree', opts: { a35: '35°', a55: '55°', a70: '70°' }, right: 'a35', see: 'backward' },
      { beat: 'your-turn', q: 'Your turn: how high the street rises', opts: { h32: 'about 32 m', h40: '40 m', h448: 'about 448 m' }, right: 'h32', see: 'your-turn-why' },
    ],
  };
})();
