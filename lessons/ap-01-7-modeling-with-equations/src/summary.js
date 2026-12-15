// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's model: the reservoir draws in
// outline, gate A pours white and gate B lavender, the gauge fills two white sixths and one lavender sixth, twice, and "2 h"
// writes beside it. The summary cancels the hero's animations when its intro ends or is skipped (shared/src/summary.js
// settle), so every part is visible in the svg's own styles; the fade keyframes (fill 'both') hide each until its step.
(function () {
  const g0 = 352, g1 = 382, gt = 60, gb = 220, six = (gb - gt) / 6; // the gauge, in svg coordinates (y down)
  const sixth = (j, color) => `<rect data-a="s${j}" x="${g0}" y="${gb - six * (j + 1)}" width="${g1 - g0}" height="${six}" fill="${color}" fill-opacity="0.55" stroke="none"/>`;
  const stream = (y, color) => [0, 1, 2].map((k) => `M275 ${y + 5 * k} Q${300 + 12 * k} ${y + 5 * k} ${312 + 10 * k} 220`).join(' ');
  window.LESSON_SUMMARY = {
    key: '1/3 + <span class="c-lav">1/6</span> = 1/<i>x</i>',
    keep: [
      'Name the unknown the question asks for, and write every quantity in terms of it.',
      'Set up an equation from the fact that ties them: a total, equal ratios, amounts that balance, rates that add.',
      'Solve, reject answers that make no sense, check in the words, and answer in a sentence.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="res" pathLength="1" d="M20 60 L60 220 L250 220 M250 220 L250 50 L275 50 L275 220 L250 220" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <path d="M27 86 L60 220 L250 220 L250 86 Z" fill="#FFFFFF" fill-opacity="0.12" stroke="none"/>
        <g data-a="gates"><rect x="250" y="108" width="25" height="28" stroke="#FFFFFF" stroke-width="2" fill="#000000"/><rect x="250" y="166" width="25" height="13" stroke="#C08CE8" stroke-width="2" fill="#000000"/></g>
        <path data-a="sA" pathLength="1" d="${stream(114, '#FFFFFF')}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="sB" pathLength="1" d="${stream(168, '#C08CE8')}" stroke="#C08CE8" stroke-width="2" fill="none"/>
        <rect x="${g0}" y="${gt}" width="${g1 - g0}" height="${gb - gt}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        ${[1, 2, 3, 4, 5].map((k) => `<line x1="${g0}" x2="${g1}" y1="${gb - six * k}" y2="${gb - six * k}" stroke="#888888" stroke-width="1.5"/>`).join('')}
        ${[0, 1, 2, 3, 4, 5].map((j) => sixth(j, j % 3 === 2 ? '#C08CE8' : '#FFFFFF')).join('')}
        <text x="${(g0 + g1) / 2}" y="${gt - 10}" text-anchor="middle" font-size="16" fill="#888888">1 ft</text>
        <text data-a="eq" x="${g1 + 16}" y="${(gt + gb) / 2 + 10}" font-size="30" fill="#58C4DD">2 h</text>`,
      steps: [['res', 'draw', 0, 500], ['gates', 'fade', 400, 250], ['sA', 'draw', 650, 350], ['sB', 'draw', 650, 350],
        ['s0', 'fade', 1050, 200], ['s1', 'fade', 1250, 200], ['s2', 'fade', 1450, 200], ['s3', 'fade', 1700, 200], ['s4', 'fade', 1900, 200], ['s5', 'fade', 2100, 200],
        ['eq', 'fade', 2350, 300]],
      end: 2700,
    },
    parts: [
      { title: 'Two spillways', beat: 'reservoir' },
      { title: 'Four steps', beat: 'model-loop', still: 'rental-solve' },
      { title: 'Interest', beat: 'interest', still: 'split-solve' },
      { title: 'Areas', beat: 'garden', still: 'garden-solve' },
      { title: 'Shadows', beat: 'shadow', still: 'shadow-solve' },
      { title: 'Mixtures', beat: 'mixture', still: 'mixture-solve' },
      { title: 'A round trip', beat: 'jet', still: 'jet-solve' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'both-guess', q: 'Spillways of 3 h and 6 h, both open', opts: { h15: '1½ hours', h2: '2 hours', h45: '4½ hours' }, right: 'h2', see: 'resolve' },
      { beat: 'rental-guess', q: 'The model of a $186 bill: 3 days at $40, 20¢ a mile', opts: { r: '0.20x + 120 = 186', w1: '20x + 120 = 186', w2: '0.20x + 40 = 186' }, right: 'r', see: 'rental-solve' },
      { beat: 'split-guess', q: '$50,000 at 5% and 3% earning $2,100: more than half at 5%?', opts: { more: 'More than half at 5%', half: 'Exactly half at each', less: 'Less than half at 5%' }, right: 'more', see: 'split-solve' },
      { beat: 'garden-guess', q: 'The planted side inside a 4 ft walkway, 10,000 ft² in all', opts: { g92: '92 ft', g96: '96 ft', g100: '100 ft' }, right: 'g92', see: 'garden-solve' },
      { beat: 'shadow-guess', q: 'A building with a 36 ft shadow, when 5 ft casts 4 ft', opts: { b45: '45 ft', b37: '37 ft', b29: '28.8 ft' }, right: 'b45', see: 'shadow-solve' },
      { beat: 'mixture-guess', q: 'Pure juice to raise 600 gal from 4% to 10%', opts: { j40: '40 gallons', j36: '36 gallons', j60: '60 gallons' }, right: 'j40', see: 'mixture-solve' },
      { beat: 'jet-guess', q: 'The model of a 9-hour round trip of 2,000 km each way', opts: { r: '2000/s + 2000/(s + 100) = 9', w1: '4000/(s + 50) = 9', w2: '2000s + 2000(s + 100) = 9' }, right: 'r', see: 'jet-solve' },
      { beat: 'your-turn', q: 'Your turn: the length of a lot 6 ft longer than wide, 1216 ft²', opts: { right: '38', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
