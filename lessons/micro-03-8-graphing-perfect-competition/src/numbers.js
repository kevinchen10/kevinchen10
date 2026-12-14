// The numbers of "Graphing Perfect Competition" (window.NUM; also loads in Node): the course's tomato farm built once through the kit,
// the points the lesson names, and the loss from growing at a low price. Pure: nothing here draws.
(function (root) {
  const MICRO = root.MICRO || require('../../shared/src/micro.js');
  const S = MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [14, 30, 36, 44, 56, 72, 92, 116] });
  const N = { S, FC: 14 };
  // the named points as [bushels, dollars]
  N.E = [5, 18]; N.Z = [5, S.at('atc', 5)]; N.A = [3, 10]; N.Y = [3, S.at('atc', 3)]; N.C = [4, 14]; N.B = [3.5, 12];
  // output when growing at price p, even below the shut-down price (MC's rising branch), and the profit that makes
  N.qGrow = (p) => S.qRising(p);
  N.growProfit = (p) => { const q = S.qRising(p); return (p - S.at('atc', q)) * q; };
  N.shutProfit = () => -S.fc;
  // the profit the learner sees: exact at a whole number of bushels, else the table's value at the best whole-bushel output
  // (never a number that disagrees with the cost table of the earlier lessons)
  N.shown = (p, q) => {
    if (!(q > 0)) return 0;
    if (Math.abs(q - Math.round(q)) < 0.02) return Math.round(p * Math.round(q) - S.at('tc', Math.round(q)));
    let best = -Infinity;
    for (let k = 1; k <= 7; k++) best = Math.max(best, p * k - S.at('tc', k));
    return Math.round(best * 100) / 100;
  };
  // the fixed-cost band between AVC and ATC, from 0 to q
  N.band = (q) => (S.at('atc', q) - S.at('avc', q)) * q;
  // the your turn: a business whose loss while producing is $10,000 and whose fixed cost is $15,000 (and the second part, $6,000)
  N.YT = { loss: 10000, fc: 15000, fc2: 6000 };
  N.YT.trMinusVc = N.YT.fc - N.YT.loss;     // 5,000: revenue above variable cost
  N.YT.trMinusVc2 = N.YT.fc2 - N.YT.loss;   // -4,000
  root.NUM = N;
  if (typeof module !== 'undefined' && module.exports) module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
