// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the recipe from the lesson: planes A and B
// (gray), the pentagon R in plane A (teal), the line ℓ (white); a copy of R slides along ℓ to plane B while the lateral edges
// trace, then the top base (teal) and the lateral faces (periwinkle) fill in. "lateral" and "base" fly into the area formula.
// The 3D points are the lesson's own (FIG.RC: R a pentagon of radius 1.6 about (−1, 0, 0), ℓ leaning (1.5, 0) over a rise of 4),
// drawn in a parallel view turned like the lesson's (yaw −28°, pitch 24°).
(function () {
  const RAD = Math.PI / 180, yaw = -28 * RAD, pitch = 24 * RAD, s = 31, cx = 227, cy = 205;
  const P = ([x, y, z]) => {
    const xr = x * Math.cos(yaw) - y * Math.sin(yaw), yr = x * Math.sin(yaw) + y * Math.cos(yaw);
    return [+(cx + s * xr).toFixed(1), +(cy - s * (z * Math.cos(pitch) + yr * Math.sin(pitch))).toFixed(1)];
  };
  const H = 4, vec = [1.5, 0, H], C = [-1, 0, 0];
  const R3 = [0, 1, 2, 3, 4].map((i) => { const a = (90 + 72 * i) * RAD; return [C[0] + 1.6 * Math.cos(a), C[1] + 1.6 * Math.sin(a), 0]; });
  const R = R3.map(P), T = R3.map((p) => P([p[0] + vec[0], p[1], p[2] + vec[2]]));
  const poly = (q) => `M${q.map((p) => p.join(' ')).join(' L')} Z`;
  const seg = (a, b) => `M${a.join(' ')} L${b.join(' ')}`;
  const plane = (z) => poly([[-4.2, -3, z], [4.8, -3, z], [4.8, 3, z], [-4.2, 3, z]].map(P));
  const c0 = P(C), c1 = P([C[0] + vec[0], C[1], C[2] + vec[2]]);
  // the copy of R that slides, drawn about its own center
  const rel = poly(R.map((p) => [+(p[0] - c0[0]).toFixed(1), +(p[1] - c0[1]).toFixed(1)]));
  const L0 = [2.5, -1.5, 0], la = P([L0[0] - 0.45, L0[1], -1.2]), lb = P([L0[0] + 1.95, L0[1], 5.2]);
  const dA = P(L0), dB = P([L0[0] + 1.5, L0[1], H]);
  // seen from this view: the top and the two front lateral faces (between corners 2, 3 and 3, 4) show; the rest is hidden
  const face = (i) => poly([R[i], R[(i + 1) % 5], T[(i + 1) % 5], T[i]]);
  const W = 'stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"';
  const D = 'stroke="#BBBBBB" stroke-width="1.5" stroke-dasharray="4 4" fill="none"';
  const latC = [(R[2][0] + R[3][0] + T[2][0] + T[3][0]) / 4, (R[2][1] + R[3][1] + T[2][1] + T[3][1]) / 4];
  window.LESSON_SUMMARY = {
    key: '<span class="c-white">total&nbsp;area</span> = <span style="white-space:nowrap"><span data-fly="lateral"><span class="c-peri">lateral</span></span><span class="c-peri"> area</span></span> + <span style="white-space:nowrap">2 · <span data-fly="base"><span class="c-teal">base</span></span><span class="c-teal"> area</span></span>',
    keep: [
      'A prism is a polygonal region <span class="c-teal">R</span> slid along a line ℓ from one plane to a parallel plane. Every point of <span class="c-teal">R</span> traces a segment parallel to ℓ.',
      'Its two <span class="c-teal">bases</span> are congruent, and its <span class="c-peri">lateral faces</span> are parallelograms. It is right when its lateral edges are perpendicular to the bases, oblique when they lean, and it is named by its bases: the leaning one is an oblique pentagonal prism.',
      '<span class="c-peri">Lateral area</span> adds up the lateral faces; total area adds both <span class="c-teal">bases</span> too. Six squares of side <i>s</i> and two regular hexagons give <span class="c-peri">6<i>s</i>²</span> + <span class="c-teal">3<i>s</i>²√3</span>, about 11.2<i>s</i>².',
      'A prism has at least 5 faces: 2 triangle <span class="c-teal">bases</span> and 3 <span class="c-peri">lateral faces</span>. The six-sided rock column, a right hexagonal prism, has 18 edges.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<g data-a="planes"><path d="${plane(0)}" stroke="#888888" stroke-width="1" fill="#FFFFFF" fill-opacity="0.04"/><path d="${plane(H)}" stroke="#888888" stroke-width="1" fill="#FFFFFF" fill-opacity="0.04"/>
          <text x="${P([-3.7, -2.4, 0])[0]}" y="${P([-3.7, -2.4, 0])[1]}" fill="#888888" font-size="15">A</text><text x="${P([-3.7, -2.4, H])[0]}" y="${P([-3.7, -2.4, H])[1]}" fill="#888888" font-size="15">B</text></g>
        <path data-a="Rfill" d="${poly(R)}" fill="#5CD0B3" fill-opacity="0.25" stroke="none"/>
        <path data-a="R" pathLength="1" d="${poly(R)}" stroke="#5CD0B3" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <text data-a="RL" x="${c0[0] - 4}" y="${c0[1] + 6}" fill="#5CD0B3" font-size="17" font-style="italic">R</text>
        <path data-a="ell" pathLength="1" d="${seg(la, lb)}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <circle data-a="dots" cx="${dA[0]}" cy="${dA[1]}" r="4" fill="#FFFFFF"/><circle data-a="dots" cx="${dB[0]}" cy="${dB[1]}" r="4" fill="#FFFFFF"/>
        <text data-a="ellL" x="${lb[0] + 6}" y="${lb[1] + 4}" fill="#FFFFFF" font-size="18" font-style="italic">ℓ</text>
        <path data-a="hid" d="${seg(R[0], T[0])} ${seg(R[1], T[1])} ${seg(R[4], R[0])} ${seg(R[0], R[1])} ${seg(R[1], R[2])}" ${D}/>
        <path data-a="faces" d="${face(2)} ${face(3)}" fill="#8C93F5" fill-opacity="0.28" stroke="none"/>
        <path data-a="topFill" d="${poly(T)}" fill="#5CD0B3" fill-opacity="0.3" stroke="none"/>
        <path data-a="lat" pathLength="1" d="${seg(R[2], T[2])}" ${W}/><path data-a="lat" pathLength="1" d="${seg(R[3], T[3])}" ${W}/><path data-a="lat" pathLength="1" d="${seg(R[4], T[4])}" ${W}/>
        <path data-a="front" pathLength="1" d="M${R[2].join(' ')} L${R[3].join(' ')} L${R[4].join(' ')}" ${W}/>
        <path data-a="top" pathLength="1" d="${poly(T)}" stroke="#5CD0B3" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <g data-a="copyIn"><g data-a="copy" data-from="${c0.join(' ')}" data-to="${c1.join(' ')}" data-leave style="opacity:0"><path d="${rel}" stroke="#5CD0B3" stroke-width="2" stroke-dasharray="6 5" fill="#5CD0B3" fill-opacity="0.15"/></g></g>
        <text data-a="baseL" x="${T[1][0] - 12}" y="${T[1][1] - 4}" text-anchor="end" fill="#5CD0B3" font-size="16"><tspan data-fly-src="base">base</tspan></text>
        <path data-a="latL" d="M${latC[0] - 6} ${latC[1]} L${R[2][0] - 34} ${latC[1] + 4}" stroke="#8C93F5" stroke-width="1.2" fill="none"/>
        <text data-a="latL" x="${R[2][0] - 38}" y="${latC[1] + 9}" text-anchor="end" fill="#8C93F5" font-size="16"><tspan data-fly-src="lateral">lateral</tspan> face</text>`,
      steps: [['planes', 'fade', 0, 450], ['R', 'draw', 300, 500], ['Rfill', 'fade', 650, 300], ['RL', 'fade', 700, 300],
        ['ell', 'draw', 950, 450], ['dots', 'pop', 1250, 300], ['ellL', 'fade', 1300, 300],
        ['copyIn', 'fade', 1450, 150], ['copy', 'move', 1500, 1000], ['lat', 'draw', 1500, 880], ['hid', 'fade', 1700, 600],
        ['faces', 'fade', 2150, 450], ['front', 'draw', 2150, 350], ['top', 'draw', 2250, 400], ['topFill', 'fade', 2350, 350],
        ['baseL', 'fade', 2450, 300], ['latL', 'fade', 2500, 300]],
      end: 2850,
    },
    strip: [
      { svg: '<path d="M10 38 V14 H36 V38 Z M10 14 L20 5 H46 L36 14 M46 5 V29 L36 38"/>', value: 'right', label: 'lateral edges ⟂ bases', beat: 'right-oblique' },
      { svg: '<path d="M4 38 L14 14 H38 L28 38 Z M14 14 L24 5 H48 L38 14 M48 5 L38 29 L28 38"/>', value: 'oblique', label: 'lateral edges lean', beat: 'right-oblique' },
    ],
    parts: [
      { title: 'Six-sided rock columns', beat: 'postpile' },
      { title: 'Slide a region along a line', beat: 'setup', still: 'recipe' },
      { title: 'Bases and lateral faces', beat: 'tilt', still: 'lateral-edges' },
      { title: 'Right or oblique, and its name', beat: 'right-oblique', still: 'name-q' },
      { title: 'The label is the lateral area', beat: 'matches', still: 'lateral-def' },
      { title: 'Total area of a hexagonal prism', beat: 'pattern', still: 'total-sum' },
      { title: 'Your turn: the fewest faces', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the column: 18 edges', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'edges-q', q: 'Edges of one six-sided column', opts: { e18: '18', e12: '12', e6: '6', e24: '24' }, right: 'e18', see: 'resolve' },
      { beat: 'slide-q', q: 'What R sweeps out, slid straight up', opts: { solid: 'A solid like the column', walls: 'Only the walls around it', copy: 'Just a copy of R on top' }, right: 'solid' },
      { beat: 'lateral-q', q: 'Shape of a leaning side face', opts: { para: 'A parallelogram', rect: 'A rectangle', trap: 'A trapezoid' }, right: 'para' },
      { beat: 'name-q', q: 'Full name of the leaning prism', opts: { obl5: 'An oblique pentagonal prism', right5: 'A right pentagonal prism', obl6: 'An oblique hexagonal prism' }, right: 'obl5' },
      { beat: 'label-q', q: 'The label, cut and laid flat', opts: { rect: 'One long rectangle', hex: 'A hexagon', six: 'Six separate pieces' }, right: 'rect' },
      { beat: 'fold-q', q: 'What the pattern folds into', opts: { rhex: 'A right hexagonal prism', ohex: 'An oblique hexagonal prism', cube: 'A cube' }, right: 'rhex' },
      { beat: 'your-turn', q: 'Your turn: fewest faces of a prism', opts: { f5: '5', f4: '4', f6: '6' }, right: 'f5', see: 'your-turn-why' },
    ],
  };
})();
