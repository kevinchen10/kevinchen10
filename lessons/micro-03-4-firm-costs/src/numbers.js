// The numbers of "Firm Costs", one place for the lesson, the teacher's guide and the tests. The cost curves are all made by the
// kit from these schedules (MICRO.costs), so MC meets the bottom of ATC and AVC by construction. Runs in the browser (window.NUM)
// and in Node (module.exports), where the numbers test pins every value that appears on screen.
(function (root) {
  const MICRO = typeof module !== 'undefined' && module.exports ? require('../../shared/src/micro.js') : root.MICRO;
  const range = (a, b) => { const out = []; for (let v = a; v <= b; v++) out.push(v); return out; };
  const N = {};

  // the wheat farm: 10 acres of land ($400 whatever the output), workers at $200, bushels from the production table
  N.WHEAT_P = MICRO.production({ L: range(0, 8), Q: [0, 19, 36, 51, 64, 75, 84, 91, 96] });
  N.WHEAT = MICRO.costs.fromProduction(N.WHEAT_P, { fc: 400, wage: 200 });
  N.POINTS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  // the salsa maker: $108 a day of rented equipment, whole cases a day (total cost per day)
  N.SALSA_Q = range(0, 10);
  N.SALSA_TC = [108, 120, 156, 216, 300, 408, 540, 696, 876, 1080, 1308];
  N.SALSA = MICRO.costs({ q: N.SALSA_Q, tc: N.SALSA_TC });

  // a typical firm: the measured "realistic" curves, FC $256 and VC = Q^3 - 12 Q^2 + 63 Q (MC lowest at 4, AVC at 6, ATC at 8)
  N.REAL = MICRO.costs({ q: range(0, 11), fc: 256, vc: (q) => q ** 3 - 12 * q ** 2 + 63 * q, mc: (q) => 3 * q ** 2 - 24 * q + 63 });

  // the roadside pie stand of the your turn: rent $9 a day, each pie costs 1.5 times the one before (the first costs $1)
  N.PIE_COST = [1, 1.5, 2.25, 3.375, 5.0625, 7.59375];
  N.PIE_VC = [0, 1, 2.5, 4.75, 8.125, 13.1875, 20.78125];
  N.PIE = MICRO.costs({ q: range(0, 6), fc: 9, vc: N.PIE_VC });

  // the grades of gpa-guess: an average so far, and the next grade
  N.GPA = { avg: 3.4, next: 3.0 };

  root.NUM = N;
  if (typeof module !== 'undefined' && module.exports) module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
