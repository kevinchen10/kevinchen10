// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof's regular pentagon ABCDE:
// the pentagon (white), the one circle through its five corners (the theorem), then the parts measured from its center O:
// a radius (gold), the apothem OG to side DE (teal) and the central angle ∠BOC of 72° (lavender); "central angle" flies
// into the formula.
(function () {
  const C = [175, 150], R = 125;
  const at = (deg, r = R) => [+(C[0] + r * Math.cos(deg * Math.PI / 180)).toFixed(1), +(C[1] - r * Math.sin(deg * Math.PI / 180)).toFixed(1)];
  const P = { B: at(90), A: at(162), E: at(234), D: at(306), C: at(18) };
  const G = [C[0], +((P.D[1] + P.E[1]) / 2).toFixed(1)];
  const arc0 = at(90, 30), arc1 = at(18, 30), lab72 = at(54, 52);
  const name = (t, x, y, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="#FFFFFF" font-size="15">${t}</text>`;
  window.LESSON_SUMMARY = {
    key: 'Every regular polygon is cyclic, and each <span data-fly="cang"><span class="c-lav">central angle</span></span> = <span class="s-frac"><span class="c-lav">360°</span><span><i>n</i></span></span>',
    keep: [
      'A polygon is regular when it is convex, equilateral (all sides equal) and equiangular (all angles equal). A rhombus has equal sides and a rectangle has equal angles, but only the square has both.',
      'Every regular polygon is cyclic: one circle passes through all its corners. Congruent triangles (S.A.S.) put D, then E, on the circle through A, B and C, and no step used the number five.',
      'Measured from the center: a <span class="c-gold">radius</span> goes to a corner, the <span class="c-teal">apothem</span> meets a side at a right angle at its midpoint, and each <span class="c-lav">central angle</span> is 360° ÷ <i>n</i>, so 72° in a pentagon.',
      'The converse is false: a 4-by-2 rectangle is cyclic, since its corners are all √5 from where its diagonals cross, but it is not regular.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="pent" pathLength="1" d="M${P.B} L${P.C} L${P.D} L${P.E} L${P.A} Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="circ" pathLength="1" d="M${C[0]} ${C[1] - R} A${R} ${R} 0 1 1 ${C[0]} ${C[1] + R} A${R} ${R} 0 1 1 ${C[0]} ${C[1] - R}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <path data-a="rad" pathLength="1" d="M${C} L${P.B}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="rad" pathLength="1" d="M${C} L${P.C}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="apo" pathLength="1" d="M${C} L${G}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${G[0]} ${G[1] - 10} H${G[0] + 10} V${G[1]}" stroke="#5CD0B3" stroke-width="1.5" fill="none"/>
        <path data-a="cang" pathLength="1" d="M${arc0} A30 30 0 0 1 ${arc1}" stroke="#C08CE8" stroke-width="2.5" fill="none"/>
        ${Object.values(P).map((p) => `<circle data-a="dots" cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#FFFFFF"/>`).join('')}
        <circle data-a="O" cx="${C[0]}" cy="${C[1]}" r="4.5" fill="#FFFFFF"/>
        <circle data-a="G" cx="${G[0]}" cy="${G[1]}" r="3.5" fill="#FFFFFF"/>
        <g data-a="names">${name('B', P.B[0], P.B[1] - 9, 'middle')}${name('C', P.C[0] + 12, P.C[1] + 2, 'start')}${name('D', P.D[0] + 9, P.D[1] + 18, 'start')}${name('E', P.E[0] - 9, P.E[1] + 18, 'end')}${name('A', P.A[0] - 12, P.A[1] + 2, 'end')}</g>
        <text data-a="O" x="${C[0] + 10}" y="${C[1] + 18}" fill="#FFFFFF" font-size="15">O</text>
        <text data-a="G" x="${G[0] - 8}" y="${G[1] - 8}" text-anchor="end" fill="#FFFFFF" font-size="14">G</text>
        <text data-a="radL" x="${C[0] - 8}" y="82" text-anchor="end" fill="#F0AC5F" font-size="15">radius</text>
        <text data-a="apoL" x="${C[0] - 10}" y="206" text-anchor="end" fill="#5CD0B3" font-size="15">apothem</text>
        <text data-a="cangL" x="${lab72[0]}" y="${lab72[1] + 5}" text-anchor="middle" fill="#C08CE8" font-size="14">72°</text>
        <text data-a="rule" x="392" y="132" text-anchor="middle" fill="#C08CE8" font-size="17"><tspan data-fly-src="cang">central angle</tspan></text>
        <text data-a="rule" x="392" y="160" text-anchor="middle" fill="#C08CE8" font-size="16">360° ÷ 5 = 72°</text>
        <text data-a="cyc" x="392" y="236" text-anchor="middle" fill="#888888" font-size="14">one circle,</text>
        <text data-a="cyc" x="392" y="256" text-anchor="middle" fill="#888888" font-size="14">all five corners</text>`,
      steps: [['pent', 'draw', 0, 650], ['dots', 'pop', 500, 300], ['names', 'fade', 650, 300], ['circ', 'draw', 850, 650], ['cyc', 'fade', 1300, 300],
        ['O', 'pop', 1450, 250], ['rad', 'draw', 1550, 350], ['radL', 'fade', 1800, 250], ['apo', 'draw', 1900, 300], ['sq', 'fade', 2150, 200],
        ['G', 'pop', 2150, 200], ['apoL', 'fade', 2200, 250], ['cang', 'draw', 2300, 300], ['cangL', 'fade', 2450, 250], ['rule', 'fade', 2550, 350]],
      end: 2950,
    },
    parts: [
      { title: 'Six tips of a snowflake', beat: 'flakes', still: 'hexagon' },
      { title: 'What makes a polygon regular', beat: 'sides-angles', still: 'regular' },
      { title: 'Equal sides are not enough', beat: 'four-q', still: 'rectangle' },
      { title: 'Heptagon to decagon', beat: 'family' },
      { title: 'Every regular polygon is cyclic', beat: 'need', still: 'theorem' },
      { title: 'Radius, apothem, central angle', beat: 'center-radius', still: 'central-rule' },
      { title: 'Your turn: cyclic, not regular', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the snowflake', beat: 'resolve', still: 'resolve-side' },
    ],
    guesses: [
      { beat: 'circle-q', q: 'One circle through the flake’s six tips?', opts: { all: 'Yes, one circle through all six', some: 'One circle can catch only some', none: 'No circle fits it at all' }, right: 'all', see: 'resolve' },
      { beat: 'sides-angles', q: 'What the hexagon’s sides and angles share', opts: { sides: 'The six sides are equal', angles: 'The six angles are equal', both: 'Sides equal and angles equal' }, right: 'both' },
      { beat: 'four-q', q: 'Four equal sides: equal angles too?', opts: { yes: 'Yes, the angles must be equal', no: 'No, the angles can differ' }, right: 'no' },
      { beat: 'idea', q: 'How to show D is on the circle', opts: { od: 'Show that OD equals the radius OA', right: 'Show that ∠ODC is a right angle', look: 'Trust how it looks in the drawing' }, right: 'od' },
      { beat: 'sas', q: 'What we can prove about △OBA and △OCD', opts: { sas: '△OBA ≅ △OCD, by S.A.S.', sss: '△OBA ≅ △OCD, by S.S.S.', none: 'Nothing yet' }, right: 'sas' },
      { beat: 'apothem-q', q: 'Where the apothem OG meets DE', opts: { mid: 'At the midpoint of DE', near: 'Nearer to D than to E', depends: 'It depends on the polygon' }, right: 'mid' },
      { beat: 'central-q', q: 'Each central angle of a regular pentagon', opts: { a72: '72°', a108: '108°', a60: '60°' }, right: 'a72' },
      { beat: 'your-turn', q: 'Your turn: every cyclic polygon is regular?', opts: { true: 'True', false: 'False' }, right: 'false', see: 'your-turn-why' },
    ],
  };
})();
