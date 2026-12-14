// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's 60° secant angle ∠APB
// twice, as the lesson draws it: on the left P inside circle O (P at (0.8, −0.5), radius 3, sides at 60° and 120°), with
// its own arc AB (teal, 70°) and its vertical angle's arc CD (pink, 50°), half their sum 60°; on the right P outside
// (P at (0, −4.2)), with the far arc AB (teal, 149°) and the near arc CD (pink, 29°), half their difference 60°.
// "inside" and "outside" fly into the two theorems.
(function () {
  const RAD = Math.PI / 180, S = 26, R = 3 * S;
  const r2 = (v) => +v.toFixed(2);
  const WHITE = '#FFFFFF', TEAL = '#5CD0B3', LAV = '#C08CE8', PINK = '#EE8FC6', GRAY = '#888888';
  const grid = [];
  for (let x = 10; x <= 460; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M10 ${y} H460`);
  // a line through p (world units) at heading h meets the circle of radius r about the origin: [behind, ahead]
  const hits = (p, h, r = 3) => {
    const u = [Math.cos(h * RAD), Math.sin(h * RAD)], b = p[0] * u[0] + p[1] * u[1], s = Math.sqrt(b * b - (p[0] * p[0] + p[1] * p[1] - r * r));
    return [-b - s, -b + s].map((t) => [p[0] + t * u[0], p[1] + t * u[1]]);
  };
  const ang = (p) => (Math.atan2(p[1], p[0]) / RAD + 360) % 360;
  // one panel: circle center c (svg), world point w → svg
  function panel(c, P, outside) {
    const sv = (w) => [r2(c[0] + w[0] * S), r2(c[1] - w[1] * S)];
    const l1 = hits(P, 120), l2 = hits(P, 60);
    // inside: A ahead on the 120° line, D behind it; B ahead on the 60° line, C behind it.
    // outside: A far and C near on the 120° line; B far and D near on the 60° line.
    const A = l1[1], B = l2[1], C = outside ? l1[0] : l2[0], D = outside ? l2[0] : l1[0];
    const past = (p, h, k) => [p[0] + k * Math.cos(h * RAD), p[1] + k * Math.sin(h * RAD)];
    // each secant runs a little past both of its crossings (outside: from P itself, as the lesson draws it)
    const s1 = outside ? [P, past(A, 120, 0.7)] : [past(l1[0], 120, -0.6), past(A, 120, 0.6)];
    const s2 = outside ? [P, past(B, 60, 0.7)] : [past(l2[0], 60, -0.6), past(B, 60, 0.6)];
    const arc = (p, q) => { const a = ang(p), b = ang(q), sweep = ((b - a) + 360) % 360; return `M${sv(p)} A${R} ${R} 0 ${sweep > 180 ? 1 : 0} 0 ${sv(q)}`; };
    const mark = (r) => { const p = sv(P); return `M${r2(p[0] + r * Math.cos(60 * RAD))} ${r2(p[1] - r * Math.sin(60 * RAD))} A${r} ${r} 0 0 0 ${r2(p[0] + r * Math.cos(120 * RAD))} ${r2(p[1] - r * Math.sin(120 * RAD))}`; };
    const mid = (p, q, k) => { let a = ang(p), b = ang(q); if (b < a) b += 360; const m = (a + b) / 2 * RAD; return sv([k * Math.cos(m), k * Math.sin(m)]); };
    return { sv, P: sv(P), A: sv(A), B: sv(B), C: sv(C), D: sv(D), s1: s1.map(sv), s2: s2.map(sv), arcAB: arc(B, A), arcCD: arc(C, D), mark, mid: (k) => ({ ab: mid(B, A, k), cd: mid(C, D, k) }) };
  }
  const LC = [118, 124], RC = [350, 98];
  const Li = panel(LC, [0.8, -0.5], false), Ro = panel(RC, [0, -4.2], true);
  const circle = (name, c) => `<path data-a="${name}" pathLength="1" d="M${c[0] + R} ${c[1]} A${R} ${R} 0 0 0 ${c[0] - R} ${c[1]} A${R} ${R} 0 0 0 ${c[0] + R} ${c[1]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>`;
  const seg = (name, pq, color = WHITE, w = 1.8) => `<path data-a="${name}" pathLength="1" d="M${pq[0]} L${pq[1]}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const dot = (name, q, r = 3.2) => `<circle data-a="${name}" cx="${q[0]}" cy="${q[1]}" r="${r}" fill="${WHITE}"/>`;
  const letter = (name, s, q, dx, dy, anchor = 'middle') => `<text data-a="${name}" x="${r2(q[0] + dx)}" y="${r2(q[1] + dy)}" text-anchor="${anchor}" fill="${WHITE}" style="font-size:16px">${s}</text>`;
  const lab = (name, s, q, color, size = 15, anchor = 'middle') => `<text data-a="${name}" x="${q[0]}" y="${r2(q[1] + 5)}" text-anchor="${anchor}" fill="${color}" style="font-size:${size}px">${s}</text>`;
  const Lm = Li.mid(3.55);
  const half = (a, op, b) => `½(<tspan fill="${TEAL}">${a}</tspan> ${op} <tspan fill="${PINK}">${b}</tspan>) = <tspan fill="${LAV}">60°</tspan>`;
  // an arc's name in HTML: its letters with a small arc over them, in the letters' color
  const arcH = (s) => `<span style="position:relative;display:inline-block">${s}<svg viewBox="0 0 20 4" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;left:6%;width:88%;top:.02em;height:.24em;overflow:visible"><path d="M0 4 Q10 -2.5 20 4" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg></span>`;
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const mArc = (c, s) => `<span class="c-${c}" style="white-space:nowrap"><i>m</i>${arcH(s)}</span>`;
  const theorem = (fly, word, op) => nw(`<span style="font-size:.55em;display:inline-block;width:4.4em;text-align:right" class="c-gray"><span data-fly="${fly}">${word}</span></span> ${sp('lav', '∡<i>APB</i>')} = ½(${mArc('teal', 'AB')} ${op} ${mArc('pink', 'CD')})`);
  // the strip's tiny circles: the vertex at the center, on the circle, inside, outside; sides at 60° and 120° in lavender,
  // the angle's own arc teal and its second arc pink
  function mini(kind) {
    const c = [31, kind === 'outside' ? 17 : 21], r = 15, k = r / 3;
    const vy = { center: 0, on: -3, inside: -1.5, outside: -4.35 }[kind];
    const V = [0, vy], sv = (w) => [r2(c[0] + w[0] * k), r2(c[1] - w[1] * k)];
    const a = kind === 'on' ? [V, hits([0, -2.999], 120)[1]] : hits(V, 120), b = kind === 'on' ? [V, hits([0, -2.999], 60)[1]] : hits(V, 60);
    const arcd = (p, q) => { const x = ang(p), y = ang(q), sweep = ((y - x) + 360) % 360; return `M${sv(p)} A${r2(r)} ${r2(r)} 0 ${sweep > 180 ? 1 : 0} 0 ${sv(q)}`; };
    const v = sv(V);
    let out = `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" stroke="#555555" stroke-width="1.5"/>`;
    out += `<path d="${arcd(b[1], a[1])}" stroke="${TEAL}" stroke-width="3"/>`;
    if (kind === 'inside') out += `<path d="${arcd(b[0], a[0])}" stroke="${PINK}" stroke-width="3"/><path d="M${sv(a[0])} L${sv(a[1])} M${sv(b[0])} L${sv(b[1])}" stroke="#666666" stroke-width="1.2"/>`;
    if (kind === 'outside') out += `<path d="${arcd(a[0], b[0])}" stroke="${PINK}" stroke-width="3"/>`;
    if (kind === 'center') out += `<path d="M${v} L${sv(a[0])} M${v} L${sv(b[0])}" stroke="#666666" stroke-width="1.2"/>`;
    out += `<path d="M${sv(a[1])} L${v} L${sv(b[1])}" stroke="${LAV}" stroke-width="2"/><circle cx="${v[0]}" cy="${v[1]}" r="2.2" fill="${WHITE}" stroke="none"/>`;
    return out;
  }
  window.LESSON_SUMMARY = {
    key: `${theorem('in', 'inside', '+')}<br>${theorem('out', 'outside', '−')}`,
    keep: [
      `A ${sp('lav', 'secant angle')}’s sides lie on two secants, lines that cross the circle twice. Its measure comes from the arcs it cuts off, and where its vertex P sits decides how.`,
      `P inside: ∡APB is half the sum of its own ${sp('teal', 'arc AB')} and its vertical angle’s ${sp('pink', 'arc CD')}. Chord BD makes ∠APB an exterior angle of △BPD, so ∡APB = ∡ADB + ∡CBD, and each inscribed angle is half its arc.`,
      `P outside: ∡APB is half the ${sp('teal', 'far arc AB')} minus the ${sp('pink', 'near arc CD')}. Chord AD makes ∠ADB an exterior angle of △PAD, so ∡APB = ∡ADB − ∡CAD.`,
      `The woodcut’s ${sp('lav', '60°')} angle has arcs ${sp('teal', '60°')} + ${sp('pink', '60°')} at the center, ${sp('teal', '89°')} + ${sp('pink', '31°')} halfway down and ${sp('teal', '120°')} + ${sp('pink', '0°')} on the circle: always 120°, twice the angle.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${circle('lcirc', LC)}${circle('rcirc', RC)}
        <path data-a="lAB" pathLength="1" d="${Li.arcAB}" stroke="${TEAL}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="lCD" pathLength="1" d="${Li.arcCD}" stroke="${PINK}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="rAB" pathLength="1" d="${Ro.arcAB}" stroke="${TEAL}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="rCD" pathLength="1" d="${Ro.arcCD}" stroke="${PINK}" stroke-width="5" stroke-linecap="round" fill="none"/>
        ${seg('lsec', Li.s1)}${seg('lsec', Li.s2)}${seg('rsec', Ro.s1)}${seg('rsec', Ro.s2)}
        <path data-a="lmark" pathLength="1" d="${Li.mark(18)}" stroke="${LAV}" stroke-width="2.5" fill="none"/>
        <path data-a="rmark" pathLength="1" d="${Ro.mark(13)}" stroke="${LAV}" stroke-width="2.5" fill="none"/>
        ${['A', 'B', 'C', 'D'].map((n) => dot('lpts', Li[n]) + dot('rpts', Ro[n])).join('')}${dot('lP', Li.P, 4)}${dot('rP', Ro.P, 4)}
        ${letter('lpts', 'A', Li.A, -9, -4, 'end')}${letter('lpts', 'B', Li.B, 9, -2, 'start')}${letter('lpts', 'C', Li.C, -9, 14, 'end')}${letter('lpts', 'D', Li.D, 9, 12, 'start')}
        ${letter('lP', 'P', Li.P, 9, 15, 'start')}
        ${letter('rpts', 'A', Ro.A, -9, 4, 'end')}${letter('rpts', 'B', Ro.B, 9, 4, 'start')}${letter('rpts', 'C', Ro.C, -9, 12, 'end')}${letter('rpts', 'D', Ro.D, 9, 12, 'start')}
        ${letter('rP', 'P', Ro.P, -10, 6, 'end')}
        ${lab('lang', '60°', [Li.P[0], Li.P[1] - 30], LAV, 15)}
        ${lab('rang', '60°', [Ro.P[0] + 12, Ro.P[1] + 2], LAV, 15, 'start')}
        ${lab('larcs', '70°', Lm.ab, TEAL, 15)}${lab('larcs', '50°', Lm.cd, PINK, 15)}
        ${lab('rarcs', '149°', [RC[0], RC[1] - R + 24], TEAL, 15)}${lab('rarcs', '29°', [RC[0], Ro.C[1] - 16], PINK, 14)}
        <text data-a="leq" x="${LC[0]}" y="254" text-anchor="middle" fill="${WHITE}" style="font-size:17px">${half('70°', '+', '50°')}</text>
        <text data-a="req" x="${RC[0]}" y="254" text-anchor="middle" fill="${WHITE}" style="font-size:17px">${half('149°', '−', '29°')}</text>
        <text data-a="lname" x="${LC[0]}" y="282" text-anchor="middle" fill="${GRAY}" style="font-size:15px">P <tspan data-fly-src="in">inside</tspan></text>
        <text data-a="rname" x="${RC[0]}" y="282" text-anchor="middle" fill="${GRAY}" style="font-size:15px">P <tspan data-fly-src="out">outside</tspan></text>`,
      steps: [
        ['grid', 'fade', 0, 400], ['lcirc', 'draw', 100, 550], ['lsec', 'draw', 500, 450], ['lpts', 'pop', 750, 250], ['lP', 'pop', 850, 250],
        ['lmark', 'draw', 950, 250], ['lang', 'fade', 1050, 250], ['lAB', 'draw', 1150, 400], ['lCD', 'draw', 1300, 400], ['larcs', 'fade', 1500, 250],
        ['leq', 'fade', 1600, 300], ['lname', 'fade', 1650, 300],
        ['rcirc', 'draw', 1450, 500], ['rsec', 'draw', 1800, 400], ['rpts', 'pop', 2050, 200], ['rP', 'pop', 2100, 200],
        ['rmark', 'draw', 2150, 200], ['rang', 'fade', 2200, 200], ['rAB', 'draw', 2250, 350], ['rCD', 'draw', 2350, 300], ['rarcs', 'fade', 2500, 250],
        ['req', 'fade', 2600, 300], ['rname', 'fade', 2650, 300],
      ],
      end: 2950,
    },
    strip: [
      { svg: mini('center'), value: 'its arc', label: 'vertex at the center', beat: 'center-60' },
      { svg: mini('on'), value: '½ arc', label: 'vertex on the circle', beat: 'on-circle' },
      { svg: mini('inside'), value: '½ sum', label: 'vertex inside: own arc + vertical angle’s arc', beat: 'inside-card' },
      { svg: mini('outside'), value: '½ difference', label: 'vertex outside: far arc − near arc', beat: 'outside-card' },
    ],
    parts: [
      { title: 'A 60° angle in a woodcut', beat: 'escher', still: 'behind-60' },
      { title: 'Secants and secant angles', beat: 'secant-def', still: 'inside-fig' },
      { title: 'P inside: half the sum', beat: 'inside-need', still: 'inside-card' },
      { title: 'Slide P around inside', beat: 'inside-drag' },
      { title: 'P outside: half the difference', beat: 'outside-fig', still: 'outside-card' },
      { title: 'Slide P around outside', beat: 'outside-drag' },
      { title: 'Your turn: chords crossing at X', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the woodcut: 89° + 31°', beat: 'escher-back' },
    ],
    guesses: [
      { beat: 'sum-guess', q: 'Front + back arcs, vertex halfway down', opts: { less: 'Less than 120°', same: 'Exactly 120°', more: 'More than 120°' }, right: 'same', see: 'escher-back' },
      { beat: 'ext-guess', q: 'Exterior angle ∡APB of △BPD equals', opts: { sum: '∡ADB + ∡CBD', diff: '∡ADB − ∡CBD', inner: '∡BPD' }, right: 'sum' },
      { beat: 'outside-guess', q: '∡APB with P outside the circle', opts: { diff: '½(far − near)', sum: '½(far + near)', far: '½ far' }, right: 'diff', see: 'outside-card' },
      { beat: 'your-turn', q: 'Your turn: ∡FXL when the arcs sum to 180°', opts: { r90: '90°', r180: '180°', r45: '45°' }, right: 'r90', see: 'your-turn-why' },
    ],
  };
})();
