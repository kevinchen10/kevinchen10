// The numbers of "Points, Lines, and Planes": where the posts and points sit, and the counts of lines they make.
// Pure maths (no drawing), so it loads in the browser (window.PTS) and in Node for the tests.
(function (root) {
  const G = root.G || (typeof require !== 'undefined' ? require('../../shared/src/geom.js') : null);

  // ---- the desert seen from above: a box in world units, and eight long straight lines (a point and a direction each)
  const DESERT = [-10, -6, 10, 6];
  const SEEDS = [[[-3, 2], 8], [[4, -1], -20], [[0, 0], 52], [[-5, -3], 80], [[6, 3], 140], [[-2, -4], 25], [[2.5, 3.5], -70], [[-6, 4], -35]];
  const MARGIN = 0.7; // the lines stop this far inside the box, where the posts stand
  function desertLines() {
    const box = [DESERT[0] + MARGIN, DESERT[1] + MARGIN, DESERT[2] - MARGIN, DESERT[3] - MARGIN];
    return SEEDS.map(([p, deg]) => {
      const q = [p[0] + Math.cos(deg * Math.PI / 180), p[1] + Math.sin(deg * Math.PI / 180)];
      return G.clipLine(p, q, box);
    });
  }

  // ---- three noncollinear points A, B, C: no line holds all three (C sits well off the line through A and B)
  const ABC = { A: [-3.4, -1.2], B: [3.6, -0.3], C: [0.3, 2.2] };
  // distance from point r to the line through p and q
  function distToLine(p, q, r) {
    const cross = Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return cross / Math.hypot(q[0] - p[0], q[1] - p[1]);
  }
  // the foot of the perpendicular from r to the line through p and q
  function footOnLine(p, q, r) {
    const d = [q[0] - p[0], q[1] - p[1]], t = ((r[0] - p[0]) * d[0] + (r[1] - p[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return [p[0] + d[0] * t, p[1] + d[1] * t];
  }

  // ---- two straight lines: l is y = 0.3(x + 3); m turns about its point Q (where B landed on it), from its first
  // direction psi0 through psi1 and back to psi2 (radians). crossAt(psi) is the one point the two lines share.
  const ONCE = { Q: [3, -1.8], psi0: Math.atan2(-0.3, 1), psi1: -110 * Math.PI / 180, psi2: -60 * Math.PI / 180 };
  function crossAt(psi) {
    const [qx, qy] = ONCE.Q, c = Math.cos(psi), s = Math.sin(psi);
    const t = (0.3 * (qx + 3) - qy) / (s - 0.3 * c);
    return [qx + t * c, qy + t * s];
  }

  // ---- point sets for counting lines
  const THREE = [['a', [-4, -2]], ['b', [4, -1.5]], ['c', [0, 3.5]]];
  const FOUR = [['a', [-4.5, -1.5]], ['b', [2, -3]], ['c', [5, 1]], ['d', [-1, 3.5]]];
  const FIVE = [['q1', [-4, -2]], ['q2', [3, -3]], ['q3', [5, 1.5]], ['q4', [0, 4]], ['q5', [-5, 2]]];
  const FIVE_CLIP = [-8, -5, 8, 6];
  const SIX = [['s1', [-4, -1.5]], ['s2', [-1, -3.2]], ['s3', [3, -2.6]], ['s4', [4.6, 0.8]], ['s5', [1, 3.4]], ['s6', [-3.2, 2.6]]];
  const SIX_CLIP = [-8, -4.0, 8, 5];
  const DECAGON_R = 4;
  const TEN = [...Array(10)].map((_, k) => {
    const a = Math.PI / 2 + 2 * Math.PI * k / 10;
    return ['t' + (k + 1), [DECAGON_R * Math.cos(a), DECAGON_R * Math.sin(a)]];
  });
  // the count line for the guess: coordinate c sits at x = at + unit * c
  const COUNT_LINE = { y: -6.6, at: -7.5, unit: 0.5, span: [0, 30] };

  // how many lines n points determine when no three are collinear
  const linesFor = (n) => n * (n - 1) / 2;
  // every pair of ids, in order
  function pairsOf(ids) {
    const out = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) out.push([ids[i], ids[j]]);
    return out;
  }
  // the smallest distance from any of the points to the line through two others (a number well above 0 when no three are collinear)
  function minSeparation(list) {
    const P = list.map((x) => x[1]);
    let best = Infinity;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = 0; k < P.length; k++) {
      if (k !== i && k !== j) best = Math.min(best, distToLine(P[i], P[j], P[k]));
    }
    return best;
  }
  // true when some three of the points lie on one line
  function anyThreeCollinear(list) {
    const P = list.map((x) => x[1]);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) if (G.collinear(P[i], P[j], P[k], 1e-9)) return true;
    return false;
  }

  // ---- the guess about the number of lines for ten points, and why 90 tempts
  const TEN_OPTIONS = [['n45', 45], ['n50', 50], ['n90', 90], ['n100', 100]];
  const tenTimesNine = 10 * 9;

  // ---- the ruler at the end: the dog's mouth spans from 6 to 9 inches
  const MOUTH = [6, 9];

  const PTS = { DESERT, SEEDS, desertLines, ABC, ONCE, crossAt, distToLine, footOnLine, THREE, FOUR, FIVE, FIVE_CLIP, SIX, SIX_CLIP, TEN, DECAGON_R, COUNT_LINE, linesFor, pairsOf, minSeparation, anyThreeCollinear, TEN_OPTIONS, tenTimesNine, MOUTH };
  if (typeof module !== 'undefined' && module.exports) module.exports = PTS;
  else root.PTS = PTS;
})(typeof window !== 'undefined' ? window : globalThis);
