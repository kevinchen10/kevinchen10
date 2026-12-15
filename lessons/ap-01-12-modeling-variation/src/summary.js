// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: two gray rays fan out
// from the bulb, and the windows 1, 2 and 3 m away draw one after another as grids of 1, 4 and 9 squares; then "100 lux"
// writes in blue: three times as far, a ninth of the light.
(function () {
  const X0 = 50, Y0 = 170, s = 110, t = 30; // the picture's point (x, y) in meters sits at (X0 + s·x, Y0 − s·y); a tile is t px
  const px = (x) => X0 + s * x, py = (y) => Y0 - s * y;
  const win = (x, n) => {
    const w = n * t, x0 = px(x) - w / 2, y0 = py(0) - w / 2;
    let d = `M${x0} ${y0} h${w} v${w} h${-w} Z `;
    for (let k = 1; k < n; k++) d += `M${x0 + k * t} ${y0} v${w} M${x0} ${y0 + k * t} h${w} `;
    return `<g data-a="w${n}"><path d="${d}" stroke="#FFFFFF" stroke-width="1.5" fill="#FFFFFF" fill-opacity="0.15"/>
      <text x="${px(x)}" y="${y0 - 8}" text-anchor="middle" font-size="18" fill="#FFFFFF">${n * n}</text>
      <text x="${px(x)}" y="${py(0) + 2 + w / 2 + 22}" text-anchor="middle" font-size="16" fill="#F0AC5F">${x} m</text></g>`;
  };
  const i = (v) => `<i>${v}</i>`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-pink">${i('y')}</span> = ${i('k')}<span class="c-gold">${i('x')}</span> &nbsp; and &nbsp; <span class="c-pink">${i('y')}</span> = ${i('k')} / <span class="c-gold">${i('x')}</span>`,
    keep: [
      'Direct: y = kx, a line through the origin; doubling x doubles y.',
      'Inverse: y = k/x; xy stays k; doubling x halves y.',
      'Combined, like B = kL/d²: find k from one case; a square turns ×3 into ×9.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<circle data-a="bulb" cx="${px(0)}" cy="${py(0)}" r="8" fill="#FFFFFF"/>
        <path data-a="ray1" pathLength="1" d="M${px(0)} ${py(0)} L${px(3.7)} ${py(0) - 0.5 * 3.7 * t}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="ray2" pathLength="1" d="M${px(0)} ${py(0)} L${px(3.7)} ${py(0) + 0.5 * 3.7 * t}" stroke="#888888" stroke-width="1.5" fill="none"/>
        ${win(1, 1)}${win(2, 2)}${win(3, 3)}
        <text data-a="lux" x="${px(3)}" y="${py(0) + 1.5 * t + 64}" text-anchor="middle" font-size="22" fill="#58C4DD">100 lux</text>`,
      steps: [['bulb', 'pop', 0, 220], ['ray1', 'draw', 250, 450], ['ray2', 'draw', 250, 450], ['w1', 'fade', 800, 350],
        ['w2', 'fade', 1250, 350], ['w3', 'fade', 1700, 350], ['lux', 'pop', 2300, 300]],
      end: 2600,
    },
    parts: [
      { title: 'How much light at 3 m?', beat: 'lamp' },
      { title: 'Direct variation', beat: 'storm', still: 'storm-line' },
      { title: 'Proportional or not', beat: 'storm-guess', still: 'origin-guess' },
      { title: 'Squares', beat: 'square-guess', still: 'square' },
      { title: 'Inverse variation', beat: 'gas', still: 'pv-curve' },
      { title: 'Joint variation', beat: 'joint', still: 'gravity-graph' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Combined variation', beat: 'brightness', still: 'spread' },
    ],
    guesses: [
      { beat: 'lamp-guess', q: 'How much light the book gets at 3 m, after 900 lux at 1 m', opts: { third: 'a third: 300 lux', ninth: 'a ninth: 100 lux', cube: 'a 27th: about 33 lux' }, right: 'ninth', see: 'resolve' },
      { beat: 'storm-guess', q: 'How far away a storm is when its thunder takes 15 s', opts: { d5: '5 km', d45: '45 km', d11: '11 km' }, right: 'd5' },
      { beat: 'origin-guess', q: 'Which line has y proportional to x', opts: { r: 'y = 2x', w1: 'y = 2x + 3', w2: 'y = x + 2' }, right: 'r' },
      { beat: 'square-guess', q: 'The stopping distance at 60 mi/h, after 45 ft at 30 mi/h', opts: { f180: '180 ft', f90: '90 ft', f135: '135 ft' }, right: 'f180', see: 'square' },
      { beat: 'squeeze-guess', q: 'The pressure of 4 atm in 3 L squeezed to 1.5 L', opts: { p8: '8 atm', p2: '2 atm', p4: '4 atm, the same' }, right: 'p8', see: 'inverse-card' },
      { beat: 'factor-guess', q: 'The brightness at twice the power and a third of the distance', opts: { x18: '18 times as bright', x6: '6 times as bright', x29: '2/9 as bright' }, right: 'x18', see: 'factor' },
      { beat: 'your-turn', q: 'Your turn: 3 atm in 8 L, squeezed to 6 L', opts: { right: '4 atm', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
