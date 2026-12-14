// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's two figures, as it
// draws them: on the left two chords crossing at P inside circle O (radius 3, P at (1.5, 0.4), lines at 15° and 115°),
// the four pieces PA teal, PB pink, PC lavender, PD periwinkle, products 6.59 and 6.59; on the right two secant
// segments from P outside the same circle (P at (4.6, 0.2), lines at 160° and 200°), the whole segments PA and PC as
// teal and lavender brackets, the outside parts PB pink and PD periwinkle, products 12.2 and 12.2. In each, chords CB
// and AD close the similar triangles △PAD and △PCB. "PA · PB" and "PC · PD" fly from the left figure into the formula.
(function () {
  const RAD = Math.PI / 180, S = 28, R = 3 * S;
  const r2 = (v) => +v.toFixed(2);
  const WHITE = '#FFFFFF', TEAL = '#5CD0B3', PINK = '#EE8FC6', LAV = '#C08CE8', PERI = '#8C93F5', GRAY = '#888888';
  const grid = [];
  for (let x = 10; x <= 460; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M10 ${y} H460`);
  // where the line through p at heading h meets the circle of radius r about the origin: [behind, ahead]
  const hits = (p, h, r = 3) => {
    const u = [Math.cos(h * RAD), Math.sin(h * RAD)], b = p[0] * u[0] + p[1] * u[1], s = Math.sqrt(b * b - (p[0] * p[0] + p[1] * p[1] - r * r));
    return [-b - s, -b + s].map((t) => [p[0] + t * u[0], p[1] + t * u[1]]);
  };
  // as the lesson names them: A the crossing farther along h1, B the other; C and D the same on h2
  const four = (P, h1, h2, r = 3) => { const a = hits(P, h1, r), b = hits(P, h2, r); return { P, A: a[1], B: a[0], C: b[1], D: b[0] }; };
  function panel(c, F) {
    const sv = (w) => [r2(c[0] + w[0] * S), r2(c[1] - w[1] * S)];
    const out = { c };
    for (const n of ['P', 'A', 'B', 'C', 'D']) out[n] = sv(F[n]);
    // a name `gap` px from its point, heading `deg` (default: away from the circle's center)
    out.name = (n, deg, gap = 13) => {
      const q = out[n], d = deg != null ? deg * RAD : Math.atan2(c[1] - q[1], q[0] - c[0]);
      return [r2(q[0] + gap * Math.cos(d)), r2(q[1] - gap * Math.sin(d) + 5)];
    };
    return out;
  }
  const LC = [108, 120], RC = [311, 120];
  const L = panel(LC, four([1.5, 0.4], 15, 115)), Rt = panel(RC, four([4.6, 0.2], 160, 200));
  const circle = (name, c) => `<path data-a="${name}" pathLength="1" d="M${c[0] + R} ${c[1]} A${R} ${R} 0 0 0 ${c[0] - R} ${c[1]} A${R} ${R} 0 0 0 ${c[0] + R} ${c[1]}" stroke="${WHITE}" stroke-width="1.8" fill="none"/>`;
  const seg = (name, p, q, color = WHITE, w = 1.8) => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const dot = (name, q, r = 3.2) => `<circle data-a="${name}" cx="${q[0]}" cy="${q[1]}" r="${r}" fill="${WHITE}"/>`;
  const letter = (name, s, q) => `<text data-a="${name}" x="${q[0]}" y="${q[1]}" text-anchor="middle" fill="${WHITE}" style="font-size:15px">${s}</text>`;
  const tri = (name, pts) => `<path data-a="${name}" d="M${pts.join(' L')} Z" fill="${WHITE}" fill-opacity="0.1" stroke="none"/>`;
  // a bracket beside segment pq, `off` px out on the side away from point y, its ends turned back toward the segment
  const bracket = (name, p, q, y, color, off = 9, tick = 5) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let n = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d];
    if (n[0] * (y[0] - p[0]) + n[1] * (y[1] - p[1]) > 0) n = [-n[0], -n[1]];
    const at = (a, k) => [r2(a[0] + n[0] * k), r2(a[1] + n[1] * k)];
    return `<path data-a="${name}" pathLength="1" d="M${at(p, off - tick)} L${at(p, off)} L${at(q, off)} L${at(q, off - tick)}" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>`;
  };
  const t = (color, s) => `<tspan fill="${color}">${s}</tspan>`;
  const prods = (v, fly) => `${fly ? `<tspan data-fly-src="p1">${t(TEAL, 'PA')} · ${t(PINK, 'PB')}</tspan>` : `${t(TEAL, 'PA')} · ${t(PINK, 'PB')}`} = ${v} = ${fly ? `<tspan data-fly-src="p2">${t(LAV, 'PC')} · ${t(PERI, 'PD')}</tspan>` : `${t(LAV, 'PC')} · ${t(PERI, 'PD')}`}`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`;
  const PA = sp('teal', 'PA'), PB = sp('pink', 'PB'), PC = sp('lav', 'PC'), PD = sp('peri', 'PD');
  // the strip's tiny figures: the circle, and the four pieces from P in their colors
  function mini(kind) {
    const r = 16, c = kind === 'inside' ? [31, 21] : [22, 21], k = r / 3;
    const P = kind === 'inside' ? [0.45, 0.3] : [(57 - c[0]) / k, 0];
    const F = kind === 'inside' ? four(P, 15, 115) : four(P, 163, 197);
    const sv = (w) => [r2(c[0] + w[0] * k), r2(c[1] - w[1] * k)], p = sv(P);
    const ln = (n, color) => `<path d="M${p} L${sv(F[n])}" stroke="${color}" stroke-width="2.2"/>`;
    return `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" stroke="#FFFFFF" stroke-width="1.4"/>${ln('A', TEAL)}${ln('C', LAV)}${ln('B', PINK)}${ln('D', PERI)}<circle cx="${p[0]}" cy="${p[1]}" r="2.2" fill="#FFFFFF" stroke="none"/>`;
  }
  window.LESSON_SUMMARY = {
    key: `<span data-fly="p1">${PA} · ${PB}</span> = <span data-fly="p2">${PC} · ${PD}</span>`
      + `<br><span class="c-gray" style="font-size:.6em">inside: piece × piece · outside: whole × outside part</span>`,
    keep: [
      `When two chords cross at P inside a circle, the pieces of one chord multiply to the same number as the pieces of the other: ${nw(`${PA} · ${PB} = ${PC} · ${PD}`)}. Drag P anywhere: the sums drift apart, but the products match.`,
      `From a point P outside, each whole secant segment times its outside part gives the same product: ${nw(`${PA} · ${PB} = ${PC} · ${PD}`)}, with ${PA} and ${PC} the whole segments and ${PB} and ${PD} their outside parts.`,
      `Both rules come from similar triangles. Inscribed angles on the same arc are equal, so △PAD ∼ △PCB by A.A.; its sides give ${nw('PA/PC = PD/PB')}, and the Means-Extremes Property turns that into the products.`,
      `Use the whole segment, not just the inside part. In the last problem ${sp('teal', 'OL')} = 9 + 24 = 33, so ${nw(`${sp('teal', '33')} · ${sp('pink', '9')} = ${sp('lav', '(11 + NA)')} · ${sp('peri', '11')}`)} and ${nw('NA = 16')}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${tri('ltri', [L.P, L.A, L.D])}${tri('ltri', [L.P, L.C, L.B])}
        ${tri('rtri', [Rt.P, Rt.A, Rt.D])}${tri('rtri', [Rt.P, Rt.C, Rt.B])}
        ${circle('lcirc', LC)}${circle('rcirc', RC)}
        ${seg('lchord', L.A, L.B)}${seg('lchord', L.C, L.D)}
        ${seg('lside', L.C, L.B, WHITE, 1.3)}${seg('lside', L.A, L.D, WHITE, 1.3)}
        ${seg('lPA', L.P, L.A, TEAL, 3.5)}${seg('lPB', L.P, L.B, PINK, 3.5)}${seg('lPC', L.P, L.C, LAV, 3.5)}${seg('lPD', L.P, L.D, PERI, 3.5)}
        ${seg('rline', Rt.P, Rt.A)}${seg('rline', Rt.P, Rt.C)}
        ${seg('rside', Rt.C, Rt.B, WHITE, 1.3)}${seg('rside', Rt.A, Rt.D, WHITE, 1.3)}
        ${seg('rout', Rt.P, Rt.B, PINK, 3.5)}${seg('rout', Rt.P, Rt.D, PERI, 3.5)}
        ${bracket('rbr', Rt.P, Rt.A, Rt.C, TEAL)}${bracket('rbr', Rt.P, Rt.C, Rt.A, LAV)}
        ${['A', 'B', 'C', 'D'].map((n) => dot('lpts', L[n]) + dot('rpts', Rt[n])).join('')}${dot('lP', L.P, 4)}${dot('rP', Rt.P, 4)}
        ${['A', 'B', 'C', 'D'].map((n) => letter('lpts', n, L.name(n))).join('')}${letter('lP', 'P', L.name('P', 245, 15))}
        ${letter('rpts', 'A', Rt.name('A'))}${letter('rpts', 'C', Rt.name('C'))}${letter('rpts', 'B', Rt.name('B', 62, 22))}${letter('rpts', 'D', Rt.name('D', 298, 22))}
        ${letter('rP', 'P', Rt.name('P', 0, 12))}
        <text data-a="leq" x="${LC[0]}" y="246" text-anchor="middle" fill="${WHITE}" style="font-size:15px">${prods('6.59', true)}</text>
        <text data-a="req" x="${RC[0] + 20}" y="246" text-anchor="middle" fill="${WHITE}" style="font-size:15px">${prods('12.2', false)}</text>
        <text data-a="lname" x="${LC[0]}" y="276" text-anchor="middle" fill="${GRAY}" style="font-size:14px">chords crossing inside</text>
        <text data-a="rname" x="${RC[0] + 20}" y="276" text-anchor="middle" fill="${GRAY}" style="font-size:14px">secant segments from outside</text>`,
      steps: [
        ['grid', 'fade', 0, 400], ['lcirc', 'draw', 100, 500], ['lchord', 'draw', 450, 400], ['lpts', 'pop', 750, 250], ['lP', 'pop', 800, 250],
        ['lPA', 'draw', 900, 220], ['lPB', 'draw', 980, 260], ['lPC', 'draw', 1060, 240], ['lPD', 'draw', 1140, 220],
        ['lside', 'draw', 1300, 300], ['ltri', 'fade', 1450, 300], ['leq', 'fade', 1550, 300], ['lname', 'fade', 1600, 300],
        ['rcirc', 'draw', 1350, 450], ['rline', 'draw', 1700, 400], ['rpts', 'pop', 1950, 200], ['rP', 'pop', 2000, 200],
        ['rout', 'draw', 2100, 250], ['rbr', 'draw', 2250, 350], ['rside', 'draw', 2400, 250], ['rtri', 'fade', 2500, 250],
        ['req', 'fade', 2600, 300], ['rname', 'fade', 2650, 300],
      ],
      end: 2950,
    },
    strip: [
      { svg: mini('inside'), value: 'piece × piece', label: 'two chords crossing inside', beat: 'ic-card' },
      { svg: mini('outside'), value: 'whole × outside part', label: 'two secant segments from outside', beat: 'ss-card' },
    ],
    parts: [
      { title: 'Gravity tunnels through the earth', beat: 'tunnels', still: 'london' },
      { title: 'Two tunnels cross at P', beat: 'crossing' },
      { title: 'Similar triangles give equal products', beat: 'need', still: 'products' },
      { title: 'Secant segments from an outside point', beat: 'outside-q', still: 'parts' },
      { title: 'Whole segment × outside part', beat: 'outside-guess', still: 'out-prod' },
      { title: 'Example: find x', beat: 'example', still: 'example-solve' },
      { title: 'Your turn: how long is NA?', beat: 'your-turn', still: 'your-turn-solve' },
      { title: 'Back to the tunnels', beat: 'tunnel-back' },
    ],
    guesses: [
      { beat: 'tunnel-guess', q: 'Which rule holds where two tunnels cross?', opts: { prod: 'PA · PB = PC · PD', sum: 'PA + PB = PC + PD', same: 'PA = PC and PB = PD' }, right: 'prod', see: 'tunnel-back' },
      { beat: 'angle-guess', q: 'Angles at A and C, both on arc BD', opts: { eq: 'They’re equal', supp: 'They add to 180°', none: 'We can’t tell' }, right: 'eq' },
      { beat: 'outside-guess', q: 'The product both secant segments share', opts: { whole: 'Whole segment × outside part', inner: 'Inside part × outside part', none: 'No product rule outside' }, right: 'whole', see: 'ss-card' },
      { beat: 'your-turn', q: 'Your turn: how long is NA?', opts: { n16: '16', n196: 'about 19.6', n27: '27' }, right: 'n16', see: 'your-turn-why' },
    ],
  };
})();
