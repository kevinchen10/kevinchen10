// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the Equidistant Points Theorem as the
// compass finds it: AB (white), equal gray arcs from A and B crossing at C, then a shorter pair crossing at D; CA = CB gold
// (1 tick) and DA = DB pink (2 ticks), as in the proof figure; then line CD (violet, the shared side of the proof) cuts AB
// at E at a right angle into equal halves. "CA = CB" and "DA = DB" fly into the statement.
(function () {
  const A = [95, 150], B = [375, 150], E = [235, 150], C = [235, 38], D = [235, 240];
  const R = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const f = (v) => +v.toFixed(1);
  // a short arc about center c through point p, spanning ±s degrees either side of p
  const arc = (c, p, s) => {
    const r = R(c, p), h = Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI;
    const pt = (t) => [f(c[0] + r * Math.cos(t * Math.PI / 180)), f(c[1] + r * Math.sin(t * Math.PI / 180))];
    const [x0, y0] = pt(h - s), [x1, y1] = pt(h + s);
    return `M${x0} ${y0} A${f(r)} ${f(r)} 0 0 1 ${x1} ${y1}`;
  };
  // n tick marks across the middle of segment pq
  const ticks = (p, q, n) => {
    const L = R(p, q), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    let d = '';
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 5, cx = mx + ux * o, cy = my + uy * o; d += `M${f(cx - uy * 6)} ${f(cy + ux * 6)} L${f(cx + uy * 6)} ${f(cy - ux * 6)}`; }
    return d;
  };
  const gold = '#F0AC5F', pink = '#EE8FC6', peri = '#8C93F5', gray = '#888888', white = '#FFFFFF';
  const side = (name, p, q, color, n) => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="${name}T" d="${ticks(p, q, n)}" stroke="${color}" stroke-width="2" fill="none"/>`;
  const arcs = (name, p) => `<path data-a="${name}" pathLength="1" d="${arc(A, p, 8)}" stroke="${gray}" stroke-width="1.5" fill="none"/>
        <path data-a="${name}" pathLength="1" d="${arc(B, p, 8)}" stroke="${gray}" stroke-width="1.5" fill="none"/>`;
  const dot = (name, p) => `<circle data-a="${name}" cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${white}"/>`;
  const lab = (name, t, x, y, anchor) => `<text data-a="${name}" x="${x}" y="${y}" text-anchor="${anchor}" fill="${white}" font-style="italic">${t}</text>`;
  window.LESSON_SUMMARY = {
    key: `If <span data-fly="ca"><span class="c-gold"><i>CA</i> = <i>CB</i></span></span> and <span data-fly="da"><span class="c-pink"><i>DA</i> = <i>DB</i></span></span>,<br>then line <span class="c-peri"><i>CD</i></span> is the perpendicular bisector of <i>AB</i>`,
    keep: [
      'A point is equidistant from A and B when it is the same distance from both. All such points lie on the perpendicular bisector of AB, so any two of them fix it: the Equidistant Points Theorem.',
      'Why: <span class="c-gold">CA = CB</span>, <span class="c-pink">DA = DB</span> and the shared <span class="c-peri">CD</span> give △ACD ≅ △BCD by S.S.S., so <span class="c-teal">∡1 = ∡2</span>. Then S.A.S. gives △ACE ≅ △BCE: the equal angles at E form a linear pair, so they are right angles, and AE = BE.',
      'To bisect a segment, swing arcs with one opening, more than half of it, from both ends, and join the two crossings. To bisect ∠A, swing an arc from A, then equal arcs from where it meets the sides, and draw the ray to where they cross; S.S.S. makes the two <span class="c-teal">halves</span> equal.',
      'Bisecting ∠G of △TUG does not bisect TU: the ray lands nearer T, the end of the shorter side. And the stuck compass still works: step in one opening from both ends, bisect the shorter A′B′, and its midpoint M is the midpoint of AB.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="ab" pathLength="1" d="M${A} L${B}" stroke="${white}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        ${arcs('arcC', C)}${arcs('arcD', D)}
        <path data-a="cd" pathLength="1" d="M235 12 L235 290" stroke="${peri}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M235 136 H249 V150" stroke="${white}" stroke-width="1.5" fill="none"/>
        <path data-a="half" d="${ticks(A, E, 1)}${ticks(E, B, 1)}" stroke="${white}" stroke-width="2" fill="none"/>
        ${side('ca', C, A, gold, 1)}${side('cb', C, B, gold, 1)}
        ${side('da', D, A, pink, 2)}${side('db', D, B, pink, 2)}
        <text data-a="caL" x="318" y="80" fill="${gold}"><tspan data-fly-src="ca">CA = CB</tspan></text>
        <text data-a="daL" x="322" y="224" fill="${pink}"><tspan data-fly-src="da">DA = DB</tspan></text>
        ${dot('abP', A)}${dot('abP', B)}${lab('abL', 'A', 82, 156, 'end')}${lab('abL', 'B', 388, 156, 'start')}
        ${dot('cP', C)}${lab('cL', 'C', 222, 44, 'end')}${dot('dP', D)}${lab('dL', 'D', 222, 252, 'end')}
        ${dot('eP', E)}${lab('eL', 'E', 244, 170, 'start')}`,
      steps: [['ab', 'draw', 0, 450], ['abP', 'pop', 150, 300], ['abL', 'fade', 300, 300],
        ['arcC', 'draw', 500, 400], ['cP', 'pop', 850, 250], ['cL', 'fade', 850, 250],
        ['ca', 'draw', 950, 380], ['cb', 'draw', 950, 380], ['caT', 'fade', 1250, 200], ['cbT', 'fade', 1250, 200], ['caL', 'fade', 1300, 300],
        ['arcD', 'draw', 1350, 400], ['dP', 'pop', 1700, 250], ['dL', 'fade', 1700, 250],
        ['da', 'draw', 1800, 380], ['db', 'draw', 1800, 380], ['daT', 'fade', 2100, 200], ['dbT', 'fade', 2100, 200], ['daL', 'fade', 2150, 300],
        ['cd', 'draw', 2250, 550], ['sq', 'fade', 2600, 250], ['half', 'fade', 2650, 250], ['eP', 'pop', 2600, 250], ['eL', 'fade', 2650, 250]],
      end: 2950,
    },
    parts: [
      { title: 'A compass rusted stuck', beat: 'rusty', still: 'fail' },
      { title: 'Points the same distance from A and B', beat: 'equidistant', still: 'theorem' },
      { title: 'Proving the theorem', beat: 'given', still: 'bisects' },
      { title: 'Bisecting a segment', beat: 'seg-need', still: 'draw-cd' },
      { title: 'Bisecting an angle', beat: 'ang-need', still: 'ang-why-guess' },
      { title: 'Your turn: bisect ∠G of △TUG', beat: 'tug-fig', still: 'your-turn-why' },
      { title: 'The stuck compass finds the midpoint', beat: 'resolve-idea', still: 'resolve' },
    ],
    guesses: [
      { beat: 'hook-q', q: 'Can the stuck compass find AB’s midpoint?', opts: { yes: 'Yes', no: 'No' }, right: 'yes', see: 'resolve' },
      { beat: 'equi-guess', q: 'Where do all points equidistant from A and B lie?', opts: { mid: 'Only at the midpoint of AB', line: 'On a line through the midpoint, perpendicular to AB', scatter: 'Scattered, with no pattern' }, right: 'line', see: 'equi-explore' },
      { beat: 'cd-guess', q: 'Why is △ACD ≅ △BCD?', opts: { sas: 'S.A.S.', asa: 'A.S.A.', sss: 'S.S.S.' }, right: 'sss' },
      { beat: 'right-guess', q: 'What kind of angles are ∠3 and ∠4?', opts: { right: 'Right angles', acute: 'Acute angles', cant: 'Can\'t tell' }, right: 'right', see: 'right-why' },
      { beat: 'open-guess', q: 'How wide must the compass open?', opts: { more: 'More than half of AB', any: 'Any opening', exact: 'Exactly AB' }, right: 'more' },
      { beat: 'ang-why-guess', q: 'Why is △ABD ≅ △ACD?', opts: { sas: 'S.A.S.', asa: 'A.S.A.', sss: 'S.S.S.' }, right: 'sss' },
      { beat: 'your-turn', q: 'Your turn: does ∠G’s bisector bisect TU?', opts: { yes: 'Yes', no: 'No' }, right: 'no', see: 'your-turn-why' },
    ],
  };
})();
