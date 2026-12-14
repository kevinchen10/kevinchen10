// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the theorem's pair from the lesson, △ABC and
// the larger △DEF (1.6 times, 40 px to a unit): the given angles first (gold 50° at A and D, pink 70° at B and E), then the proof's
// gray copy of △ABC slides into the corner at E, its third side GH (lavender) parallel to DF, then the third angles (periwinkle) and
// "△ABC ∼ △DEF", which flies into the statement.
(function () {
  const B = [40, 250], C = [160, 250], A = [86.4, 122.5], E = [244, 250], F = [436, 250], D = [318.2, 46], G = [290.4, 122.5], H = [364, 250];
  const tri = (p, q, r) => `M${p} L${q} L${r} Z`;
  // the copy of △ABC, drawn with B at the origin; it slides from B to E
  const copy = `M0 0 L120 0 L46.4 -127.5 Z`;
  const ang = (s) => `<span class="c-${s[0]}">∡<i>${s[1]}</i></span>`;
  window.LESSON_SUMMARY = {
    key: `<span style="white-space:nowrap">${ang(['gold', 'A'])} = ${ang(['gold', 'D'])}</span> and <span style="white-space:nowrap">${ang(['pink', 'B'])} = ${ang(['pink', 'E'])}</span> <span style="white-space:nowrap">⇒ <span data-fly="sim">△<i>ABC</i> ∼ △<i>DEF</i></span></span>`,
    keep: [
      'Two pairs of equal angles are enough for similar triangles: if <span class="c-gold">∡A = ∡D</span> and <span class="c-pink">∡B = ∡E</span>, then △ABC ∼ △DEF. The third angles, <span class="c-peri">∡C = ∡F</span>, match too, since each triangle’s angles add to 180°.',
      'Then the matching sides are proportional: BA/ED = BC/EF = AC/DF. The proof fits a copy of △ABC into the corner at E; its side <span class="c-lav">GH</span> runs parallel to DF, so the Side-Splitter Corollary gives the ratios.',
      'With a mirror on the ground, the <span class="c-gold">mirror angles</span> and the two right angles make △ABM ∼ △CDM. So <span class="c-teal">AB</span>/6 = <span class="c-peri">115</span>/<span class="c-lav">2</span>, and the redwood is <span class="c-teal">345 feet</span> tall.',
      'With shadows, match whole sides: the tree’s shadow <span class="c-peri">BE</span> is 20 + 10 = 30 feet, not 20, so <span class="c-teal">AB</span>/6 = 30/<span class="c-lav">10</span> and the tree is <span class="c-teal">18 feet</span> tall.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="abc" pathLength="1" d="${tri(B, C, A)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="def" pathLength="1" d="${tri(E, F, D)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <g data-a="names" fill="#FFFFFF" font-size="15" text-anchor="middle"><text x="86" y="110">A</text><text x="30" y="270">B</text><text x="170" y="270">C</text>
          <text x="318" y="33">D</text><text x="234" y="270">E</text><text x="448" y="270">F</text></g>
        <path data-a="gold" d="M80.24 139.41 A18 18 0 0 0 95.4 138.09" stroke="#F0AC5F" stroke-width="2.5" fill="none"/>
        <path data-a="gold" d="M312.04 62.91 A18 18 0 0 0 327.2 61.59" stroke="#F0AC5F" stroke-width="2.5" fill="none"/>
        <text data-a="goldL" x="90" y="164" text-anchor="middle" font-size="12" fill="#F0AC5F">50°</text>
        <text data-a="goldL" x="320" y="88" text-anchor="middle" font-size="12" fill="#F0AC5F">50°</text>
        <path data-a="pink" d="M58 250 A18 18 0 0 0 46.16 233.09" stroke="#EE8FC6" stroke-width="2.5" fill="none"/>
        <path data-a="pink" d="M262 250 A18 18 0 0 0 250.16 233.09" stroke="#EE8FC6" stroke-width="2.5" fill="none"/>
        <text data-a="pinkL" x="64" y="243" font-size="12" fill="#EE8FC6">70°</text>
        <text data-a="pinkL" x="268" y="243" font-size="12" fill="#EE8FC6">70°</text>
        <g data-a="copyIn"><g data-a="copy" data-from="${B[0]} ${B[1]}" data-to="${E[0]} ${E[1]}" transform="translate(${E[0]} ${E[1]})">
          <path d="${copy}" stroke="#888888" stroke-width="2" stroke-dasharray="6 5" fill="#FFFFFF" fill-opacity="0.08"/>
          <path d="M40.24 -110.59 A18 18 0 0 0 55.4 -111.91" stroke="#F0AC5F" stroke-width="2.5" fill="none"/></g></g>
        <path data-a="gh" pathLength="1" d="M${G} L${H}" stroke="#C08CE8" stroke-width="3" stroke-linecap="round" fill="none"/>
        <g data-a="ghL" font-size="14" fill="#C08CE8" text-anchor="middle"><text x="279" y="120">G</text><text x="364" y="270">H</text></g>
        <g data-a="chev" stroke="#FFFFFF" stroke-width="2" fill="none"><path d="M321.74 184.79 L329.2 189.71 L328.66 180.79"/><path d="M371.64 146.54 L379.1 151.46 L378.56 142.54"/></g>
        <path data-a="peri" d="M142 250 A18 18 0 0 1 151 234.41" stroke="#8C93F5" stroke-width="2.5" fill="none"/>
        <path data-a="peri" d="M418 250 A18 18 0 0 1 427 234.41" stroke="#8C93F5" stroke-width="2.5" fill="none"/>
        <text data-a="sim" x="112" y="52" text-anchor="middle" font-size="19" fill="#FFFFFF"><tspan data-fly-src="sim">△ABC ∼ △DEF</tspan></text>`,
      steps: [['abc', 'draw', 0, 650], ['def', 'draw', 250, 750], ['names', 'fade', 700, 300],
        ['gold', 'pop', 950, 300], ['goldL', 'fade', 1050, 250], ['pink', 'pop', 1200, 300], ['pinkL', 'fade', 1300, 250],
        ['copyIn', 'fade', 1500, 200], ['copy', 'move', 1550, 700], ['gh', 'draw', 2200, 350], ['ghL', 'fade', 2350, 250], ['chev', 'fade', 2450, 250],
        ['peri', 'pop', 2500, 300], ['sim', 'fade', 2650, 300]],
      end: 2950,
    },
    parts: [
      { title: 'Measuring a redwood with a mirror', beat: 'redwoods', still: 'three-lengths' },
      { title: 'Two pairs of equal angles', beat: 'triangles', still: 'third-angle' },
      { title: 'Two angles fix the shape', beat: 'two-triangles', still: 'theorem' },
      { title: 'A copy in the corner at E', beat: 'proof-need', still: 'split' },
      { title: 'Similar to a third triangle', beat: 'corollary' },
      { title: 'The redwood is 345 feet', beat: 'resolve', still: 'resolve-times' },
      { title: 'Measuring by shadows', beat: 'shadow', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'height-guess', q: 'How tall is the redwood?', opts: { h123: '123 ft', h345: '345 ft', h690: '690 ft' }, right: 'h345', see: 'resolve-times' },
      { beat: 'third-angle', q: 'The third angles, ∡A and ∡C', opts: { equal: 'Equal too', maybe: 'Not necessarily' }, right: 'equal' },
      { beat: 'proof-idea', q: 'How the copy’s third side lies', opts: { par: 'Parallel to DF', cross: 'Crossing DF', on: 'On top of DF' }, right: 'par' },
      { beat: 'your-turn', q: 'Your turn: the tree, by shadows', opts: { t12: '12 ft', t18: '18 ft', t30: '30 ft' }, right: 't18', see: 'your-turn-why' },
    ],
  };
})();
