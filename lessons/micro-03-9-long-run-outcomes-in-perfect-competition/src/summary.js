// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the firm-and-market pair: industry supply for
// 100 farms with the farm's profit rectangle at $18; supply shifts right twice while the price line falls to $14 and the rectangle
// closes to a line; the dashed LRS draws. Same numbers as the lesson: the tomato farm's schedule through the kit, industry supply
// n (P + 2) / 4, market demand P = 22 - 0.008 Q.
(function () {
  // the farm's MC and ATC from the kit's cost curve, every 0.1 bushel from 0 to 7.5 (999 where off the chart)
  const CURVE = { mc: [999,999,999,999,999,16,14.91,13.68,12.37,11.04,9.75,8.56,7.53,6.72,6.19,6,6.031,6.119,6.258,6.438,6.654,6.897,7.161,7.438,7.72,8,8.321,8.711,9.141,9.58,10,10.4,10.8,11.2,11.6,12,12.4,12.8,13.2,13.6,14,14.4,14.8,15.2,15.6,16,16.4,16.8,17.2,17.6,18,18.4,18.8,19.2,19.6,20,20.4,20.8,21.2,21.6,22,22.4,22.8,23.2,23.6,24,24.4,24.8,25.2,25.6,26,999,999,999,999,999], atc: [999,161.625,91,67.042,54.75,47.125,41.833,37.875,34.75,32.181,30,28.101,26.416,24.907,23.549,22.324,21.223,20.241,19.376,18.628,18,17.463,16.981,16.552,16.168,15.828,15.528,15.264,15.034,14.836,14.667,14.522,14.399,14.295,14.21,14.141,14.087,14.047,14.02,14.005,14,14.005,14.019,14.041,14.072,14.11,14.156,14.208,14.266,14.331,14.4,14.474,14.554,14.638,14.726,14.818,14.914,15.014,15.117,15.224,15.333,15.446,15.561,15.679,15.8,15.923,16.048,16.176,16.306,16.438,16.571,999,999,999,999,999] };
  const S = { at: (key, q) => { const v = CURVE[key][Math.round(q * 10)]; return v === undefined ? 999 : v; } };
  const X = (q) => 34 + q * 0.095, Y = (p) => 270 - p * (250 / 24), XF = (q) => 262 + q * (190 / 7.5);
  const f1 = (v) => v.toFixed(1);
  const sup = (n) => { let d = ''; for (let p = 10; p <= 24.01; p += 0.5) d += `${p === 10 ? 'M' : 'L'}${f1(X(n * (p + 2) / 4))} ${f1(Y(p))} `; return d.trim(); };
  const fn = (key, q0, q1) => { let d = '', on = false; for (let q = q0; q <= q1 + 1e-9; q += 0.1) { const v = S.at(key, q); if (!(v <= 24)) { on = false; continue; } d += `${on ? 'L' : 'M'}${f1(XF(q))} ${f1(Y(v))} `; on = true; } return d.trim(); };
  const dem = `M${f1(X(0))} ${f1(Y(22))} L${f1(X(2000))} ${f1(Y(6))}`;
  const atc5 = S.at('atc', 5), dy = Y(14) - Y(18);
  const r = (c) => `stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"`;
  window.LESSON_SUMMARY = {
    key: '<span class="c-pink">P</span> = <span class="c-gold">MC</span> = lowest <span class="c-teal">ATC</span> <span class="c-gray">in the long run</span><br><span class="c-white">zero economic profit</span>',
    keep: [
      'Industry supply adds up the <span class="c-gold">firms’ supply curves</span>.',
      'Profit brings entry, losses bring exit, until <span class="c-pink">P</span> = lowest <span class="c-teal">ATC</span>.',
      'Long-run supply is flatter, here flat. Productively efficient (P = lowest <span class="c-teal">ATC</span>) and allocatively efficient (P = <span class="c-gold">MC</span>).',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="axes" pathLength="1" d="M34 20 V270 H224 M262 20 V270 H452" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="dem" pathLength="1" d="${dem}" ${r('#FFFFFF')}/>
        <path data-a="s1" pathLength="1" d="${sup(100)}" ${r('#F0AC5F')}/>
        <path data-a="mc" pathLength="1" d="${fn('mc', 2.5, 6.6)}" ${r('#F0AC5F')}/>
        <path data-a="atc" pathLength="1" d="${fn('atc', 1.4, 7)}" ${r('#5CD0B3')}/>
        <rect data-a="rect" x="${f1(XF(0))}" y="${f1(Y(18))}" width="${f1(XF(5) - XF(0))}" height="${f1(Y(atc5) - Y(18))}" fill="#FFFFFF" fill-opacity="0.18" stroke="#FFFFFF" stroke-width="1.5" style="opacity:0"/>
        <g data-a="pl" data-from="0 0" data-to="0 ${f1(dy)}"><path d="M34 ${f1(Y(18))} H224 M262 ${f1(Y(18))} H452" stroke="#EE8FC6" stroke-width="2.5" fill="none"/></g>
        <path data-a="s2" pathLength="1" d="${sup(167)}" ${r('#F0AC5F')} stroke-opacity="0.5"/>
        <path data-a="s3" pathLength="1" d="${sup(250)}" ${r('#F0AC5F')}/>
        <path data-a="line" d="M${f1(XF(0))} ${f1(Y(14))} H${f1(XF(4))}" stroke="#FFFFFF" stroke-width="2" fill="none" style="opacity:0"/>
        <path data-a="lrs" pathLength="1" d="M34 ${f1(Y(14))} H224" stroke="#F0AC5F" stroke-width="3" stroke-dasharray="8 6" fill="none"/>
        <text x="${f1(X(1650))}" y="${f1(Y(23))}" fill="#F0AC5F" font-size="14">S</text><text x="${f1(X(1900))}" y="${f1(Y(8.6))}" fill="#FFFFFF" font-size="14">D</text>
        <text x="${f1(XF(6.2))}" y="${f1(Y(23))}" fill="#F0AC5F" font-size="14">MC</text><text x="${f1(XF(6.75))}" y="${f1(Y(18.6))}" fill="#5CD0B3" font-size="14">ATC</text>
        <text x="${f1(X(1500))}" y="${f1(Y(14) - 6)}" fill="#F0AC5F" font-size="13">LRS</text>`,
      steps: [['axes', 'draw', 0, 350], ['dem', 'draw', 150, 450], ['s1', 'draw', 300, 500], ['mc', 'draw', 300, 450], ['atc', 'draw', 400, 450], ['pl', 'fade', 800, 250],
        ['rect', 'fade', 1000, 300], ['s2', 'draw', 1300, 450], ['s3', 'draw', 1550, 450], ['pl', 'move', 1500, 700], ['rect', 'fade', 1500, 1],
        ['line', 'fade', 2200, 250], ['lrs', 'draw', 2300, 600]],
      end: 2900,
    },
    parts: [
      { title: 'Demand jumps', beat: 'demand-up', still: 'hook-guess' },
      { title: 'Adding up the farms', beat: 'run-lengths', still: 'market-eq' },
      { title: 'Entry', beat: 'firm-profit', still: 'stepper' },
      { title: 'Long-run equilibrium', beat: 'lr-eq', still: 'firm-shrinks' },
      { title: 'When demand rises', beat: 'back-to-hook', still: 'resolve' },
      { title: 'Long-run supply', beat: 'flatter', still: 'cost-slopes' },
      { title: 'What the long run delivers', beat: 'same-mc', still: 'grapes' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'After demand rises, the price over the next years', opts: { back: 'It falls back toward where it was', stays: 'It stays high', higher: 'It keeps climbing' }, right: 'back', see: 'resolve' },
      { beat: 'hundred-guess', q: 'Bushels from 100 farms at $18', opts: { q500: '500 bushels', q5: '5 bushels', q1800: '1,800 bushels' }, right: 'q500' },
      { beat: 'entry-guess', q: 'Existing farms earn a profit and entry is free', opts: { enter: 'New farms start growing tomatoes', keep: 'Nothing: the 100 farms keep it', leave: 'Some farms leave' }, right: 'enter' },
      { beat: 'shift-guess', q: 'What entry does to industry supply', opts: { right: 'S shifts right: more at each price', left: 'S shifts left: less at each price', none: 'S stays put; only the price moves' }, right: 'right' },
      { beat: 'your-turn', q: 'Your turn: eggs, after demand falls', opts: { same: 'Back at its old price', lower: 'Lower than before, for good', higher: 'Higher than before' }, right: 'same', see: 'your-turn-why' },
    ],
  };
})();
