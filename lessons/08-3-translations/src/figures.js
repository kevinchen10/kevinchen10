// Line art and numbers for "Translations": the barber shop with facing mirrors (the customer and the chain of images that
// starts in the right mirror), triangle ABC between two parallel mirrors, a dog sliding to the lower right, and the
// tortoises of the teaser. Everything here is plain data (CH8.figure specs, points and pure maths), so it also loads in
// Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: the first mirror ℓ₁ lavender, the second mirror ℓ₂ violet; the first
// image (△DEF, the odd barber images) gold; the second image (△GHI, the even barber images), the tracks and the slide
// (magnitude) pink; the gap d between the mirrors teal; names white.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', lav: '#c08ce8', peri: '#8c93f5', gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const r3 = (v) => Math.round(v * 1000) / 1000;
  F.r3 = r3;
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.add = (p, v) => [r3(p[0] + v[0]), r3(p[1] + v[1])];
  const shift = (pts, dx, dy) => pts.map(([x, y]) => [r3(dx + x), r3(dy + y)]);

  // ---------------------------------------------------------------- the barber shop
  // the right mirror ℓ₁ at x = 2, the left mirror ℓ₂ at x = −2 (4 apart), the floor at y = −2.4; the customer sits at
  // x = 0 facing right. The chain of images that starts in the right mirror: image 1 at 4 (faces left), image 2 at −8
  // (faces right), image 3 at 12 (faces left), image 4 at −16 (faces right).
  F.SHOP = {
    floor: -2.4, top: 3.2, gap: 4,
    l1: [[2, -2.4], [2, 3.2]], l2: [[-2, -2.4], [-2, 3.2]],
    centers: [0, 4, -8, 12, -16],
    box: [-10, -3.5, 14, 4.2], boxNarrow: [-9.4, -3.5, 13.4, 4.2],
    wide: [-17.6, -3.5, 14, 4.2],
    // the resolve on a wide stage: room below the floor for the words under the images
    wideLow: [-17.6, -4.4, 14, 4.2],
    // the tracing's handle, on the paper in front of the customer's chest; image 2 is the customer slid 8 to the left
    handle: [0.2, 0.3],
    numY: 2.35, faceY: -2.85, flipY: -3.3, arrowY: -2.95, gapY: 3.55,
  };
  // the customer in side view, facing right: chair, body and legs, a shoe, the head with its nose
  const MAN = [
    { pts: [[-0.75, -2.4], [-0.75, -0.6], [0.55, -0.6], [0.55, -2.4]] }, // the chair: back legs, seat, front legs
    { pts: [[-0.75, -0.6], [-0.75, 1.0]] }, // the chair's back
    { pts: [[-0.32, 0.9], [-0.32, -0.45], [0.7, -0.45], [0.95, -1.6]] }, // body, thighs and shins, facing right
    { pts: [[0.95, -1.6], [1.25, -1.6]] }, // the shoe, pointing right
    { pts: [[-0.32, 0.6], [0.35, 0.1]] }, // the arm, reaching forward to the knee
    { pts: [[0.16, 1.62], [0.36, 1.38], [0.4, 1.12], [0.24, 0.92], [-0.12, 0.88], [-0.44, 1.1], [-0.5, 1.46], [-0.3, 1.74], [0.0, 1.8], [0.16, 1.62]], closed: true }, // the head
    { pts: [[0.36, 1.38], [0.56, 1.32], [0.4, 1.2]] }, // the nose, so the facing shows
  ];
  F.manSpec = (id = 'man') => ({ id, paths: MAN.map((p) => ({ pts: p.pts.map((q) => q.slice()), closed: !!p.closed })), points: {} });
  // the tracing: the customer copied onto a sheet of see-through paper (the sheet is the first path)
  F.SHEET = [[-1.05, -2.3], [1.45, -2.3], [1.45, 2.05], [-1.05, 2.05]];
  F.tracingSpec = (id = 'tracing') => ({ id, paths: [{ pts: F.SHEET.map((q) => q.slice()), closed: true }, ...F.manSpec().paths], points: {} });
  // which way a figure faces after a run of reflections through vertical mirrors: +1 right, −1 left
  F.facing = (n) => (n % 2 === 0 ? 1 : -1);
  // the x-shift of image n: reflections through x = 2 and x = −2 in turn, starting with the right one
  F.imageX = (n) => {
    let a = 1, b = 0; // x -> a x + b
    for (let k = 0; k < n; k++) { const m = k % 2 === 0 ? 2 : -2; a = -a; b = 2 * m - b; }
    return { a, b };
  };

  // ---------------------------------------------------------------- the triangles
  // ℓ₁ at x = 0, ℓ₂ at x = 6 (d = 6); A (−4.5, 1.6), B (−2.2, 0.4), C (−3.8, −1.4). B and C are fixed offsets from A, so
  // dragging A moves the triangle without turning it.
  F.TRI = {
    l1x: 0, l2x: 6, A: [-4.5, 1.6], dB: [2.3, -1.2], dC: [0.7, -3.0],
    yTop: 3.3, yBot: -2.9, dimY: 2.75, markY: -0.5, handleY: -2.4,
    box: [-6, -3, 11, 3.3], boxNarrow: [-5.4, -3, 10.6, 3.3],
    // the drag: A in a box, ℓ₂ sideways; snapped to tenths so the readouts are exact
    aBox: [-4.6, 0.8, -3, 2.2], l2Range: [5, 7], snap: 0.1,
    dragBox: [-5.2, -3, 13.4, 3.3], dragBoxNarrow: [-5.8, -3, 13.4, 3.3],
    // the count on a phone: the track AG alone, from A to G, with the gap's bracket above it
    countBoxNarrow: [-5.2, -2.6, 8.2, 4.8],
    // your turn (ℓ₂ first, then ℓ₁): A goes to (16.5, 1.6), then to (−16.5, 1.6)
    orderBox: [-17.6, -3, 17.6, 3.3], orderBoxA: [-6.4, -3, 17.6, 3.3], orderBoxB: [-17.6, -3, 7.2, 3.3], bothBox: [-17.6, -3, 10.8, 3.3],
  };
  F.triPts = (A = F.TRI.A) => ({ A: A.slice(), B: F.add(A, F.TRI.dB), C: F.add(A, F.TRI.dC) });
  F.l1 = (x = F.TRI.l1x) => [[x, -3], [x, 3.5]];
  F.l2 = (x = F.TRI.l2x) => [[x, -3], [x, 3.5]];
  // the reflection of x through the vertical line at m
  F.flipX = (p, m) => [r3(2 * m - p[0]), p[1]];
  // the pieces of the track AG, cut where it crosses the mirrors: A to ℓ₁, ℓ₁ to D, D to ℓ₂, ℓ₂ to G
  F.pieces = (A = F.TRI.A, l1x = F.TRI.l1x, l2x = F.TRI.l2x) => {
    const D = F.flipX(A, l1x), G = F.flipX(D, l2x);
    return { D, G, s: r3(l1x - A[0]), ds: r3(l2x - D[0]), AG: r3(G[0] - A[0]), d: r3(l2x - l1x) };
  };

  // ---------------------------------------------------------------- the dog
  // a simple dog of our own, 2.4 wide, facing right, drawn about its anchor; it slides from (−3, 1.2) to (2.2, −1.2)
  const DOG = [
    { pts: [[-0.85, 0.15], [0.5, 0.15], [0.62, -0.42], [-0.85, -0.42]], closed: true }, // body
    { pts: [[0.42, 0.1], [0.5, 0.52], [0.8, 0.64], [1.2, 0.42], [1.2, 0.26], [0.72, 0.18], [0.42, 0.1]], closed: true }, // head and snout
    { pts: [[0.56, 0.55], [0.46, 0.82], [0.72, 0.62]] }, // ear
    { pts: [[0.48, -0.42], [0.52, -0.95]] }, { pts: [[0.24, -0.42], [0.24, -0.95]] }, // front legs
    { pts: [[-0.52, -0.42], [-0.56, -0.95]] }, { pts: [[-0.76, -0.42], [-0.8, -0.95]] }, // back legs
    { pts: [[-0.85, 0.1], [-1.2, 0.5]] }, // tail
  ];
  F.DOG = { start: [-3, 1.2], end: [2.2, -1.2], box: [-6, -3.2, 6, 3.4], m1: [-1.7, 0.6], m2: [0.9, -0.6], eye: [0.86, 0.44] };
  F.DOG.v = [r3(F.DOG.end[0] - F.DOG.start[0]), r3(F.DOG.end[1] - F.DOG.start[1])];
  F.DOG.len = Math.hypot(F.DOG.v[0], F.DOG.v[1]);
  // each mirror runs across the slide (perpendicular to it), through its point
  const across = (p) => { const u = [-F.DOG.v[1] / F.DOG.len, F.DOG.v[0] / F.DOG.len]; return [[r3(p[0] - 3 * u[0]), r3(p[1] - 3 * u[1])], [r3(p[0] + 3 * u[0]), r3(p[1] + 3 * u[1])]]; };
  F.DOG.l1 = across(F.DOG.m1);
  F.DOG.l2 = across(F.DOG.m2);
  F.DOG.gap = Math.abs(((F.DOG.m2[0] - F.DOG.m1[0]) * F.DOG.v[0] + (F.DOG.m2[1] - F.DOG.m1[1]) * F.DOG.v[1]) / F.DOG.len);
  F.dogSpec = (id = 'dog', at = F.DOG.start) => ({
    id, paths: DOG.map((p) => ({ pts: shift(p.pts, at[0], at[1]), closed: !!p.closed })),
    points: { E: { p: F.add(at, F.DOG.eye), name: '', dot: true } },
  });

  // ---------------------------------------------------------------- the teaser: two tortoises
  const TORT = [
    { pts: [[-1.1, 0], [-1.0, 0.42], [-0.7, 0.74], [-0.25, 0.9], [0.25, 0.9], [0.7, 0.74], [1.0, 0.42], [1.1, 0]], closed: true }, // shell
    { pts: [[-0.45, 0.02], [-0.3, 0.5], [0.3, 0.5], [0.45, 0.02]] }, // a plate on the shell
    { pts: [[1.05, 0.2], [1.35, 0.42], [1.65, 0.38], [1.72, 0.18], [1.5, 0.04], [1.1, 0.06]] }, // head
    { pts: [[0.6, 0], [0.7, -0.35], [0.9, -0.35]] }, { pts: [[-0.6, 0], [-0.7, -0.35], [-0.5, -0.35]] }, // legs
    { pts: [[-1.1, 0.1], [-1.38, -0.05]] }, // tail
  ];
  F.TORT = { at: [0, 1.0], turnAbout: [0.3, 0], box: [-3.4, -2.6, 3.4, 2.6] };
  F.tortoiseSpec = (id = 'tortoise') => ({ id, paths: TORT.map((p) => ({ pts: shift(p.pts, F.TORT.at[0], F.TORT.at[1]), closed: !!p.closed })), points: {} });

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
