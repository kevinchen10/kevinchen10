// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's foot of a perpendicular:
// gray plane A seen at a slant, the point P, then the gold line ℓ standing up from P (dashed below the plane), then three
// lavender lines of plane A through P (n, o and one more), each with its right-angle mark against ℓ. "ℓ" and "P" fly into
// the key. The strip sorts a line against a plane into the lesson's three kinds: parallel, perpendicular, oblique.
(function () {
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', LAV = '#C08CE8', GRAY = '#888888', WHITE = '#FFFFFF';
  // the lesson's view of the block world: turned 30° and tipped 20° (z is up)
  const S = 41, C = [235, 196], cy = Math.cos(-30 * Math.PI / 180), sy = Math.sin(-30 * Math.PI / 180);
  const cp = Math.cos(20 * Math.PI / 180), spt = Math.sin(20 * Math.PI / 180);
  const pr = (x, y, z) => {
    const X = x * cy - y * sy, D = x * sy + y * cy;
    return [+(C[0] + S * X).toFixed(1), +(C[1] - S * (z * cp + D * spt)).toFixed(1)];
  };
  const P = pr(0, 0, 0), top = pr(0, 0, 4.1), low = pr(0, 0, -1.1);
  const plane = [pr(-4, -3, 0), pr(4, -3, 0), pr(4, 3, 0), pr(-4, 3, 0)], tA = pr(-3.2, -1.9, 0);
  const dir = (deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
  const line = (deg, len) => { const [a, b] = dir(deg); return [pr(-a * len, -b * len, 0), pr(a * len, b * len, 0)]; };
  // a right-angle mark at P between ℓ (up) and the line at deg, on the line's + side
  const mark = (deg, k = 0.5) => { const [a, b] = dir(deg); return `M${pr(a * k, b * k, 0)} L${pr(a * k, b * k, k * 1.05)} L${pr(0, 0, k * 1.05)}`; };
  const LINES = [{ deg: 0, len: 3.5, name: 'n', at: [3.95, 0] }, { deg: 90, len: 2.75, name: 'o', at: [0, 3.15] }, { deg: 150, len: 2.9, name: '', at: null }];
  const lav = (t) => `<span class="c-lav"><i>${t}</i></span>`, peri = (t) => `<span class="c-peri">${t}</span>`;
  const ell = '<span class="c-gold"><i>ℓ</i></span>', m = '<span class="c-pink"><i>m</i></span>', q = '<span class="c-gold"><i>q</i></span>';
  const pl = (pts) => `M${pts.join(' L')} Z`;
  window.LESSON_SUMMARY = {
    key: `<span style="white-space:nowrap"><span data-fly="ell">${ell}</span> ⊥ plane A</span> <span class="c-gray">iff</span> <span style="white-space:nowrap">${ell} ⊥ <span class="c-lav">every line of A</span></span> <span style="white-space:nowrap"><span class="c-lav">through</span> <span data-fly="P"><span class="c-white">P</span></span></span>`,
    keep: [
      'A line and a plane, or two planes, are parallel iff they never meet. Only the level line above plane A never meets it, and the block’s front wall ' + peri('plane B') + ' and back wall ' + peri('plane C') + ' are parallel.',
      `${ell} is perpendicular to plane A when it meets the plane at P and makes a right angle with every line of the plane through P, like ${lav('n')} wherever it turns. The leaning line ${m} makes a right angle with only one of them: it is oblique to the plane.`,
      `Two planes that meet share a whole line, like the floor and the front wall along <i>k</i>. They are perpendicular when one holds a line perpendicular to the other: the floor holds ${q}, and ${q} ⊥ ${peri('plane B')}.`,
      `Flat-page rules can fail in space: the walls ${peri('plane B')} and ${peri('plane D')} both stand perpendicular to the floor, yet meet at the corner. And a staircase can’t climb at every step and loop back: each tread lies in a level plane, and parallel planes never meet.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="planeF" d="${pl(plane)}" stroke="none" fill="${GRAY}" fill-opacity="0.1"/>
        <path data-a="plane" pathLength="1" d="${pl(plane)}" stroke="${GRAY}" stroke-width="1.2" fill="none"/>
        <g data-a="tagA"><rect x="${tA[0] - 10}" y="${tA[1] - 10}" width="20" height="20" fill="none" stroke="${GRAY}" stroke-width="1"/><text x="${tA[0]}" y="${tA[1] + 5}" text-anchor="middle" fill="${WHITE}" font-size="14">A</text></g>
        <path data-a="below" d="M${P} L${low}" stroke="${GOLD}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
        ${LINES.map((L) => `<path data-a="l${L.deg}" pathLength="1" d="M${line(L.deg, L.len).join(' L')}" stroke="${LAV}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`).join('\n        ')}
        ${LINES.filter((L) => L.name).map((L) => { const t = pr(L.at[0], L.at[1], 0); return `<text data-a="l${L.deg}L" x="${t[0] + 6}" y="${t[1] + 16}" fill="${LAV}" font-size="17" font-style="italic">${L.name}</text>`; }).join('\n        ')}
        <path data-a="ell" pathLength="1" d="M${P} L${top}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="ellL" x="${top[0] + 12}" y="${top[1] + 8}" fill="${GOLD}" font-size="20" font-style="italic"><tspan data-fly-src="ell">ℓ</tspan></text>
        ${LINES.map((L) => `<path data-a="r${L.deg}" d="${mark(L.deg)}" stroke="${WHITE}" stroke-width="1.3" fill="none"/>`).join('\n        ')}
        <circle data-a="P" cx="${P[0]}" cy="${P[1]}" r="5" fill="${WHITE}"/>
        <text data-a="PL" x="${P[0] - 16}" y="${P[1] + 30}" text-anchor="middle" fill="${WHITE}" font-size="16"><tspan data-fly-src="P">P</tspan></text>
        <text data-a="ninety" x="${top[0] + 14}" y="${top[1] + 78}" fill="${WHITE}" font-size="15">90° with each</text>`,
      steps: [['plane', 'draw', 0, 600], ['planeF', 'fade', 300, 400], ['tagA', 'fade', 400, 300], ['P', 'pop', 600, 300], ['PL', 'fade', 700, 300],
        ['ell', 'draw', 850, 550], ['below', 'fade', 1150, 300], ['ellL', 'fade', 1300, 300],
        ['l0', 'draw', 1500, 400], ['l0L', 'fade', 1750, 250], ['r0', 'pop', 1850, 250],
        ['l90', 'draw', 1950, 400], ['l90L', 'fade', 2200, 250], ['r90', 'pop', 2300, 250],
        ['l150', 'draw', 2350, 400], ['r150', 'pop', 2650, 250], ['ninety', 'fade', 2600, 350]],
      end: 2950,
    },
    strip: [
      { svg: `<path d="M5 35 L21 26 H57 L41 35 Z" stroke="${GRAY}" stroke-width="1.2"/><path d="M14 9 H48"/>`, value: 'parallel', label: 'never meet', beat: 'parallel-def' },
      { svg: `<path d="M5 35 L21 26 H57 L41 35 Z" stroke="${GRAY}" stroke-width="1.2"/><path d="M31 30.5 V3" stroke="${GOLD}"/>`, value: 'perpendicular', label: '⊥ every line through P', beat: 'perp-def' },
      { svg: `<path d="M5 35 L21 26 H57 L41 35 Z" stroke="${GRAY}" stroke-width="1.2"/><path d="M31 30.5 L50 5" stroke="${PINK}"/>`, value: 'oblique', label: 'meet, but not at right angles', beat: 'oblique-def' },
    ],
    parts: [
      { title: 'An impossible staircase', beat: 'stairs' },
      { title: 'A plane, drawn at a slant', beat: 'space', still: 'building' },
      { title: 'A line that never meets a plane', beat: 'meet-q' },
      { title: 'Perpendicular to a plane', beat: 'edges', still: 'perp-def' },
      { title: 'Parallel planes, and planes that meet', beat: 'walls', still: 'meet-line' },
      { title: 'Perpendicular and oblique planes', beat: 'perp-need', still: 'perp-planes-def' },
      { title: 'Your turn: two walls on one floor', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Why the staircase can’t be built', beat: 'resolve', still: 'resolve-climb' },
    ],
    guesses: [
      { beat: 'stairs-q', q: 'Could the looping staircase be built?', opts: { no: 'No, it cannot be built', yes: 'Yes, if it is built carefully', round: 'Only if the loop is round' }, right: 'no', see: 'resolve-climb' },
      { beat: 'meet-q', q: 'Which line never meets plane A?', opts: { level: 'level line', gentle: 'gentle line', steep: 'steep line' }, right: 'level' },
      { beat: 'foot-q', q: 'Which lines must ℓ make right angles with?', opts: { foot: 'The lines in plane A through P', every: 'Every line in plane A', rim: 'The edges of the drawn rectangle' }, right: 'foot', see: 'perp-def' },
      { beat: 'walls-q', q: 'Which face’s plane never meets plane B?', opts: { back: 'The back wall', roof: 'The roof', side: 'The right side wall' }, right: 'back' },
      { beat: 'q-q', q: 'Which line through T should be ⊥ plane B?', opts: { perp: 'The line in plane A perpendicular to k', along: 'The line k itself', slant: 'A line in plane A at 45° to k' }, right: 'perp', see: 'q-perp' },
      { beat: 'your-turn', q: 'Two planes ⊥ a third are parallel?', opts: { true: 'True', false: 'False' }, right: 'false', see: 'your-turn-why' },
    ],
  };
})();
