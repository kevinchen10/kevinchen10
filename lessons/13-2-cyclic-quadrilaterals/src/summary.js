// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's main figure: circle O
// with A, B, C, D on it (D at 120°, so ∡A = 95° and ∡C = 85°), gold ∠A and the teal arc DCB it intercepts, pink ∠C and
// the lavender arc BAD, then the 360° of the whole circle; "∡A", "∡C" and "360°" fly into the formula.
(function () {
  const O = [235, 150], R = 118;
  const pt = (deg) => [+(O[0] + R * Math.cos(deg * Math.PI / 180)).toFixed(1), +(O[1] - R * Math.sin(deg * Math.PI / 180)).toFixed(1)];
  const A = pt(200), B = pt(290), C = pt(10), D = pt(120);
  // an angle mark at V from the side toward P to the side toward Q, radius r, sweep s
  const mark = (V, P, Q, r, s) => {
    const u = (W) => { const dx = W[0] - V[0], dy = W[1] - V[1], l = Math.hypot(dx, dy); return [V[0] + r * dx / l, V[1] + r * dy / l]; };
    const p = u(P), q = u(Q);
    return `M${p[0].toFixed(1)} ${p[1].toFixed(1)} A${r} ${r} 0 0 ${s} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  };
  const dot = (P) => `<circle data-a="pts" cx="${P[0]}" cy="${P[1]}" r="4.5" fill="#FFFFFF"/>`;
  const ang = (L, c) => `<span class="${c}">∡<i>${L}</i></span>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="A">${ang('A', 'c-gold')}</span> + <span data-fly="C">${ang('C', 'c-pink')}</span> = <span class="s-frac"><span>1</span><span>2</span></span>(<span data-fly="whole"><span class="c-white">360°</span></span>) = <span class="c-white">180°</span>`,
    keep: [
      'A quadrilateral is <b>cyclic</b> when all four corners lie on one circle. Any three points not on a line share a circle, but the fourth corner may miss it.',
      'In a cyclic quadrilateral, opposite angles add to 180°. <span class="c-gold">∠A</span> is half of the <span class="c-teal">arc DCB</span>, <span class="c-pink">∠C</span> is half of the <span class="c-lav">arc BAD</span>, and the two arcs make the whole 360° circle.',
      'It works backward too: if one pair of opposite angles adds to 180°, the four corners lie on one circle. So every isosceles trapezoid, like MARS, is cyclic.',
      'To test, add two <em>opposite</em> angles, never two that share a side. Rhombus ECHO has <span class="c-gold">∡E</span> = <span class="c-pink">∡H</span> = 112°, and 224° is not 180°, so it is not cyclic.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<circle data-a="circ" pathLength="1" cx="${O[0]}" cy="${O[1]}" r="${R}" stroke="#FFFFFF" stroke-width="2" fill="none" transform="rotate(-90 ${O[0]} ${O[1]})"/>
        <path data-a="arcT" pathLength="1" d="M${D} A${R} ${R} 0 1 1 ${B}" stroke="#5CD0B3" stroke-width="5" fill="none"/>
        <path data-a="arcL" pathLength="1" d="M${B} A${R} ${R} 0 0 1 ${D}" stroke="#C08CE8" stroke-width="5" fill="none"/>
        <path data-a="quad" pathLength="1" d="M${A} L${B} L${C} L${D} Z" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" fill="none"/>
        <path data-a="angA" pathLength="1" d="${mark(A, B, D, 20, 0)}" stroke="#F0AC5F" stroke-width="2.5" fill="none"/>
        <path data-a="angC" pathLength="1" d="${mark(C, B, D, 20, 1)}" stroke="#EE8FC6" stroke-width="2.5" fill="none"/>
        ${dot(A)}${dot(B)}${dot(C)}${dot(D)}
        <g data-a="names" fill="#FFFFFF" text-anchor="middle"><text x="${A[0] - 16}" y="${A[1] + 12}">A</text><text x="${B[0] + 8}" y="${B[1] + 22}">B</text><text x="${C[0] + 18}" y="${C[1] + 4}">C</text><text x="${D[0] - 8}" y="${D[1] - 10}">D</text></g>
        <text data-a="labA" x="${A[0] + 62}" y="${A[1] - 24}" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="A">∡A</tspan> = 95°</text>
        <text data-a="labC" x="${C[0] - 68}" y="${C[1] + 46}" text-anchor="middle" fill="#EE8FC6"><tspan data-fly-src="C">∡C</tspan> = 85°</text>
        <text data-a="labT" x="372" y="236" text-anchor="middle" fill="#5CD0B3">arc DCB</text>
        <text data-a="labL" x="92" y="92" text-anchor="middle" fill="#C08CE8">arc BAD</text>
        <text data-a="l360" x="${O[0] + 70}" y="22" text-anchor="middle" fill="#FFFFFF"><tspan data-fly-src="whole">360°</tspan></text>`,
      steps: [['circ', 'draw', 0, 700], ['pts', 'pop', 450, 300], ['names', 'fade', 550, 300], ['quad', 'draw', 650, 650],
        ['angA', 'draw', 1250, 300], ['labA', 'fade', 1350, 300], ['arcT', 'draw', 1500, 600], ['labT', 'fade', 1850, 300],
        ['angC', 'draw', 1900, 300], ['labC', 'fade', 2000, 300], ['arcL', 'draw', 2150, 550], ['labL', 'fade', 2450, 300],
        ['l360', 'fade', 2550, 350]],
      end: 2950,
    },
    parts: [
      { title: 'Hands and feet on a circle', beat: 'vitruvian', still: 'pose' },
      { title: 'Four corners, one circle?', beat: 'four-guess', still: 'cyclic-quad' },
      { title: 'Opposite angles add to 180°', beat: 'opposite', still: 'slide-d' },
      { title: 'Why: half of 360°', beat: 'proof-need', still: 'whole' },
      { title: 'From arcs to angles in ZEUS', beat: 'zeus', still: 'zeus-u' },
      { title: 'The converse, by contradiction', beat: 'converse-q', still: 'contradiction' },
      { title: 'Isosceles trapezoids are cyclic', beat: 'mars-need', still: 'mars-swap' },
      { title: 'Your turn: rhombus ECHO', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'hook-q', q: 'Your hands and feet on one circle?', opts: { yes: 'Yes, for anyone', some: 'Only for some people', no: 'No' }, right: 'yes', see: 'pose-resolved' },
      { beat: 'four-guess', q: 'Do four corners always share a circle?', opts: { always: 'Always', some: 'Sometimes', never: 'Never' }, right: 'some', see: 'drag-d' },
      { beat: 'sum-guess', q: '∡A + ∡C as D slides along the circle', opts: { grows: 'It keeps growing', wobbles: 'It changes, up and down', same: 'It stays the same' }, right: 'same', see: 'slide-d' },
      { beat: 'proof-idea', q: 'The fact that sizes an angle on a circle', opts: { insc: 'An inscribed angle is half its arc', radii: 'All radii are equal', tan: 'A tangent is ⊥ to the radius' }, right: 'insc', see: 'arc-a' },
      { beat: 'zeus', q: 'ZEUS: ∡Z from arcs of 60° and 130°', opts: { n95: '95°', n190: '190°', n65: '65°', n85: '85°' }, right: 'n95' },
      { beat: 'your-turn', q: 'Your turn: is rhombus ECHO cyclic?', opts: { no: 'No: ∡E + ∡H = 224°', yesc: 'Yes: ∡E + ∡C = 180°', yess: 'Yes: all four sides are equal' }, right: 'no', see: 'your-turn-why' },
    ],
  };
})();
