// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the looking glass of the opening:
// isosceles △DEF (equal sides ED and EF gold, one tick each) stands before the glass, its image behind it reads F, E, D
// (dashed gray), and a copy of the image slides back across so that its ∠F (teal) lands on ∠D; then both base angles turn
// teal. "ED = EF" and "∡D = ∡F" fly into the statement.
(function () {
  // △DEF left of the glass (x = 235), its image on the right: x' = 470 − x
  const D = [40, 228], E = [115, 58], F = [190, 228], M = 235;
  const m = (p) => [2 * M - p[0], p[1]];
  const D2 = m(D), E2 = m(E), F2 = m(F);
  const P = (p) => `${p[0]} ${p[1]}`;
  // one tick across the middle of a side
  const tick = (p, q, h = 7) => {
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const nx = -(q[1] - p[1]) / L * h, ny = (q[0] - p[0]) / L * h;
    return `M${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} L${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)}`;
  };
  // a base-angle arc of radius r at v, from the base ray (toward b) up to the side ray (toward t)
  const arc = (v, b, t, r = 22) => {
    const u = (p) => { const L = Math.hypot(p[0] - v[0], p[1] - v[1]); return [v[0] + (p[0] - v[0]) / L * r, v[1] + (p[1] - v[1]) / L * r]; };
    const a = u(b), c = u(t), sweep = b[0] > v[0] ? 0 : 1;
    return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} A${r} ${r} 0 0 ${sweep} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  };
  // the copy, drawn around its own E (local origin), so it can slide from the image's E onto △DEF's E
  const lF = [F2[0] - E2[0], F2[1] - E2[1]], lD = [D2[0] - E2[0], D2[1] - E2[1]];
  const lab = (t, p, o = '') => `<text x="${p[0]}" y="${p[1]}" fill="#FFFFFF" font-style="italic" text-anchor="middle" ${o}>${t}</text>`;
  const side = 'stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"';
  const teal = 'stroke="#5CD0B3" stroke-width="2.5" fill="none"';
  window.LESSON_SUMMARY = {
    key: '<span data-fly="sides"><span class="c-gold"><i>ED</i> = <i>EF</i></span></span> <span class="c-gray">⇔</span> <span data-fly="angles"><span class="c-teal">∡<i>D</i> = ∡<i>F</i></span></span>',
    keep: [
      'If two sides of a triangle are equal, the angles opposite them are equal. In △DEF, <span class="c-gold">ED = EF</span> gives <span class="c-teal">∡D = ∡F</span>.',
      'The proof matches △DEF with its own mirror image △FED: <span class="c-gold">ED = EF</span>, <span class="c-lav">∡E = ∡E</span> and <span class="c-gold">EF = ED</span> make them congruent by S.A.S., so <span class="c-teal">∡D = ∡F</span>.',
      'The converse is true too: if two angles of a triangle are equal, the sides opposite them are equal. So a triangle is equilateral exactly when it is equiangular.',
      'Check which angles face the equal sides. In △PEA with <span class="c-gold">PE = EA</span>, the theorem gives <span class="c-teal">∡P = ∡A</span>, not ∡1 = ∡2 at R.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="base" pathLength="1" d="M${P(D)} L${P(F)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="sides" pathLength="1" d="M${P(E)} L${P(D)}" ${side}/><path data-a="sides" pathLength="1" d="M${P(E)} L${P(F)}" ${side}/>
        <path data-a="ticks" d="${tick(D, E)} ${tick(E, F)}" stroke="#F0AC5F" stroke-width="2.5" fill="none"/>
        <g data-a="lbl">${lab('D', [D[0] - 14, D[1] + 18])}${lab('E', [E[0], E[1] - 12])}${lab('F', [F[0] + 10, F[1] + 18])}</g>
        <text data-a="sidesL" x="${E[0]}" y="266" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="sides"><tspan font-style="italic">ED</tspan> = <tspan font-style="italic">EF</tspan></tspan></text>
        <path data-a="glass" pathLength="1" d="M${M - 5} 240 V30 H${M + 5} V240 Z" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="glass" pathLength="1" d="M${M - 20} 256 L${M} 240 L${M + 20} 256" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <g data-a="img"><path d="M${P(F2)} L${P(E2)} L${P(D2)} Z" stroke="#888888" stroke-width="2" stroke-dasharray="6 4" fill="#888888" fill-opacity="0.12"/>
          <path d="${tick(F2, E2)} ${tick(E2, D2)}" stroke="#888888" stroke-width="2" fill="none"/></g>
        <g data-a="imgL">${lab('F', [F2[0] - 10, F2[1] + 18])}${lab('E', [E2[0], E2[1] - 12])}${lab('D', [D2[0] + 14, D2[1] + 18])}
          <text x="${E2[0]}" y="266" text-anchor="middle" fill="#888888">△<tspan font-style="italic">FED</tspan></text></g>
        <g data-a="copy" data-from="${P(E2)}" data-to="${P(E)}" data-rot="0" data-leave style="opacity:0"><g data-a="copyIn">
          <path d="M${P(lF)} L0 0 L${P(lD)} Z" stroke="#FFFFFF" stroke-width="2" fill="#FFFFFF" fill-opacity="0.08"/>
          <path d="${arc(lF, lD, [0, 0])}" ${teal}/></g></g>
        <path data-a="arcs" d="${arc(D, F, E)} ${arc(F, D, E)} ${arc(F2, D2, E2)}" ${teal}/>
        <text data-a="angL" x="${E[0]}" y="288" text-anchor="middle" fill="#5CD0B3"><tspan data-fly-src="angles">∡<tspan font-style="italic">D</tspan> = ∡<tspan font-style="italic">F</tspan></tspan></text>`,
      steps: [['base', 'draw', 0, 420], ['sides', 'draw', 300, 560], ['ticks', 'pop', 820, 260], ['lbl', 'fade', 820, 320], ['sidesL', 'fade', 1000, 320],
        ['glass', 'draw', 1080, 460], ['img', 'fade', 1420, 420], ['imgL', 'fade', 1560, 320], ['copyIn', 'fade', 1820, 220], ['copy', 'move', 1900, 900],
        ['arcs', 'pop', 2520, 320], ['angL', 'fade', 2600, 320]],
      end: 2950,
    },
    parts: [
      { title: 'A triangle in the looking glass', beat: 'glass', still: 'ask-angles' },
      { title: 'Equal sides face equal angles', beat: 'opposite-recall', still: 'claim' },
      { title: 'Proof: △DEF ≅ △FED', beat: 'given-prove', still: 'proof' },
      { title: 'Equilateral means equiangular', beat: 'corollary-word', still: 'equi-why' },
      { title: 'The converse', beat: 'converse', still: 'converse-asa' },
      { title: 'Your turn: the friend’s claim', beat: 'pea-fig', still: 'your-turn' },
      { title: 'Making ∡1 = ∡2 true', beat: 'fix', still: 'fix-sas' },
    ],
    guesses: [
      { beat: 'iso-mirror', q: 'Mirror image of an isosceles triangle', opts: { same: 'It looks just the same', other: 'It points the other way' }, right: 'same' },
      { beat: 'ask-angles', q: '△DEF fits its reversed image, so…', opts: { df: '∡D = ∡F', de: '∡D = ∡E', nothing: 'Nothing in particular' }, right: 'df' },
      { beat: 'pairs-guess', q: 'Postulate for △DEF ≅ △FED', opts: { sas: 'S.A.S.', asa: 'A.S.A.' }, right: 'sas' },
      { beat: 'equi-guess', q: 'Equilateral △GHI: equiangular too?', opts: { yes: 'Yes, always', no: 'No', sometimes: 'Only sometimes' }, right: 'yes', see: 'equi-why' },
      { beat: 'your-turn', q: 'Friend: ∡1 = ∡2 by the theorem?', opts: { yes: 'Yes', notopp: 'No: ∠1 and ∠2 aren\'t opposite the equal sides', noteq: 'No: PE and EA aren\'t equal' }, right: 'notopp', see: 'your-turn-why' },
    ],
  };
})();
