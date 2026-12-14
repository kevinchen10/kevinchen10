// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the mirror recipe, in the lesson's
// colors: △ABC and △DEF (white, sides matched by ticks), then ℓ₁ (lavender) carries A onto D and gives the gold △DB′C′,
// ℓ₂ (periwinkle) carries B′ onto E and gives the pink △DEC″, and ℓ₃ (teal) carries C″ onto F: the pink image lands on
// △DEF. "△ABC" and "△DEF" fly from the tags into the key.
// The points are the lesson's (figures.js TRI and recipe), 32 px to a unit: x = 18 + 32(x + 7), y = 20 + 32(3 − y).
(function () {
  const f = (n) => +n.toFixed(1);
  const lav = '#C08CE8', peri = '#8C93F5', gold = '#F0AC5F', pink = '#EE8FC6', teal = '#5CD0B3', gray = '#888888', white = '#FFFFFF';
  const A = [62.8, 58.4], B = [190.8, 96.8], C = [88.4, 148], D = [302.3, 231.1], E = [402.1, 142.2], F = [287.7, 139.1];
  const B1 = [225.5, 121.8], C1 = [209.2, 235.1], C2 = [392, 256.3];
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  const tri = (p, q, r) => `M${pt(p)} L${pt(q)} L${pt(r)} Z`;
  // n tick marks across the middle of pq
  const ticks = (p, q, n) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], v = [-u[1], u[0]];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = '';
    for (let k = 0; k < n; k++) {
      const s = (k - (n - 1) / 2) * 4.5, c = [m[0] + u[0] * s, m[1] + u[1] * s];
      d += `M${pt([c[0] - v[0] * 6, c[1] - v[1] * 6])} L${pt([c[0] + v[0] * 6, c[1] + v[1] * 6])}`;
    }
    return d;
  };
  const dots = (a, ps, color) => ps.map((p) => `<circle data-a="${a}" cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${color}"/>`).join('');
  const name = (a, s, x, y, color, anchor = 'middle') => `<text data-a="${a}" x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" style="font-size:15px">${s}</text>`;
  // a prime as KaTeX sets it: small and raised (the font's full-size prime reads as a slash)
  const pr = (s) => `<tspan dy="-5" style="font-size:13px">${s}</tspan>`;
  const ell = (a, n, x, y, color) => `<text data-a="${a}" x="${x}" y="${y}" fill="${color}" font-style="italic" style="font-size:17px">ℓ<tspan dy="4" style="font-size:11px">${n}</tspan></text>`;
  const line = (a, p, q, color) => `<path data-a="${a}" pathLength="1" d="M${pt(p)} L${pt(q)}" stroke="${color}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const l1 = c('lav', '<i>ℓ</i><sub>1</sub>'), l2 = c('peri', '<i>ℓ</i><sub>2</sub>'), l3 = c('teal', '<i>ℓ</i><sub>3</sub>');
  window.LESSON_SUMMARY = {
    key: `<span data-fly="abc">${c('white', '△ABC')}</span> ≅ <span data-fly="def">${c('pink', '△DEF')}</span> ${c('gray', '⟺')} some ${c('pink', 'isometry')} carries one onto the other`,
    keep: [
      `Two figures are <i>congruent</i> when some ${c('pink', 'isometry')} carries one onto the other. This works for any figures, not only polygons: a ${c('pink', 'half-turn')} about <i>O</i> carries one horse onto the other, so the horses are congruent.`,
      `Reflections, translations and rotations keep every distance, and so does any composite of them. Pentagon A goes to D by a reflection, a slide and a quarter turn in a row, so A ≅ D.`,
      `The mirror recipe: reflect △ABC through ${l1} to put A on D, through ${l2} to put ${c('gold', 'B′')} on E, then through ${l3} to put ${c('pink', 'C″')} on F. Each mirror is a perpendicular bisector, and three are always enough.`,
      `Two reflections through crossing mirrors make a rotation, so ∠A ≅ ∠C, and both measure 50°. Two segments are congruent only when they are equally long.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${line('l1', [110, 245.5], [276.9, 14], lav)}${ell('l1L', '1', 236, 36, lav)}
        ${line('l2', [295.5, 290], [327.4, 14], peri)}${ell('l2L', '2', 334, 36, peri)}
        ${line('l3', [236.3, 290], [450, 99.6], teal)}${ell('l3L', '3', 424, 98, teal)}
        <path data-a="abc" pathLength="1" d="${tri(A, B, C)}" stroke="${white}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        ${dots('abcN', [A, B, C], white)}${name('abcN', 'A', 50, 50, white)}${name('abcN', 'B', 192, 84, white)}${name('abcN', 'C', 86, 170, white)}
        <path data-a="def" pathLength="1" d="${tri(D, E, F)}" stroke="${white}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        ${dots('defN', [D, E, F], white)}${name('defN', 'D', 287, 262, white)}${name('defN', 'E', 417, 147, white)}${name('defN', 'F', 278, 134, white, 'end')}
        <path data-a="ticks" d="${ticks(A, B, 1)}${ticks(D, E, 1)}${ticks(B, C, 2)}${ticks(E, F, 2)}${ticks(A, C, 3)}${ticks(D, F, 3)}" stroke="${white}" stroke-width="1.5" fill="none"/>
        <text data-a="abcTag" x="22" y="226" fill="${white}" style="font-size:18px"><tspan data-fly-src="abc">△ABC</tspan></text>
        <path data-a="first" pathLength="1" d="${tri(D, B1, C1)}" stroke="${gold}" stroke-width="2" stroke-linejoin="round" fill="none"/>
        ${dots('firstN', [B1, C1], gold)}${name('firstN', `B${pr('′')}`, 238, 116, gold)}${name('firstN', `C${pr('′')}`, 196, 254, gold)}
        <path data-a="second" pathLength="1" d="${tri(D, E, C2)}" stroke="${pink}" stroke-width="2" stroke-linejoin="round" fill="none"/>
        ${dots('secondN', [C2], pink)}${name('secondN', `C${pr('″')}`, 406, 274, pink)}
        <path data-a="last" pathLength="1" d="${tri(D, E, F)}" stroke="${pink}" stroke-width="3.5" stroke-linejoin="round" fill="none"/>
        <text data-a="defTag" x="464" y="206" text-anchor="end" fill="${pink}" style="font-size:18px"><tspan data-fly-src="def">△DEF</tspan></text>
        <text data-a="count" x="22" y="282" fill="${gray}" style="font-size:14px">3 reflections</text>`,
      steps: [['abc', 'draw', 0, 500], ['abcN', 'fade', 300, 300], ['abcTag', 'fade', 400, 300], ['def', 'draw', 350, 500], ['defN', 'fade', 650, 300],
        ['ticks', 'fade', 800, 300], ['l1', 'draw', 1000, 400], ['l1L', 'fade', 1250, 200], ['first', 'draw', 1250, 400], ['firstN', 'fade', 1500, 250],
        ['l2', 'draw', 1650, 400], ['l2L', 'fade', 1900, 200], ['second', 'draw', 1900, 400], ['secondN', 'fade', 2150, 250],
        ['l3', 'draw', 2250, 400], ['l3L', 'fade', 2450, 200], ['last', 'draw', 2450, 450], ['defTag', 'fade', 2600, 300], ['count', 'fade', 2600, 300]],
      end: 2950,
    },
    strip: [
      { svg: `<path d="M31 2 V40" stroke="${lav}"/><path d="M22 36 V8 L12 13 L22 18"/><path d="M40 36 V8 L50 13 L40 18" stroke="${gold}"/>`, value: 'reflection', label: 'a flip over a mirror', beat: 'kinds' },
      { svg: `<path d="M8 36 V8 L18 13 L8 18"/><path d="M42 36 V8 L52 13 L42 18" stroke="${pink}"/><path d="M14 3 H36 M32 0 L36 3 L32 6" stroke="${gray}" stroke-width="1.5"/>`, value: 'translation', label: 'a slide', beat: 'kinds' },
      { svg: `<circle cx="31" cy="21" r="2" fill="${white}" stroke="none"/><path d="M24 18 V2 L14 6 L24 10"/><path d="M38 24 V40 L48 36 L38 32" stroke="${pink}"/>`, value: 'rotation', label: 'a turn about a point', beat: 'kinds' },
      { svg: `<path d="M6 36 V12 L14 16 L6 20"/><path d="M28 36 V12 L20 16 L28 20" stroke="${gold}"/><path d="M48 36 V12 L56 16 L48 20" stroke="${pink}"/>`, value: 'composite', label: 'moves in a row', beat: 'composites' },
    ],
    parts: [
      { title: 'Two horses, two riders', beat: 'horses' },
      { title: 'A half-turn moves the horse', beat: 'which-move', still: 'half-turn' },
      { title: 'A new meaning of congruent', beat: 'confess', still: 'definition' },
      { title: 'Reflect, slide, turn', beat: 'kinds' },
      { title: 'Three mirrors match two triangles', beat: 'triangles', still: 'composite' },
      { title: 'Two mirrors make a turn', beat: 'fewer', still: 'center' },
      { title: 'An angle reflected twice', beat: 'angles' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'which-move', q: 'Move that carries the top horse down', opts: { slide: 'A slide', turn: 'A half-turn', fold: 'A fold over a line' }, right: 'turn' },
      { beat: 'a-to-d', q: 'Is pentagon D an isometry image of A?', opts: { yes: 'Yes: the three moves in a row', no: 'No: no single move does it' }, right: 'yes' },
      { beat: 'idea', q: 'Mirror that reflects A onto D', opts: { pb: 'The perpendicular bisector of AD', ad: 'The line AD itself', any: 'Any line between A and D' }, right: 'pb' },
      { beat: 'angles', q: 'Must ∠A ≅ ∠C?', opts: { yes: 'Yes, and their measures are equal', par: 'Only if ℓ₁ and ℓ₂ are parallel', no: 'No: no single mirror does it' }, right: 'yes' },
    ],
  };
})();
