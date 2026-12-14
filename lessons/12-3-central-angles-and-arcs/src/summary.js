// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's circle O (A at 30°,
// B at 150°, C at 240°): the circle and its center, the central angle AOB (lavender, 120°), then the minor arc AB it cuts
// off (teal, 120°), then the major arc ACB (periwinkle, the rest of 360°: 240°), with the equations beside it as in the
// lesson. "∡AOB" and "m AB" (with its arc sign) fly into the statement.
(function () {
  const O = [150, 150], R = 106, RAD = Math.PI / 180;
  const pt = (deg, r = R) => [+(O[0] + r * Math.cos(deg * RAD)).toFixed(2), +(O[1] - r * Math.sin(deg * RAD)).toFixed(2)];
  const A = pt(30), B = pt(150), C = pt(240); // the circle draws from A, counterclockwise, as the lesson's points go
  const WHITE = '#FFFFFF', TEAL = '#5CD0B3', LAV = '#C08CE8', PERI = '#8C93F5', GRAY = '#888888';
  const grid = [];
  for (let x = 10; x <= 460; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M10 ${y} H460`);
  // an arc's name in HTML: its letters with a small arc over them, in the letters' color
  const arc = (s) => `<span style="position:relative;display:inline-block">${s}<svg viewBox="0 0 20 4" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;left:6%;width:88%;top:.02em;height:.24em;overflow:visible"><path d="M0 4 Q10 -2.5 20 4" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg></span>`;
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const mArc = (c, s) => `<span class="c-${c}" style="white-space:nowrap"><i>m</i>${arc(s)}</span>`;
  // an arc's name in the hero: the text, and an arc over its letters (x0..x1 at the letters' top)
  const svgArc = (x0, x1, y, color) => `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y - 7} ${x1} ${y}" stroke="${color}" stroke-width="1.5" fill="none"/>`;
  const dot = (name, q) => `<circle data-a="${name}" cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${WHITE}"/>`;
  const a1 = pt(30, 26), a2 = pt(150, 26);
  // the strip's tiny circles: a faint circle, the central angle's sides, and the one arc in its color
  const m30 = [45.72, 12.5], m150 = [16.28, 12.5];
  const mini = (arcPath, color, sides) => `<circle cx="31" cy="21" r="17" stroke="#444444" stroke-width="1.5"/><path d="${sides}" stroke="${LAV}" stroke-width="1.5"/><path d="${arcPath}" stroke="${color}" stroke-width="3"/><circle cx="31" cy="21" r="2" fill="${WHITE}" stroke="none"/>`;
  const radii = `M31 21 L${m30} M31 21 L${m150}`;
  window.LESSON_SUMMARY = {
    key: `${nw(`<span data-fly="arc">${mArc('teal', 'AB')}</span> = <span data-fly="ang">${sp('lav', '∡AOB')}</span>`)}<br><span style="font-size:.66em">${nw(`${mArc('peri', 'ACB')} = 360° − ${mArc('teal', 'AB')}`)}</span>`,
    keep: [
      `A <span class="c-lav">central angle</span> has its vertex at the circle’s center, and a <span class="c-teal">minor arc</span> measures the same as its central angle: ∡AOB = 120°, so ${mArc('teal', 'AB')} = 120°. The <span class="c-peri">major arc</span> gets the rest of the circle, ${mArc('peri', 'ACB')} = 360° − 120° = 240°, and a semicircle is 180°.`,
      `Arc Addition Postulate: if C lies on arc AB, then ${mArc('teal', 'AC')} + ${mArc('pink', 'CB')} = ${nw(`<i>m</i>${arc('ACB')}`)}. Sliding C changes the two pieces, but they always add up to the whole 120°.`,
      `In one circle, equal <span class="c-pink">chords</span> have equal <span class="c-teal">minor arcs</span>: the <span class="c-gold">radii</span> make △AOB ≅ △COD by S.S.S., so their central angles are equal. The other way around, equal minor arcs give equal chords by S.A.S.`,
      `An arc’s degree measure says what part of its circle it is, not how long it is. Around center B, arcs UL and RE both measure 60°, though chord <span class="c-pink">UL</span> is 4 and chord <span class="c-pink">RE</span> is 6.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="circ" pathLength="1" d="M${A} A${R} ${R} 0 0 0 ${pt(210)} A${R} ${R} 0 0 0 ${A}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <path data-a="minor" pathLength="1" d="M${A} A${R} ${R} 0 0 0 ${B}" stroke="${TEAL}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="major" pathLength="1" d="M${B} A${R} ${R} 0 1 0 ${A}" stroke="${PERI}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="oa" pathLength="1" d="M${O} L${A}" stroke="${LAV}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="ob" pathLength="1" d="M${O} L${B}" stroke="${LAV}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="angM" pathLength="1" d="M${a1} A26 26 0 0 0 ${a2}" stroke="${LAV}" stroke-width="2.5" fill="none"/>
        ${dot('o', O)}${dot('ab', A)}${dot('ab', B)}${dot('c', C)}
        <text data-a="o" x="${O[0]}" y="${O[1] + 24}" text-anchor="middle" fill="${WHITE}">O</text>
        <text data-a="ab" x="${A[0] + 10}" y="${A[1] - 6}" fill="${WHITE}">A</text>
        <text data-a="ab" x="${B[0] - 10}" y="${B[1] - 6}" text-anchor="end" fill="${WHITE}">B</text>
        <text data-a="c" x="${C[0] - 10}" y="${C[1] + 18}" text-anchor="end" fill="${WHITE}">C</text>
        <text data-a="angL" x="${O[0]}" y="${O[1] - 36}" text-anchor="middle" fill="${LAV}" style="font-size:16px">120°</text>
        <text data-a="minL" x="${O[0]}" y="${O[1] - R - 12}" text-anchor="middle" fill="${TEAL}" style="font-size:16px">120°</text>
        <text data-a="majL" x="${O[0]}" y="${O[1] + R + 26}" text-anchor="middle" fill="${PERI}" style="font-size:16px">240°</text>
        <text data-a="eqAng" x="300" y="96" fill="${LAV}"><tspan data-fly-src="ang">∡AOB</tspan><tspan fill="${WHITE}"> = 120°</tspan></text>
        <g data-a="eqArc"><g data-fly-src="arc"><text x="300" y="140" fill="${TEAL}"><tspan font-style="italic">m</tspan>AB</text>${svgArc(316, 343, 122, TEAL)}</g><text x="348" y="140" fill="${WHITE}">= 120°</text></g>
        <g data-a="eqMaj"><text x="300" y="184" fill="${PERI}"><tspan font-style="italic">m</tspan>ACB</text>${svgArc(318, 356, 166, PERI)}<text x="362" y="184" fill="${WHITE}">= 360° −<tspan fill="${TEAL}"> 120°</tspan></text></g>
        <text data-a="eq240" x="362" y="220" fill="${WHITE}">= <tspan fill="${PERI}">240°</tspan></text>`,
      steps: [
        ['grid', 'fade', 0, 400], ['circ', 'draw', 100, 700], ['o', 'pop', 600, 300],
        ['oa', 'draw', 850, 350], ['ob', 'draw', 850, 350], ['ab', 'pop', 1000, 300], ['angM', 'draw', 1150, 300], ['angL', 'fade', 1300, 300],
        ['eqAng', 'fade', 1450, 350],
        ['minor', 'draw', 1650, 500], ['minL', 'fade', 2000, 300], ['eqArc', 'fade', 2050, 350],
        ['major', 'draw', 2300, 450], ['c', 'pop', 2350, 250], ['majL', 'fade', 2600, 300], ['eqMaj', 'fade', 2600, 300], ['eq240', 'fade', 2750, 250],
      ],
      end: 3000,
    },
    strip: [
      { svg: mini(`M${m30} A17 17 0 0 0 ${m150}`, TEAL, radii), value: '120°', label: 'minor arc: its central angle', beat: 'measure-arc' },
      { svg: mini('M48 21 A17 17 0 0 0 14 21', TEAL, 'M14 21 H48'), value: '180°', label: 'semicircle: half the circle', beat: 'semi-arc' },
      { svg: mini(`M${m150} A17 17 0 1 0 ${m30}`, PERI, radii), value: '<span class="c-peri" style="font-size:inherit;line-height:inherit">240°</span>', label: 'major arc: 360° − 120°', beat: 'major-tmt' },
    ],
    parts: [
      { title: 'How much of a rainbow shows?', beat: 'rainbow', still: 'sun-up' },
      { title: 'An arc measures its central angle', beat: 'central', still: 'measure-arc' },
      { title: 'Minor arcs, major arcs, semicircles', beat: 'two-arcs', still: 'major-tmt' },
      { title: 'Arc Addition Postulate', beat: 'addition-q', still: 'drag-c' },
      { title: 'Equal chords, equal arcs', beat: 'chords-q', still: 'chords-do' },
      { title: 'Equal arcs, equal chords', beat: 'arcs-guess', still: 'arcs-sas' },
      { title: 'Your turn: arcs UL and RE', beat: 'your-turn', still: 'your-turn-length' },
      { title: 'The rainbow’s minor arc', beat: 'rainbow-resolve' },
    ],
    guesses: [
      { beat: 'rainbow-guess', q: 'How much of each rainbow circle shows', opts: { less: 'Less than half', half: 'Exactly half', more: 'More than half' }, right: 'less', see: 'rainbow-resolve' },
      { beat: 'major-guess', q: 'Measure of the major arc ACB', opts: { m240: '240°', m120: '120°', m180: '180°' }, right: 'm240', see: 'major-tmt' },
      { beat: 'chords-guess', q: 'Minor arcs of equal chords', opts: { same: 'Equal measures', diff: 'It depends where they are', never: 'They can’t be equal' }, right: 'same', see: 'chords-do' },
      { beat: 'arcs-guess', q: 'Equal arcs give equal chords by…', opts: { sas: 'S.A.S.', sss: 'S.S.S.', hl: 'HL' }, right: 'sas', see: 'arcs-sas' },
      { beat: 'your-turn', q: 'Your turn: arcs UL and RE', opts: { equal: 'They’re equal', re: 'Arc RE is larger', ul: 'Arc UL is larger' }, right: 'equal', see: 'your-turn-why' },
    ],
  };
})();
