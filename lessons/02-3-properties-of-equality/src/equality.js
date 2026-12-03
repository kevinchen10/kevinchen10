// The numbers of "Properties of Equality", as pure functions (they also load in Node for the tests).
// The equation 7 + x = 4(x - 2): its two sides as lengths, the six solved lines with their reasons, the four
// points S, O, D, A, the four points M, T, A, L, and the three relations the learner sorts.
(function (root) {
  const EQ = {};

  // ---- the equation: left side 7 + x (teal), right side 4(x - 2) (gold)
  EQ.left = (x) => 7 + x;
  EQ.right = (x) => 4 * (x - 2);
  EQ.ANSWER = 5;
  // x is 2 to 8 in steps of one half; the x-line puts x at world 4x - 8, which is also the gold bar's length
  EQ.xWorld = (x) => 4 * x - 8;
  EQ.RANGE = [2, 8];
  EQ.solves = (x) => EQ.left(x) === EQ.right(x);

  // ---- the solution: each line says "l = r"; lf and rf are the two sides as functions of x
  EQ.STEPS = [
    { id: 'distrib', bothGold: true, l: '4(x-2)', r: '4x-8', lf: (x) => 4 * (x - 2), rf: (x) => 4 * x - 8, why: 'distributive property' },
    { id: 'trans', l: '7+x', r: '4x-8', lf: (x) => 7 + x, rf: (x) => 4 * x - 8, why: 'transitive property' },
    { id: 'sub', l: '7', r: '3x-8', lf: () => 7, rf: (x) => 3 * x - 8, why: 'subtraction property (x taken from each side)' },
    { id: 'add', l: '15', r: '3x', lf: () => 15, rf: (x) => 3 * x, why: 'addition property (8 added to each side)' },
    { id: 'div', l: '5', r: 'x', lf: () => 5, rf: (x) => x, why: 'division property (each side divided by 3)' },
    { id: 'sym', l: 'x', r: '5', lf: (x) => x, rf: () => 5, why: 'symmetric property' },
  ];
  // the two sides of a line at a given x
  EQ.sides = (id, x) => { const s = EQ.STEPS.find((t) => t.id === id); return [s.lf(x), s.rf(x)]; };
  // does the line hold at this x?
  EQ.holds = (id, x) => { const [a, b] = EQ.sides(id, x); return a === b; };

  // ---- S, O, D, A on a line (world x of each point); the facts and the conclusion
  EQ.SODA = { S: 0, O: 3, D: 6, A: 10 };
  EQ.dist = (pts, a, b) => Math.abs(pts[b] - pts[a]);
  EQ.sodaFacts = (p = EQ.SODA) => ({
    fact1: EQ.dist(p, 'S', 'O') === EQ.dist(p, 'O', 'D'),
    fact2: EQ.dist(p, 'O', 'D') + EQ.dist(p, 'D', 'A') === EQ.dist(p, 'O', 'A'),
    conclusion: EQ.dist(p, 'S', 'O') + EQ.dist(p, 'D', 'A') === EQ.dist(p, 'O', 'A'),
  });

  // ---- M, T, A, L on a line: T is halfway from M to A, and AL = MT (so MA = 2 MT and MA = TL)
  EQ.MTAL = { M: 0, T: 2, A: 4, L: 6 };

  // ---- relations: a relation is a function (a, b) -> boolean over a small cast
  EQ.props = (rel, cast) => ({
    reflexive: cast.every((a) => rel(a, a)),
    symmetric: cast.every((a) => cast.every((b) => !rel(a, b) || rel(b, a))),
    transitive: cast.every((a) => cast.every((b) => cast.every((c) => !(rel(a, b) && rel(b, c)) || rel(a, c)))),
  });
  EQ.isEquivalence = (rel, cast) => { const p = EQ.props(rel, cast); return p.reflexive && p.symmetric && p.transitive; };
  // the cast the lesson draws: three snails, a row of balls with colors and heights, three friends
  EQ.SNAIL_PACE = { A: 2, B: 2, C: 2 };   // every snail crawls 2 units a minute
  EQ.BALLS = [{ id: 'p', color: 'red', age: 5 }, { id: 'q', color: 'red', age: 3 }, { id: 'r', color: 'blue', age: 3 }, { id: 's', color: 'blue', age: 1 }];
  EQ.FRIENDS = [['A', 'B'], ['B', 'C']];   // A knows B, B knows C, A does not know C
  EQ.RELATIONS = {
    r1: { text: 'is the same color as', rel: (a, b) => a.color === b.color, cast: EQ.BALLS },
    r2: { text: 'is older than', rel: (a, b) => a.age > b.age, cast: EQ.BALLS },
    r3: { text: 'is a friend of', rel: (a, b) => EQ.FRIENDS.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), cast: ['A', 'B', 'C'] },
  };
  EQ.KEY = { r1: 'like', r2: 'not', r3: 'not' };

  if (typeof module !== 'undefined' && module.exports) module.exports = EQ;
  else root.EQ = EQ;
})(typeof window !== 'undefined' ? window : globalThis);
