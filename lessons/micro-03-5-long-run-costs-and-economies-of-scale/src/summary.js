// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the long-run figure: the axes, a faint teal
// short-run curve for each kitchen size drawing one after another, the white LRATC tracing their bottom edge, then the two braces
// "economies of scale" and "diseconomies of scale". Same curves as the lesson: kitchen k has ATC = (144 + 120k)/Q + 120Q/k + Q^3/27,
// LRATC = 144/Q + 240 + Q^3/27. The cost window starts above $0, so the figure carries no dollar numbers.
(function () {
  const X = (q) => 40 + q * (410 / 12), Y = (c) => 270 - (c - 260) * (250 / 120);
  const atc = (k) => (q) => (144 + 120 * k) / q + 120 * q / k + q ** 3 / 27;
  const lr = (q) => 144 / q + 240 + q ** 3 / 27;
  const path = (fn, q0 = 1, q1 = 12) => {
    let d = '', on = false;
    for (let q = q0; q <= q1 + 1e-9; q += 0.05) {
      const c = fn(q);
      if (c > 380 || c < 260) { on = false; continue; }
      d += `${on ? 'L' : 'M'}${X(q).toFixed(1)} ${Y(c).toFixed(1)} `;
      on = true;
    }
    return d.trim();
  };
  const ks = []; for (let k = 2; k <= 10.01; k += 0.5) ks.push(k);
  const faint = ks.map((k, i) => `<path data-a="f${i}" pathLength="1" d="${path(atc(k))}" stroke="#5CD0B3" stroke-opacity="0.4" stroke-width="2" fill="none"/>`).join('');
  const brace = (a, b) => `M${X(a).toFixed(1)} 62 V54 H${X(b).toFixed(1)} V62`;
  window.LESSON_SUMMARY = {
    key: 'LRATC at <i>Q</i> = the lowest short-run <span class="c-teal">ATC</span> at <i>Q</i>',
    keep: [
      'In the long run a firm chooses its <span class="c-peri">fixed cost</span> for the output it expects.',
      'LRATC is the floor under every short-run <span class="c-teal">ATC</span>; it falls with economies of scale and rises with diseconomies.',
      'Sunk costs are gone: ignore them.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="axes" d="M40 14 V270 H450" stroke="#888888" stroke-width="1.5" fill="none"/>
        ${faint}
        <path data-a="lr" pathLength="1" d="${path(lr, 1, 12)}" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="b1" pathLength="1" d="${brace(1.3, 5.9)}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="b2" pathLength="1" d="${brace(6.1, 12)}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <text data-a="t1" x="${((X(1.3) + X(5.9)) / 2).toFixed(1)}" y="46" text-anchor="middle" fill="#FFFFFF" font-size="13">economies of scale</text>
        <text data-a="t2" x="${((X(6.1) + X(12)) / 2).toFixed(1)}" y="46" text-anchor="middle" fill="#FFFFFF" font-size="13">diseconomies of scale</text>
        <text data-a="lrL" x="${X(10.2).toFixed(1)}" y="${(Y(lr(10.2)) + 20).toFixed(1)}" fill="#FFFFFF" font-size="13">LRATC</text>`,
      steps: [['axes', 'fade', 0, 300], ...ks.map((k, i) => [`f${i}`, 'draw', 250 + i * 55, 300]), ['lr', 'draw', 1200, 700], ['lrL', 'fade', 1750, 250],
        ['b1', 'draw', 1900, 300], ['b2', 'draw', 1900, 300], ['t1', 'fade', 2100, 300], ['t2', 'fade', 2100, 300]],
      end: 2500,
    },
    parts: [
      { title: 'Two kitchens', beat: 'salsa-offer', still: 'why-flip' },
      { title: 'The cheaper kitchen', beat: 'two-curves', still: 'best-of-two' },
      { title: 'The long-run curve', beat: 'many-sizes', still: 'not-bottom' },
      { title: 'Short run and long run', beat: 'touch-explore', still: 'snow-guess' },
      { title: 'Economies of scale', beat: 'econ-drag', still: 'why-diseconomies' },
      { title: 'Sunk costs', beat: 'brakes', still: 'sunk-name' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'Rent the extra equipment for $216 a day?', opts: { yes: 'Yes: she’d pay less in wages', no: 'No: her fixed cost doubles', depends: 'It depends on how much she makes' }, right: 'depends', see: 'resolve' },
      { beat: 'at3-guess', q: 'Lower ATC at 3 cases', opts: { k108: 'The $108 kitchen', k216: 'The $216 kitchen', tie: 'They tie' }, right: 'k108' },
      { beat: 'at9-guess', q: 'Lower ATC at 9 cases', opts: { k108: 'The $108 kitchen', k216: 'The $216 kitchen', tie: 'They tie' }, right: 'k216' },
      { beat: 'b-to-a', q: 'Output stays at 3 cases: what in the long run?', opts: { smaller: 'Switch to a smaller kitchen', keep: 'Keep the 6-case kitchen', bigger: 'Get a bigger kitchen' }, right: 'smaller' },
      { beat: 'snow-guess', q: 'Why an inch of snow stops Washington', opts: { plows: 'Washington owns far fewer snowplows', drivers: 'Chicago’s drivers are tougher', snow: 'Chicago’s snow is lighter' }, right: 'plows' },
      { beat: 'returns-guess', q: 'Double every input: cost per case?', opts: { falls: 'It falls', same: 'It stays the same', rises: 'It rises' }, right: 'falls' },
      { beat: 'sunk-guess', q: 'Fix the car or replace it?', opts: { fix: 'Fix it for $1,500', replace: 'Replace it: fixing totals $1,750', tie: 'It doesn’t matter' }, right: 'fix' },
      { beat: 'your-turn', q: 'Lowest ATC at 22,000 units', opts: { c2: 'Choice 2', c3: 'Choice 3', c1: 'Choice 1' }, right: 'c2', see: 'your-turn-why' },
    ],
  };
})();
