// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the laser scene from the lesson's
// opening and its resolve beat, 25 px to a lesson unit: the Earth and the Moon, the laser A and the mirror C; a pulse runs
// the white beam AC; the gold beam swings past the Moon's top edge at B and runs on as ray AB; the white beam is imagined
// on past the mirror (dashed) as ray AC; the arc at A marks the angle the two rays make. "ray AB", "ray AC" and "angle"
// fly into the key. The strip is the lesson's three figures by their endpoints: segment, ray, line.
(function () {
  const W = '#FFFFFF', GRAY = '#888888', GOLD = '#F0AC5F', LAV = '#C08CE8';
  const px = ([u, v]) => [250 + 25 * u, 180 - 25 * v];
  const f = (n) => Math.round(n * 10) / 10;
  const A = px([-5, 0]), C = px([1, 0]);
  // the gold beam: the tangent from A to the Moon's circle (center 3, radius 2), as in the lesson
  const deg = Math.asin(2 / 8), dir = [Math.cos(deg), -Math.sin(deg)];
  const B = [A[0] + 25 * Math.sqrt(60) * dir[0], A[1] + 25 * Math.sqrt(60) * dir[1]];
  const tipAB = [452, A[1] + (452 - A[0]) / dir[0] * dir[1]], tipAC = [452, A[1]];
  // a chevron arrowhead at a tip, pointing along d
  const head = (t, d) => { const b = (a) => [t[0] - 13 * (d[0] * Math.cos(a) - d[1] * Math.sin(a)), t[1] - 13 * (d[0] * Math.sin(a) + d[1] * Math.cos(a))]; const p = b(0.5), q = b(-0.5); return `M${f(p[0])} ${f(p[1])} L${f(t[0])} ${f(t[1])} L${f(q[0])} ${f(q[1])}`; };
  // the Earth's coastlines: the lesson's control points, smoothed the same way (Catmull-Rom)
  const COAST = [
    [[-8.1, 0.9], [-7.7, 1.25], [-7.2, 0.85], [-7.35, 0.3], [-7.9, 0.2]],
    [[-6.5, -0.4], [-6.1, -0.9], [-6.4, -1.4], [-7.0, -1.25], [-7.1, -0.7]],
    [[-6.7, 1.15], [-6.25, 1.4], [-6.05, 0.95]],
  ];
  const smooth = (pts, k = 6) => {
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push(px([0, 1].map((a) => 0.5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3))));
      }
    }
    return 'M' + out.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + ' Z';
  };
  const CRATERS = [[[3.7, 0.9], 0.35], [[2.2, -0.8], 0.45], [[3.9, -0.95], 0.25], [[2.7, 0.55], 0.2]];
  const crater = ([c, r]) => { const p = px(c); return `<circle cx="${p[0]}" cy="${p[1]}" r="${25 * r}" stroke="${GRAY}" stroke-width="1.5" fill="none"/>`; };
  // the angle at A: a filled wedge and its arc, radius 60
  const R = 60, a0 = [A[0] + R, A[1]], a1 = [A[0] + R * dir[0], A[1] + R * dir[1]];
  const arc = `M${f(a0[0])} ${f(a0[1])} A${R} ${R} 0 0 0 ${f(a1[0])} ${f(a1[1])}`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const lab = (x, y, color, body, o = '') => `<text x="${x}" y="${y}" fill="${color}" ${o}>${body}</text>`;
  window.LESSON_SUMMARY = {
    key: `${nw('An <span data-fly="angle"><span class="c-lav">angle</span></span>: two rays, one endpoint')}<br>${nw(`∠<i>BAC</i>: <span data-fly="ab"><span class="c-gold">ray <i>AB</i></span></span>`)} and ${nw(`<span data-fly="ac"><span class="c-white">ray <i>AC</i></span></span>,`)} ${nw('vertex <i>A</i>')}`,
    keep: [
      'A <span class="c-gold">ray</span> has one endpoint and goes on forever one way, like the beam that missed the Moon. Ray <span class="c-gold"><i>AB</i></span> is <i>A</i>, <i>B</i> and every point <i>X</i> with <i>A</i>-<i>X</i>-<i>B</i> or <i>A</i>-<i>B</i>-<i>X</i>; <i>P</i>, on the far side of <i>A</i>, is not on it. Ray <span class="c-gold"><i>AB</i></span> ≠ ray <span class="c-pink"><i>BA</i></span>.',
      'An <span class="c-lav">angle</span> is two rays with the same endpoint: the rays are its <span class="c-lav">sides</span>, the endpoint its <span class="c-lav">vertex</span>. Name it with the vertex in the middle, ∠<i>BAC</i> or ∠<i>CAB</i>, or just ∠<i>A</i> when <i>A</i> is the vertex of only one angle.',
      'Rays <i>RU</i> and <i>RN</i> are <span class="c-lav">opposite rays</span> when <i>R</i> is between <i>U</i> and <i>N</i>. They still make an angle, a flat one: a <span class="c-lav">straight angle</span>.',
      'Where lines <i>CE</i> and <i>RT</i> cross at <i>A</i>, <span class="c-teal">∠<i>CAT</i></span> and <span class="c-peri">∠<i>TAE</i></span> are a <span class="c-lav">linear pair</span>: a common side, and outer sides that make a line. <span class="c-teal">∠<i>CAT</i></span> and <span class="c-teal">∠<i>EAR</i></span> are <span class="c-lav">vertical angles</span>. The four rays make 6 angles in all.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<g data-a="world"><circle cx="75" cy="180" r="50" stroke="${W}" stroke-width="2" fill="none"/>
        ${COAST.map((c) => `<path d="${smooth(c)}" stroke="${GRAY}" stroke-width="1.5" fill="none"/>`).join('')}
        <circle cx="325" cy="180" r="50" stroke="${W}" stroke-width="2" fill="none"/>${CRATERS.map(crater).join('')}
        <path d="M272.5 176.3 H279.3 V183.7 H272.5 Z" stroke="${W}" stroke-width="2" fill="#000000"/>
        <path d="M112.5 180 H${A[0]}" stroke="${W}" stroke-width="6" fill="none"/>
        ${lab(75, 254, GRAY, 'Earth', 'text-anchor="middle" style="font-size:13px"')}${lab(325, 254, GRAY, 'Moon', 'text-anchor="middle" style="font-size:13px"')}</g>
        <path data-a="wedge" d="M${A[0]} ${A[1]} L${arc.slice(1)} Z" fill="${W}" fill-opacity="0.15" stroke="none"/>
        <path data-a="seg" pathLength="1" d="M${A[0]} ${A[1]} H${C[0]}" stroke="${W}" stroke-width="3" fill="none"/>
        <g data-a="ext"><path d="M${C[0] + 5} ${A[1]} H${tipAC[0]}" stroke="${W}" stroke-width="2" stroke-dasharray="7 6" fill="none"/><path d="${head(tipAC, [1, 0])}" stroke="${W}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>
        <path data-a="ab" pathLength="1" d="M${A[0]} ${A[1]} L${f(tipAB[0])} ${f(tipAB[1])}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="abH" d="${head(tipAB, dir)}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="arc" pathLength="1" d="${arc}" stroke="${W}" stroke-width="2" fill="none"/>
        <circle data-a="pts" cx="${A[0]}" cy="${A[1]}" r="5" fill="${W}"/><circle data-a="pts" cx="${C[0]}" cy="${C[1]}" r="4.5" fill="${W}"/>
        <g data-a="names">${lab(A[0] + 12, A[1] - 16, W, 'A', 'font-style="italic" style="font-size:17px"')}${lab(C[0] - 20, C[1] + 26, W, 'C', 'font-style="italic" style="font-size:17px"')}</g>
        <g data-a="B"><circle cx="${f(B[0])}" cy="${f(B[1])}" r="5" fill="${GOLD}"/>${lab(f(B[0] - 12), f(B[1] - 14), GOLD, 'B', 'font-style="italic" style="font-size:17px"')}</g>
        ${lab(424, 86, GOLD, '<tspan data-fly-src="ab">ray <tspan font-style="italic">AB</tspan></tspan>', 'data-a="abL" text-anchor="end" style="font-size:16px"')}
        ${lab(412, 206, W, '<tspan data-fly-src="ac">ray <tspan font-style="italic">AC</tspan></tspan>', 'data-a="acL" text-anchor="middle" style="font-size:16px"')}
        ${lab(234, 172, LAV, '<tspan data-fly-src="angle">angle</tspan>', 'data-a="angL" text-anchor="middle" style="font-size:15px"')}
        <g data-a="pulse" data-from="${A[0]} ${A[1]}" data-to="${C[0]} ${C[1]}" data-leave style="opacity:0"><circle cx="0" cy="0" r="5" fill="${W}"/></g>`,
      steps: [['world', 'fade', 0, 500], ['pts', 'pop', 350, 300], ['pulse', 'move', 550, 550], ['seg', 'draw', 550, 550], ['names', 'fade', 850, 300],
        ['ab', 'draw', 1150, 700], ['B', 'pop', 1550, 300], ['abH', 'fade', 1800, 250], ['abL', 'fade', 1850, 300],
        ['ext', 'fade', 2000, 400], ['acL', 'fade', 2200, 300], ['wedge', 'fade', 2350, 400], ['arc', 'draw', 2350, 350], ['angL', 'fade', 2550, 300]],
      end: 2900,
    },
    strip: [
      { svg: '<path d="M8 21 H54"/><circle cx="8" cy="21" r="3.5" fill="#FFFFFF" stroke="none"/><circle cx="54" cy="21" r="3.5" fill="#FFFFFF" stroke="none"/>', value: 'segment', label: '2 endpoints', beat: 'segment' },
      { svg: '<path d="M8 21 H57 M51 15 L57 21 L51 27" stroke="#F0AC5F"/><circle cx="8" cy="21" r="3.5" fill="#F0AC5F" stroke="none"/>', value: 'ray', label: '1 endpoint, then on forever', beat: 'ray' },
      { svg: '<path d="M5 21 H57 M11 15 L5 21 L11 27 M51 15 L57 21 L51 27"/>', value: 'line', label: 'no endpoints', beat: 'flat' },
    ],
    parts: [
      { title: 'The beam that misses the Moon', beat: 'earth-moon', still: 'ray' },
      { title: 'Which points are on ray AB?', beat: 'flat', still: 'definition' },
      { title: 'Ray AB is not ray BA', beat: 'symbol', still: 'ba' },
      { title: 'Two rays, one endpoint: an angle', beat: 'two-beams', still: 'parts' },
      { title: 'Naming an angle', beat: 'names' },
      { title: 'Opposite rays, straight angle', beat: 'urn-line', still: 'opposite' },
      { title: 'Linear pairs and vertical angles', beat: 'crossing', still: 'vertical' },
      { title: 'Your turn: count the angles', beat: 'your-turn' },
    ],
    guesses: [
      { beat: 'miss', q: 'Where does the beam that misses end?', opts: { moon: 'At the Moon', far: 'Somewhere far beyond', never: 'It never ends' }, right: 'never', see: 'ray' },
      { beat: 'off-ray', q: 'Which point is not on ray AB?', opts: { P: 'Point P', Q: 'Point Q', R: 'Point R' }, right: 'P', see: 'definition' },
      { beat: 'ba', q: 'Is ray AB the same as ray BA?', opts: { same: 'The same ray', different: 'Different rays' }, right: 'different' },
      { beat: 'urn', q: 'Do rays RU and RN form an angle?', opts: { yes: 'Yes', no: 'No' }, right: 'yes', see: 'straight' },
      { beat: 'cat', q: 'An angle that makes a line with ∠CAT', opts: { TAE: '∠TAE', EAR: '∠EAR', RAC: '∠RAC' }, right: 'TAE', see: 'linear' },
      { beat: 'your-turn', q: 'Your turn: angles made by four rays', opts: { n2: '2', n4: '4', n6: '6', n8: '8' }, right: 'n6' },
    ],
  };
})();
