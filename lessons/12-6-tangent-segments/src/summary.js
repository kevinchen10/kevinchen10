// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof's figure: circle O and a
// point P outside it, the tangent segments PA and PB (teal), the radii OA and OB (gold) at right angles to them, PO
// closing the two right triangles, then the ticks that say PA = PB; "PA" and "PB" fly into the formula.
(function () {
  const O = [150, 150], P = [400, 150], A = [182.4, 66], B = [182.4, 234], grid = [];
  for (let x = 10; x <= 460; x += 20) grid.push(`M${x} 8 V292`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M10 ${y} H460`);
  const seg = (a, b) => `M${a} L${b}`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="pa"><span class="c-teal"><i>PA</i></span></span> = <span data-fly="pb"><span class="c-teal"><i>PB</i></span></span>`,
    keep: [
      'From a point P outside a circle, the two <span class="c-teal">tangent segments</span> <span class="c-teal"><i>PA</i></span> and <span class="c-teal"><i>PB</i></span> are equal: the Tangent Segments Theorem. It holds wherever P is.',
      'Why: the <span class="c-gold">radii</span> <i>OA</i> and <i>OB</i> meet the tangents at right angles, and PO closes two right triangles with equal legs and the same hypotenuse, so △PAO ≅ △PBO by HL.',
      'To draw a tangent at P on the circle, build a perpendicular to <span class="c-gold">radius OP</span> at P. From P outside, bisect OP at M: the helper circle on diameter OP crosses circle O exactly where the tangents touch.',
      'Tangent segments <span class="c-teal">AD</span> and <span class="c-teal">AE</span> are 8 each, and BC touches the circle at F. Since BF = BD and FC = CE, the <span class="c-lav">perimeter</span> of △ABC is <span class="c-teal">AD</span> + <span class="c-teal">AE</span> = 8 + 8 = 16, wherever F is.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="fill" d="M${P} L${A} L${O} Z M${P} L${B} L${O} Z" fill="#FFFFFF" fill-opacity="0.1" stroke="none"/>
        <circle data-a="circ" pathLength="1" cx="${O[0]}" cy="${O[1]}" r="90" stroke="#FFFFFF" stroke-width="2.5" fill="none" transform="rotate(180 ${O[0]} ${O[1]})"/>
        <path data-a="ext" d="M${A} L154.4 55.2 M${B} L154.4 244.8" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" fill="none"/>
        <path data-a="pa" pathLength="1" d="${seg(P, A)}" stroke="#5CD0B3" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="pb" pathLength="1" d="${seg(P, B)}" stroke="#5CD0B3" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="oa" pathLength="1" d="${seg(O, A)}" stroke="#F0AC5F" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="oa" pathLength="1" d="${seg(O, B)}" stroke="#F0AC5F" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M178.08 77.2 L189.28 81.52 L193.6 70.32 M178.08 222.8 L189.28 218.48 L193.6 229.68" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <path data-a="po" pathLength="1" d="${seg(P, O)}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path data-a="tk1" d="M171.8 110.16 L160.6 105.84 M171.8 189.84 L160.6 194.16" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
        <path data-a="tk2" d="M290.56 101.32 L286.24 112.52 M296.16 103.48 L291.84 114.68 M290.56 198.68 L286.24 187.48 M296.16 196.52 L291.84 185.32" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
        <circle data-a="op" cx="${O[0]}" cy="${O[1]}" r="4.5" fill="#FFFFFF"/><circle data-a="op" cx="${P[0]}" cy="${P[1]}" r="5" fill="#FFFFFF"/>
        <circle data-a="ab" cx="${A[0]}" cy="${A[1]}" r="5" fill="#FFFFFF"/><circle data-a="ab" cx="${B[0]}" cy="${B[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="opL" x="134" y="170" text-anchor="middle" fill="#FFFFFF">O</text><text data-a="opL" x="418" y="156" fill="#FFFFFF">P</text>
        <text data-a="abL" x="182" y="50" text-anchor="middle" fill="#FFFFFF">A</text><text data-a="abL" x="182" y="262" text-anchor="middle" fill="#FFFFFF">B</text>
        <text data-a="paL" x="306" y="88" text-anchor="middle" fill="#5CD0B3" font-style="italic"><tspan data-fly-src="pa">PA</tspan></text>
        <text data-a="pbL" x="306" y="228" text-anchor="middle" fill="#5CD0B3" font-style="italic"><tspan data-fly-src="pb">PB</tspan></text>
        <text data-a="hl" x="460" y="284" text-anchor="end" fill="#888888">△PAO ≅ △PBO (HL)</text>`,
      steps: [['grid', 'fade', 0, 500], ['circ', 'draw', 120, 650], ['op', 'pop', 600, 300], ['opL', 'fade', 700, 300],
        ['pa', 'draw', 850, 500], ['pb', 'draw', 850, 500], ['ab', 'pop', 1300, 300], ['abL', 'fade', 1350, 300], ['ext', 'fade', 1350, 300],
        ['oa', 'draw', 1550, 400], ['sq', 'fade', 1900, 250], ['po', 'draw', 2000, 400], ['fill', 'fade', 2250, 400], ['tk1', 'fade', 2250, 250],
        ['hl', 'fade', 2400, 350], ['tk2', 'fade', 2550, 250], ['paL', 'fade', 2600, 300], ['pbL', 'fade', 2600, 300]],
      end: 2950,
    },
    parts: [
      { title: 'Tangents in an eclipse', beat: 'eclipse', still: 'tangent-segs' },
      { title: 'Proving PA = PB', beat: 'simplest', still: 'tseg-do' },
      { title: 'A tangent at a point on the circle', beat: 'c9-need', still: 'c9-do' },
      { title: 'Tangents from a point outside', beat: 'c10-need', still: 'c10-tangent' },
      { title: 'Tangent as a ratio', beat: 'two-meanings', still: 'tan-tmt' },
      { title: 'Your turn: a perimeter of 16', beat: 'your-turn', still: 'your-turn-16' },
      { title: 'Back to the eclipse', beat: 'eclipse-back' },
    ],
    guesses: [
      { beat: 'eclipse-guess', q: 'Two tangent segments from one point', opts: { always: 'Equal, wherever the point is', sym: 'Equal only when lined up like this', never: 'Usually not equal' }, right: 'always', see: 'eclipse-back' },
      { beat: 'hl-guess', q: 'What proves △PAO ≅ △PBO?', opts: { hl: 'HL', sas: 'S.A.S.', aa: 'A.A.' }, right: 'hl' },
      { beat: 'c10-guess', q: 'Every point A where ∠OAP = 90°', opts: { semi: 'The circle with diameter OP', perp: 'OP’s perpendicular bisector', line: 'The line OP itself' }, right: 'semi' },
      { beat: 'tan-guess', q: 'Which length equals tan Y?', opts: { en: 'The length EN', yn: 'The length YN', one: 'Always 1' }, right: 'en' },
      { beat: 'your-turn', q: 'Your turn: perimeter of △ABC', opts: { p16: '16', p24: '24', pcant: 'It can’t be found' }, right: 'p16', see: 'your-turn-why' },
    ],
  };
})();
