// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the first coordinate proof, 50 px to a unit:
// the axes with the origin at A, rectangle ABCD 5 wide and 3 tall, its corners named in letters (a gold along AB, b pink up AD),
// then the teal diagonals AC and DB, and last two gray rectangles of other shapes from the same corner, because a and b stand for
// any width and height. "a" and "b" fly into AC = DB = √(a² + b²).
(function () {
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', TEAL = '#5CD0B3', GRAY = '#888888', WHITE = '#FFFFFF';
  const U = 50, O = [70, 250];
  const pt = (x, y) => [O[0] + U * x, O[1] - U * y];
  const A = pt(0, 0), B = pt(5, 0), C = pt(5, 3), D = pt(0, 3);
  const W1 = pt(7.4, 2), T1 = pt(3, 4.5);
  const grid = [];
  for (let x = O[0] - U; x <= 460; x += U) grid.push(`M${x} 8 V292`);
  for (let y = O[1] + U / 2; y >= 8; y -= U / 2) grid.push(`M20 ${y} H460`);
  const line = (a, b, color, width, extra = '') => `<path d="M${a} L${b}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"${extra}/>`;
  const it = (v, color) => `<tspan font-style="italic" fill="${color}">${v}</tspan>`;
  const root = (s) => `√<span style="border-top:0.07em solid currentColor;padding:0.06em 0.08em 0 0.04em">${s}</span>`;
  const ghost = (c) => `<path d="M${A} L${c[0]} ${A[1]} L${c} L${A[0]} ${c[1]} Z" stroke="${GRAY}" stroke-width="1.5" stroke-dasharray="6 5" fill="none"/>`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-teal">AC</span> = <span class="c-teal">DB</span> = ${root(`<span data-fly="a"><span class="c-gold"><i>a</i></span></span><sup>2</sup> + <span data-fly="b"><span class="c-pink"><i>b</i></span></span><sup>2</sup>`)}`,
    keep: [
      'A coordinate proof has three steps: place the axes so many coordinates are 0 (origin at corner A, x-axis along AB), name the corners in letters, and compute.',
      'With A(0, 0), B(<span class="c-gold">a</span>, 0), C(<span class="c-gold">a</span>, <span class="c-pink">b</span>), D(0, <span class="c-pink">b</span>), the Distance Formula gives both diagonals √(<span class="c-gold">a</span>² + <span class="c-pink">b</span>²), so <span class="c-teal">AC = DB</span>. Because <span class="c-gold">a</span> and <span class="c-pink">b</span> stand for any lengths, that proves it for every rectangle at once.',
      'In a triangle with C(<span class="c-lav">b</span>, <span class="c-pink">c</span>), the midpoints M and N both sit at height <span class="c-pink">c</span>/2, so the slope <span class="c-teal">m<sub>MN</sub> = 0</span>, the same as <span class="c-teal">m<sub>AB</sub></span>. Equal slopes mean MN ∥ AB.',
      'In a parallelogram both diagonals have the midpoint <span class="c-teal">((<span class="c-gold">a</span> + <span class="c-lav">b</span>)/2, <span class="c-pink">c</span>/2)</span>, so they bisect each other. They are equal only when it is a rectangle.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <g data-a="axes">${line([30, O[1]], [452, O[1]], WHITE, 1.6)}${line([O[0], 292], [O[0], 12], WHITE, 1.6)}
          <path d="M452 ${O[1]} l-8 -4 v8 Z M${O[0]} 12 l-4 8 h8 Z" fill="${WHITE}"/>
          <text x="446" y="${O[1] - 10}" fill="${WHITE}" font-size="15" font-style="italic">x</text>
          <text x="${O[0] - 20}" y="24" fill="${WHITE}" font-size="15" font-style="italic">y</text></g>
        <g data-a="ghosts">${ghost(W1)}${ghost(T1)}</g>
        <text data-a="ghostL" x="${W1[0] + 2}" y="${W1[1] - 10}" text-anchor="end" fill="${GRAY}" font-size="14">any <tspan font-style="italic">a</tspan>, any <tspan font-style="italic">b</tspan></text>
        <path data-a="sides" pathLength="1" d="M${A} L${B} L${C} L${D} Z" stroke="${WHITE}" stroke-width="3" stroke-linejoin="round" fill="none"/>
        <circle data-a="ptA" cx="${A[0]}" cy="${A[1]}" r="4.5" fill="${WHITE}"/>
        <text data-a="labA" x="${A[0] - 8}" y="${A[1] + 20}" text-anchor="end" fill="${WHITE}" font-size="15">A(0, 0)</text>
        <text data-a="aL" x="${(A[0] + B[0]) / 2}" y="${A[1] + 20}" text-anchor="middle" fill="${GOLD}" font-size="17" font-style="italic"><tspan data-fly-src="a">a</tspan></text>
        <text data-a="bL" x="${A[0] + 12}" y="${(A[1] + D[1]) / 2 + 6}" fill="${PINK}" font-size="17" font-style="italic"><tspan data-fly-src="b">b</tspan></text>
        <text data-a="labB" x="${B[0] + 6}" y="${B[1] + 20}" fill="${WHITE}" font-size="15">B(${it('a', GOLD)}, 0)</text>
        <text data-a="labD" x="${D[0] - 8}" y="${D[1] - 8}" text-anchor="end" fill="${WHITE}" font-size="15">D(0, ${it('b', PINK)})</text>
        <text data-a="labC" x="${C[0] + 6}" y="${C[1] - 8}" fill="${WHITE}" font-size="15">C(${it('a', GOLD)}, ${it('b', PINK)})</text>
        <path data-a="ac" pathLength="1" d="M${A} L${C}" stroke="${TEAL}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="db" pathLength="1" d="M${D} L${B}" stroke="${TEAL}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
      steps: [['grid', 'fade', 0, 400], ['axes', 'fade', 100, 400], ['sides', 'draw', 350, 650], ['ptA', 'pop', 350, 250], ['labA', 'fade', 500, 300],
        ['aL', 'fade', 800, 300], ['bL', 'fade', 900, 300], ['labB', 'fade', 1000, 300], ['labD', 'fade', 1100, 300], ['labC', 'fade', 1300, 350],
        ['ac', 'draw', 1550, 500], ['db', 'draw', 1800, 500], ['ghosts', 'fade', 2300, 500], ['ghostL', 'fade', 2500, 350]],
      end: 2900,
    },
    parts: [
      { title: 'Algebra meets geometry', beat: 'descartes', still: 'idea' },
      { title: 'The three steps', beat: 'procedure' },
      { title: 'Corners in letters', beat: 'rect-given', still: 'letters' },
      { title: 'Both diagonals are √(a² + b²)', beat: 'ac-x', still: 'equal' },
      { title: 'Midpoints of a triangle', beat: 'mid-given', still: 'n-same' },
      { title: 'Equal slopes: MN ∥ AB', beat: 'slopes-idea', still: 'parallel' },
      { title: 'Your turn: the parallelogram', beat: 'pgram', still: 'your-turn' },
      { title: 'One computation, every rectangle', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'proof-guess', q: 'Can one computation cover every rectangle?', opts: { all: 'Yes, for every rectangle at once', one: 'No, it checks one rectangle', grid: 'Only whole-number rectangles' }, right: 'all', see: 'resolve' },
      { beat: 'place-guess', q: 'Where to put the axes on ABCD', opts: { corner: 'Origin at A, x-axis along AB', center: 'Origin at the rectangle’s center', off: 'Origin outside the rectangle' }, right: 'corner' },
      { beat: 'c-guess', q: 'Coordinates of C', opts: { ab: '(a, b)', ba: '(b, a)', apb: '(a + b, b)' }, right: 'ab' },
      { beat: 'm-guess', q: 'M, the midpoint of AC', opts: { half: '(b/2, c/2)', bc: '(b, c/2)', ac: '(a/2, c/2)' }, right: 'half' },
      { beat: 'your-turn', q: 'Your turn: a shared midpoint proves…', opts: { bisect: 'Its diagonals bisect each other', equal: 'Its diagonals are equal', perp: 'Its diagonals are perpendicular' }, right: 'bisect', see: 'your-turn-why' },
    ],
  };
})();
