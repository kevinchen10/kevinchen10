// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's triangle figure, in its
// colors: ℓ₁ lavender and ℓ₂ periwinkle cross at P at 60°; △ABC (white) reflects through ℓ₁ to the gold △DEF and on
// through ℓ₂ to the pink △GHI. Then the teal angle x between the mirrors, the gray rays PA and PG, and the pink turn
// ∡APG = 120°, twice x. "∡APG" and "x" fly from the tags into the key.
(function () {
  const f = (n) => +n.toFixed(1);
  const lav = '#C08CE8', peri = '#8C93F5', gold = '#F0AC5F', pink = '#EE8FC6', teal = '#5CD0B3', gray = '#888888', white = '#FFFFFF';
  const RAD = Math.PI / 180;
  // the lesson's points: P (0, 0), ℓ₁ at heading 0°, ℓ₂ at 60°, A (4.5, −1), B (2.4, −2.4), C (4.8, −2.8); 28 px to a unit,
  // P right of center so the tags at top left stay clear of G
  const Wp = ([x, y]) => [228 + 28 * x, 186 - 28 * y];
  const refl = ([x, y], deg) => { const c = Math.cos(2 * deg * RAD), s = Math.sin(2 * deg * RAD); return [x * c + y * s, x * s - y * c]; };
  const tri0 = { A: [4.5, -1], B: [2.4, -2.4], C: [4.8, -2.8] };
  const tri1 = Object.fromEntries(Object.entries(tri0).map(([k, p]) => [k, refl(p, 0)]));
  const tri2 = Object.fromEntries(Object.entries(tri1).map(([k, p]) => [k, refl(p, 60)]));
  const P = Wp([0, 0]);
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  const polar = (r, deg) => [P[0] + r * Math.cos(deg * RAD), P[1] - r * Math.sin(deg * RAD)];
  const heading = ([x, y]) => Math.atan2(y, x) / RAD;
  // a counterclockwise arc about P, radius r, from heading a to heading b
  const arc = (r, a, b) => `M${pt(polar(r, a))} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${pt(polar(r, b))}`;
  const triPath = (t) => { const [a, b, c] = ['A', 'B', 'C'].map((k) => Wp(t[k])); return `M${pt(a)} L${pt(b)} L${pt(c)} Z`; };
  const names = (a, t, ks, color, off) => ks.map((k, i) => {
    const p = Wp(t[['A', 'B', 'C'][i]]), [dx, dy] = off[i];
    return `<text${a ? ` data-a="${a}"` : ''} x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="middle" fill="${color}" style="font-size:14px">${k}</text>`;
  }).join('');
  const dots = (a, t, color) => ['A', 'B', 'C'].map((k) => { const p = Wp(t[k]); return `<circle${a ? ` data-a="${a}"` : ''} cx="${f(p[0])}" cy="${f(p[1])}" r="3.5" fill="${color}"/>`; }).join('');
  // the mirrors, clipped to the figure; ℓ₂ runs at 60° through P
  const l2a = polar(190, 60), l2b = polar(-118, 60);
  const hA = heading(tri0.A), hG = heading(tri2.A); // −12.5° and 107.5°: ∡APG = 120°
  const A = Wp(tri0.A), G = Wp(tri2.A);
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const l1 = c('lav', '<i>ℓ</i><sub>1</sub>'), l2 = c('peri', '<i>ℓ</i><sub>2</sub>'), x = c('teal', '<i>x</i>');
  window.LESSON_SUMMARY = {
    key: `<span data-fly="apg">${c('pink', '∡<i>APG</i>')}</span> = 2<span data-fly="x">${x}</span>`,
    keep: [
      `A <i>rotation</i> is two reflections in a row through lines that cross, like ${l1} and then ${l2}. It turns every point about the crossing point <i>P</i>, its <i>center</i>, and <i>P</i> itself stays put.`,
      `Its <i>magnitude</i> is twice the angle ${x} between the mirrors: with ${x} = 60°, △<i>ABC</i> turns ${c('pink', '120°')} onto △<i>GHI</i>. Perpendicular mirrors give a ${c('pink', '180°')} half-turn, like the two tortoises.`,
      `Every rotation is an isometry: each point keeps its distance from <i>P</i> and moves on a circle about it. Reflect through ${l2} first and the turn is just as big, but runs the other way.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="l1" pathLength="1" d="M40 ${P[1]} H452" stroke="${lav}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <text data-a="l1L" x="436" y="${P[1] - 10}" fill="${lav}" font-style="italic" style="font-size:16px">ℓ<tspan dy="4" style="font-size:11px">1</tspan></text>
        <path data-a="l2" pathLength="1" d="M${pt(l2b)} L${pt(l2a)}" stroke="${peri}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <text data-a="l2L" x="${f(l2a[0] + 12)}" y="${f(l2a[1] + 14)}" fill="${peri}" font-style="italic" style="font-size:16px">ℓ<tspan dy="4" style="font-size:11px">2</tspan></text>
        <path data-a="rays" d="M${pt(P)} L${pt(A)} M${pt(P)} L${pt(G)}" stroke="${gray}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
        <path data-a="abc" pathLength="1" d="${triPath(tri0)}" stroke="${white}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        ${dots('abcN', tri0, white)}${names('abcN', tri0, ['A', 'B', 'C'], white, [[13, 0], [-4, 20], [12, 14]])}
        <g data-a="def"><path d="${triPath(tri1)}" stroke="${gold}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>${dots('', tri1, gold)}${names('', tri1, ['D', 'E', 'F'], gold, [[13, 10], [-12, -4], [12, -6]])}</g>
        <g data-a="ghi"><path d="${triPath(tri2)}" stroke="${pink}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>${dots('', tri2, pink)}${names('', tri2, ['G', 'H', 'I'], pink, [[-12, -4], [12, 8], [-12, 4]])}</g>
        <path data-a="xArc" pathLength="1" d="${arc(24, 0, 60)}" stroke="${teal}" stroke-width="2.5" fill="none"/>
        <text data-a="xL" x="${f(polar(35, 30)[0])}" y="${f(polar(35, 30)[1] + 5)}" text-anchor="middle" fill="${teal}" font-style="italic" style="font-size:15px">x</text>
        <path data-a="apgArc" pathLength="1" d="${arc(50, hA, hG)}" stroke="${pink}" stroke-width="2.5" fill="none"/>
        <circle data-a="P" cx="${P[0]}" cy="${P[1]}" r="5" fill="${white}"/>
        <text data-a="P" x="${P[0] - 25}" y="${P[1] + 16}" fill="${white}" font-style="italic" style="font-size:15px">P</text>
        <text data-a="xTag" x="24" y="36" fill="${teal}" style="font-size:17px"><tspan data-fly-src="x" font-style="italic">x</tspan> = 60°</text>
        <text data-a="apgTag" x="24" y="62" fill="${pink}" style="font-size:17px"><tspan data-fly-src="apg">∡APG</tspan> = 120°</text>`,
      steps: [['l1', 'draw', 0, 550], ['l1L', 'fade', 400, 250], ['l2', 'draw', 200, 550], ['l2L', 'fade', 600, 250], ['P', 'pop', 600, 300],
        ['abc', 'draw', 800, 450], ['abcN', 'fade', 1050, 300],
        ['def', 'fade', 1300, 400], ['ghi', 'fade', 1700, 400],
        ['xArc', 'draw', 2050, 350], ['xL', 'fade', 2200, 250], ['xTag', 'fade', 2250, 300],
        ['rays', 'fade', 2300, 300], ['apgArc', 'draw', 2400, 450], ['apgTag', 'fade', 2600, 300]],
      end: 2950,
    },
    parts: [
      { title: 'Two tortoises, one turn', beat: 'tortoises', still: 'which-move' },
      { title: 'Where the pin goes', beat: 'pinned', still: 'pin' },
      { title: 'Two crossing mirrors', beat: 'crossing', still: 'definition' },
      { title: 'Center and magnitude', beat: 'triangles', still: 'center-magnitude' },
      { title: 'The turn is twice x', beat: 'guess-angle' },
      { title: 'Why ∡APG = 2x', beat: 'why-need', still: 'two-x' },
      { title: 'An isometry, and the order', beat: 'isometry', still: 'order' },
      { title: 'Your turn: perpendicular mirrors', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'which-move', q: 'The move from top tortoise to bottom', opts: { fold: 'A fold over a line', slide: 'A slide', turn: 'A turn' }, right: 'turn' },
      { beat: 'crossing', q: 'What two crossing mirrors make', opts: { slide: 'A slide', turn: 'A turn about P', one: 'A single reflection' }, right: 'turn' },
      { beat: 'guess-angle', q: '∡APG when x = 60°', opts: { a60: '60°', a120: '120°', dep: 'It depends where △ABC is' }, right: 'a120' },
      { beat: 'your-turn', q: 'Your turn: the magnitude when ℓ₁ ⊥ ℓ₂', opts: { a90: '90°', a180: '180°', a45: '45°' }, right: 'a180', see: 'your-turn-why' },
    ],
  };
})();
