// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the opening's whirled weight: its
// circle draws as the weight goes around, the gold rope OP (a radius), the gray dashed paths it might take, then the
// weight is let go and flies straight ahead along the teal tangent, which meets the rope at a right angle at P.
// "tangent" and "radius" fly into the statement.
(function () {
  const O = [300, 182], R = 95, P = [O[0], O[1] - R];
  // the circle starts at the weight's first spot (right of O) and runs counterclockwise, as the weight did
  const circle = `M${O[0] + R} ${O[1]} A${R} ${R} 0 1 0 ${O[0] - R} ${O[1]} A${R} ${R} 0 1 0 ${O[0] + R} ${O[1]}`;
  const a160 = [O[0] + (R + 6) * Math.cos(160 * Math.PI / 180), O[1] - (R + 6) * Math.sin(160 * Math.PI / 180)].map((v) => v.toFixed(1));
  window.LESSON_SUMMARY = {
    key: `<span data-fly="tangent"><span class="c-teal">tangent</span></span> ⊥ <span data-fly="radius"><span class="c-gold">radius</span></span> <span class="c-gray" style="font-size:.62em;white-space:nowrap">at the point of contact</span>`,
    keep: [
      'A <span class="c-teal">tangent</span> is a line in a circle’s plane that meets the circle at exactly one point, its point of contact. Other lines miss the circle or cut it twice.',
      'Tangent Radius Theorem: a <span class="c-teal">tangent</span> is perpendicular to the <span class="c-gold">radius</span> at its point of contact. If it weren’t, mirroring A across the foot C would give a second point D on the circle.',
      'Its converse: a line perpendicular to a <span class="c-gold">radius</span> where the radius meets the circle is a <span class="c-teal">tangent</span>. So a line through a point of the circle is a tangent exactly when it is ⊥ the radius there.',
      'Your turn: <span class="c-teal">BD</span> = 15 is tangent at D and BN = 17, so ∠D is right and BN is the hypotenuse: <span class="c-gold">DN</span>² = 17² − 15² = 64, and <span class="c-gold">DN</span> = 8.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="circle" pathLength="1" d="${circle}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <circle data-a="O" cx="${O[0]}" cy="${O[1]}" r="4.5" fill="#FFFFFF"/>
        <text data-a="OL" x="${O[0] - 20}" y="${O[1] + 22}" fill="#FFFFFF">O</text>
        <path data-a="rope" pathLength="1" d="M${O} L${P}" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="ropeL" x="${O[0] + 10}" y="${O[1] - 40}" fill="#F0AC5F"><tspan data-fly-src="radius">radius</tspan></text>
        <text data-a="PL" x="${P[0] + 12}" y="${P[1] - 10}" fill="#FFFFFF">P</text>
        <path data-a="cands" d="M${P[0]} ${P[1] - 6} A${R + 6} ${R + 6} 0 0 0 ${a160}" stroke="#888888" stroke-width="2" stroke-dasharray="7 6" fill="none"/>
        <path data-a="cands" d="M${P} V22" stroke="#888888" stroke-width="2" stroke-dasharray="7 6" fill="none"/>
        <text data-a="candL" x="${(+a160[0] - 18).toFixed(1)}" y="${(+a160[1] + 6).toFixed(1)}" fill="#888888" font-size="16">1</text>
        <text data-a="candL" x="${P[0] + 10}" y="30" fill="#888888" font-size="16">2</text>
        <text data-a="candL" x="30" y="${P[1] - 10}" fill="#888888" font-size="16">3</text>
        <path data-a="flight" pathLength="1" d="M${P} H30" stroke="#5CD0B3" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${P[0] - 14} ${P[1]} V${P[1] + 14} H${P[0]}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <text data-a="tanL" x="120" y="${P[1] - 12}" text-anchor="middle" fill="#5CD0B3"><tspan data-fly-src="tangent">tangent</tspan></text>
        <g data-a="wpop"><g data-a="weight" data-from="${P[0]} ${P[1]}" data-to="30 ${P[1]}" data-rot="0" data-leave style="opacity:0"><circle r="8" fill="#FFFFFF" stroke="#888888" stroke-width="3"/></g></g>`,
      steps: [['circle', 'draw', 0, 900], ['O', 'pop', 0, 300], ['OL', 'fade', 150, 300], ['rope', 'draw', 750, 400], ['wpop', 'pop', 950, 300],
        ['ropeL', 'fade', 1050, 300], ['PL', 'fade', 1100, 300], ['cands', 'fade', 1250, 400], ['candL', 'fade', 1400, 300],
        ['flight', 'draw', 1750, 750], ['weight', 'move', 1750, 900], ['tanL', 'fade', 2250, 350], ['sq', 'pop', 2450, 300]],
      end: 2800,
    },
    parts: [
      { title: 'Whirl the weight, let go', beat: 'whirl', still: 'paths' },
      { title: 'One point of contact', beat: 'meet-count', still: 'tangent-card' },
      { title: 'The angle with the radius', beat: 'angle-guess', still: 'turn-line' },
      { title: 'Suppose it isn’t 90°', beat: 'indirect', still: 'two-points' },
      { title: 'Tangent Radius Theorem', beat: 'tr-card' },
      { title: 'The converse', beat: 'converse-q', still: 'converse-do' },
      { title: 'Your turn: find DN', beat: 'your-turn', still: 'your-turn-solve' },
      { title: 'Where the weight flies', beat: 'fly-resolve', still: 'fly-why' },
    ],
    guesses: [
      { beat: 'fly-guess', q: 'Path of the weight let go at P', opts: { curve: 'Path 1: keeps curving', out: 'Path 2: straight out', ahead: 'Path 3: straight ahead' }, right: 'ahead', see: 'fly-resolve' },
      { beat: 'angle-guess', q: 'Angle between a tangent and radius OA', opts: { a90: 'Exactly 90°', depends: 'It depends on the circle', less: 'Less than 90°' }, right: 'a90', see: 'turn-line' },
      { beat: 'sas-guess', q: 'OD compared with OA', opts: { eq: 'OD = OA', long: 'OD is longer', short: 'OD is shorter' }, right: 'eq' },
      { beat: 'iso-guess', q: '∠OBA in isosceles △OAB', opts: { b90: '90°', b45: '45°', bany: 'It can’t be told' }, right: 'b90' },
      { beat: 'your-turn', q: 'Your turn: radius DN', opts: { d8: '8', d22: 'about 22.7', d2: '2' }, right: 'd8', see: 'your-turn-solve' },
    ],
  };
})();
