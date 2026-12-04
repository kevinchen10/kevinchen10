// The cube of this lesson, as pure geometry (no drawing): its corners in space and in the oblique picture, its twelve edges,
// how each edge relates to edge DL, the two places where edges cross in the picture, and the pieces an edge is cut into
// where another edge passes in front of it.
(function (root) {
  // corners in space, in edge lengths: x to the right, y up, z away from the viewer
  const V3 = { D: [0, 0, 0], K: [1, 0, 0], T: [1, 1, 0], L: [0, 1, 0], B: [0, 0, 1], R: [1, 0, 1], S: [1, 1, 1], E: [0, 1, 1] };
  // the oblique picture: the front face is a 4 by 4 square, the back face is shifted by (1.6, 1.2)
  const project = (p) => [-2 + 4 * p[0] + 1.6 * p[2], -2 + 4 * p[1] + 1.2 * p[2]];
  const V = Object.fromEntries(Object.entries(V3).map(([k, p]) => [k, project(p).map((x) => Math.round(x * 1000) / 1000)]));
  const EDGES = ['DK', 'KT', 'TL', 'DL', 'BR', 'RS', 'SE', 'EB', 'DB', 'KR', 'TS', 'LE'];
  const ends = (e) => [e[0], e[1]];
  const FACES = { front: ['D', 'K', 'T', 'L'], back: ['B', 'R', 'S', 'E'], left: ['D', 'B', 'E', 'L'], right: ['K', 'R', 'S', 'T'], top: ['L', 'T', 'S', 'E'], bottom: ['D', 'K', 'R', 'B'] };
  // seen from the front, above and to the left, the corner B and the three edges meeting at it are hidden
  const HIDDEN = ['DB', 'BR', 'EB'];
  const BOX = [-3.6, -3.2, 4.8, 4.4];
  const CENTER = [(BOX[0] + BOX[2]) / 2, (BOX[1] + BOX[3]) / 2];

  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // 'self', 'parallel' (same direction in space), 'perpendicular' (meet at a corner, at a right angle), or 'neither'
  function classOf(edge, ref = 'DL') {
    if (edge === ref) return 'self';
    const [a, b] = ends(edge), [c, d] = ends(ref);
    const u = sub(V3[b], V3[a]), w = sub(V3[d], V3[c]);
    if (cross(u, w).every((x) => x === 0)) return 'parallel';
    const shared = [a, b].some((p) => p === c || p === d);
    return shared && dot(u, w) === 0 ? 'perpendicular' : 'neither';
  }
  const edgesOf = (cls, ref = 'DL') => EDGES.filter((e) => classOf(e, ref) === cls);

  // the two crossings of the picture: [point, the edge of the back face, the edge of the front face]
  const CROSSINGS = [
    { at: [-0.4, 2], back: 'EB', front: 'TL' },
    { at: [2, -0.8], back: 'BR', front: 'KT' },
  ];
  // passes: for each crossing 'F' (the front face's edge passes in front, so the back edge is cut) or 'B' (the other way round)
  const MODES = { front: ['F', 'F'], back: ['B', 'B'], impossible: ['F', 'B'] };
  const cutEdges = (passes) => passes.map((p, i) => (p === 'F' ? CROSSINGS[i].back : CROSSINGS[i].front));
  // the pieces of an edge in the picture (a list of [p, q]); `gap` is the half-length of the break, in picture units
  function pieces(edge, passes, gap = 0.2) {
    const [a, b] = ends(edge), P = V[a], Q = V[b];
    const cuts = [];
    cutEdges(passes || []).forEach((e, i) => { if (e === edge) cuts.push(CROSSINGS[i].at); });
    if (!cuts.length) return [[P, Q]];
    const len = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[0] - P[0]) / len, (Q[1] - P[1]) / len];
    const ts = cuts.map((c) => (c[0] - P[0]) * u[0] + (c[1] - P[1]) * u[1]).sort((x, y) => x - y);
    const out = [];
    let from = 0;
    for (const t of ts) { out.push([[P[0] + u[0] * from, P[1] + u[1] * from], [P[0] + u[0] * (t - gap), P[1] + u[1] * (t - gap)]]); from = t + gap; }
    out.push([[P[0] + u[0] * from, P[1] + u[1] * from], Q]);
    return out;
  }
  // the places where two edges of the picture cross each other (not at a shared corner)
  function crossings(G) {
    const out = [];
    for (let i = 0; i < EDGES.length; i++) for (let j = i + 1; j < EDGES.length; j++) {
      const [a, b] = ends(EDGES[i]), [c, d] = ends(EDGES[j]);
      if (G.segmentsCross(V[a], V[b], V[c], V[d])) out.push([EDGES[i], EDGES[j]]);
    }
    return out;
  }
  // a small right-angle mark in space at corner `v`, between the edges along axes a and b (0 x, 1 y, 2 z), as 3 picture points
  function square3(v, a, b, size = 0.1) {
    const p = V3[v].slice(), at = (da, db) => { const q = p.slice(); q[a] += da; q[b] += db; return project(q); };
    const sa = V3[v][a] === 1 ? -size : size, sb = V3[v][b] === 1 ? -size : size;
    return [at(sa, 0), at(sa, sb), at(0, sb)];
  }

  const API = { V3, V, project, EDGES, FACES, HIDDEN, BOX, CENTER, classOf, edgesOf, CROSSINGS, MODES, cutEdges, pieces, crossings, square3, ends };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CUBE = API;
})(typeof window !== 'undefined' ? window : globalThis);
