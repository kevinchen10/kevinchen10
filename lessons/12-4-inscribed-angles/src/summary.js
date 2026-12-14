// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's circle O (B at 320°,
// C at 60°, A at 190°): the circle, the intercepted arc BC (teal, 100°), its central angle ∠BOC (pink, 100°), then the
// inscribed angle at A (lavender, 50°), with the equations beside it as in the lesson; last, a second vertex on the big
// arc gets the same 50°, the Same Arc Corollary. "∡A" and "m BC" (with its arc sign) fly into the theorem.
(function () {
  const O = [150, 150], R = 106, RAD = Math.PI / 180;
  const r2 = (v) => +v.toFixed(2);
  const pt = (deg, r = R, c = O) => [r2(c[0] + r * Math.cos(deg * RAD)), r2(c[1] - r * Math.sin(deg * RAD))];
  const A = pt(190), B = pt(320), C = pt(60), A2 = pt(250);
  const WHITE = '#FFFFFF', TEAL = '#5CD0B3', LAV = '#C08CE8', PINK = '#EE8FC6', GRAY = '#888888';
  const grid = [];
  for (let x = 10; x <= 460; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M10 ${y} H460`);
  // an angle mark at v, radius r, from the ray to p to the ray to q (the short way), and a point along its middle
  const unit = (v, p) => { const d = Math.hypot(p[0] - v[0], p[1] - v[1]); return [(p[0] - v[0]) / d, (p[1] - v[1]) / d]; };
  const along = (v, u, r) => [r2(v[0] + u[0] * r), r2(v[1] + u[1] * r)];
  function mark(v, p, q, r) {
    const u = unit(v, p), w = unit(v, q), sweep = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0;
    return `M${along(v, u, r)} A${r} ${r} 0 0 ${sweep} ${along(v, w, r)}`;
  }
  const mid = (v, p, q, r) => { const u = unit(v, p), w = unit(v, q); return along(v, unit([0, 0], [u[0] + w[0], u[1] + w[1]]), r); };
  // an arc's name in HTML: its letters with a small arc over them, in the letters' color
  const arc = (s) => `<span style="position:relative;display:inline-block">${s}<svg viewBox="0 0 20 4" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;left:6%;width:88%;top:.02em;height:.24em;overflow:visible"><path d="M0 4 Q10 -2.5 20 4" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg></span>`;
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const mArc = (c, s) => `<span class="c-${c}" style="white-space:nowrap"><i>m</i>${arc(s)}</span>`;
  // an arc's name in the hero: an arc over its letters (x0..x1 at the letters' top)
  const svgArc = (x0, x1, y, color) => `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y - 7} ${x1} ${y}" stroke="${color}" stroke-width="1.5" fill="none"/>`;
  const dot = (name, q) => `<circle data-a="${name}" cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${WHITE}"/>`;
  const seg = (name, p, q, color, w = 2.5) => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const lA = mid(A, B, C, 52), lA2 = mid(A2, B, C, 46), lO = pt(10, 44);
  // the strip's tiny circles: where the center sits against the angle at A (B at 280°, C at 0°, as in the lesson's cases)
  const mp = (deg) => pt(deg, 17, [31, 21]);
  const mini = (aDeg) => `<circle cx="31" cy="21" r="17" stroke="#444444" stroke-width="1.5"/><path d="M${mp(280)} L${mp(aDeg)} L${mp(0)}" stroke="${LAV}" stroke-width="2"/><circle cx="31" cy="21" r="2.2" fill="${WHITE}" stroke="none"/>`;
  window.LESSON_SUMMARY = {
    key: `${nw(`<span data-fly="ang">${sp('lav', '∡<i>A</i>')}</span> = ½ <span data-fly="arc">${mArc('teal', 'BC')}</span>`)}<br><span style="font-size:.62em">${nw(`an ${sp('lav', 'inscribed angle')} is half`)} ${nw(`of the ${sp('teal', 'arc it intercepts')}`)}</span>`,
    keep: [
      `An ${sp('lav', 'inscribed angle')} has its vertex on the circle, and each side crosses the circle again. It measures half of the ${sp('teal', 'arc it intercepts')}: arc BC is 100°, so its ${sp('pink', 'central angle')} ∠BOC is 100° and ∠A is 50°, wherever A sits on the big arc.`,
      `The proof put the center O on side AC. ${sp('gold', 'Radius OB')} makes △AOB isosceles, so ∡ABO = ∡A, and the exterior angle ${sp('pink', '∡BOC')} = ∡A + ∡ABO = 2∡A.`,
      `Same Arc Corollary: inscribed angles that intercept one arc, or equal arcs, are equal. Seats A and P lie on one circle through the screen’s ends, so both ${sp('lav', 'screen angles')} are 40°, half of the 80° ${sp('teal', 'arc LH')}, even though A is closer.`,
      `Semicircle Corollary: an inscribed angle whose sides pass through the two ends of a diameter is 90°, half of the 180° ${sp('teal', 'semicircle')}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="circ" pathLength="1" d="M${pt(0)} A${R} ${R} 0 0 0 ${pt(180)} A${R} ${R} 0 0 0 ${pt(0)}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <path data-a="arcBC" pathLength="1" d="M${B} A${R} ${R} 0 0 0 ${C}" stroke="${TEAL}" stroke-width="5" stroke-linecap="round" fill="none"/>
        ${seg('rad', O, B, PINK)}${seg('rad', O, C, PINK)}
        <path data-a="angO" pathLength="1" d="M${pt(320, 22)} A22 22 0 0 0 ${pt(60, 22)}" stroke="${PINK}" stroke-width="2.5" fill="none"/>
        ${seg('sides', A, B, LAV)}${seg('sides', A, C, LAV)}
        <path data-a="angA" pathLength="1" d="${mark(A, B, C, 30)}" stroke="${LAV}" stroke-width="2.5" fill="none"/>
        ${seg('sides2', A2, B, LAV, 1.8)}${seg('sides2', A2, C, LAV, 1.8)}
        <path data-a="angA2" pathLength="1" d="${mark(A2, B, C, 26)}" stroke="${LAV}" stroke-width="2" fill="none"/>
        ${dot('o', O)}${dot('bc', B)}${dot('bc', C)}${dot('a', A)}${dot('a2', A2)}
        <text data-a="o" x="${O[0] - 6}" y="${O[1] - 10}" text-anchor="end" fill="${WHITE}">O</text>
        <text data-a="bc" x="${B[0] + 8}" y="${B[1] + 18}" fill="${WHITE}">B</text>
        <text data-a="bc" x="${C[0] + 6}" y="${C[1] - 8}" fill="${WHITE}">C</text>
        <text data-a="a" x="${A[0] - 10}" y="${A[1] + 6}" text-anchor="end" fill="${WHITE}">A</text>
        <text data-a="arcL" x="${pt(10, R + 10)[0]}" y="${pt(10, R + 10)[1] + 5}" fill="${TEAL}" style="font-size:16px">100°</text>
        <text data-a="angOL" x="${lO[0]}" y="${lO[1] + 5}" text-anchor="middle" fill="${PINK}" style="font-size:15px">100°</text>
        <text data-a="angAL" x="${lA[0]}" y="${lA[1] + 5}" text-anchor="middle" fill="${LAV}" style="font-size:15px">50°</text>
        <text data-a="angA2L" x="${lA2[0]}" y="${lA2[1] + 4}" text-anchor="middle" fill="${LAV}" style="font-size:14px">50°</text>
        <g data-a="eqArc"><g data-fly-src="arc"><text x="318" y="80" fill="${TEAL}"><tspan font-style="italic">m</tspan>BC</text>${svgArc(334, 358, 62, TEAL)}</g><text x="364" y="80" fill="${WHITE}">= 100°</text></g>
        <text data-a="eqO" x="318" y="122" fill="${PINK}">∡BOC<tspan fill="${WHITE}"> = 100°</tspan></text>
        <text data-a="eqA" x="318" y="176" fill="${LAV}"><tspan data-fly-src="ang">∡A</tspan><tspan fill="${WHITE}"> = ½ · </tspan><tspan fill="${TEAL}">100°</tspan></text>
        <text data-a="eqA50" x="345" y="212" fill="${WHITE}">= <tspan fill="${LAV}">50°</tspan></text>
        <text data-a="same" x="318" y="262" fill="${GRAY}" style="font-size:15px">same arc, same 50°</text>`,
      steps: [
        ['grid', 'fade', 0, 400], ['circ', 'draw', 100, 650], ['o', 'pop', 550, 250], ['bc', 'pop', 700, 300],
        ['arcBC', 'draw', 850, 450], ['arcL', 'fade', 1150, 300], ['eqArc', 'fade', 1200, 350],
        ['rad', 'draw', 1400, 350], ['angO', 'draw', 1650, 250], ['angOL', 'fade', 1750, 250], ['eqO', 'fade', 1750, 300],
        ['a', 'pop', 2000, 250], ['sides', 'draw', 2050, 400], ['angA', 'draw', 2350, 250], ['angAL', 'fade', 2450, 250],
        ['eqA', 'fade', 2450, 300], ['eqA50', 'fade', 2600, 250],
        ['a2', 'pop', 2650, 200], ['sides2', 'draw', 2650, 300], ['angA2', 'draw', 2850, 150], ['angA2L', 'fade', 2850, 150], ['same', 'fade', 2800, 200],
      ],
      end: 3000,
    },
    strip: [
      { svg: mini(180), value: 'on a side', label: 'center on side AC: proved', beat: 'case-side' },
      { svg: mini(140), value: 'inside', label: 'center inside the angle: same rule', beat: 'confess' },
      { svg: mini(220), value: 'outside', label: 'center outside the angle: same rule', beat: 'confess' },
    ],
    parts: [
      { title: 'Screen angles in a theater', beat: 'theater', still: 'seat-a' },
      { title: 'Inscribed angles and their arcs', beat: 'inscribed-def', still: 'inscribed-in' },
      { title: 'Half of the arc', beat: 'half-guess' },
      { title: 'Proof: the center on a side', beat: 'cases', still: 'double' },
      { title: 'Same arc, equal angles', beat: 'same-arc' },
      { title: 'A semicircle gives 90°', beat: 'semicircle-guess', still: 'semicircle-card' },
      { title: 'Your turn: angle D', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Every seat on the circle', beat: 'theater-again', still: 'theater-back' },
    ],
    guesses: [
      { beat: 'seat-guess', q: 'Seat A’s screen angle vs. seat P’s', opts: { larger: 'A’s is larger', same: 'They’re equal', smaller: 'A’s is smaller' }, right: 'same', see: 'theater-back' },
      { beat: 'half-guess', q: '∡A when arc BC is 100°', opts: { a50: '50°', a100: '100°', a200: '200°' }, right: 'a50' },
      { beat: 'iso-guess', q: 'In △AOB, which angle equals ∠A?', opts: { abo: '∠ABO', boc: '∠BOC', aob: '∠AOB' }, right: 'abo' },
      { beat: 'semicircle-guess', q: '∡A when it intercepts a semicircle', opts: { r90: '90°', r180: '180°', r45: '45°' }, right: 'r90' },
      { beat: 'your-turn', q: 'Your turn: ∡D when arc IT is 140°', opts: { d70: '70°', d140: '140°', d280: '280°' }, right: 'd70', see: 'your-turn-why' },
    ],
  };
})();
