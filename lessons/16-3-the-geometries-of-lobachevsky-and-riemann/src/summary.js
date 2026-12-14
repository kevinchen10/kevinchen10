// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the Lobachevskian Summit Theorem's figure:
// the gold base AB with its right angles, the equal white legs, the pink summit DC bent in to picture acute summit angles
// (lavender), then the midline MN, perpendicular to base and summit, and the shaded half CNMB, where NC > MB; doubling gives
// DC > AB. "acute", "DC" and "AB" fly into the key.
(function () {
  const WHITE = '#FFFFFF', GOLD = '#F0AC5F', PINK = '#EE8FC6', LAV = '#C08CE8';
  const A = [70, 240], B = [330, 240], C = [330, 70], D = [70, 70], M = [200, 240], N = [200, 100], grid = [];
  for (let x = 20; x <= 450; x += 20) grid.push(`M${x} 8 V292`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M20 ${y} H450`);
  const name = (x, y, s) => `<text data-a="names" x="${x}" y="${y}" text-anchor="middle" fill="${WHITE}">${s}</text>`;
  window.LESSON_SUMMARY = {
    key: '<span style="white-space:nowrap"><span data-fly="acute"><span class="c-lav">acute</span></span> summit angles</span> &nbsp;⇒&nbsp; '
      + '<span style="white-space:nowrap"><span data-fly="dc"><span class="c-pink"><i>DC</i></span></span> &gt; <span data-fly="ab"><span class="c-gold"><i>AB</i></span></span></span>',
    keep: [
      'Swap the Parallel Postulate for the Lobachevskian Postulate, that a Saccheri quadrilateral’s summit angles are <span class="c-lav">acute</span>, and you get Lobachevskian geometry. Saccheri never found a contradiction in it.',
      'There the summit <span class="c-pink">DC</span> is longer than the base <span class="c-gold">AB</span>, and a midsegment <span class="c-gold">DE</span> is shorter than half the third side <span class="c-pink">BC</span>. So for a triangle with sides 8, 10 and 12, the triangle of midpoints has perimeter under 15, not exactly 15.',
      'Lobachevskian geometry has more than one parallel through a point off a line. Riemannian geometry has none: on a sphere every two lines meet, the summit angles are <span class="c-lav">obtuse</span>, and the summit is shorter than the base.',
      'The bent summits are only pictures. Flat paper is Euclidean, where the summit angles are right and the summit equals the base.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="half" d="M${M} H${B[0]} V${C[1]} Q265 100 ${N} Z" fill="${WHITE}" fill-opacity="0.09" stroke="none"/>
        <path data-a="base" pathLength="1" d="M${A} L${B}" stroke="${GOLD}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="sqAB" d="M${A[0]} ${A[1] - 14} H${A[0] + 14} V${A[1]} M${B[0]} ${B[1] - 14} H${B[0] - 14} V${B[1]}" stroke="${WHITE}" stroke-width="1.8" fill="none"/>
        <path data-a="legs" pathLength="1" d="M${A} L${D}" stroke="${WHITE}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="legs" pathLength="1" d="M${B} L${C}" stroke="${WHITE}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="legTick" d="M62 155 H78 M322 155 H338" stroke="${WHITE}" stroke-width="2" fill="none"/>
        <path data-a="summit" pathLength="1" d="M${D} Q200 130 ${C}" stroke="${PINK}" stroke-width="4" stroke-linecap="round" fill="none"/>
        ${name(56, 258, 'A')}${name(344, 258, 'B')}${name(56, 64, 'D')}${name(344, 64, 'C')}
        <path data-a="arcs" pathLength="1" d="M70 98 A28 28 0 0 0 95.4 81.7" stroke="${LAV}" stroke-width="3" fill="none"/>
        <path data-a="arcs" pathLength="1" d="M330 98 A28 28 0 0 1 304.6 81.7" stroke="${LAV}" stroke-width="3" fill="none"/>
        <path data-a="arcTick" d="M81.9 88.5 L88.3 98.6 M318.1 88.5 L311.7 98.6" stroke="${LAV}" stroke-width="2" fill="none"/>
        <text data-a="acuteL" x="112" y="130" text-anchor="middle" fill="${LAV}"><tspan data-fly-src="acute">acute</tspan></text>
        <text data-a="acuteL" x="288" y="130" text-anchor="middle" fill="${LAV}">acute</text>
        <path data-a="mid" pathLength="1" d="M${M} L${N}" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <circle data-a="midPts" cx="${M[0]}" cy="${M[1]}" r="4.5" fill="${WHITE}"/><circle data-a="midPts" cx="${N[0]}" cy="${N[1]}" r="4.5" fill="${WHITE}"/>
        <path data-a="sqMN" d="M${M[0]} ${M[1] - 12} H${M[0] + 12} V${M[1]} M${N[0]} ${N[1] + 12} H${N[0] + 12} V${N[1]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <text data-a="mnL" x="${M[0]}" y="${M[1] + 22}" text-anchor="middle" fill="${WHITE}">M</text>
        <text data-a="mnL" x="${N[0]}" y="${N[1] - 12}" text-anchor="middle" fill="${WHITE}">N</text>
        <text data-a="ncL" x="405" y="130" text-anchor="middle" fill="${WHITE}"><tspan font-style="italic">NC</tspan> &gt; <tspan font-style="italic">MB</tspan></text>
        <text data-a="dcL" x="405" y="178" text-anchor="middle" style="font-size:22px"><tspan data-fly-src="dc" fill="${PINK}" font-style="italic">DC</tspan><tspan fill="${WHITE}"> &gt; </tspan><tspan data-fly-src="ab" fill="${GOLD}" font-style="italic">AB</tspan></text>`,
      steps: [['grid', 'fade', 0, 450], ['base', 'draw', 150, 450], ['sqAB', 'fade', 550, 250], ['legs', 'draw', 600, 400], ['legTick', 'pop', 950, 250],
        ['summit', 'draw', 1050, 500], ['names', 'fade', 1050, 400], ['arcs', 'draw', 1500, 300], ['arcTick', 'pop', 1750, 200], ['acuteL', 'fade', 1750, 300],
        ['mid', 'draw', 2000, 350], ['midPts', 'pop', 2000, 250], ['sqMN', 'fade', 2250, 200], ['mnL', 'fade', 2250, 200], ['half', 'fade', 2350, 300],
        ['ncL', 'fade', 2450, 250], ['dcL', 'fade', 2650, 300]],
      end: 2950,
    },
    strip: [
      { svg: '<path d="M8 38 H54 M8 38 V8 M54 38 V8 M8 8 H54"/>', value: 'right', label: 'Euclidean: one parallel', beat: 'three-cases' },
      { svg: '<path d="M8 38 H54 M8 38 V6 M54 38 V6 M8 6 Q31 24 54 6"/>', value: 'acute', label: 'Lobachevskian: many parallels', beat: 'postulate' },
      { svg: '<path d="M8 38 H54 M8 38 V12 M54 38 V12 M8 12 Q31 -4 54 12"/>', value: 'obtuse', label: 'Riemannian: no parallels', beat: 'sphere-model' },
    ],
    parts: [
      { title: 'Could the posts stand upright?', beat: 'posts', still: 'posts-q' },
      { title: 'Right, acute or obtuse?', beat: 'recall', still: 'three-cases' },
      { title: 'The acute case never breaks', beat: 'acute-ok', still: 'postulate' },
      { title: 'The summit is longer than the base', beat: 'th1-q', still: 'th1-done' },
      { title: 'Midsegments fall short of half', beat: 'th2-q', still: 'th2-done' },
      { title: 'More than one parallel', beat: 'contradict', still: 'contradict-more' },
      { title: 'No parallels on a sphere', beat: 'riemann', still: 'table' },
      { title: 'Your turn: sides 8, 10 and 12', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'posts-q', q: 'Upright posts with AB < DC?', opts: { never: 'No, never', always: 'Yes, always', depends: 'It depends on the geometry' }, right: 'depends', see: 'posts-resolve' },
      { beat: 'which-q', q: 'Which case gave Saccheri a contradiction?', opts: { obtuse: 'Obtuse', acute: 'Acute', both: 'Both of them' }, right: 'obtuse' },
      { beat: 'th1-q', q: 'Summit DC compared with base AB', opts: { longer: 'DC is longer', equal: 'They are equal', shorter: 'DC is shorter' }, right: 'longer', see: 'th1-idea' },
      { beat: 'th2-q', q: 'Midsegment DE compared with ½BC', opts: { less: 'Less than ½BC', half: 'Exactly ½BC', more: 'More than ½BC' }, right: 'less', see: 'th2-idea' },
      { beat: 'your-turn', q: 'Your turn: perimeter of △LNE', opts: { less: 'Less than 15', eq: 'Exactly 15', more: 'More than 15' }, right: 'less', see: 'your-turn-why' },
    ],
  };
})();
