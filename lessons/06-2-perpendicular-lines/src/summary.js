// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the "at least one" proof: line ℓ and
// P above it, line AP with its gold ∠PAB, the copy ∠CAB below ℓ, AQ = AP (ticks), segment PQ crossing ℓ at D, the equal pink
// linear pair at D turning into a white right angle; "⊥ ℓ" flies into the statement of the two theorems.
(function () {
  const RAD = Math.PI / 180, ang = 32, c = Math.cos(ang * RAD), s = Math.sin(ang * RAD);
  const Y = 150, A = [120, Y], D = [290, Y], B = [400, Y];
  const h = (D[0] - A[0]) * Math.tan(ang * RAD), P = [D[0], Y - h], Q = [D[0], Y + h];
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const along = (k, dn) => [A[0] + k * c, A[1] + (dn ? 1 : -1) * k * s];
  const C = along(232, true);
  // an arc about point V from heading a1 to a2 (degrees, counterclockwise as on paper), radius r
  const arc = (V, r, a1, a2) => {
    const p = (a) => f([V[0] + r * Math.cos(a * RAD), V[1] - r * Math.sin(a * RAD)]);
    return `M${p(a1)} A${r} ${r} 0 0 0 ${p(a2)}`;
  };
  const wedge = (V, r, a1, a2) => `M${f(V)} L${arc(V, r, a1, a2).slice(1)} Z`;
  // a tick across the middle of segment A–p
  const tick = (p) => {
    const m = [(A[0] + p[0]) / 2, (A[1] + p[1]) / 2], L = Math.hypot(p[0] - A[0], p[1] - A[1]);
    const n = [-(p[1] - A[1]) / L * 7, (p[0] - A[0]) / L * 7];
    return `M${f([m[0] - n[0], m[1] - n[1]])} L${f([m[0] + n[0], m[1] + n[1]])}`;
  };
  const W = 'stroke="#FFFFFF" stroke-linecap="round" fill="none"';
  const chevL = (x, y) => `M${x + 9} ${y - 6} L${x} ${y} L${x + 9} ${y + 6}`, chevR = (x, y) => `M${x - 9} ${y - 6} L${x} ${y} L${x - 9} ${y + 6}`;
  const back = along(-62, false), far = along(232, false);
  // the head of ray AC: a chevron at C along the ray
  const cHead = `M${f([C[0] - 10 * c + 6 * s, C[1] - 10 * s - 6 * c])} L${f(C)} L${f([C[0] - 10 * c - 6 * s, C[1] - 10 * s + 6 * c])}`;
  window.LESSON_SUMMARY = {
    key: `For any point <i>P</i>, on line ℓ or off it,<br>exactly one line through <i>P</i> is <span data-fly="perp"><span class="c-white">⊥ ℓ</span></span>`,
    keep: [
      'In a plane, a line has exactly one perpendicular through each of its points. A protractor on P shows why: just one ray from P sits at <span class="c-teal">90</span>. In space there are infinitely many, like spokes around a hub.',
      'Through a point P off the line there is at least one. Copy <span class="c-gold">∠PAB</span> and side AP below ℓ to get Q. Then △APD ≅ △AQD by SAS, so the <span class="c-pink">linear pair at D</span> is equal, and each angle is 90°.',
      'There is no more than one: two perpendiculars through P would be parallel by the Two Perpendiculars Test, yet both pass through P. That contradiction leaves exactly one.',
      'To construct either one, swing an arc around P to cut ℓ at A and B, then draw equal arcs from A and B that cross at C. P and C are each as far from A as from B, so line PC ⊥ ℓ.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="ell" pathLength="1" d="M30 ${Y} H440" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="ellH" d="${chevL(30, Y)} ${chevR(440, Y)}" ${W} stroke-width="2.5" stroke-linejoin="round"/>
        <text data-a="ellH" x="430" y="${Y - 12}" text-anchor="end" fill="#FFFFFF" font-style="italic">ℓ</text>
        <circle data-a="pP" cx="${P[0]}" cy="${P[1].toFixed(1)}" r="5" fill="#FFFFFF"/>
        <text data-a="pP" x="${P[0] - 12}" y="${(P[1] - 4).toFixed(1)}" text-anchor="end" fill="#FFFFFF" font-style="italic">P</text>
        <circle data-a="pAB" cx="${A[0]}" cy="${Y}" r="5" fill="#FFFFFF"/><circle data-a="pAB" cx="${B[0]}" cy="${Y}" r="5" fill="#FFFFFF"/>
        <text data-a="pAB" x="${A[0] - 4}" y="${Y + 26}" text-anchor="middle" fill="#FFFFFF" font-style="italic">A</text>
        <text data-a="pAB" x="${B[0]}" y="${Y + 26}" text-anchor="middle" fill="#FFFFFF" font-style="italic">B</text>
        <path data-a="ap" pathLength="1" d="M${f(back)} L${f(far)}" ${W} stroke-width="2.5"/>
        <path data-a="fillP" d="${wedge(A, 44, 6, ang)}" fill="#F0AC5F" fill-opacity="0.22" stroke="none"/>
        <path data-a="arcP" pathLength="1" d="${arc(A, 44, 6, ang)}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="ac" pathLength="1" d="M${f(A)} L${f(C)}" ${W} stroke-width="2.5"/>
        <path data-a="acH" d="${cHead}" ${W} stroke-width="2.5" stroke-linejoin="round"/>
        <text data-a="acH" x="${(C[0] + 12).toFixed(1)}" y="${(C[1] + 6).toFixed(1)}" fill="#FFFFFF" font-style="italic">C</text>
        <path data-a="fillC" d="${wedge(A, 44, -ang, -6)}" fill="#F0AC5F" fill-opacity="0.22" stroke="none"/>
        <path data-a="arcC" pathLength="1" d="${arc(A, 44, -ang, -6)}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="tP" d="${tick(P)}" ${W} stroke-width="2.5"/>
        <path data-a="tQ" d="${tick(Q)}" ${W} stroke-width="2.5"/>
        <circle data-a="pQ" cx="${Q[0]}" cy="${Q[1].toFixed(1)}" r="5" fill="#FFFFFF"/>
        <text data-a="pQ" x="${Q[0] - 12}" y="${(Q[1] + 16).toFixed(1)}" text-anchor="end" fill="#FFFFFF" font-style="italic">Q</text>
        <path data-a="pq" pathLength="1" d="M${f(P)} L${f(Q)}" ${W} stroke-width="2.5"/>
        <circle data-a="pD" cx="${D[0]}" cy="${Y}" r="5" fill="#FFFFFF"/>
        <text data-a="pD" x="${D[0] + 10}" y="${Y - 10}" fill="#FFFFFF" font-style="italic">D</text>
        <path data-a="pink" pathLength="1" d="${arc(D, 28, 90, 166)}" stroke="#EE8FC6" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="pink" pathLength="1" d="${arc(D, 28, 194, 270)}" stroke="#EE8FC6" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="pinkL" x="${D[0] + 14}" y="${Y + 52}" fill="#EE8FC6" font-size="17">∡ADP = ∡ADQ</text>
        <path data-a="sq" d="M${D[0] - 13} ${Y} V${Y - 13} H${D[0]} M${D[0] - 13} ${Y} V${Y + 13} H${D[0]}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <text data-a="perpL" x="${D[0] + 14}" y="${Y + 80}" fill="#FFFFFF"><tspan font-style="italic">PQ</tspan> <tspan data-fly-src="perp">⊥ ℓ</tspan></text>`,
      steps: [['ell', 'draw', 0, 500], ['ellH', 'fade', 400, 250], ['pP', 'pop', 450, 300], ['pAB', 'pop', 650, 300],
        ['ap', 'draw', 850, 450], ['arcP', 'draw', 1200, 300], ['fillP', 'fade', 1200, 300],
        ['ac', 'draw', 1450, 400], ['acH', 'fade', 1800, 200], ['arcC', 'draw', 1750, 300], ['fillC', 'fade', 1750, 300],
        ['tP', 'pop', 1950, 200], ['tQ', 'pop', 2050, 200], ['pQ', 'pop', 2050, 250],
        ['pq', 'draw', 2200, 350], ['pD', 'pop', 2450, 200], ['pink', 'draw', 2450, 250], ['pinkL', 'fade', 2550, 250],
        ['sq', 'pop', 2750, 200], ['perpL', 'fade', 2750, 250]],
      end: 3000,
    },
    strip: [
      { svg: '<path d="M2 30 H60"/><path d="M31 4 V40"/><path d="M37 30 V24 H31" stroke-width="1.6"/>', value: 'exactly 1', label: 'through a point on ℓ, in a plane', beat: 'theorem-on' },
      { svg: '<path d="M2 34 H60"/><path d="M31 6 V40"/><path d="M37 34 V28 H31" stroke-width="1.6"/><circle cx="31" cy="8" r="3" fill="#FFFFFF" stroke="none"/>', value: 'exactly 1', label: 'through a point off ℓ', beat: 'theorem-off' },
      { svg: '<path d="M2 21 H60"/><ellipse cx="31" cy="21" rx="7" ry="18" stroke-width="1.6"/><path d="M31 3 V39 M25.5 9.5 L36.5 32.5 M36.5 9.5 L25.5 32.5" stroke-width="1.6"/>', value: 'infinitely many', label: 'through a point on ℓ, in space', beat: 'spokes' },
    ],
    parts: [
      { title: 'The leaning tower', beat: 'tower', still: 'ground-line' },
      { title: 'Exactly one through a point on ℓ', beat: 'how-many', still: 'theorem-on' },
      { title: 'In space: infinitely many', beat: 'wheel', still: 'spokes' },
      { title: 'Slide F to find 90°', beat: 'off-line', still: 'slide-foot' },
      { title: 'At least one: copy the triangle', beat: 'two-halves', still: 'right-at-d' },
      { title: 'No more than one: suppose two', beat: 'suppose-two', still: 'no-more' },
      { title: 'Construct it with arcs', beat: 'tools', still: 'off-arc2' },
      { title: 'Your turn', beat: 'your-turn' },
    ],
    guesses: [
      { beat: 'how-many', q: 'Perpendiculars to ℓ through P on ℓ', opts: { none: 'None', one: 'Exactly one', two: 'Two', many: 'Many' }, right: 'one', see: 'why-one' },
      { beat: 'spokes', q: 'In space: perpendiculars through the hub', opts: { one: 'One', eight: 'Eight, one per spoke', inf: 'Infinitely many' }, right: 'inf' },
      { beat: 'off-guess', q: 'Perpendiculars to ℓ through P off ℓ', opts: { none: 'None', one: 'Exactly one', two: 'Two', many: 'Many' }, right: 'one', see: 'slide-foot' },
      { beat: 'sas', q: 'Why △APD ≅ △AQD', opts: { sas: 'SAS (side, angle, side)', asa: 'ASA (angle, side, angle)', sss: 'SSS (side, side, side)' }, right: 'sas' },
      { beat: 'no-more', q: 'Two ⊥ lines to ℓ: what the test says', opts: { par: 'They are parallel', perp: 'They are perpendicular', same: 'They are the same line' }, right: 'par', see: 'contradiction-p' },
      { beat: 'on-why', q: 'Why line CP ⊥ ℓ', opts: { eq: 'P, C each as far from A as from B', look: 'Line CP looks straight up' }, right: 'eq' },
      { beat: 'your-turn', q: 'Your turn: two lines ⊥ BY', opts: { par: 'They are parallel', perp: 'They are perpendicular', meet: 'They meet above BY' }, right: 'par' },
    ],
  };
})();
