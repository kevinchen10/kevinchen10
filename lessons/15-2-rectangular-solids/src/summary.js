// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's box ABCDEFGH (4 by 3 by 2)
// seen as the lesson draws it: the frame with D's edges hidden, then the dimensions l (lavender), w (pink) and h (gold), the
// bottom's diagonal y = AC (teal) with y² = l² + w², the right triangle ACG standing inside, right at C, and last the solid's
// diagonal x = AG (periwinkle) with x² = y² + h². "x", "l", "w" and "h" fly into the Box Diagonal Theorem.
(function () {
  const LAV = '#C08CE8', PINK = '#EE8FC6', GOLD = '#F0AC5F', TEAL = '#5CD0B3', PERI = '#8C93F5', GRAY = '#888888', WHITE = '#FFFFFF';
  // the lesson's view: turned 30° and tipped 20° (z up, x along AB, y along BC)
  const S = 62, O = [52, 214], cy = Math.cos(-30 * Math.PI / 180), sy = Math.sin(-30 * Math.PI / 180);
  const cp = Math.cos(20 * Math.PI / 180), spt = Math.sin(20 * Math.PI / 180);
  const pr = (x, y, z) => {
    const X = x * cy - y * sy, D = x * sy + y * cy;
    return [+(O[0] + S * X).toFixed(1), +(O[1] - S * (z * cp + D * spt)).toFixed(1)];
  };
  const l = 4, w = 3, h = 2;
  const P = { A: pr(0, 0, 0), B: pr(l, 0, 0), C: pr(l, w, 0), D: pr(0, w, 0), E: pr(0, 0, h), F: pr(l, 0, h), G: pr(l, w, h), H: pr(0, w, h) };
  const seg = (a, b) => `M${P[a]} L${P[b]}`;
  const mid = (a, b, t = 0.5) => [P[a][0] + (P[b][0] - P[a][0]) * t, P[a][1] + (P[b][1] - P[a][1]) * t];
  // the right angle at C, between CA and CG
  const k = 0.32, ua = [-l / Math.hypot(l, w), -w / Math.hypot(l, w)];
  const rC = `M${pr(l + k * ua[0], w + k * ua[1], 0)} L${pr(l + k * ua[0], w + k * ua[1], k)} L${pr(l, w, k)}`;
  const line = (d, color, width, extra = '') => `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"${extra}/>`;
  const frame = ['AE', 'EF', 'FG', 'GH', 'HE'].map(([a, b]) => line(seg(a, b), WHITE, 2, ' data-a="frame" pathLength="1"')).join('')
    + ['AD', 'DC', 'DH'].map(([a, b]) => line(seg(a, b), GRAY, 1.3, ' data-a="hidden" stroke-dasharray="5 4"')).join('');
  const nameAt = { A: [-16, 6], B: [0, 24], C: [16, 6], D: [-14, -4], E: [-16, 4], F: [14, 12], G: [14, 4], H: [0, -12] };
  const names = Object.keys(nameAt).map((n) => `<text data-a="names" x="${P[n][0] + nameAt[n][0]}" y="${P[n][1] + nameAt[n][1]}" text-anchor="middle" fill="${n === 'D' ? GRAY : WHITE}" font-size="15">${n}</text>`).join('');
  const dots = Object.keys(P).filter((n) => n !== 'D').map((n) => `<circle data-a="dots" cx="${P[n][0]}" cy="${P[n][1]}" r="3.5" fill="${WHITE}"/>`).join('')
    + `<circle data-a="dots" cx="${P.D[0]}" cy="${P.D[1]}" r="3" fill="${GRAY}"/>`;
  const it = (s, color, src) => `<tspan fill="${color}" font-style="italic"${src ? ` data-fly-src="${src}"` : ''}>${s}</tspan>`;
  const label = (a, at, s, color, src) => `<text data-a="${a}" x="${at[0].toFixed(1)}" y="${at[1].toFixed(1)}" text-anchor="middle" font-size="18">${it(s, color, src)}</text>`;
  const ml = mid('A', 'B'), mw = mid('B', 'C'), mh = mid('C', 'G'), my = mid('A', 'C', 0.56), mx = mid('A', 'G', 0.42);
  const v = (s, c) => `<span class="${c}"><i>${s}</i></span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const fv = (s, c) => `<span data-fly="${s}">${v(s, c)}</span>`;
  window.LESSON_SUMMARY = {
    key: `${fv('x', 'c-peri')} = √<span style="border-top:0.07em solid currentColor;padding:0.06em 0.08em 0 0.04em">${fv('l', 'c-lav')}<sup>2</sup> + ${fv('w', 'c-pink')}<sup>2</sup> + ${fv('h', 'c-gold')}<sup>2</sup></span>`,
    keep: [
      'A polyhedron is a solid whose surface is made of flat polygons. A rectangular solid, like a brick, has 6 rectangle faces, 12 edges and 8 vertices; opposite faces lie in parallel planes.',
      'A diagonal of the solid joins two opposite vertices, like A and G, and runs through the inside. Every rectangular solid has 4 of them, and stretching the box keeps all 4 equal.',
      `Use the Pythagorean Theorem twice: across the bottom, ${nw(`${v('y', 'c-teal')}<sup>2</sup> = ${v('l', 'c-lav')}<sup>2</sup> + ${v('w', 'c-pink')}<sup>2</sup>`)}; then up through △ACG, right at C, ${nw(`${v('x', 'c-peri')}<sup>2</sup> = ${v('y', 'c-teal')}<sup>2</sup> + ${v('h', 'c-gold')}<sup>2</sup>`)}.`,
      `A cube with edge <i>e</i> has diagonals <i>e</i>√3: edge 5 gives <span class="c-peri" style="white-space:nowrap">5√3 ≈ 8.66</span>, longer than a face’s <span class="c-teal">5√2</span>. The 2 by 3 by 6 ft closet’s diagonal is <span class="c-peri" style="white-space:nowrap">√49 = 7 ft</span>, so the 6 ft 10 in skis fit.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="tri" d="M${P.A} L${P.C} L${P.G} Z" fill="${GRAY}" fill-opacity="0.28" stroke="none"/>
        ${frame}
        ${line(seg('A', 'B'), LAV, 3.5, ' data-a="l" pathLength="1"')}
        ${line(seg('B', 'C'), PINK, 3.5, ' data-a="w" pathLength="1"')}
        ${line(seg('B', 'F'), GOLD, 3.5, ' data-a="h" pathLength="1"')}${line(seg('C', 'G'), GOLD, 3.5, ' data-a="h" pathLength="1"')}
        ${line(seg('A', 'C'), TEAL, 2.5, ' data-a="y" pathLength="1"')}
        <path data-a="rC" d="${rC}" stroke="${WHITE}" stroke-width="1.3" fill="none"/>
        ${line(seg('A', 'G'), PERI, 3, ' data-a="x" pathLength="1"')}
        ${dots}${names}
        ${label('lL', [ml[0] - 6, ml[1] + 24], 'l', LAV, 'l')}
        ${label('wL', [mw[0] + 14, mw[1] + 20], 'w', PINK, 'w')}
        ${label('hL', [mh[0] + 13, mh[1] + 6], 'h', GOLD, 'h')}
        ${label('yL', [my[0] + 2, my[1] + 17], 'y', TEAL)}
        ${label('xL', [mx[0] + 6, mx[1] + 20], 'x', PERI, 'x')}
        <text data-a="eq1" x="300" y="32" font-size="18" fill="${WHITE}">${it('y', TEAL)}² = ${it('l', LAV)}² + ${it('w', PINK)}²</text>
        <text data-a="eq2" x="300" y="60" font-size="18" fill="${WHITE}">${it('x', PERI)}² = ${it('y', TEAL)}² + ${it('h', GOLD)}²</text>`,
      steps: [['frame', 'draw', 0, 700], ['hidden', 'fade', 350, 450], ['dots', 'pop', 550, 300], ['names', 'fade', 650, 350],
        ['l', 'draw', 850, 380], ['lL', 'fade', 1050, 250], ['w', 'draw', 1100, 360], ['wL', 'fade', 1300, 250], ['h', 'draw', 1350, 360], ['hL', 'fade', 1550, 250],
        ['y', 'draw', 1700, 450], ['yL', 'fade', 1950, 250], ['eq1', 'fade', 2000, 300],
        ['tri', 'fade', 2200, 350], ['rC', 'pop', 2250, 250], ['x', 'draw', 2350, 450], ['xL', 'fade', 2650, 250], ['eq2', 'fade', 2650, 300]],
      end: 2950,
    },
    parts: [
      { title: 'Skis in a broom closet', beat: 'skis', still: 'wall-q' },
      { title: 'A brick, a polyhedron', beat: 'brick', still: 'parts' },
      { title: '12 edges, 8 vertices, 4 diagonals', beat: 'edges-q', still: 'four-q' },
      { title: 'A right triangle inside the box', beat: 'dims', still: 'up' },
      { title: 'The Box Diagonal Theorem', beat: 'theorem' },
      { title: 'A cube’s diagonal is e√3', beat: 'cube', still: 'cube-cor' },
      { title: 'Your turn: a cube with edge 5', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'The skis fit after all', beat: 'resolve', still: 'resolve-fit' },
    ],
    guesses: [
      { beat: 'wall-q', q: 'Diagonal of the 3 ft by 6 ft wall', opts: { r45: '√45 ft, about 6.71 ft', nine: '9 ft', six: '6 ft' }, right: 'r45' },
      { beat: 'skis-q', q: 'Can the skis fit in the closet?', opts: { yes: 'Yes, placed the right way', no: 'No, the closet is too small' }, right: 'yes', see: 'resolve-fit' },
      { beat: 'edges-q', q: 'Edges of a rectangular solid', opts: { e12: '12', e8: '8', e6: '6', e24: '24' }, right: 'e12' },
      { beat: 'opposite-q', q: 'The vertex opposite A', opts: { B: 'B', C: 'C', D: 'D', E: 'E', F: 'F', G: 'G', H: 'H' }, right: 'G' },
      { beat: 'four-q', q: 'Diagonals of a rectangular solid', opts: { d4: '4', d8: '8', d12: '12' }, right: 'd4' },
      { beat: 'idea', q: 'Is ∠ACG a right angle?', opts: { yes: 'Yes: CG ⊥ the bottom’s plane', no: 'No, it only looks like one', cant: 'Can’t tell: AC is not an edge' }, right: 'yes' },
      { beat: 'your-turn', q: 'Your turn: BH in a cube with edge 5', opts: { r3: '5√3, about 8.66', r2: '5√2, about 7.07', f15: '15' }, right: 'r3', see: 'your-turn-why' },
    ],
  };
})();
