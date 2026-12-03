// Line art for "The Ruler Postulate": a girl with a ruler, a scruffy mutt with its mouth open, two students at a desk.
// Every picture is drawn as strokes in world coordinates (inches on the lesson's ruler), so it zooms with the camera.
(function (root) {
  const { Poly, Dot } = E;
  const WHITE = '#ffffff';

  // a smooth curve through the points (Catmull-Rom), open or closed
  function smooth(pts, closed = false, n = 8) {
    const N = pts.length, out = [];
    const at = (i) => (closed ? pts[((i % N) + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
    const segs = closed ? N : N - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    if (!closed) out.push(pts[N - 1]);
    return out;
  }
  const circle = (c, r, n = 40) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((i / n) * 2 * Math.PI), c[1] + r * Math.sin((i / n) * 2 * Math.PI)]);
  const ellipse = (c, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => [c[0] + rx * Math.cos((i / n) * 2 * Math.PI), c[1] + ry * Math.sin((i / n) * 2 * Math.PI)]);
  const ink = (pts, o = {}) => Poly(pts, Object.assign({ stroke: WHITE, width: 2, z: 5 }, o));
  const curve = (pts, o = {}) => ink(smooth(pts, !!o.closed), o);
  const dot = (p, r = 4.5) => new Dot(p, { r, style: { fill: WHITE, stroke: 'none' }, z: 6 });

  // the girl, standing behind the left end of the ruler (the ruler's line is y = 0)
  function girl() {
    return [
      ink(circle([1.5, 4.3], 0.72, 36), { closed: true }),                                  // head
      curve([[0.8, 4.5], [0.9, 5.1], [1.5, 5.4], [2.1, 5.1], [2.2, 4.5]]),                   // hair on top
      curve([[2.15, 5.0], [2.8, 4.85], [3.05, 4.2], [2.7, 3.7]]),                            // ponytail
      curve([[1.2, 4.0], [1.5, 3.85], [1.8, 4.0]], { width: 1.6 }),                          // smile
      dot([1.25, 4.45], 3.5), dot([1.75, 4.45], 3.5),                                        // eyes
      ink([[1.5, 3.58], [1.5, 3.25]]),                                                       // neck
      ink([[0.45, 0], [0.5, 2.5], [0.75, 3.1], [1.5, 3.3], [2.25, 3.1], [2.5, 2.5], [2.55, 0]]), // body
      curve([[0.7, 3.0], [0.3, 2.2], [0.15, 1.2], [0.1, 0.45]]),                             // arm to the ruler
      dot([0.1, 0.3], 5),                                                                    // hand
    ];
  }

  // the dog: a scruffy mutt facing us, pointed ears, mouth wide open; its lips are at 6 and 9 inches (y = 0)
  function dog() {
    const head = [[4.5, 0], [4.15, 0.5], [4.6, 0.85], [4.1, 1.3], [4.6, 1.65], [4.3, 2.2], [4.8, 2.55], [4.65, 3.1], [4.9, 3.45],
      [5.15, 5.35], [6.1, 4.0], [6.5, 4.2], [6.9, 3.95], [7.5, 4.25], [8.1, 3.95], [8.5, 4.2], [8.9, 4.0],
      [9.85, 5.35], [10.1, 3.45], [10.35, 3.1], [10.2, 2.55], [10.7, 2.2], [10.4, 1.65], [10.9, 1.3], [10.4, 0.85], [10.85, 0.5], [10.5, 0]];
    return [
      ink(head, { join: 'round' }),
      ink([[5.35, 4.1], [5.45, 4.85], [5.8, 4.2]], { width: 1.6 }), ink([[9.65, 4.1], [9.55, 4.85], [9.2, 4.2]], { width: 1.6 }), // inner ears
      ink([[7.2, 3.65], [7.4, 3.95], [7.5, 3.6], [7.7, 3.95], [7.8, 3.65]], { width: 1.6 }),   // forehead tuft
      dot([6.35, 2.95], 5), dot([8.65, 2.95], 5),                                              // eyes
      ink([[5.9, 3.35], [6.3, 3.45], [6.7, 3.3]], { width: 1.6 }), ink([[8.3, 3.3], [8.7, 3.45], [9.1, 3.35]], { width: 1.6 }), // brows
      curve([[6.5, 0.95], [6.35, 1.7], [6.7, 2.5], [7.5, 2.7], [8.3, 2.5], [8.65, 1.7], [8.5, 0.95]]),   // the muzzle: a rounded snout above the mouth
      ink(ellipse([7.5, 2.3], 0.4, 0.23), { closed: true, fill: WHITE, width: 2 }),            // a round nose on the snout
      ink([[7.5, 2.07], [7.5, 1.4]], { width: 1.6 }),                                          // from the nose down to the mouth
      curve([[6, 0], [6.25, 0.8], [7.5, 1.3], [8.75, 0.8], [9, 0]]),                           // the open mouth
      ink([[6.5, 1.0], [6.85, 1.1], [6.7, 0.55]], { closed: true, width: 1.6 }), ink([[8.15, 1.1], [8.5, 1.0], [8.3, 0.55]], { closed: true, width: 1.6 }), // fangs
      curve([[7.0, 0], [7.0, 0.4], [7.5, 0.62], [8.0, 0.4], [8.0, 0]], { width: 1.6 }),         // tongue
    ];
  }

  // a student at a desk: head, shoulders, one arm; `speaks` draws an open mouth
  function student(cx, o = {}) {
    const hy = 3.1, out = [
      ink(circle([cx, hy], 0.62, 32), { closed: true }),
      ink([[cx - 1.05, 1.0], [cx - 0.9, 1.8], [cx - 0.5, 2.3], [cx, 2.4], [cx + 0.5, 2.3], [cx + 0.9, 1.8], [cx + 1.05, 1.0]]),
      dot([cx - 0.22, hy + 0.08], 3.2), dot([cx + 0.22, hy + 0.08], 3.2),
    ];
    out.push(o.speaks ? ink(circle([cx, hy - 0.28], 0.1, 12), { closed: true, width: 1.6 }) : curve([[cx - 0.2, hy - 0.25], [cx, hy - 0.35], [cx + 0.2, hy - 0.25]], { width: 1.6 }));
    out.push(o.hair === 'long'
      ? curve([[cx - 0.62, hy - 0.4], [cx - 0.72, hy + 0.3], [cx - 0.3, hy + 0.72], [cx + 0.3, hy + 0.72], [cx + 0.72, hy + 0.3], [cx + 0.62, hy - 0.4]])
      : curve([[cx - 0.6, hy + 0.2], [cx - 0.3, hy + 0.65], [cx + 0.3, hy + 0.65], [cx + 0.6, hy + 0.2]]));
    return out;
  }
  // the desk the two students share
  function desk(x0, x1) {
    return [ink([[x0, 1.0], [x1, 1.0]], { width: 3 }), ink([[x0, 0.85], [x1, 0.85]], { width: 1.6 }), ink([[x0 + 0.4, 0.85], [x0 + 0.4, 0]]), ink([[x1 - 0.4, 0.85], [x1 - 0.4, 0]])];
  }

  root.RUL = { smooth, circle, ink, girl, dog, student, desk };
})(window);
