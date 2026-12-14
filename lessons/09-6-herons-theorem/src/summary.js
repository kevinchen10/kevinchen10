// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's 17, 10, 9 triangle: side a
// (gold) 17, side b (lavender) 10, side c (periwinkle) 9, then the bars of the s-minus beat: s = 18 (teal) and each side laid
// against it, its white gap left over (1, 8, 9), and the area √(18 · 1 · 8 · 9) = 36. "α" and "s" fly into the formula.
(function () {
  const it = (v) => `<i>${v}</i>`;
  const g = (x) => `<span class="c-gold">${x}</span>`, l = (x) => `<span class="c-lav">${x}</span>`, p = (x) => `<span class="c-peri">${x}</span>`, t = (x) => `<span class="c-teal">${x}</span>`;
  const s = t(it('s')), a = g(it('a')), b = l(it('b')), c = p(it('c'));
  const nw = (x) => `<span style="white-space:nowrap">${x}</span>`; // a short formula never breaks across lines
  const root = (x) => `√<span style="border-top:1.5px solid #FFFFFF;padding:0 .08em 0 .04em">${x}</span>`;
  // the triangle, 16 px to a unit: base a = 17 from L to R, b = 10 from R to T, c = 9 from T to L
  const L = [24, 128], R = [296, 128], T = [151.1, 60.2];
  // the bars, 13 px to a unit, from x0; s reaches xs
  const x0 = 50, u = 13, xs = x0 + 18 * u, rows = { s: 178, a: 204, b: 228, c: 252 };
  const COL = { s: '#5CD0B3', a: '#F0AC5F', b: '#C08CE8', c: '#8C93F5' }, LEN = { a: 17, b: 10, c: 9 }, GAP = { a: 1, b: 8, c: 9 };
  const bar = (k) => `<path data-a="bars" pathLength="1" d="M${x0} ${rows[k]} H${x0 + LEN[k] * u}" stroke="${COL[k]}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  const gap = (k) => `<path data-a="gaps" d="M${x0 + LEN[k] * u} ${rows[k]} H${xs}" stroke="#FFFFFF" stroke-width="7" fill="none"/>`;
  const num = (k, n) => `<text data-a="${k === 's' ? 'sNum' : 'nums'}" x="${x0 - 10}" y="${rows[k] + 5}" text-anchor="end" fill="#FFFFFF" font-size="14">${n}</text>`;
  const gapL = (k) => `<text data-a="gapL" x="${xs + 12}" y="${rows[k] + 5}" font-size="15" fill="#FFFFFF"><tspan fill="#5CD0B3" font-style="italic">s</tspan> − <tspan fill="${COL[k]}" font-style="italic">${k}</tspan> = ${GAP[k]}</text>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="area"><span class="c-white"><i>α</i></span></span> = ${root(`<span data-fly="s">${s}</span>(${s} − ${a})(${s} − ${b})(${s} − ${c})`)}`,
    keep: [
      `Three sides settle a triangle’s area: triangles with the same three sides are congruent (S.S.S.), so their areas are equal. The Bermuda Triangle’s sides, 1,000, 1,000 and 1,100 miles, give about 460,000 square miles with no altitude.`,
      `The semiperimeter ${s} is half the perimeter. For sides ${g('17')}, ${l('10')} and ${p('9')}: ${nw(`${s} = 18`)}, the gaps ${nw(`${s} − ${a}`)}, ${nw(`${s} − ${b}`)}, ${nw(`${s} − ${c}`)} are 1, 8 and 9, and the area is ${nw(`${root('18 · 1 · 8 · 9')} = 36`)}.`,
      `A real triangle never has a negative gap, by the Triangle Inequality. Sides 4, 4, 10 give a gap of −1 and ${nw('√−225')}, so no such triangle exists; 4, 10, 10 builds, with area ${nw('√384')}, about 19.6.`,
      `An equilateral triangle with side ${a} has ${nw(`${s} = 3${a}/2`)} and every gap ${nw(`${a}/2`)}, so its area is ${nw(`(${a}²/4)√3`)}. With side 12 that is ${nw('36√3')}, about 62.4.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="fill" d="M${L} L${R} L${T} Z" fill="#FFFFFF" fill-opacity="0.08"/>
        <path data-a="a" pathLength="1" d="M${L} L${R}" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="b" pathLength="1" d="M${R} L${T}" stroke="#C08CE8" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="c" pathLength="1" d="M${T} L${L}" stroke="#8C93F5" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="aL" x="160" y="151" text-anchor="middle" font-size="15" fill="#F0AC5F"><tspan font-style="italic">a</tspan> = 17</text>
        <text data-a="bL" x="236" y="86" font-size="15" fill="#C08CE8"><tspan font-style="italic">b</tspan> = 10</text>
        <text data-a="cL" x="76" y="86" text-anchor="end" font-size="15" fill="#8C93F5"><tspan font-style="italic">c</tspan> = 9</text>
        <path data-a="sBar" pathLength="1" d="M${x0} ${rows.s} H${xs}" stroke="#5CD0B3" stroke-width="7" stroke-linecap="round" fill="none"/>
        ${num('s', 18)}
        <text data-a="sL" x="${xs + 12}" y="${rows.s + 5}" font-size="15" fill="#5CD0B3"><tspan data-fly-src="s" font-style="italic">s</tspan> = 18</text>
        <path data-a="guide" d="M${xs} ${rows.s - 8} V${rows.c + 8}" stroke="#5CD0B3" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
        ${gap('a')}${gap('b')}${gap('c')}${bar('a')}${bar('b')}${bar('c')}
        ${num('a', 17)}${num('b', 10)}${num('c', 9)}
        ${gapL('a')}${gapL('b')}${gapL('c')}
        <text data-a="area" x="388" y="78" text-anchor="middle" font-size="18" fill="#FFFFFF"><tspan data-fly-src="area" font-style="italic">α</tspan> = √(18 · 1 · 8 · 9)</text>
        <text data-a="area36" x="388" y="108" text-anchor="middle" font-size="18" fill="#FFFFFF">= √1,296 = 36</text>`,
      steps: [['a', 'draw', 0, 450], ['aL', 'fade', 300, 250], ['b', 'draw', 420, 380], ['bL', 'fade', 650, 250], ['c', 'draw', 780, 360],
        ['cL', 'fade', 1000, 250], ['fill', 'fade', 1100, 300], ['sBar', 'draw', 1250, 420], ['sNum', 'fade', 1250, 250], ['sL', 'fade', 1500, 250],
        ['guide', 'fade', 1600, 200], ['bars', 'draw', 1650, 380], ['nums', 'fade', 1650, 250], ['gaps', 'fade', 1950, 250], ['gapL', 'fade', 2100, 300],
        ['area', 'fade', 2350, 300], ['area36', 'fade', 2550, 300]],
      end: 2900,
    },
    parts: [
      { title: 'Three sides, no altitude', beat: 'bermuda', still: 'sides' },
      { title: 'Same three sides, same area', beat: 'sss-guess' },
      { title: 'Half the perimeter and the gaps', beat: 'heron', still: 's-minus' },
      { title: 'Heron’s Theorem: area 36', beat: 'theorem', still: 'example-guess' },
      { title: 'Why it works: two right triangles', beat: 'proof-need', still: 'proof-end' },
      { title: 'Your turn: 4, 10, 10', beat: 'your-turn', still: 'your-turn-fix' },
      { title: 'The equilateral triangle', beat: 'equilateral', still: 'equi-card' },
      { title: 'Four sides, then Bermuda’s area', beat: 'four-sides', still: 'resolve' },
    ],
    guesses: [
      { beat: 'size-guess', q: 'Area of the Bermuda Triangle', opts: { n3100: 'About 3,100 sq mi', n460k: 'About 460,000 sq mi', n1100k: 'About 1,100,000 sq mi' }, right: 'n460k', see: 'resolve' },
      { beat: 'sss-guess', q: 'Same three sides, different areas?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
      { beat: 'example-guess', q: 'Area of the 17, 10, 9 triangle', opts: { n18: '18', n36: '36', n1296: '1,296' }, right: 'n36' },
      { beat: 'your-turn', q: 'Your turn: the isosceles triangle’s sides', opts: { t4410: '4, 4, 10', t41010: '4, 10, 10', either: 'Either one' }, right: 't41010', see: 'your-turn-why' },
      { beat: 'four-sides', q: 'Area from a quadrilateral’s four sides?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
    ],
  };
})();
