// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's closing picture: the gray map
// sheet with its one spot, the two numbered lines laid on it (x-axis, then the y-axis at right angles, crossing at O), the
// perpendiculars from the spot to each axis, and its two numbers, 3 across (gold, the x-coordinate) and 4 up (pink, the
// y-coordinate), so the spot is A(3, 4); the quadrant numerals with their sign pairs come last. 22 px to a unit, O at (235, 150).
// "across" and "up" fly into the key.
(function () {
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', GRAY = '#888888', WHITE = '#FFFFFF';
  const U = 22, OX = 235, OY = 150, X = (v) => OX + U * v, Y = (v) => OY - U * v;
  const A = [X(3), Y(4)];
  const grid = [], ticks = [];
  for (let v = -6; v <= 6; v++) grid.push(`M${X(v)} ${Y(-5)} V${Y(5)}`);
  for (let v = -5; v <= 5; v++) grid.push(`M${X(-6)} ${Y(v)} H${X(6)}`);
  for (let v = -6; v <= 6; v++) if (v) ticks.push(`M${X(v)} ${OY - 4} V${OY + 4}`, `M${OX - 4} ${Y(v)} H${OX + 4}`);
  const arrows = `M${X(6.6) - 8} ${OY - 5} L${X(6.6)} ${OY} L${X(6.6) - 8} ${OY + 5} M${X(-6.6) + 8} ${OY - 5} L${X(-6.6)} ${OY} L${X(-6.6) + 8} ${OY + 5}`
    + ` M${OX - 5} ${Y(6.4) + 8} L${OX} ${Y(6.4)} L${OX + 5} ${Y(6.4) + 8} M${OX - 5} ${Y(-6.4) - 8} L${OX} ${Y(-6.4)} L${OX + 5} ${Y(-6.4) - 8}`;
  const sg = (x, y) => `(<tspan fill="${GOLD}">${x}</tspan>, <tspan fill="${PINK}">${y}</tspan>)`;
  const quad = (n, cx, cy, s) => `<text data-a="quads" x="${cx}" y="${cy}" text-anchor="middle" fill="${GRAY}">${n}</text>`
    + `<text data-a="quads" x="${cx}" y="${cy + 21}" text-anchor="middle" fill="${GRAY}" style="font-size:15px">${s}</text>`;
  // the strip: two gray axes and one white dot
  const kind = (cx, cy) => `<path d="M31 4 V38 M8 21 H54" stroke="${GRAY}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="${WHITE}" stroke="none"/>`;
  window.LESSON_SUMMARY = {
    key: `(<span class="c-gold"><i>x</i></span>, <span class="c-pink"><i>y</i></span>) = (<span data-fly="across"><span class="c-gold">across</span></span>, <span data-fly="up"><span class="c-pink">up</span></span>)`,
    keep: [
      'On one numbered line, one number names each point, and the distance between two points is the absolute value of their difference: |3 − (−2)| = <span class="c-teal">5</span>.',
      'A spot on a flat sheet needs two numbers. Every spot straight above or below the foot at <span class="c-gold">3</span> drops to 3 too, so a second numbered line at right angles, crossing the first at the origin O, measures the height.',
      'Drop a perpendicular from a point to each axis: the foot on the x-axis is its <span class="c-gold">x-coordinate</span>, the foot on the y-axis its <span class="c-pink">y-coordinate</span>. The spot is A(<span class="c-gold">3</span>, <span class="c-pink">4</span>), x first, and (4, 3) is a different point.',
      'The signs tell the quadrant: I (+, +), II (−, +), III (−, −), IV (+, −), counterclockwise from the upper right. A coordinate of 0 puts the point on an axis: <span class="c-pink">y</span> = 0 is the x-axis itself.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<rect data-a="sheet" x="${X(-6)}" y="${Y(5)}" width="${12 * U}" height="${10 * U}" stroke="${GRAY}" stroke-width="2" fill="${GRAY}" fill-opacity="0.08"/>
        <path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="xaxis" pathLength="1" d="M${X(-6.6)} ${OY} H${X(6.6)}" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="yaxis" pathLength="1" d="M${OX} ${Y(-6.4)} V${Y(6.4)}" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="axdeco" d="${ticks.join('')}${arrows}" stroke="${WHITE}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="axdeco" x="${X(6.6) - 4}" y="${OY - 12}" text-anchor="end" fill="${WHITE}" font-style="italic">x</text>
        <text data-a="axdeco" x="${OX + 12}" y="${Y(6.4) + 12}" fill="${WHITE}" font-style="italic">y</text>
        <text data-a="oL" x="${OX - 9}" y="${OY + 21}" text-anchor="end" fill="${WHITE}">O</text>
        <path data-a="dropx" d="M${A[0]} ${A[1]} V${OY}" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="5 4" fill="none"/>
        <path data-a="dropx" d="M${A[0] - 9} ${OY} V${OY - 9} H${A[0]}" stroke="${GOLD}" stroke-width="1.3" fill="none"/>
        <path data-a="run" pathLength="1" d="M${OX} ${OY} H${A[0]}" stroke="${GOLD}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <text data-a="runL" x="${(OX + A[0]) / 2 + 14}" y="${OY + 26}" text-anchor="middle" fill="${GOLD}">3 <tspan data-fly-src="across">across</tspan></text>
        <path data-a="dropy" d="M${A[0]} ${A[1]} H${OX}" stroke="${PINK}" stroke-width="1.6" stroke-dasharray="5 4" fill="none"/>
        <path data-a="dropy" d="M${OX} ${A[1] + 9} H${OX + 9} V${A[1]}" stroke="${PINK}" stroke-width="1.3" fill="none"/>
        <path data-a="rise" pathLength="1" d="M${OX} ${OY} V${A[1]}" stroke="${PINK}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <text data-a="riseL" x="${OX - 10}" y="${(OY + A[1]) / 2 + 6}" text-anchor="end" fill="${PINK}">4 <tspan data-fly-src="up">up</tspan></text>
        <circle data-a="spot" cx="${A[0]}" cy="${A[1]}" r="11" stroke="${WHITE}" stroke-width="2" fill="none"/>
        <circle data-a="spot" cx="${A[0]}" cy="${A[1]}" r="5" fill="${WHITE}"/>
        <text data-a="aL" x="${A[0] + 17}" y="${A[1] - 8}" fill="${WHITE}">A(<tspan fill="${GOLD}">3</tspan>, <tspan fill="${PINK}">4</tspan>)</text>
        ${quad('I', X(4.6), Y(2.4), sg('+', '+'))}${quad('II', X(-4.6), Y(2.4), sg('−', '+'))}${quad('III', X(-4.6), Y(-2.6), sg('−', '−'))}${quad('IV', X(4.6), Y(-2.6), sg('+', '−'))}`,
      steps: [['sheet', 'fade', 0, 450], ['grid', 'fade', 100, 400], ['spot', 'pop', 250, 350],
        ['xaxis', 'draw', 550, 450], ['yaxis', 'draw', 900, 450], ['axdeco', 'fade', 1150, 300], ['oL', 'fade', 1250, 250],
        ['dropx', 'fade', 1450, 250], ['run', 'draw', 1550, 400], ['runL', 'fade', 1800, 300],
        ['dropy', 'fade', 1950, 250], ['rise', 'draw', 2050, 400], ['riseL', 'fade', 2300, 300],
        ['aL', 'fade', 2450, 350], ['quads', 'fade', 2600, 400]],
      end: 3000,
    },
    strip: [
      { svg: kind(44, 11), value: '(+, +)', label: 'quadrant I', beat: 'sign-chart' },
      { svg: kind(18, 11), value: '(−, +)', label: 'quadrant II', beat: 'sign-chart' },
      { svg: kind(18, 31), value: '(−, −)', label: 'quadrant III', beat: 'sign-chart' },
      { svg: kind(44, 31), value: '(+, −)', label: 'quadrant IV', beat: 'sign-chart' },
      { svg: kind(44, 21), value: '0', label: 'on an axis', beat: 'on-axis' },
    ],
    parts: [
      { title: 'One spot on a map', beat: 'map' },
      { title: 'One numbered line', beat: 'ruler', still: 'abs-step' },
      { title: 'One number isn’t enough', beat: 'spot-above', still: 'enough' },
      { title: 'A second line, straight up', beat: 'need-second', still: 'origin' },
      { title: 'Two numbers: A(3, 4)', beat: 'drop-x', still: 'write' },
      { title: 'Order matters', beat: 'order' },
      { title: 'Quadrants and signs', beat: 'negatives', still: 'sign-chart' },
      { title: 'Your turn: y\u00A0=\u00A00', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'how-many', q: 'Numbers needed to pin down a spot', opts: { n1: 'One number', n2: 'Two numbers', n3: 'Three numbers' }, right: 'n2', see: 'two-numbers' },
      { beat: 'line-dist', q: 'Distance from −2 to 3', opts: { d5: '5', d1: '1', dm5: '−5' }, right: 'd5', see: 'abs-step' },
      { beat: 'enough', q: 'Does the foot at 3 pin the spot down?', opts: { yes: 'Yes, 3 is enough', no: 'No, 3 is not enough' }, right: 'no', see: 'slide-spot' },
      { beat: 'need-second', q: 'What gives a second number?', opts: { perp: 'A second numbered line, at right angles', same: 'A second line on top of the first', long: 'A longer first line' }, right: 'perp', see: 'y-axis' },
      { beat: 'drop-y', q: 'Where the spot’s foot on the y-axis lands', opts: { y4: '4', y3: '3', y7: '7' }, right: 'y4' },
      { beat: 'order', q: 'Is (4, 3) the same point as (3, 4)?', opts: { diff: 'No, a different point', same: 'Yes, same two numbers' }, right: 'diff' },
      { beat: 'which-quadrant', q: 'Quadrant of B(−5, 2)', opts: { q1: 'I', q2: 'II', q3: 'III', q4: 'IV' }, right: 'q2' },
      { beat: 'your-turn', q: 'Your turn: where is y-coordinate 0?', opts: { xaxis: 'On the x-axis', yaxis: 'On the y-axis', origin: 'At the origin O', q1: 'In quadrant I' }, right: 'xaxis', see: 'your-turn-why' },
    ],
  };
})();
