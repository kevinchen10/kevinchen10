// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the farm's graph: MC, ATC and AVC draw, a pink price line at $12
// with the loss inside the violet fixed-cost band, then the gold supply curve traces.
// Paths come from the lesson's own numbers (sampled from NUM.S): 52 px to a bushel, 10.4 px to a dollar.
(function () {
  // the three curves sampled every 0.1 bushel from the lesson's numbers (this file also loads alone, without them)
  const CV = {"mc":[null,null,null,null,null,16,14.91,13.68,12.37,11.04,9.75,8.56,7.53,6.72,6.19,6,6.031,6.119,6.258,6.438,6.654,6.897,7.161,7.438,7.72,8,8.321,8.711,9.141,9.58,10,10.4,10.8,11.2,11.6,12,12.4,12.8,13.2,13.6,14,14.4,14.8,15.2,15.6,16,16.4,16.8,17.2,17.6,18,18.4,18.8,19.2,19.6,20,20.4,20.8,21.2,21.6,22,22.4,22.8,23.2,23.6,24,24.4,24.8,25.2,25.6,26,null,null,null,null,null],"atc":[null,161.625,91,67.042,54.75,47.125,41.833,37.875,34.75,32.181,30,28.101,26.416,24.907,23.549,22.324,21.223,20.241,19.376,18.628,18,17.463,16.981,16.552,16.168,15.828,15.528,15.264,15.034,14.836,14.667,14.522,14.399,14.295,14.21,14.141,14.087,14.047,14.02,14.005,14,14.005,14.019,14.041,14.072,14.11,14.156,14.208,14.266,14.331,14.4,14.474,14.554,14.638,14.726,14.818,14.914,15.014,15.117,15.224,15.333,15.446,15.561,15.679,15.8,15.923,16.048,16.176,16.306,16.438,16.571,null,null,null,null,null],"avc":[null,21.625,21,20.375,19.75,19.125,18.5,17.875,17.25,16.625,16,15.373,14.75,14.138,13.549,12.99,12.473,12.006,11.598,11.26,11,10.796,10.618,10.465,10.335,10.228,10.143,10.079,10.034,10.008,10,10.006,10.024,10.053,10.092,10.141,10.198,10.263,10.336,10.415,10.5,10.59,10.685,10.786,10.89,10.999,11.112,11.229,11.35,11.473,11.6,11.729,11.861,11.996,12.133,12.273,12.414,12.558,12.703,12.851,13,13.151,13.303,13.457,13.612,13.769,13.927,14.086,14.247,14.409,14.571,null,null,null,null,null]};
  const S = { at: (k, q) => { const v = CV[k][Math.round(q * 10)]; return v === null || v === undefined ? NaN : v; } };
  const X0 = 50, Y0 = 270, PX = 52, PY = 10.4;
  const px = (q) => X0 + PX * q, py = (c) => Y0 - PY * c;
  const path = (key, from, to) => {
    const pts = [];
    for (let q = from; q <= to + 1e-9; q += 0.1) { const c = S.at(key, q); if (Number.isFinite(c) && c <= 24) pts.push(`${pts.length ? 'L' : 'M'}${px(q).toFixed(1)} ${py(c).toFixed(1)}`); }
    return pts.join(' ');
  };
  const tick = []; for (let q = 1; q <= 7; q++) tick.push(`M${px(q)} ${Y0} V${Y0 + 5}`);
  const box = (q, lo, hi, id, fill, stroke) => `<path data-a="${id}" d="M${px(0)} ${py(lo)} H${px(q)} V${py(hi)} H${px(0)} Z" fill="${fill}" fill-opacity="0.18" stroke="${stroke}" stroke-width="1.5"/>`;
  const q12 = 3.5, a12 = S.at('atc', 3.5), v12 = S.at('avc', 3.5);
  window.LESSON_SUMMARY = {
    key: `<span class="c-white">Profit</span> = (<span class="c-pink">P</span> − <span class="c-teal">ATC</span>) × Q<br><span style="font-size:.72em">break-even = lowest <span class="c-teal">ATC</span>; shut-down = lowest <span class="c-lav">AVC</span></span>`,
    keep: [
      'Profit is the rectangle (<span class="c-pink">P</span> − <span class="c-teal">ATC</span>) × Q.',
      'Below the lowest <span class="c-teal">ATC</span> the farm loses money; below the lowest <span class="c-lav">AVC</span> it shuts down.',
      'Short-run supply is <span class="c-gold">MC</span> above the lowest <span class="c-lav">AVC</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="axes" pathLength="1" d="M${X0} 20 V${Y0} H${X0 + PX * 7.5} ${tick.join(' ')}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="mc" pathLength="1" d="${path('mc', 0.5, 6.5)}" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="atc" pathLength="1" d="${path('atc', 1.3, 7)}" stroke="#5CD0B3" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="avc" pathLength="1" d="${path('avc', 1, 7)}" stroke="#C08CE8" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="mcL" x="${px(6.5) + 6}" y="${py(24) + 4}" fill="#F0AC5F">MC</text>
        <text data-a="atcL" x="${px(7) + 4}" y="${py(S.at('atc', 7)) - 6}" fill="#5CD0B3">ATC</text>
        <text data-a="avcL" x="${px(7) + 4}" y="${py(S.at('avc', 7)) + 14}" fill="#C08CE8">AVC</text>
        <path data-a="p12" pathLength="1" d="M${px(0)} ${py(12)} H${px(7.5)}" stroke="#EE8FC6" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="p12L" x="${px(0) + 8}" y="${py(12) + 16}" text-anchor="start" fill="#EE8FC6">$12</text>
        ${box(q12, v12, a12, 'band', '#8C93F5', '#8C93F5')}
        ${box(q12, 12, a12, 'r12', '#FFFFFF', '#FFFFFF')}
        <text data-a="r12L" x="${px(q12 / 2)}" y="${py((12 + a12) / 2) + 5}" text-anchor="middle" fill="#FFFFFF">loss</text>
        <path data-a="sup" pathLength="1" d="${path('mc', 3, 6.5)} M${px(0)} ${py(10)} V${py(0)}" stroke="#F0AC5F" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.9"/>
        <text data-a="supL" x="${px(6.5) + 6}" y="${py(24) + 24}" fill="#F0AC5F">S</text>`,
      steps: [['axes', 'draw', 0, 400], ['mc', 'draw', 200, 600], ['mcL', 'fade', 700, 200], ['atc', 'draw', 500, 600], ['atcL', 'fade', 1000, 200], ['avc', 'draw', 800, 600], ['avcL', 'fade', 1300, 200],
        ['p12', 'draw', 1400, 350], ['p12L', 'fade', 1650, 150], ['band', 'fade', 1750, 250], ['r12', 'fade', 1900, 250], ['r12L', 'fade', 2100, 200],
        ['sup', 'draw', 2250, 600], ['supL', 'fade', 2750, 200]],
      end: 2980,
    },
    parts: [
      { title: 'Profit as a rectangle', beat: 'price-drop', still: 'rect-formula' },
      { title: 'Loss as a rectangle', beat: 'at-10', still: 'loss-rect' },
      { title: 'The break-even price', beat: 'drag-profit', still: 'break-even' },
      { title: 'What shutting down costs', beat: 'below-14', still: 'close-guess' },
      { title: 'The shut-down price', beat: 'avc-curve', still: 'resolve' },
      { title: 'Supply and the long run', beat: 'supply-guess', still: 'two-prices' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'Should the farm stop growing at $12?', opts: { shut: 'Stop growing until prices recover', grow: 'Keep growing, even at a loss', same: 'It makes no difference' }, right: 'grow', see: 'resolve' },
      { beat: 'total-guess', q: 'The farm\'s total profit at $18', opts: { t18: '$18.00', t360: '$3.60', t90: '$90.00' }, right: 't18' },
      { beat: 'loss-guess', q: 'The farm\'s total loss at $10', opts: { l14: 'A loss of $14', l467: 'A loss of $4.67', l12: 'A loss of $12' }, right: 'l14' },
      { beat: 'close-guess', q: 'The farm\'s profit if it grows nothing', opts: { m14: 'A loss of $14', zero: '$0: no profit, no loss', m44: 'A loss of $44' }, right: 'm14' },
      { beat: 'supply-guess', q: 'The line that shows the farm\'s output', opts: { 'mc-above': 'MC above $10, and zero below $10', 'mc-all': 'All of the MC curve', atc: 'The ATC curve' }, right: 'mc-above' },
      { beat: 'your-turn', q: 'Your turn: a $10,000 loss, a $15,000 fixed cost', opts: { pe: 'Produce now; exit in the long run', se: 'Shut down now; exit in the long run', ps: 'Produce now; stay in the long run', ss: 'Shut down now; stay in the long run' }, right: 'pe', see: 'your-turn-why' },
    ],
  };
})();
