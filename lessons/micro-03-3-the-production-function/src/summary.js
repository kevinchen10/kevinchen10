// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the farm's two graphs: the total product curve
// draws in white while gold marks show what each added worker adds, shrinking 19, 17, 15 … 5, and the gold marginal product line
// draws, falling, beside it.
(function () {
  const Q = [0, 19, 36, 51, 64, 75, 84, 91, 96];
  const tx = (l) => 40 + 24 * l, ty = (q) => 270 - 2.35 * q;      // the total product panel: 24 px a worker, 2.35 px a bushel
  const mx = (l) => 282 + 22.5 * l, my = (m) => 270 - 9.6 * m;    // the marginal product panel
  const tp = [];
  for (let i = 0; i <= 32; i++) { const l = i / 4; tp.push([tx(l), ty(20 * l - l * l)]); }
  const steps = [];
  for (let l = 0; l < 8; l++) steps.push(`M${tx(l).toFixed(1)} ${ty(Q[l]).toFixed(1)} H${tx(l + 1).toFixed(1)} V${ty(Q[l + 1]).toFixed(1)}`);
  const mp = [19, 17, 15, 13, 11, 9, 7, 5];
  const mpLine = `M${mx(0.5)} ${my(19)} L${mx(7.5)} ${my(5)}`;
  const dots = mp.map((m, i) => `<circle data-a="mdots" cx="${mx(i + 0.5)}" cy="${my(m)}" r="4.5" fill="#F0AC5F"/>`).join('');
  window.LESSON_SUMMARY = {
    key: '<span class="c-gold">MPL</span> = <span class="s-frac"><span class="c-white">ΔQ</span><span class="c-white">ΔL</span></span> = the slope of <span class="c-white">TP</span>',
    keep: [
      'A production function links inputs to output. In the short run at least one input is fixed.',
      '<span class="c-gold">MPL</span> = ΔQ/ΔL is what one more worker adds. It is the slope of the total product curve.',
      'With a fixed input, each added worker adds less: <span class="c-white">TP</span> flattens and <span class="c-gold">MPL</span> falls. That is diminishing returns.',
    ],
    hero: {
      viewBox: '0 0 480 300',
      svg: `<path data-a="axes" d="M40 270 H240 M40 270 V24 M282 270 H462 M282 270 V24" stroke="#888888" stroke-width="2" fill="none"/>
        <path data-a="tp" pathLength="1" d="M${tp.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')}" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="rise" pathLength="1" d="${steps.join(' ')}" stroke="#F0AC5F" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="mp" pathLength="1" d="${mpLine}" stroke="#F0AC5F" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        ${dots}
        <text data-a="tpL" x="${tx(8) - 14}" y="${ty(96) - 12}" text-anchor="end" fill="#FFFFFF" font-size="17">TP</text>
        <text data-a="mpL" x="${mx(7.5) - 4}" y="${my(5) - 14}" text-anchor="end" fill="#F0AC5F" font-size="17">MPL</text>
        <text data-a="axes" x="140" y="292" text-anchor="middle" fill="#888888" font-size="13">workers</text>
        <text data-a="axes" x="372" y="292" text-anchor="middle" fill="#888888" font-size="13">workers</text>`,
      steps: [['axes', 'fade', 0, 400], ['tp', 'draw', 200, 1200], ['tpL', 'fade', 1300, 300], ['rise', 'draw', 700, 1100], ['mp', 'draw', 1400, 700], ['mdots', 'pop', 1500, 500], ['mpL', 'fade', 2000, 300]],
      end: 2500,
    },
    parts: [
      { title: 'Inputs and output', beat: 'farm', still: 'short-long' },
      { title: 'The production function', beat: 'table', still: 'mp-arrows' },
      { title: 'The total product curve', beat: 'tp-points', still: 'slope-is-mp' },
      { title: 'The MPL curve', beat: 'mp-curve', still: 'slope-explore' },
      { title: 'Diminishing returns', beat: 'dim-name', still: 'acres-share' },
      { title: 'More land', beat: 'other-equal', still: 'malthus' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Doubling the workers', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'Double the workers, from 4 to 8', opts: { double: 'Twice as much wheat', less: 'Less than twice as much', more: 'More than twice as much' }, right: 'less', see: 'resolve' },
      { beat: 'mp-guess', q: 'The 5th worker adds', opts: { m11: '11 bushels', m75: '75 bushels', m19: '19 bushels' }, right: 'm11' },
      { beat: 'slope-guess', q: 'The TP curve’s slope as workers are added', opts: { flatter: 'It gets flatter', steeper: 'It gets steeper', straight: 'It stays straight' }, right: 'flatter' },
      { beat: 'why-guess', q: 'Why each new worker adds less', opts: { land: 'Each shares less of the 10 acres', skill: 'Later hires are less skilled', tired: 'Workers get tired as they’re added' }, right: 'land' },
      { beat: 'land-guess', q: 'More land: the TP curve', opts: { up: 'It shifts up', down: 'It shifts down', same: 'It stays the same' }, right: 'up' },
      { beat: 'your-turn', q: 'Your turn: the 4th kilowatt adds', opts: { m400: '400 pounds', m700: '700 pounds', m2800: '2,800 pounds', m600: '600 pounds' }, right: 'm400', see: 'your-turn-why' },
    ],
  };
})();
