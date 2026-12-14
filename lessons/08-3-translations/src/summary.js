// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's two-mirror figure, in its
// colors: the parallel mirrors ℓ₁ (lavender) and ℓ₂ (periwinkle), △ABC white; reflected through ℓ₁ it gives the gold △DEF,
// and △DEF through ℓ₂ gives the pink △GHI. The teal bracket is the gap d; a gray tracing of △ABC then slides, unturned,
// along the pink tracks onto △GHI, and the slide is labeled AG = 2d. "AG" and "d" fly into the key.
(function () {
  const lav = '#C08CE8', peri = '#8C93F5', gold = '#F0AC5F', pink = '#EE8FC6', teal = '#5CD0B3', gray = '#888888', white = '#FFFFFF';
  const f = (n) => +n.toFixed(1);
  // ℓ₁ at x = 0, ℓ₂ at x = 5 (d = 5); A(−3.5, 1.6), B(−1.2, 0.4), C(−2.8, −1.4), the lesson's triangle; 32 px to a unit
  // across and 40 up, so the figure fills the frame
  const Wp = (x, y) => [40 + 32 * (x + 3.5), 160 - 40 * y];
  const tri = { A: [-3.5, 1.6], B: [-1.2, 0.4], C: [-2.8, -1.4] };
  const flip = (p, m) => [2 * m - p[0], p[1]];
  const D = flip(tri.A, 0), E = flip(tri.B, 0), F = flip(tri.C, 0), G = flip(D, 5), H = flip(E, 5), I = flip(F, 5);
  const P = { A: Wp(...tri.A), B: Wp(...tri.B), C: Wp(...tri.C), D: Wp(...D), E: Wp(...E), F: Wp(...F), G: Wp(...G), H: Wp(...H), I: Wp(...I) };
  const L1 = Wp(0, 0)[0], L2 = Wp(5, 0)[0];
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  const triPath = (a, b, c) => `M${pt(P[a])} L${pt(P[b])} L${pt(P[c])} Z`;
  const dots = (name, ks, color) => ks.map((k) => `<circle data-a="${name}" cx="${f(P[k][0])}" cy="${f(P[k][1])}" r="4.5" fill="${color}"/>`).join('');
  // vertex names, placed off each corner as the lesson places them
  const off = { A: [-8, -10, 'end'], B: [9, -8, 'start'], C: [-4, 24, 'middle'], D: [6, -10, 'start'], E: [-9, -8, 'end'], F: [4, 24, 'middle'], G: [6, -10, 'start'], H: [9, -8, 'start'], I: [-4, 24, 'middle'] };
  const names = (name, ks) => ks.map((k) => `<text data-a="${name}" x="${f(P[k][0] + off[k][0])}" y="${f(P[k][1] + off[k][1])}" text-anchor="${off[k][2]}" fill="${white}" style="font-size:15px">${k}</text>`).join('');
  // a mirror: the line with arrowheads at both ends and a matching arrow mark halfway, which says the two are parallel
  const mirror = (x) => `M${x} 54 V250`;
  const heads = (x) => `M${x - 6} 62 L${x} 52 L${x + 6} 62 M${x - 6} 242 L${x} 252 L${x + 6} 242 M${x - 6} 158 L${x} 148 L${x + 6} 158`;
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const l1 = c('lav', '<i>ℓ</i><sub>1</sub>'), l2 = c('peri', '<i>ℓ</i><sub>2</sub>');
  const ag = c('pink', 'AG'), dd = c('teal', '<i>d</i>');
  const ty = f(P.A[1]), arrowY = 274;
  window.LESSON_SUMMARY = {
    key: `Reflect through ${l1}, then ${l2} <span style="white-space:nowrap">(${l1} ∥ ${l2}):</span><br>a slide of <span data-fly="ag">${ag}</span> = 2<span data-fly="d">${dd}</span>`,
    keep: [
      `A translation slides a figure without turning it. It is two reflections in a row through parallel lines: △ABC through ${l1} gives the flipped ${c('gold', '△DEF')}, and △DEF through ${l2} gives ${c('pink', '△GHI')}, facing the original way again.`,
      `Every point slides the same distance along parallel tracks, ${c('pink', 'AG = BH = CI')}. That distance, the ${c('pink', 'magnitude')}, is always twice the gap ${dd} between the mirrors: the pieces <i>s</i> and ${dd} − <i>s</i> each appear twice, and <i>s</i> cancels.`,
      `The order matters: through ${l2} first and then ${l1}, the figure slides 2${dd} the other way. Each reflection keeps distances, so every translation is an isometry.`,
      `In the barber shop’s facing mirrors, 4 apart, the odd images 1 and 3 are ${c('gold', 'reflection images')} that face the man; the even images 2 and 4 are ${c('pink', 'translation images')}, each slid 8 farther.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="tracks" d="M${pt(P.A)} L${pt(P.G)} M${pt(P.B)} L${pt(P.H)} M${pt(P.C)} L${pt(P.I)}" stroke="${pink}" stroke-width="1.5" stroke-dasharray="6 5" stroke-opacity="0.75" fill="none"/>
        <path data-a="mirror" pathLength="1" d="${mirror(L1)}" stroke="${lav}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="mirror" pathLength="1" d="${mirror(L2)}" stroke="${peri}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="heads" d="${heads(L1)}" stroke="${lav}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="heads" d="${heads(L2)}" stroke="${peri}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="ellL" x="${L1 - 10}" y="72" text-anchor="end" fill="${lav}" style="font-size:17px"><tspan font-style="italic">ℓ</tspan><tspan dy="4" style="font-size:12px">1</tspan></text>
        <text data-a="ellL" x="${L2 + 10}" y="72" text-anchor="start" fill="${peri}" style="font-size:17px"><tspan font-style="italic">ℓ</tspan><tspan dy="4" style="font-size:12px">2</tspan></text>
        <path data-a="gap" pathLength="1" d="M${L1} 42 V28 M${L1} 35 H${L2} M${L2} 42 V28" stroke="${teal}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <text data-a="gapL" x="${(L1 + L2) / 2}" y="24" text-anchor="middle" fill="${teal}" font-style="italic" style="font-size:18px"><tspan data-fly-src="d">d</tspan></text>
        <g data-a="ghost" data-from="${pt(P.A)}" data-to="${pt(P.G)}" data-rot="0" style="opacity:0"><path d="M0 0 L${f(P.B[0] - P.A[0])} ${f(P.B[1] - P.A[1])} L${f(P.C[0] - P.A[0])} ${f(P.C[1] - P.A[1])} Z" stroke="${gray}" stroke-width="2" stroke-dasharray="5 4" fill="${white}" fill-opacity="0.07"/></g>
        <path data-a="abc" pathLength="1" d="${triPath('A', 'B', 'C')}" stroke="${white}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="def" pathLength="1" d="${triPath('D', 'E', 'F')}" stroke="${gold}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="ghi" pathLength="1" d="${triPath('G', 'H', 'I')}" stroke="${pink}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        ${dots('ptsABC', ['A', 'B', 'C'], white)}${dots('ptsDEF', ['D', 'E', 'F'], gold)}${dots('ptsGHI', ['G', 'H', 'I'], pink)}
        ${names('namesABC', ['A', 'B', 'C'])}${names('namesDEF', ['D', 'E', 'F'])}${names('namesGHI', ['G', 'H', 'I'])}
        <path data-a="slide" pathLength="1" d="M${f(P.A[0])} ${arrowY} H${f(P.G[0])}" stroke="${pink}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="slideEnds" d="M${f(P.G[0]) - 10} ${arrowY - 7} L${f(P.G[0])} ${arrowY} L${f(P.G[0]) - 10} ${arrowY + 7} M${f(P.A[0])} ${arrowY - 7} V${arrowY + 7}" stroke="${pink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="slideL" x="${f((P.A[0] + P.G[0]) / 2)}" y="${arrowY + 22}" text-anchor="middle" fill="${pink}" style="font-size:17px"><tspan data-fly-src="ag">AG</tspan> = 2<tspan fill="${teal}" font-style="italic">d</tspan></text>`,
      steps: [['mirror', 'draw', 0, 550], ['heads', 'fade', 400, 250], ['ellL', 'fade', 450, 300],
        ['abc', 'draw', 350, 450], ['ptsABC', 'pop', 350, 300], ['namesABC', 'fade', 550, 300],
        ['def', 'draw', 800, 450], ['ptsDEF', 'pop', 800, 300], ['namesDEF', 'fade', 1000, 300],
        ['ghi', 'draw', 1250, 450], ['ptsGHI', 'pop', 1250, 300], ['namesGHI', 'fade', 1450, 300],
        ['gap', 'draw', 1600, 400], ['gapL', 'fade', 1850, 300],
        ['ghost', 'move', 1750, 900], ['tracks', 'fade', 1950, 500],
        ['slide', 'draw', 2100, 500], ['slideEnds', 'fade', 2450, 250], ['slideL', 'fade', 2450, 350]],
      end: 2900,
    },
    strip: [
      { svg: '<path d="M10 6 V36 M10 6 L24 12 L10 18 M52 6 V36 M52 6 L38 12 L52 18"/><path d="M31 3 V39" stroke-dasharray="3 3" stroke-width="1.5"/>', value: '1, 3, …', label: 'reflections: a reflection image', beat: 'three' },
      { svg: '<path d="M8 4 V30 M8 4 L22 10 L8 16 M40 4 V30 M40 4 L54 10 L40 16 M12 38 H50 M45 34 L50 38 L45 42"/>', value: '2, 4, …', label: 'reflections: a translation image', beat: 'four' },
    ],
    parts: [
      { title: 'Images in facing mirrors', beat: 'barber', still: 'images' },
      { title: 'A tracing slides onto image 2', beat: 'tracing', still: 'slide-1' },
      { title: 'Two reflections, parallel mirrors', beat: 'two-mirrors', still: 'triangles' },
      { title: 'Parallel tracks, one magnitude', beat: 'tracks', still: 'magnitude' },
      { title: 'The slide is twice the gap', beat: 'guess-2d', still: 'drag' },
      { title: 'Why AG = 2d', beat: 'why-need', still: 'two-d' },
      { title: 'Swap the order of the mirrors', beat: 'order', still: 'order-why' },
      { title: 'Odd and even images', beat: 'three', still: 'resolve' },
    ],
    guesses: [
      { beat: 'same-way', q: 'Which image faces the same way as the man?', opts: { im1: 'image 1', im2: 'image 2', im3: 'image 3' }, right: 'im2' },
      { beat: 'tracks', q: 'How are the tracks AG, BH, CI related?', opts: { 'par-eq': 'Parallel and equally long', meet: 'They meet at one point', 'par-diff': 'Parallel, of different lengths' }, right: 'par-eq' },
      { beat: 'guess-2d', q: 'The slide AG, compared with the gap d', opts: { d: 'AG = d', '2d': 'AG = 2d', dep: 'It depends where △ABC is' }, right: '2d', see: 'two-d' },
      { beat: 'order', q: 'Through ℓ₂, then ℓ₁: where does it land?', opts: { same: 'On △GHI again', left: '2d to the left of △ABC', back: 'Back where it started' }, right: 'left', see: 'order-why' },
      { beat: 'three', q: 'What kind of image is image 3?', opts: { refl: 'A reflection image of the man', trans: 'A translation image of the man', neither: 'Neither one' }, right: 'refl' },
    ],
  };
})();
