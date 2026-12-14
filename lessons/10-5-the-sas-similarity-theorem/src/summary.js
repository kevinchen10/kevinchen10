// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's explore, 46 px to a unit:
// △ABC with BA = 2, BC = 3 and the gold 70° at B; then the gray tracks at E, △DEF with the same 70° and ED = 3, EF = 4.5, the two
// equal ratios (1.5), and only then the angles that follow: pink ∡A and ∡D, periwinkle ∡C and ∡F. "△ABC ∼ △DEF" flies into the key.
(function () {
  const U = 46, dir = [Math.cos(70 * Math.PI / 180), -Math.sin(70 * Math.PI / 180)];
  const r2 = (v) => Math.round(v * 100) / 100;
  const at = (p, d, k) => [r2(p[0] + d[0] * k), r2(p[1] + d[1] * k)];
  const B = [30, 222], C = [30 + 3 * U, 222], A = at(B, dir, 2 * U);
  const E = [228, 222], F = [228 + 4.5 * U, 222], D = at(E, dir, 3 * U);
  // the short arc at v from the side toward p to the side toward q
  const arc = (v, p, q, r) => {
    const u = [p[0] - v[0], p[1] - v[1]], w = [q[0] - v[0], q[1] - v[1]], lu = Math.hypot(...u), lw = Math.hypot(...w);
    const s = at(v, [u[0] / lu, u[1] / lu], r), e = at(v, [w[0] / lw, w[1] / lw], r);
    return `M${s} A${r} ${r} 0 0 ${u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0} ${e}`;
  };
  const tri = (p, q, s) => `M${p} L${q} L${s} Z`;
  const arcEl = (a, d, c) => `<path data-a="${a}" d="${d}" stroke="${c}" stroke-width="2.5" fill="none"/>`;
  const ang = (c, v) => `<span class="c-${c}">∡<i>${v}</i></span>`;
  const frac = (t, b) => `<span class="s-frac"><span><i>${t}</i></span><span><i>${b}</i></span></span>`;
  window.LESSON_SUMMARY = {
    key: `<span style="white-space:nowrap">${ang('gold', 'B')} = ${ang('gold', 'E')}</span> and <span style="white-space:nowrap">${frac('ED', 'BA')} = ${frac('EF', 'BC')}</span> <span style="white-space:nowrap">⇒ <span data-fly="sim">△<i>ABC</i> ∼ △<i>DEF</i></span></span>`,
    keep: [
      'One equal angle is enough when the two sides <i>including</i> it are in proportion: <span class="c-gold">∡B = ∡E = 70°</span> and ED/BA = EF/BC = 1.5 make <span style="white-space:nowrap">△ABC ∼ △DEF</span>. Then the other angles match too: <span class="c-pink" style="white-space:nowrap">∡A = ∡D</span> and <span class="c-peri">∡C = ∡F</span>.',
      'It is the S.A.S. Postulate’s twin: two sides and the angle between them. Equal sides give congruent triangles; proportional sides give similar ones.',
      'The proof marks EG = BA on ED and draws <span class="c-lav">GH</span> parallel to DF. The ratios give EH = BC, so <span style="white-space:nowrap">△GEH ≅ △ABC</span> by S.A.S., and <span class="c-pink">∡A = ∡EGH = ∡D</span> finishes it by A.A.',
      'In similar triangles, corresponding altitudes have the same ratio as the sides. In the pinhole camera the image is CD = AB · <span class="c-lav">PY</span>/<span class="c-teal">PX</span>, so it grows as the card nears the candle.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="tracks" d="M${E} L${at(E, dir, 4.6 * U)} M${E} H458" stroke="#555555" stroke-width="1.5" fill="none"/>
        <path data-a="abc" pathLength="1" d="${tri(B, C, A)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <g data-a="abcN" fill="#FFFFFF" font-size="15" text-anchor="middle"><text x="${A[0]}" y="${A[1] - 12}">A</text><text x="${B[0] - 10}" y="${B[1] + 18}">B</text><text x="${C[0] + 10}" y="${C[1] + 18}">C</text></g>
        <g data-a="abcS" fill="#FFFFFF" font-size="13"><text x="${B[0] + 4}" y="180" text-anchor="end">2</text><text x="${(B[0] + C[0]) / 2}" y="${B[1] + 20}" text-anchor="middle">3</text></g>
        ${arcEl('gold', arc(B, C, A, 18), '#F0AC5F')}${arcEl('gold', arc(E, F, D, 18), '#F0AC5F')}
        <text data-a="goldL" x="${B[0] + 22}" y="${B[1] - 8}" font-size="12" fill="#F0AC5F">70°</text>
        <text data-a="goldL" x="${E[0] + 22}" y="${E[1] - 8}" font-size="12" fill="#F0AC5F">70°</text>
        <path data-a="def" pathLength="1" d="${tri(E, F, D)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <g data-a="defN" fill="#FFFFFF" font-size="15" text-anchor="middle"><text x="${D[0] - 12}" y="${D[1] - 6}">D</text><text x="${E[0] - 10}" y="${E[1] + 18}">E</text><text x="${F[0] + 6}" y="${F[1] + 18}">F</text></g>
        <g data-a="defS" fill="#FFFFFF" font-size="13"><text x="${(E[0] + D[0]) / 2 - 12}" y="${(E[1] + D[1]) / 2}" text-anchor="end">3</text><text x="${(E[0] + F[0]) / 2}" y="${E[1] + 20}" text-anchor="middle">4.5</text></g>
        <g data-a="ratio" fill="#FFFFFF" font-size="15" font-style="italic"><text x="22" y="36">ED/BA = 3/2 = 1.5</text><text x="22" y="60">EF/BC = 4.5/3 = 1.5</text></g>
        ${arcEl('pink', arc(A, B, C, 16), '#EE8FC6')}${arcEl('pink', arc(D, E, F, 18), '#EE8FC6')}
        ${arcEl('peri', arc(C, A, B, 22), '#8C93F5')}${arcEl('peri', arc(F, D, E, 26), '#8C93F5')}
        <text data-a="sim" x="${(B[0] + F[0]) / 2}" y="290" text-anchor="middle" font-size="19" fill="#FFFFFF"><tspan data-fly-src="sim">△ABC ∼ △DEF</tspan></text>`,
      steps: [['abc', 'draw', 0, 650], ['abcN', 'fade', 450, 300], ['abcS', 'fade', 600, 300], ['gold', 'pop', 800, 300], ['goldL', 'fade', 900, 250],
        ['tracks', 'fade', 1050, 300], ['def', 'draw', 1200, 750], ['defN', 'fade', 1650, 300], ['defS', 'fade', 1800, 300], ['ratio', 'fade', 2000, 350],
        ['pink', 'pop', 2350, 300], ['peri', 'pop', 2500, 300], ['sim', 'fade', 2650, 300]],
      end: 2950,
    },
    parts: [
      { title: 'A camera made from a box', beat: 'pinhole-box', still: 'upside-down' },
      { title: 'Vertical angles at the pinhole', beat: 'two-triangles', still: 'vertical' },
      { title: 'Equal ratios, equal angles', beat: 'sas-setup', still: 'sas-explore' },
      { title: 'One angle, two sides in proportion', beat: 'including', still: 'theorem' },
      { title: 'A copy of △ABC inside △DEF', beat: 'proof-need', still: 'proof-done' },
      { title: 'Altitudes keep the ratio', beat: 'upright', still: 'alt-theorem' },
      { title: 'Your turn: crossing segments', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Why the image grows', beat: 'card-explore', still: 'resolve' },
    ],
    guesses: [
      { beat: 'move-guess', q: 'Card moves toward the candle: the image…', opts: { grows: 'It grows', shrinks: 'It shrinks', same: 'Same size' }, right: 'grows', see: 'guess-back' },
      { beat: 'proof-idea', q: 'Which line through G copies ∡D?', opts: { par: 'Parallel to DF', gf: 'Segment GF', perp: 'Perpendicular to ED' }, right: 'par' },
      { beat: 'altitude-guess', q: 'How PY compares with PX', opts: { third: 'PY is one third of PX', eq: 'PY = PX', ninth: 'PY is one ninth of PX' }, right: 'third' },
      { beat: 'your-turn', q: 'Your turn: which angle equals ∡T?', opts: { i: '∡I', n: '∡N', u: '∡U' }, right: 'i', see: 'your-turn-why' },
    ],
  };
})();
