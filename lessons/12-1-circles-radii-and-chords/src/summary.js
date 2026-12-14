// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's level chord in circle O
// (r = 3, 40 px to a unit): the circle and its center, chord AB (pink), the line through O crossing it at C at a right
// angle (lavender), then the proof's radii OA and OB (gold), the two right triangles, and the equal halves; "AC = CB" flies
// into the statement.
(function () {
  const U = 40, X = 235, Y = 150; // model (x, y), y up, to the SVG
  const p = (x, y) => [Math.round((X + U * x) * 100) / 100, Math.round((Y - U * y) * 100) / 100];
  const deg = Math.PI / 180, R = 3 * U;
  const O = p(0, 0), A = p(3 * Math.cos(150 * deg), 1.5), B = p(3 * Math.cos(30 * deg), 1.5), C = p(0, 1.5);
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', LAV = '#C08CE8', PERI = '#8C93F5', GRAY = '#888888', WHITE = '#FFFFFF';
  const grid = [];
  for (let x = 15; x <= 455; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M15 ${y} H455`);
  const tick = (x) => `M${x} ${C[1] - 7} V${C[1] + 7}`;
  const dot = (name, q) => `<circle data-a="${name}" cx="${q[0]}" cy="${q[1]}" r="5" fill="${WHITE}"/>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`;
  // the strip's tiny circles: a faint circle, then the one segment in its color
  const mini = (seg, color) => `<circle cx="31" cy="21" r="17" stroke="#555555" stroke-width="1.5"/><path d="${seg}" stroke="${color}"/><circle cx="31" cy="21" r="2" fill="#FFFFFF" stroke="none"/>`;
  window.LESSON_SUMMARY = {
    key: `${nw(`${sp('lav', 'OC')} ⊥ ${sp('pink', 'AB')}`)} <span style="margin:0 .35em">⟺</span> ${nw(`<span data-fly="half">${sp('pink', 'AC')} = ${sp('pink', 'CB')}</span>`)}<br><span class="c-gray" style="font-size:.55em">O the center, chord AB not a diameter</span>`,
    keep: [
      'Every point of a circle is the same distance from its center, so all its <span class="c-gold">radii</span> are equal. A <span class="c-peri">diameter</span> is two radii end to end: <span class="c-peri"><i>d</i></span> = 2<span class="c-gold"><i>r</i></span>, so circle O with <span class="c-gold"><i>r</i> = 3</span> has <span class="c-peri"><i>d</i> = 6</span>.',
      'A <span class="c-lav">line through the center</span> that is perpendicular to a <span class="c-pink">chord</span> cuts it into equal halves. Why: the radii <span class="c-gold">OA</span> and <span class="c-gold">OB</span> are equal, so the two right triangles are congruent by HL.',
      'The other way around: a <span class="c-lav">line through the center</span> and a chord’s midpoint is perpendicular to the chord, unless the chord is a diameter. In circle H that made △HMU a right triangle, so MU = 4 and <span class="c-pink">BU</span> = 8.',
      'The perpendicular bisector of every chord passes through the center. A bisector that missed O would give AB two different perpendiculars at C, which can’t happen.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="tri" d="M${O} L${A} L${C} Z M${O} L${B} L${C} Z" fill="${GRAY}" fill-opacity="0.22" stroke="none"/>
        <circle data-a="circ" pathLength="1" cx="${O[0]}" cy="${O[1]}" r="${R}" stroke="${WHITE}" stroke-width="2" fill="none" transform="rotate(-90 ${O[0]} ${O[1]})"/>
        <path data-a="line" pathLength="1" d="M${X} 12 V288" stroke="${LAV}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="ab" pathLength="1" d="M${A} L${B}" stroke="${PINK}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="oa" pathLength="1" d="M${O} L${A}" stroke="${GOLD}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="ob" pathLength="1" d="M${O} L${B}" stroke="${GOLD}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${C[0] + 12} ${C[1]} V${C[1] - 12} H${C[0]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <path data-a="ticks" d="${tick((A[0] + C[0]) / 2)} ${tick((C[0] + B[0]) / 2)}" stroke="${WHITE}" stroke-width="2" fill="none"/>
        ${dot('o', O)}${dot('ends', A)}${dot('ends', B)}${dot('c', C)}
        <text data-a="o" x="${O[0] - 10}" y="${O[1] + 22}" text-anchor="end" fill="${WHITE}">O</text>
        <text data-a="ends" x="${A[0] - 10}" y="${A[1] - 6}" text-anchor="end" fill="${WHITE}">A</text>
        <text data-a="ends" x="${B[0] + 10}" y="${B[1] - 6}" fill="${WHITE}">B</text>
        <text data-a="c" x="${C[0] - 8}" y="${C[1] - 10}" text-anchor="end" fill="${WHITE}">C</text>
        <text data-a="rL" x="${(O[0] + A[0]) / 2 - 8}" y="${(O[1] + A[1]) / 2 + 22}" text-anchor="middle" fill="${GOLD}" font-style="italic">r</text>
        <text data-a="rL" x="${(O[0] + B[0]) / 2 + 8}" y="${(O[1] + B[1]) / 2 + 22}" text-anchor="middle" fill="${GOLD}" font-style="italic">r</text>
        <text data-a="hl" x="${C[0] + 30}" y="${C[1] + 26}" text-anchor="middle" fill="${GRAY}" style="font-size:14px">HL</text>
        <text data-a="eq" x="408" y="40" text-anchor="middle" fill="${PINK}"><tspan data-fly-src="half">AC = CB</tspan></text>
        <text data-a="d2r" x="408" y="272" text-anchor="middle" fill="${PERI}" style="font-size:17px"><tspan font-style="italic">d</tspan><tspan fill="${WHITE}"> = 2</tspan><tspan fill="${GOLD}" font-style="italic">r</tspan></text>`,
      steps: [
        ['grid', 'fade', 0, 400], ['circ', 'draw', 100, 700], ['o', 'pop', 650, 300], ['d2r', 'fade', 800, 350],
        ['ab', 'draw', 900, 500], ['ends', 'pop', 900, 300],
        ['line', 'draw', 1350, 550], ['c', 'pop', 1750, 300], ['sq', 'fade', 1800, 250],
        ['oa', 'draw', 2000, 400], ['ob', 'draw', 2000, 400], ['rL', 'fade', 2250, 300], ['tri', 'fade', 2300, 350], ['hl', 'fade', 2400, 300],
        ['ticks', 'pop', 2550, 300], ['eq', 'fade', 2600, 350],
      ],
      end: 3000,
    },
    strip: [
      { svg: mini('M31 21 L44 10', '#F0AC5F'), value: 'radius', label: 'center to circle', beat: 'radius' },
      { svg: mini('M17 30 L40 5', '#EE8FC6'), value: 'chord', label: 'both ends on the circle', beat: 'chord' },
      { svg: mini('M15 27 L47 15', '#8C93F5'), value: 'diameter', label: 'a chord through the center', beat: 'diameter' },
    ],
    parts: [
      { title: 'Ants marching in rings', beat: 'ants' },
      { title: 'One distance from one point', beat: 'compass', still: 'radius' },
      { title: 'Rings that share a center', beat: 'concentric', still: 'radii-equal' },
      { title: 'Chords, diameters and d = 2r', beat: 'chord', still: 'd-2r' },
      { title: 'Perpendicular, so halved', beat: 'line-meets', still: 'perp-do' },
      { title: 'Halved, so perpendicular', beat: 'turn-around', still: 'mid-card' },
      { title: 'Every bisector passes through O', beat: 'bisector', still: 'bisector-card' },
      { title: 'Your turn: chord BU', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'ring-guess', q: 'What the ants’ rings share', opts: { center: 'The same center', length: 'The same length around', none: 'Nothing in particular' }, right: 'center', see: 'concentric' },
      { beat: 'perp-guess', q: 'Does the ⊥ line through O halve AB?', opts: { always: 'Yes, always', sometimes: 'Only for some chords', never: 'Never' }, right: 'always', see: 'perp-do' },
      { beat: 'equi-guess', q: 'What that makes line OC', opts: { bis: 'AB’s perpendicular bisector', par: 'A line parallel to AB', rad: 'Just another radius' }, right: 'bis' },
      { beat: 'your-turn', q: 'Your turn: length of chord BU', opts: { b4: '4', b8: '8', b10: '10' }, right: 'b8', see: 'your-turn-why' },
    ],
  };
})();
