// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the opening's ramp onto the house,
// 24 px to a unit: the 1902 car rolls up the ramp, then the gold 23° at the foot B, the square corner at D, the
// periwinkle 67° at the top C (its complement) and the pink 157° on the other side of B (its supplement). The three
// measures fly into the two sums.
(function () {
  const RAD = Math.PI / 180, ANG = 23, U = 24;
  const X = (x) => +(20 + (x + 12.4) * U).toFixed(1), Y = (y) => +(250 - y * U).toFixed(1);
  const Bx = -4 / Math.tan(ANG * RAD);
  const A = [X(-12), Y(0)], B = [X(Bx), Y(0)], C = [X(0), Y(4)], D = [X(0), Y(0)];
  const P = (V, r, deg) => [+(V[0] + r * Math.cos(deg * RAD)).toFixed(1), +(V[1] - r * Math.sin(deg * RAD)).toFixed(1)];
  // an arc at V from heading a to heading b (degrees, counterclockwise when ccw), and its filled wedge
  const arc = (V, r, a, b, ccw = true) => `M${P(V, r, a)} A${r} ${r} 0 0 ${ccw ? 0 : 1} ${P(V, r, b)}`;
  const wedge = (V, r, a, b, ccw = true) => `M${V} L${P(V, r, a)} A${r} ${r} 0 0 ${ccw ? 0 : 1} ${P(V, r, b)} Z`;
  const hatch = [];
  for (let x = -12.1; x <= 5.7; x += 0.9) hatch.push(`M${X(x)} ${Y(0)} L${X(x - 0.3)} ${Y(-0.34)}`);
  const wall = `M${X(0)} ${Y(0)} V${Y(4)} H${X(5)} V${Y(0)}`, roof = `M${X(0)} ${Y(4)} L${X(2.5)} ${Y(6.3)} L${X(5.4)} ${Y(4)} H${X(5)}`;
  const win = `M${X(2.1)} ${Y(1.4)} H${X(3.7)} V${Y(3)} H${X(2.1)} Z M${X(2.9)} ${Y(1.4)} V${Y(3)} M${X(2.1)} ${Y(2.2)} H${X(3.7)}`;
  // the car in its own frame: x along the ramp from the rear wheel's contact point, y up from the ramp (negative)
  const car = 'M23 -10 A10 10 0 1 0 3 -10 A10 10 0 1 0 23 -10 M58 -10 A10 10 0 1 0 38 -10 A10 10 0 1 0 58 -10'
    + ' M13 -18 V-2 M5 -10 H21 M48 -18 V-2 M40 -10 H56 M-2 -19 H63 M3 -19 V-36 H29 V-19 M3 -25 H29 M29 -28 H60 L63 -19 M35 -28 L28 -47';
  const along = (s) => [+(B[0] + s * U * Math.cos(ANG * RAD)).toFixed(1), +(B[1] - s * U * Math.sin(ANG * RAD)).toFixed(1)];
  const nw = (t) => `<span style="white-space:nowrap">${t}</span>`;
  const deg = '<sup>∘</sup>', sdeg = '<tspan dy="-7" style="font-size:11px">∘</tspan>';
  const g23 = `<span data-fly="g23"><span class="c-gold">23${deg}</span></span>`;
  const label = (t, x, y, o = '') => `<text x="${x}" y="${y}" fill="#FFFFFF" font-style="italic" ${o}>${t}</text>`;
  window.LESSON_SUMMARY = {
    key: `${nw(`${g23} + <span data-fly="c67"><span class="c-peri">67${deg}</span></span> = 90${deg}`)}&ensp;${nw('complementary')}<br>`
      + `${nw(`${g23} + <span data-fly="s157"><span class="c-pink">157${deg}</span></span> = 180${deg}`)}&ensp;${nw('supplementary')}`,
    keep: [
      'Two angles are <i>complementary</i> when their measures add up to 90°. The ramp makes <span class="c-gold">23°</span> with the ground and <span class="c-peri">67°</span> with the wall: complements. To find a complement, subtract from 90°.',
      'Two angles are <i>supplementary</i> when their measures add up to 180°. The two angles at the foot of the ramp, <span class="c-gold">23°</span> and <span class="c-pink">157°</span>, fill the straight ground. To find a supplement, subtract from 180°.',
      'Both words describe a pair of angles. 30° + 90° + 60° = 180°, but three angles are never supplementary. The complement of an acute angle is acute; its supplement is obtuse.',
      'Complements of one angle, or of two equal angles, are equal (the Complement Theorem), and so are supplements (the Supplement Theorem). With ∡B = <span class="c-gold">48°</span>, ∡A and ∡C both come out <span class="c-peri">42°</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="ground" d="M${X(-12.4)} ${Y(0)} H${X(5.8)}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="hatch" d="${hatch.join(' ')}" stroke="#888888" stroke-width="1" fill="none"/>
        <path data-a="wall" pathLength="1" d="${wall}" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="miter" fill="none"/>
        <path data-a="roof" pathLength="1" d="${roof}" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="miter" fill="none"/>
        <path data-a="win" d="${win}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="ramp" pathLength="1" d="M${B} L${C}" stroke="#FFFFFF" stroke-width="3.2" fill="none"/>
        <path data-a="gW" d="${wedge(B, 44, 0, ANG)}" fill="#F0AC5F" fill-opacity="0.22" stroke="none"/>
        <path data-a="gArc" pathLength="1" d="${arc(B, 44, 0, ANG)}" stroke="#F0AC5F" stroke-width="2.5" fill="none"/>
        <text data-a="gL" x="${B[0] + 52}" y="${B[1] - 6}" fill="#F0AC5F" style="font-size:17px"><tspan data-fly-src="g23">23</tspan>${sdeg}</text>
        <path data-a="sq" d="M${D[0] - 12} ${D[1]} V${D[1] - 12} H${D[0]}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="cW" d="${wedge(C, 36, 270, 180 + ANG, false)}" fill="#8C93F5" fill-opacity="0.22" stroke="none"/>
        <path data-a="cArc" pathLength="1" d="${arc(C, 36, 270, 180 + ANG, false)}" stroke="#8C93F5" stroke-width="2.5" fill="none"/>
        <text data-a="cL" x="${P(C, 58, 236)[0]}" y="${P(C, 58, 236)[1] + 6}" text-anchor="middle" fill="#8C93F5" style="font-size:17px"><tspan data-fly-src="c67">67</tspan>${sdeg}</text>
        <path data-a="sW" d="${wedge(B, 38, ANG, 180)}" fill="#EE8FC6" fill-opacity="0.16" stroke="none"/>
        <path data-a="sArc" pathLength="1" d="${arc(B, 38, ANG, 180)}" stroke="#EE8FC6" stroke-width="2.5" fill="none"/>
        <text data-a="sL" x="${P(B, 56, 105)[0]}" y="${P(B, 56, 105)[1]}" text-anchor="middle" fill="#EE8FC6" style="font-size:17px"><tspan data-fly-src="s157">157</tspan>${sdeg}</text>
        <g data-a="pts"><circle cx="${A[0]}" cy="${A[1]}" r="4.5" fill="#FFFFFF"/><circle cx="${B[0]}" cy="${B[1]}" r="4.5" fill="#FFFFFF"/><circle cx="${C[0]}" cy="${C[1]}" r="4.5" fill="#FFFFFF"/><circle cx="${D[0]}" cy="${D[1]}" r="4.5" fill="#FFFFFF"/></g>
        <g data-a="names">${label('A', A[0] - 4, A[1] - 12, 'text-anchor="middle"')}${label('B', B[0], B[1] + 26, 'text-anchor="middle"')}${label('C', C[0] - 10, C[1] - 8, 'text-anchor="end"')}${label('D', D[0], D[1] + 26, 'text-anchor="middle"')}</g>
        <g data-a="carIn" style="opacity:0"><g data-a="car" data-from="${along(0.4).join(' ')}" data-to="${along(7.3).join(' ')}" data-rot="-${ANG}" data-leave style="opacity:0"><path d="${car}" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round" fill="none"/></g></g>`,
      steps: [['ground', 'fade', 0, 350], ['hatch', 'fade', 60, 350], ['wall', 'draw', 150, 450], ['roof', 'draw', 450, 350], ['win', 'fade', 600, 300], ['ramp', 'draw', 500, 400],
        ['pts', 'pop', 750, 250], ['names', 'fade', 800, 300], ['carIn', 'fade', 850, 120], ['car', 'move', 850, 1150],
        ['gArc', 'draw', 1200, 350], ['gW', 'fade', 1250, 300], ['gL', 'fade', 1400, 250],
        ['sq', 'fade', 1600, 250], ['cArc', 'draw', 1700, 350], ['cW', 'fade', 1750, 300], ['cL', 'fade', 1950, 250],
        ['sArc', 'draw', 2150, 450], ['sW', 'fade', 2250, 300], ['sL', 'fade', 2450, 300]],
      end: 2800,
    },
    strip: [
      { svg: '<path d="M14 4 V38 H56"/><path d="M14 38 L50 12" stroke="#F0AC5F"/><path d="M14 30 H22 V38" stroke="#888888" stroke-width="1.5"/>', value: '90°', label: 'complementary pair', beat: 'complementary' },
      { svg: '<path d="M2 36 H60"/><path d="M31 36 L52 10" stroke="#F0AC5F"/>', value: '180°', label: 'supplementary pair', beat: 'supplementary' },
    ],
    parts: [
      { title: 'A car climbs onto a house', beat: 'ramp' },
      { title: 'Adding up to 90°', beat: 'foot', still: 'complement' },
      { title: 'Adding up to 180°', beat: 'other-side', still: 'supplement-rule' },
      { title: 'Acute, right or obtuse?', beat: 'kinds' },
      { title: 'Complements of one angle', beat: 'chain-setup', still: 'chain' },
      { title: 'Supplements of equal angles', beat: 'confess', still: 'supp-proof-end' },
      { title: 'Only a pair can be supplementary', beat: 'three', still: 'pairs' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'supplement', q: '∡ABC, the other angle at B', opts: { d23: '23°', d67: '67°', d157: '157°', d180: '180°' }, right: 'd157' },
      { beat: 'chain', q: '∠A and ∠C, both complements of ∠B', opts: { comp: 'Complementary', equal: 'Equal', supp: 'Supplementary' }, right: 'equal' },
      { beat: 'theorem5', q: 'The reason for step 3 of the proof', opts: { sub: 'Subtraction', subst: 'Substitution', div: 'Division' }, right: 'sub' },
      { beat: 'three', q: '30°, 90° and 60°: supplementary?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
      { beat: 'your-turn', q: 'Your turn: supplement twice the angle', opts: { d45: '45°', d60: '60°', d90: '90°', d120: '120°' }, right: 'd60', see: 'your-turn-why' },
    ],
  };
})();
