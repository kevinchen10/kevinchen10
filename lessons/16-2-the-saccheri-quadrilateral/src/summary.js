// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's Saccheri quadrilateral ABCD:
// the white base AB with its right angles, the equal legs AD (teal) and BC (gold), the white summit DC, the gray diagonals the
// proof draws, then the equal summit angles at D (lavender) and C (periwinkle), and last the midline MN, perpendicular to base
// and summit. "∠D" and "∠C" fly into the key.
(function () {
  const WHITE = '#FFFFFF', TEAL = '#5CD0B3', GOLD = '#F0AC5F', LAV = '#C08CE8', PERI = '#8C93F5', GRAY = '#888888';
  const A = [100, 250], B = [370, 250], C = [370, 80], D = [100, 80], M = [235, 250], N = [235, 80], grid = [];
  for (let x = 25; x <= 445; x += 20) grid.push(`M${x} 8 V292`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M20 ${y} H450`);
  const seg = (name, p, q, color, w = 3, extra = '') => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"${extra}/>`;
  const label = (name, x, y, s, anchor = 'middle') => `<text data-a="${name}" x="${x}" y="${y}" text-anchor="${anchor}" fill="${WHITE}">${s}</text>`;
  window.LESSON_SUMMARY = {
    key: '<span style="white-space:nowrap"><span class="c-teal">AD</span> = <span class="c-gold">BC</span></span> &nbsp;⇒&nbsp; '
      + '<span style="white-space:nowrap"><span data-fly="angD"><span class="c-lav">∠D</span></span> = <span data-fly="angC"><span class="c-peri">∠C</span></span></span>'
      + '<span class="c-gray">, with no Parallel Postulate</span>',
    keep: [
      'A Saccheri quadrilateral has a base AB and two equal legs, <span class="c-teal">AD</span> and <span class="c-gold">BC</span>, both perpendicular to AB. It looks like a rectangle, but without parallels you may not assume it is one.',
      'Using only S.A.S. and S.S.S., its summit angles <span class="c-lav">∠D</span> and <span class="c-peri">∠C</span> are equal, and the segment MN from the midpoint of the base to the midpoint of the summit is perpendicular to both.',
      'Unequal legs go with unequal summit angles, in both directions: the larger summit angle is opposite the longer leg. With <span class="c-gold">BC</span> longer, <span class="c-lav">∠D</span> was about 104° and <span class="c-peri">∠C</span> about 76°.',
      'Only the Parallel Postulate makes <span class="c-lav">∠D</span> and <span class="c-peri">∠C</span> right angles. Without it, right, acute and obtuse summit angles are all still possible.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${seg('base', A, B, WHITE)}
        <path data-a="sqAB" d="M${A[0]} ${A[1] - 14} H${A[0] + 14} V${A[1]} M${B[0]} ${B[1] - 14} H${B[0] - 14} V${B[1]}" stroke="${WHITE}" stroke-width="1.8" fill="none"/>
        ${seg('legAD', A, D, TEAL)}
        ${seg('legBC', B, C, GOLD)}
        <path data-a="legTick" d="M92 165 H108 M362 165 H378" stroke="${WHITE}" stroke-width="2" fill="none"/>
        ${seg('summit', D, C, WHITE)}
        ${label('names', A[0] - 14, A[1] + 18, 'A')}${label('names', B[0] + 14, B[1] + 18, 'B')}
        ${label('names', C[0] + 14, C[1] - 8, 'C')}${label('names', D[0] - 14, D[1] - 8, 'D')}
        ${seg('diag', A, C, GRAY, 1.5)}
        ${seg('diag', B, D, GRAY, 1.5)}
        <path data-a="arcD" pathLength="1" d="M${D[0] + 30} ${D[1]} A30 30 0 0 1 ${D[0]} ${D[1] + 30}" stroke="${LAV}" stroke-width="3" fill="none"/>
        <path data-a="arcC" pathLength="1" d="M${C[0]} ${C[1] + 30} A30 30 0 0 1 ${C[0] - 30} ${C[1]}" stroke="${PERI}" stroke-width="3" fill="none"/>
        <path data-a="arcTick" d="M117 97 L125.5 105.5 M353 97 L344.5 105.5" stroke="${WHITE}" stroke-width="2" fill="none"/>
        <text data-a="angL" x="130" y="138" text-anchor="middle" fill="${LAV}"><tspan data-fly-src="angD">∠D</tspan></text>
        <text data-a="angL" x="340" y="138" text-anchor="middle" fill="${PERI}"><tspan data-fly-src="angC">∠C</tspan></text>
        ${seg('mid', M, N, WHITE, 2.5)}
        <circle data-a="midPts" cx="${M[0]}" cy="${M[1]}" r="4.5" fill="${WHITE}"/><circle data-a="midPts" cx="${N[0]}" cy="${N[1]}" r="4.5" fill="${WHITE}"/>
        <path data-a="sqMN" d="M${M[0]} ${M[1] - 12} H${M[0] + 12} V${M[1]} M${N[0]} ${N[1] + 12} H${N[0] + 12} V${N[1]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        ${label('mnL', M[0], M[1] + 22, 'M')}${label('mnL', N[0], N[1] - 10, 'N')}`,
      steps: [['grid', 'fade', 0, 450], ['base', 'draw', 150, 420], ['sqAB', 'fade', 500, 250], ['legAD', 'draw', 600, 380], ['legBC', 'draw', 600, 380],
        ['legTick', 'pop', 950, 250], ['summit', 'draw', 1050, 400], ['names', 'fade', 1050, 400], ['diag', 'draw', 1400, 500],
        ['arcD', 'draw', 1850, 300], ['arcC', 'draw', 1850, 300], ['arcTick', 'pop', 2100, 250], ['angL', 'fade', 2100, 300],
        ['mid', 'draw', 2350, 350], ['midPts', 'pop', 2350, 250], ['sqMN', 'fade', 2600, 250], ['mnL', 'fade', 2600, 250]],
      end: 2900,
    },
    strip: [
      { svg: '<path d="M8 38 H54 M8 38 V8 M54 38 V8 M8 8 H54"/>', value: 'right', label: 'with parallels', beat: 'euclid-90' },
      { svg: '<path d="M8 38 H54 M8 38 V6 M54 38 V6 M8 6 Q31 24 54 6"/>', value: 'acute', label: 'still open', beat: 'three' },
      { svg: '<path d="M8 38 H54 M8 38 V12 M54 38 V12 M8 12 Q31 -4 54 12"/>', value: 'obtuse', label: 'still open', beat: 'three' },
    ],
    parts: [
      { title: 'Out to prove the Parallel Postulate', beat: 'book', still: 'goal' },
      { title: 'Base, legs and summit', beat: 'biperp', still: 'angles' },
      { title: 'Equal legs, no parallels allowed', beat: 'saccheri-def', still: 'looks' },
      { title: 'The summit angles are equal', beat: 'need99', still: 'thm99' },
      { title: 'Midpoint to midpoint is perpendicular', beat: 'mid-need', still: 'thm100' },
      { title: 'Longer leg, larger angle', beat: 'unequal', still: 'thm101' },
      { title: 'With parallels: right angles', beat: 'euclid', still: 'euclid-90' },
      { title: 'Your turn', beat: 'nasir', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'hook-q', q: 'Provable about ∠C and ∠D, no parallels', opts: { right: 'They are right angles', equal: 'They are equal', nothing: 'Nothing at all' }, right: 'equal', see: 'resolve' },
      { beat: 'idea99', q: 'What to draw to get triangles', opts: { diag: 'The diagonals AC and BD', par: 'A parallel to AB through D', mid: 'From AB’s midpoint to DC’s' }, right: 'diag', see: 'sas' },
      { beat: 'sss-q', q: 'Test for △ADC ≅ △BCD', opts: { sss: 'S.S.S.', sas: 'S.A.S.', asa: 'A.S.A.' }, right: 'sss', see: 'thm99' },
      { beat: 'unequal-q', q: 'Larger summit angle when BC is longer', opts: { d: '∠D', c: '∠C', eq: 'They are still equal' }, right: 'd', see: 'thm101' },
      { beat: 'why101-idea', q: 'What to draw to compare ∠D and ∠C', opts: { e: 'E on BC with BE = AD', diag: 'The diagonal AC', ext: 'AD extended past D' }, right: 'e', see: 'why101-step1' },
      { beat: 'your-turn', q: 'Your turn: which leg is longer?', opts: { ab: 'AB', cd: 'CD', eq: 'Neither; they are equal' }, right: 'ab', see: 'your-turn-why' },
    ],
  };
})();
