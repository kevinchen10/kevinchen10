// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the salsa maker's cost-per-case panel:
// AFC and AVC draw, ATC draws as their sum, the gold MC line sweeps up through M. Paths come from the lesson's own numbers.
(function () {
  // the salsa maker's curves in closed form (FC $108, VC = 12 q squared: the same numbers as numbers.js, which this file cannot load)
  const S = { at: (key, q) => ({ afc: 108 / q, avc: 12 * q, atc: 108 / q + 12 * q, mc: 24 * q })[key] }, X0 = 50, X1 = 440, Y0 = 270, SC = 1.25; // quantity 0..10 across, $0..$200 up (1.25 px a dollar)
  const px = (q) => X0 + (X1 - X0) * q / 10, py = (c) => Y0 - SC * c;
  const path = (key, from, to) => {
    const pts = [];
    for (let q = from; q <= to + 1e-9; q += 0.25) { const c = S.at(key, q); if (Number.isFinite(c) && c <= 200) pts.push(`${pts.length ? 'L' : 'M'}${px(q).toFixed(1)} ${py(c).toFixed(1)}`); }
    return pts.join(' ');
  };
  const tick = []; for (let q = 1; q <= 10; q++) tick.push(`M${px(q)} ${Y0} V${Y0 + 5}`);
  window.LESSON_SUMMARY = {
    key: '<span class="c-gold">MC</span> = <span class="c-teal">ATC</span> at the lowest point<br><span class="c-teal">ATC</span> = <span class="c-peri">AFC</span> + <span class="c-lav">AVC</span>',
    keep: [
      '<span class="c-teal">TC</span> = <span class="c-peri">FC</span> + <span class="c-lav">VC</span>. Fixed cost stays put; variable cost grows with output.',
      '<span class="c-gold">MC</span> is the cost of one more unit, the slope of TC, plotted between quantities.',
      '<span class="c-teal">ATC</span> = <span class="c-peri">AFC</span> + <span class="c-lav">AVC</span> is a U; <span class="c-gold">MC</span> crosses it (and <span class="c-lav">AVC</span>) from below at the lowest point.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="axes" d="M${X0} 20 V${Y0} H${X1} ${tick.join(' ')}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="afc" pathLength="1" d="${path('afc', 0.75, 10)}" stroke="#8C93F5" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="avc" pathLength="1" d="${path('avc', 0.75, 10)}" stroke="#C08CE8" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path data-a="atc" pathLength="1" d="${path('atc', 0.75, 10)}" stroke="#5CD0B3" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="mc" pathLength="1" d="${path('mc', 0.5, 8.3)}" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle data-a="m" cx="${px(3)}" cy="${py(72)}" r="6" fill="#FFFFFF"/>
        <text data-a="mL" x="${px(3) - 4}" y="${py(72) - 12}" text-anchor="middle" fill="#FFFFFF">M</text>
        <text data-a="aL" x="${px(10) + 4}" y="${py(S.at('afc', 10)) - 2}" fill="#8C93F5">AFC</text>
        <text data-a="vL" x="${px(10) + 4}" y="${py(S.at('avc', 10)) + 14}" fill="#C08CE8">AVC</text>
        <text data-a="tL" x="${px(10) + 4}" y="${py(S.at('atc', 10)) - 6}" fill="#5CD0B3">ATC</text>
        <text data-a="cL" x="${px(8.3) + 6}" y="${py(200) + 4}" fill="#F0AC5F">MC</text>`,
      steps: [['axes', 'fade', 0, 400], ['afc', 'draw', 300, 600], ['aL', 'fade', 800, 250], ['avc', 'draw', 700, 600], ['vL', 'fade', 1200, 250],
        ['atc', 'draw', 1300, 600], ['tL', 'fade', 1800, 250], ['mc', 'draw', 1700, 700], ['cL', 'fade', 2300, 250], ['m', 'pop', 2200, 300], ['mL', 'fade', 2450, 250]],
      end: 2800,
    },
    parts: [
      { title: 'The wheat farm\'s costs', beat: 'farm', still: 'fixed-cost' },
      { title: 'Total cost', beat: 'tc-guess', still: 'per-bushel' },
      { title: 'Marginal cost', beat: 'mc-define', still: 'mc-slope' },
      { title: 'Average total cost', beat: 'per-case-need', still: 'atc-curve' },
      { title: 'AFC and AVC', beat: 'afc', still: 'gap-explore' },
      { title: 'Why MC crosses ATC at its bottom', beat: 'cross-guess', still: 'rule-card' },
      { title: 'Realistic curves', beat: 'specialize', still: 'avc-low-drag' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'The farm\'s cost per bushel as it grows', opts: { down: 'It keeps going down', up: 'It keeps going up', both: 'Down at first, then up' }, right: 'both', see: 'resolve' },
      { beat: 'tc-guess', q: 'Total cost at 51 bushels', opts: { t1000: '$1,000', t600: '$600', t400: '$400' }, right: 't1000' },
      { beat: 'steeper-guess', q: 'The total cost curve as output grows', opts: { steeper: 'It gets steeper', flatter: 'It gets flatter', straight: 'It stays straight' }, right: 'steeper' },
      { beat: 'mc-guess', q: 'What the 8th case adds to total cost', opts: { m180: '$180', m876: '$876', m110: '$109.50' }, right: 'm180' },
      { beat: 'mid-guess', q: 'Where to plot the cost of the 8th case', opts: { half: 'Halfway, at 7½', at8: 'At 8 cases', at7: 'At 7 cases' }, right: 'half' },
      { beat: 'atc-guess', q: 'ATC as output grows to 10 cases', opts: { u: 'Fall, then rise', down: 'Keep falling', level: 'Level off' }, right: 'u' },
      { beat: 'gpa-guess', q: 'A 3.0 after a 3.4 average', opts: { down: 'It goes down', up: 'It goes up', same: 'It stays at 3.4' }, right: 'down' },
      { beat: 'your-turn', q: 'Your turn: the pie stand\'s minimum-cost output', opts: { p4: '4 pies', p5: '5 pies', p1: '1 pie', p6: '6 pies' }, right: 'p4', see: 'your-turn-why' },
    ],
  };
})();
