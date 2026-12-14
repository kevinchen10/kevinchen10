// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero sets the lesson's two kinds of symmetry
// side by side, in its colors: isosceles △ABC (CA = CB teal) with its lavender line of symmetry CM and the gold reflected
// copy landing under it; parallelogram ABCD (white) with its diagonals crossing at O and the pink copy turned 180° about O
// landing on it. "fold" and "turn" fly from the two tags into the key.
(function () {
  const lav = '#C08CE8', gold = '#F0AC5F', pink = '#EE8FC6', teal = '#5CD0B3', gray = '#888888', white = '#FFFFFF';
  const grid = [];
  for (let x = 15; x <= 455; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M15 ${y} H455`);
  // the isosceles triangle: C on the mirror x = 120, M the midpoint of AB
  const tA = [40, 228], tB = [200, 228], tC = [120, 68], tM = [120, 228];
  // the parallelogram: O, where the diagonals cross, is the midpoint of AC and of BD
  const pA = [262, 228], pB = [398, 228], pC = [448, 92], pD = [312, 92], O = [355, 160];
  const P = (p) => `${p[0]} ${p[1]}`;
  const name = (a, s, x, y, color = white) => `<text data-a="${a}" x="${x}" y="${y}" text-anchor="middle" fill="${color}" style="font-size:14px">${s}</text>`;
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const line = c('lav', 'line of symmetry');
  window.LESSON_SUMMARY = {
    key: `<span data-fly="fold">${c('lav', 'Fold')}</span> it or <span data-fly="turn">${c('pink', 'turn')}</span> it: a symmetric figure lands exactly on itself`,
    keep: [
      `<i>Reflection symmetry</i>: folded on a ${line}, the two halves land exactly on each other. Poe’s real face nearly passes; each ${c('gold', 'composite')} face, one half plus its mirror image, passes exactly.`,
      `Isosceles △<i>ABC</i> with ${c('teal', '<i>CA</i> = <i>CB</i>')} has the ${line} ${c('lav', '<i>CM</i>')}. A segment has 2 such lines, an equilateral triangle 3, the slanted parallelogram none.`,
      `<i>Rotation symmetry</i>: a turn short of a full one lands the figure on itself: ${c('pink', '180°')} about <i>O</i> for parallelogram <i>ABCD</i>, ${c('pink', '72°')} for a regular pentagon, ${c('pink', '120°')} for an equilateral triangle.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="mirror" pathLength="1" d="M120 44 V256" stroke="${lav}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="fold" pathLength="1" d="M${P(tB)} L${P(tA)} L${P(tC)} Z" stroke="${gold}" stroke-width="8" stroke-opacity="0.5" stroke-linejoin="round" fill="none"/>
        <path data-a="tri" pathLength="1" d="M${P(tB)} L${P(tA)}" stroke="${white}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="tri" pathLength="1" d="M${P(tA)} L${P(tC)} L${P(tB)}" stroke="${teal}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
        <path data-a="ticks" d="M73.7 146.9 L86.3 153.1 M153.7 153.1 L166.3 146.9" stroke="${white}" stroke-width="1.5" fill="none"/>
        ${name('triN', 'A', 28, 246)}${name('triN', 'B', 212, 246)}${name('triN', 'C', 134, 62)}
        <path data-a="sq" d="M120 220 H128 V228" stroke="${gray}" stroke-width="1.5" fill="none"/>
        <circle data-a="M" cx="${tM[0]}" cy="${tM[1]}" r="4" fill="${white}"/>${name('M', 'M', 108, 246)}
        <text data-a="foldL" x="120" y="284" text-anchor="middle" fill="${lav}" style="font-size:17px"><tspan data-fly-src="fold">fold</tspan> on <tspan font-style="italic">CM</tspan></text>
        <path data-a="par" pathLength="1" d="M${P(pA)} L${P(pB)} L${P(pC)} L${P(pD)} Z" stroke="${white}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        ${name('parN', 'A', 254, 248)}${name('parN', 'B', 406, 248)}${name('parN', 'C', 456, 84)}${name('parN', 'D', 304, 84)}
        <path data-a="diag" d="M${P(pA)} L${P(pC)} M${P(pB)} L${P(pD)}" stroke="${gray}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
        <circle data-a="O" cx="${O[0]}" cy="${O[1]}" r="4" fill="${white}"/>${name('O', 'O', 355, 196)}
        <path data-a="arc" pathLength="1" d="M${O[0] - 22} ${O[1]} A22 22 0 0 1 ${O[0] + 22} ${O[1]}" stroke="${pink}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="arcHead" d="M${O[0] + 16} ${O[1] - 6} L${O[0] + 22} ${O[1] + 1} L${O[0] + 28} ${O[1] - 6}" stroke="${pink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="turned" pathLength="1" d="M${P(pC)} L${P(pD)} L${P(pA)} L${P(pB)} Z" stroke="${pink}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <text data-a="turnL" x="355" y="284" text-anchor="middle" fill="${pink}" style="font-size:17px"><tspan data-fly-src="turn">turn</tspan> 180° about <tspan font-style="italic">O</tspan></text>`,
      steps: [['grid', 'fade', 0, 500], ['tri', 'draw', 150, 600], ['ticks', 'fade', 600, 250], ['triN', 'fade', 650, 300],
        ['mirror', 'draw', 850, 500], ['sq', 'fade', 1150, 200], ['M', 'pop', 1150, 300], ['fold', 'draw', 1250, 650], ['foldL', 'fade', 1600, 300],
        ['par', 'draw', 1700, 600], ['parN', 'fade', 2000, 300], ['diag', 'fade', 2050, 300], ['O', 'pop', 2200, 300],
        ['arc', 'draw', 2300, 450], ['arcHead', 'fade', 2650, 150], ['turned', 'draw', 2400, 500], ['turnL', 'fade', 2600, 300]],
      end: 2950,
    },
    strip: [
      { svg: `<path d="M18 38 L31 6 L44 38 M23.5 26 H38.5"/><path d="M31 1 V42" stroke="${lav}" stroke-width="2"/>`, value: 'A M U', label: 'vertical line', beat: 'letters-sort' },
      { svg: `<path d="M21 5 V37 M21 5 H35 Q44 5 44 13 Q44 21 35 21 H21 M35 21 Q46 21 46 29 Q46 37 35 37 H21"/><path d="M10 21 H54" stroke="${lav}" stroke-width="2"/>`, value: 'B E D', label: 'horizontal line', beat: 'letters-sort' },
      { svg: `<path d="M19 6 H43 L19 36 H43" stroke="${pink}"/><circle cx="31" cy="21" r="2.5" fill="${white}" stroke="none"/>`, value: 'Z N S', label: 'half-turn', beat: 'letters-sort' },
    ],
    parts: [
      { title: 'Is a face its own mirror image?', beat: 'face', still: 'composites' },
      { title: 'Fold it: reflection symmetry', beat: 'coincide', still: 'fold-test' },
      { title: 'The isosceles triangle’s line', beat: 'isosceles', still: 'isosceles-swap' },
      { title: 'A segment and an equilateral triangle', beat: 'segment', still: 'equilateral' },
      { title: 'The parallelogram’s half-turn', beat: 'parallelogram', still: 'half-turn' },
      { title: 'Pentagon turns of 72°', beat: 'pentagon-turn', still: 'pentagon' },
      { title: 'Letters and a kaleidoscope', beat: 'letters', still: 'kaleidoscope-why' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'halves', q: 'Left-half face vs. right-half face', opts: { same: 'The same face', diff: 'Two different faces' }, right: 'diff', see: 'why-differ' },
      { beat: 'isosceles', q: 'Line of symmetry of △ABC', opts: { cm: 'The line straight up through C', bn: 'The line from B across the triangle', top: 'The level line through C' }, right: 'cm', see: 'isosceles-why' },
      { beat: 'segment', q: 'Lines of symmetry of segment AB', opts: { one: '1', two: '2', inf: 'Infinitely many' }, right: 'two' },
      { beat: 'parallelogram', q: 'Line of symmetry of parallelogram ABCD', opts: { diag: 'A diagonal, such as AC', mid: 'Line through the midpoints of AB and CD', none: 'No line at all' }, right: 'none' },
      { beat: 'pentagon-turn', q: 'Smallest turn for a regular pentagon', opts: { a72: '72°', a90: '90°', a108: '108°' }, right: 'a72' },
      { beat: 'kaleidoscope-lines', q: 'Lines of symmetry in the six faces', opts: { two: '2', three: '3', six: '6' }, right: 'three' },
      { beat: 'your-turn', q: 'Your turn: a triangle with rotation symmetry?', opts: { never: 'No, never', equi: 'Yes, an equilateral one', iso: 'Yes, any isosceles one' }, right: 'equi', see: 'your-turn-why' },
    ],
  };
})();
