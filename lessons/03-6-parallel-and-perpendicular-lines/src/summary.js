// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's cube, sorted against edge
// DL: first the whole cube in thin gray (hidden edges dashed), then DL drawn thick and white, then the three edges parallel
// to it (periwinkle), the four perpendicular to it with their right-angle marks at D and L (gold), and last the four that
// are neither (pink), each group counted in the legend at the right. The ∥ and ⊥ of the legend fly into the two statements.
(function () {
  // front face D K T L (a square, 150 px), back face B R S E (offset back and up); B is the hidden corner
  const V = { D: [70, 262], K: [220, 262], T: [220, 112], L: [70, 112] };
  const back = [75, -55];
  for (const [f, b] of [['D', 'B'], ['K', 'R'], ['T', 'S'], ['L', 'E']]) V[b] = [V[f][0] + back[0], V[f][1] + back[1]];
  const seg = (e) => `M${V[e[0]]} L${V[e[1]]}`;
  const segs = (list) => list.map(seg).join(' ');
  const HID = ['DB', 'BR', 'BE'];
  const ALL = ['DK', 'KT', 'TL', 'LD', 'LE', 'ES', 'ST', 'KR', 'RS', 'DB', 'BR', 'BE'];
  const PERI = '#8C93F5', GOLD = '#F0AC5F', PINK = '#EE8FC6', GRAY = '#888888', WHITE = '#FFFFFF';
  const edges = (a, list, color, w = 3) => `<path data-a="${a}" pathLength="1" d="${segs(list)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const hidden = (a, list, color, w = 3) => `<path data-a="${a}" d="${segs(list)}" stroke="${color}" stroke-width="${w}" stroke-dasharray="7 6" fill="none"/>`;
  // corner letters, placed as the lesson places them
  const AT = { D: [-14, 18], K: [12, 20], T: [14, 18], L: [-16, -4], B: [14, 18], R: [16, 6], S: [12, -8], E: [0, -12] };
  const names = Object.keys(AT).map((n) => `<text x="${V[n][0] + AT[n][0]}" y="${V[n][1] + AT[n][1]}" text-anchor="middle" fill="${WHITE}" font-style="italic" style="font-size:17px">${n}</text>`).join('');
  // right-angle marks: in the front face (larger) and in the left face (smaller, slanting back), at D and at L
  const u = [0.806, -0.591], s = 11;
  const along = (p, k) => [+(p[0] + u[0] * k).toFixed(1), +(p[1] + u[1] * k).toFixed(1)];
  const D = V.D, L = V.L;
  const marks = `M${D[0]} ${D[1] - 18} H${D[0] + 18} V${D[1]} M${L[0]} ${L[1] + 18} H${L[0] + 18} V${L[1]}`
    + ` M${D[0]} ${D[1] - s} L${along([D[0], D[1] - s], s)} L${along(D, s)} M${L[0]} ${L[1] + s} L${along([L[0], L[1] + s], s)} L${along(L, s)}`;
  const legend = (a, y, color, sym, fly, rest) => `<text data-a="${a}" x="352" y="${y}" fill="${color}" style="font-size:19px">${sym ? `<tspan data-fly-src="${fly}">${sym}</tspan> ` : ''}${rest}</text>`;
  const bar = (t) => `<span style="text-decoration:overline"><i>${t}</i></span>`;
  const nw = (t) => `<span style="white-space:nowrap">${t}</span>`;
  const peri = (t) => `<span class="c-peri">${t}</span>`, gold = (t) => `<span class="c-gold">${t}</span>`, pink = (t) => `<span class="c-pink">${t}</span>`;
  const lav = (t) => `<span class="c-lav">${t}</span>`;
  window.LESSON_SUMMARY = {
    key: `${nw(`${bar('DL')} <span data-fly="par">${peri('∥')}</span> ${peri(bar('KT'))}`)}&ensp;<span class="c-gray">${nw('one plane, never meet')}</span><br>`
      + `${nw(`${bar('DL')} <span data-fly="perp">${gold('⊥')}</span> ${gold(bar('DK'))}`)}&ensp;<span class="c-gray">${nw('they meet in a right angle')}</span>`,
    keep: [
      `Two lines are ${peri('parallel')} when they lie in one plane and never meet. Three edges of the cube are parallel to DL: ${peri('KT')}, ${peri('EB')} and ${peri('RS')}.`,
      `Two lines are ${gold('perpendicular')} when they form a right angle, so they must meet. Four edges are perpendicular to DL: ${gold('DK')} and ${gold('DB')} at corner D, ${gold('TL')} and ${gold('LE')} at corner L.`,
      `If two lines are perpendicular, all four angles are right (the Four Right Angles Theorem): ${lav('∠AOD')} and ${lav('∠BOC')} each form a linear pair with ${gold('∠AOC')}, and ${gold('∠DOB')} is its vertical angle. Any two right angles are equal (the Equal Right Angles Theorem).`,
      `In space, lines can miss each other and still not be parallel. DL and ${pink('KR')} never meet, but the only plane through D, L and K is the front face, and R is behind it, so no plane holds both.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="skel" pathLength="1" d="${segs(ALL.filter((e) => !HID.includes(e) && e !== 'LD'))}" stroke="${GRAY}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        ${hidden('skelH', HID, GRAY, 1.5)}
        <g data-a="names">${names}</g>
        ${edges('dl', ['LD'], WHITE, 4.5)}
        ${edges('par', ['KT', 'RS'], PERI)}${hidden('parH', ['BE'], PERI)}
        ${legend('parL', 112, PERI, '∥', 'par', 'DL: 3 edges')}
        ${edges('perp', ['DK', 'TL', 'LE'], GOLD)}${hidden('perpH', ['DB'], GOLD)}
        <path data-a="sq" d="${marks}" stroke="${GOLD}" stroke-width="1.5" fill="none"/>
        ${legend('perpL', 160, GOLD, '⊥', 'perp', 'DL: 4 edges')}
        ${edges('nei', ['ES', 'ST', 'KR'], PINK)}${hidden('neiH', ['BR'], PINK)}
        ${legend('neiL', 208, PINK, '', '', 'neither: 4 edges')}`,
      steps: [['skel', 'draw', 0, 600], ['skelH', 'fade', 250, 350], ['names', 'fade', 400, 400],
        ['dl', 'draw', 750, 450],
        ['par', 'draw', 1150, 450], ['parH', 'fade', 1200, 400], ['parL', 'fade', 1450, 300],
        ['perp', 'draw', 1750, 450], ['perpH', 'fade', 1800, 400], ['sq', 'fade', 2000, 300], ['perpL', 'fade', 2050, 300],
        ['nei', 'draw', 2350, 400], ['neiH', 'fade', 2400, 350], ['neiL', 'fade', 2600, 300]],
      end: 2900,
    },
    strip: [
      { svg: `<path d="M20 4 V38"/><path d="M42 4 V38" stroke="${PERI}"/>`, value: '3 edges', label: 'parallel to DL', beat: 'parallel-count' },
      { svg: `<path d="M16 4 V38"/><path d="M16 38 H56" stroke="${GOLD}"/><path d="M16 29 H25 V38" stroke="${GOLD}" stroke-width="1.5"/>`, value: '4 edges', label: 'perpendicular to DL', beat: 'perp-edges' },
      { svg: `<path d="M14 4 V38"/><path d="M28 34 L56 12" stroke="${PINK}"/>`, value: '4 edges', label: 'neither', beat: 'your-turn' },
    ],
    parts: [
      { title: 'An impossible cube', beat: 'cube' },
      { title: 'Parallel: one plane, never meet', beat: 'never-meet', still: 'parallel-symbol' },
      { title: 'Perpendicular: a right angle', beat: 'meet', still: 'perpendicular' },
      { title: 'Why all four angles are right', beat: 'cross-lines', still: 'four-theorem' },
      { title: 'Any two right angles are equal', beat: 'equal-right' },
      { title: 'Sorting the cube’s edges', beat: 'parallel-count', still: 'sorted' },
      { title: 'Your turn: neither', beat: 'your-turn' },
      { title: 'The crate is real', beat: 'one-plank', still: 'resolve' },
    ],
    guesses: [
      { beat: 'which', q: 'The cube that can’t be real', opts: { c1: 'cube 1', c2: 'cube 2', c3: 'cube 3' }, right: 'c3', see: 'mixed' },
      { beat: 'build', q: 'Could a real crate look like this?', opts: { yes: 'Yes', no: 'No' }, right: 'yes', see: 'resolve' },
      { beat: 'four-right', q: 'AB ⊥ CD: how many right angles?', opts: { n1: '1', n2: '2', n4: '4' }, right: 'n4', see: 'four-linear' },
      { beat: 'parallel-count', q: 'Edges parallel to DL', opts: { n1: '1', n2: '2', n3: '3', n4: '4' }, right: 'n3' },
      { beat: 'your-turn', q: 'Your turn: edges neither ∥ nor ⊥ to DL', opts: { n0: '0', n2: '2', n4: '4', n6: '6' }, right: 'n4', see: 'no-plane' },
    ],
  };
})();
