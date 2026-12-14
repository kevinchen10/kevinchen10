// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the addition property as the lesson
// draws it: bar a (gold) taller than bar b (pink), the gap between their tops marked; the same block c (periwinkle) drops
// onto each bar and the gap rises with them, the same length; "a > b" and "a + c > b + c" fly into the statement.
(function () {
  const a = '<span class="c-gold"><i>a</i></span>', b = '<span class="c-pink"><i>b</i></span>', c = '<span class="c-peri"><i>c</i></span>', d = '<span class="c-lav"><i>d</i></span>';
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', PERI = '#8C93F5', WHITE = '#FFFFFF', GRAY = '#888888';
  const ta = `<tspan fill="${GOLD}" font-style="italic">a</tspan>`, tb = `<tspan fill="${PINK}" font-style="italic">b</tspan>`, tcc = `<tspan fill="${PERI}" font-style="italic">c</tspan>`;
  // bars on the floor y = 270: a is 150 tall (x 140..200), b is 100 tall (x 270..330); each block c is 50 tall
  const FL = 270, AX = 140, BXL = 270, W = 60, AH = 150, BH = 100, CH = 50;
  const rect = (x, y, w, h) => `M${x} ${y + h} V${y} H${x + w} V${y + h}`;
  const box = (x, y, w, h) => `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
  // the gap, drawn where it ends up (tops at 70 and 120) and carried there from 50 lower
  const gTop = FL - AH - CH, gBot = FL - BH - CH;
  window.LESSON_SUMMARY = {
    key: `If <span data-fly="ab">${a} &gt; ${b}</span>, then <span data-fly="sum">${a} + ${c} &gt; ${b} + ${c}</span>`,
    keep: [
      `Transitive: if ${a}&nbsp;&gt;&nbsp;${b} and ${b}&nbsp;&gt;&nbsp;${c}, then ${a}&nbsp;&gt;&nbsp;${c}, because ${b} links the two. Knowing only ${a}&nbsp;&gt;&nbsp;${b} and ${c}&nbsp;&gt;&nbsp;${b} tells you nothing about ${a} and ${c}.`,
      `Adding or subtracting the same ${c} on both sides keeps the order: the gap between the bars stays the same. A bigger block on the bigger bar keeps it too: if ${a}&nbsp;&gt;&nbsp;${b} and ${c}&nbsp;&gt;&nbsp;${d}, then ${a}&nbsp;+&nbsp;${c}&nbsp;&gt;&nbsp;${b}&nbsp;+&nbsp;${d}.`,
      `Multiplying or dividing both sides keeps the order only when ${c} is positive. From <i>x</i>&nbsp;&gt;&nbsp;4, doubling gives 2<i>x</i>&nbsp;&gt;&nbsp;8.`,
      `The whole is greater than its part when the other part is above 0, so ∡APC&nbsp;&gt;&nbsp;∡APB. But 7&nbsp;=&nbsp;−4&nbsp;+&nbsp;11 gives only 7&nbsp;&gt;&nbsp;−4: the part −4 is below 0.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="floor" pathLength="1" d="M90 ${FL} H380" stroke="${GRAY}" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path data-a="fills" d="${box(AX, FL - AH, W, AH)}" fill="${GOLD}" fill-opacity="0.2" stroke="none"/>
        <path data-a="fills" d="${box(BXL, FL - BH, W, BH)}" fill="${PINK}" fill-opacity="0.2" stroke="none"/>
        <path data-a="barA" pathLength="1" d="${rect(AX, FL - AH, W, AH)}" stroke="${GOLD}" stroke-width="3" fill="none"/>
        <path data-a="barB" pathLength="1" d="${rect(BXL, FL - BH, W, BH)}" stroke="${PINK}" stroke-width="3" fill="none"/>
        <text data-a="letters" x="${AX + W / 2}" y="${FL - AH / 2 + 7}" text-anchor="middle" fill="${GOLD}" font-style="italic">a</text>
        <text data-a="letters" x="${BXL + W / 2}" y="${FL - BH / 2 + 7}" text-anchor="middle" fill="${PINK}" font-style="italic">b</text>
        <text data-a="abL" x="235" y="295" text-anchor="middle" fill="${WHITE}"><tspan data-fly-src="ab">${ta} &gt; ${tb}</tspan></text>
        <g data-a="gap"><g data-a="gapUp" data-from="0 ${CH}" data-to="0 0">
          <path d="M${AX + W} ${gBot} H${BXL}" stroke="${WHITE}" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/>
          <path d="M209 ${gTop} H221 M215 ${gTop} V${gBot} M209 ${gBot} H221" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
          <text x="226" y="${(gTop + gBot) / 2 + 5}" fill="${WHITE}" font-size="15">gap</text>
        </g></g>
        <g data-a="blocks"><g data-a="drop" data-from="0 -64" data-to="0 0">
          <path d="${box(AX, FL - AH - CH, W, CH)}" fill="${PERI}" fill-opacity="0.22" stroke="${PERI}" stroke-width="3"/>
          <path d="${box(BXL, FL - BH - CH, W, CH)}" fill="${PERI}" fill-opacity="0.22" stroke="${PERI}" stroke-width="3"/>
          <text x="${AX + W / 2}" y="${FL - AH - CH / 2 + 7}" text-anchor="middle" fill="${PERI}" font-style="italic">c</text>
          <text x="${BXL + W / 2}" y="${FL - BH - CH / 2 + 7}" text-anchor="middle" fill="${PERI}" font-style="italic">c</text>
        </g></g>
        <text data-a="sumL" x="335" y="52" text-anchor="middle" fill="${WHITE}"><tspan data-fly-src="sum">${ta} + ${tcc} &gt; ${tb} + ${tcc}</tspan></text>`,
      steps: [['floor', 'draw', 0, 450], ['barA', 'draw', 150, 650], ['barB', 'draw', 350, 600], ['fills', 'fade', 650, 400], ['letters', 'fade', 750, 300],
        ['gap', 'fade', 1000, 300], ['abL', 'fade', 1050, 350], ['blocks', 'fade', 1450, 200], ['drop', 'move', 1450, 700], ['gapUp', 'move', 1450, 700],
        ['sumL', 'fade', 2150, 400]],
      end: 2600,
    },
    strip: [
      { svg: `<path d="M4 40 H58 M12 40 V20 H24 V40 M36 40 V28 H48 V40"/><path d="M12 20 V10 H24 V20 M36 28 V18 H48 V28" stroke="${PERI}"/>`, value: '+ <i>c</i>', label: 'keeps the order', beat: 'add' },
      { svg: `<path d="M4 40 H58 M12 40 V20 H24 V40 M36 40 V28 H48 V40"/><path d="M12 20 V10 H24 V20 M36 28 V18 H48 V28" stroke="${PERI}" stroke-dasharray="3 3"/>`, value: '− <i>c</i>', label: 'keeps the order', beat: 'subtract' },
      { svg: `<path d="M4 40 H58 M12 40 V6 H24 V40 M36 40 V18 H48 V40"/><path d="M12 23 H24 M36 29 H48" stroke="${GRAY}" stroke-dasharray="3 3"/>`, value: '× <i>c</i>', label: 'only if <i>c</i> &gt; 0', beat: 'multiply-rule' },
      { svg: `<path d="M4 40 H58 M12 40 V24 H24 V40 M36 40 V32 H48 V40"/><path d="M12 24 V8 H24 V24 M36 32 V24 H48 V32" stroke="${GRAY}" stroke-dasharray="3 3"/>`, value: '÷ <i>c</i>', label: 'only if <i>c</i> &gt; 0', beat: 'divide' },
    ],
    parts: [
      { title: 'The bartender’s row', beat: 'bar', still: 'out-of-place' },
      { title: 'Greater than, less than', beat: 'heights', still: 'both-ways' },
      { title: 'The transitive property', beat: 'two-taller', still: 'transitive' },
      { title: 'Exactly one of <, =, >', beat: 'bars', still: 'three' },
      { title: 'Add or subtract the same', beat: 'add', still: 'add-two' },
      { title: 'Multiply or divide by a positive', beat: 'times-two', still: 'multiply-rule' },
      { title: 'The whole beats its part', beat: 'angles', still: 'whole-part' },
      { title: 'Your turn: 7 = −4 + 11', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'out-of-place', q: 'Which customer is out of place?', opts: { k1: 'Customer 1 from the left', k2: 'Customer 2 from the left', k3: 'Customer 3 from the left', k4: 'Customer 4 (the little man)', k5: 'Customer 5 from the left' }, right: 'k4' },
      { beat: 'two-taller', q: 'a > b and c > b: a vs. c', opts: { gt: 'a > c', lt: 'a < c', cant: 'Can’t tell' }, right: 'cant' },
      { beat: 'chain', q: 'a > b and b > c: a vs. c', opts: { gt: 'a > c', lt: 'a < c', cant: 'Can’t tell' }, right: 'gt' },
      { beat: 'add', q: 'Same block c on each bar: taller stack', opts: { ac: 'a + c', bc: 'b + c', same: 'Same height' }, right: 'ac' },
      { beat: 'times-two', q: 'x > 4: how does 2x compare with 8?', opts: { gt: '2x > 8', lt: '2x < 8', cant: 'Can’t tell' }, right: 'gt' },
      { beat: 'which-part', q: 'Why is ∡APC > ∡APB?', opts: { bpc: '∡BPC > 0', apb: '∡APB > 0', small: '∡APC < 180°' }, right: 'bpc' },
      { beat: 'your-turn', q: 'Your turn: what 7 = −4 + 11 gives', opts: { neg: '7 > −4 only', eleven: '7 > 11 only', both: 'Both' }, right: 'neg', see: 'your-turn-why' },
    ],
  };
})();
