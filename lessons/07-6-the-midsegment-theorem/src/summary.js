// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's △PQR, in its colors:
// the sides white, M and N the midpoints of PQ and PR (single and double ticks), the midsegment MN gold and the third
// side QR pink; dashed gray lines beyond MN and QR never meet (parallel, as in the drag beat), and two gold copies of MN
// slide down and fill QR end to end (half as long, as in the guess beat). "MN ∥ QR" and "MN = ½ QR" fly into the key.
(function () {
  const f = (n) => +n.toFixed(1);
  const gold = '#F0AC5F', pink = '#EE8FC6', gray = '#888888', white = '#FFFFFF';
  const P = (p) => `${f(p[0])} ${f(p[1])}`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  // the lesson's △PQR: P(−1.2, 3.2), Q(−3.6, −1.8), R(3.6, −1.8); M and N the midpoints of PQ and PR; 40 px to a unit
  const k = 40;
  const Wp = (x, y) => [235 + k * x, 150 - k * y];
  const Pp = Wp(-1.2, 3.2), Q = Wp(-3.6, -1.8), R = Wp(3.6, -1.8), M = lerp(Pp, Q, 0.5), N = lerp(Pp, R, 0.5), H = lerp(Q, R, 0.5);
  // an arrowhead pointing from a to b, at the fraction t of the way
  const arrow = (a, b, t, s = 7) => {
    const [ux, uy] = unit(a, b), m = lerp(a, b, t);
    return `M${P([m[0] - ux * s - uy * s * 0.7, m[1] - uy * s + ux * s * 0.7])} L${P(m)} L${P([m[0] - ux * s + uy * s * 0.7, m[1] - uy * s - ux * s * 0.7])}`;
  };
  // n tick marks across ab at the fraction t
  const ticks = (a, b, t, n, len = 6, gap = 4) => {
    const [ux, uy] = unit(a, b), m = lerp(a, b, t);
    const offs = n === 1 ? [0] : [-gap / 2, gap / 2];
    return offs.map((o) => { const c = [m[0] + ux * o, m[1] + uy * o]; return `M${P([c[0] - uy * len, c[1] + ux * len])} L${P([c[0] + uy * len, c[1] - ux * len])}`; }).join(' ');
  };
  const line = (name, d, color, w = 2.5) => `<path data-a="${name}" pathLength="1" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const mark = (name, d, color, w = 2) => `<path data-a="${name}" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const name = (a, s, p, dx, dy) => `<text data-a="${a}" x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="middle" fill="${white}" style="font-size:15px">${s}</text>`;
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const nb = (s) => s.replace(/ /g, ' '); // an equation never breaks across lines
  const half = `<span class="s-frac"><span>1</span><span>2</span></span>`;
  // a copy of MN, drawn where it lands under QR (y = 236), with short end bars; it starts on top of MN
  const yc = 236, len = N[0] - M[0];
  const copy = (x0) => `<g data-a="copyIn"><g data-a="copy" data-from="${f(M[0] - x0)} ${f(M[1] - yc)}" data-to="0 0"><path d="M${f(x0)} ${yc - 5} V${yc + 5} M${f(x0)} ${yc} H${f(x0 + len)} M${f(x0 + len)} ${yc - 5} V${yc + 5}" stroke="${gold}" stroke-width="3" stroke-linecap="round" fill="none"/></g></g>`;

  window.LESSON_SUMMARY = {
    key: `<span data-fly="par">${c('gold', 'MN')}${nb(' ∥ ')}${c('pink', 'QR')}</span> and <span data-fly="half">${c('gold', 'MN')} = ${half} ${c('pink', 'QR')}</span>`,
    keep: [
      `A midsegment joins the midpoints of two sides of a triangle, like ${c('gold', 'MN')} in △PQR. Every triangle has three of them.`,
      `The Midsegment Theorem: a midsegment is parallel to the third side and half as long. Extending ${c('gold', 'MN')} past N to F, with NF = MN, gives ${nb('△PMN ≅ △RFN')} by S.A.S., and then QRFM is a parallelogram.`,
      `In △TYE the side is twice the midsegment: ${c('pink', nb('x + 40'))}${nb(' = 2(')}${c('gold', nb('3x + 35'))}) gives ${nb('x = −6')}, so ${c('pink', nb('TY = 34'))} and ${c('gold', nb('LR = 17'))}.`,
      `Join the midpoints of any quadrilateral’s sides in order and you always get a parallelogram. And a mirror ${c('gold', 'half your height')} shows all of you, at any distance: it is a midsegment of △ECD.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${mark('ext', `M20 ${f(M[1])} H450 M20 ${f(Q[1])} H450`, gray, 1.5).replace('fill="none"', 'fill="none" stroke-dasharray="6 5"')}
        ${line('tri', `M${P(Pp)} L${P(Q)} L${P(R)} Z`, white)}
        ${name('names', 'P', Pp, 0, -8)}${name('names', 'Q', Q, -16, 21)}${name('names', 'R', R, 16, 21)}
        ${mark('ticks', ticks(Pp, M, 0.5, 1) + ' ' + ticks(M, Q, 0.5, 1) + ' ' + ticks(Pp, N, 0.5, 2) + ' ' + ticks(N, R, 0.5, 2), white)}
        ${line('qr', `M${P(Q)} L${P(R)}`, pink, 3)}
        ${line('mn', `M${P(M)} L${P(N)}`, gold, 3.5)}
        <g data-a="mnPts"><circle cx="${f(M[0])}" cy="${f(M[1])}" r="4.5" fill="${white}"/><circle cx="${f(N[0])}" cy="${f(N[1])}" r="4.5" fill="${white}"/></g>
        ${name('mnNames', 'M', M, -16, -6)}${name('mnNames', 'N', N, 16, -6)}
        ${mark('arrows', arrow(M, N, 0.62) + ' ' + arrow(Q, R, 0.62), white, 2)}
        ${copy(Q[0])}${copy(H[0])}
        <text data-a="parL" x="120" y="286" text-anchor="middle" fill="${white}"><tspan data-fly-src="par"><tspan fill="${gold}">MN</tspan> ∥ <tspan fill="${pink}">QR</tspan></tspan></text>
        <text data-a="halfL" x="345" y="286" text-anchor="middle" fill="${white}"><tspan data-fly-src="half"><tspan fill="${gold}">MN</tspan> = ½ <tspan fill="${pink}">QR</tspan></tspan></text>`,
      steps: [['tri', 'draw', 0, 800], ['names', 'fade', 450, 300], ['ticks', 'pop', 700, 260], ['mnPts', 'pop', 850, 260], ['mnNames', 'fade', 900, 300],
        ['mn', 'draw', 1050, 450], ['qr', 'draw', 1300, 450], ['ext', 'fade', 1700, 350], ['arrows', 'pop', 1800, 260], ['parL', 'fade', 1900, 300],
        ['copyIn', 'fade', 2050, 150], ['copy', 'move', 2050, 650], ['halfL', 'fade', 2550, 300]],
      end: 2900,
    },
    parts: [
      { title: 'How tall a mirror?', beat: 'mirror', still: 'triangle-ecd' },
      { title: 'Midsegments of △PQR', beat: 'define', still: 'how-many' },
      { title: 'Half as long, and parallel', beat: 'mid-guess', still: 'mid-drag' },
      { title: 'Why: parallelogram QRFM', beat: 'proof-need', still: 'half' },
      { title: 'Your turn: solve for x', beat: 'your-turn', still: 'your-turn-x' },
      { title: 'Midpoints of any quadrilateral', beat: 'any-quad', still: 'varignon-end' },
      { title: 'Back to the mirror', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'How tall the mirror must be', opts: { tall: 'As tall as you are', half: 'Half your height', dep: 'It depends on how far away you stand' }, right: 'half', see: 'resolve' },
      { beat: 'how-many', q: 'Midsegments in one triangle', opts: { n1: '1', n2: '2', n3: '3', n6: '6' }, right: 'n3' },
      { beat: 'mid-guess', q: 'MN compared with QR', opts: { eq: 'MN = QR', half: 'MN = ½ QR', none: 'No fixed relation' }, right: 'half' },
      { beat: 'your-turn', q: 'Your turn: x in △TYE', opts: { m6: '−6', p25: '2.5', p45: '45' }, right: 'm6', see: 'your-turn-solve' },
      { beat: 'varignon-guess', q: 'What GHJK always is', opts: { para: 'Always a parallelogram', rect: 'Always a rectangle', dep: 'It depends on WXYZ' }, right: 'para', see: 'varignon-why' },
    ],
  };
})();
