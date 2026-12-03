// Line art for "Points, Lines, and Planes": a desert from above, posts and strings, a camera on its stand,
// boards, a dog and a girl with a ruler. Everything is new, stroke-only, and drawn in world units (y up).
// Colors: lavender is the words "point", "line", "plane" and the plane's surface; periwinkle is the lines the learner draws and their count;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong; teal is the ruler's two numbers.
(function (root) {
  const { Poly, Line, Dot, Label, Text } = E;
  const K = { text: '#ffffff', muted: '#888888', faint: '#444444', dune: '#4b4b4b', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255',
    lav: '#c08ce8', peri: '#8c93f5', teal: '#5cd0b3' };
  const ap = (p, q) => [p[0] + q[0], p[1] + q[1]];

  // ---------------------------------------------------------------- curves
  // Catmull-Rom through the points (open or closed), `n` samples per span
  function spline(pts, closed = false, n = 8) {
    const P = closed ? pts : [pts[0], ...pts, pts[pts.length - 1]];
    const out = [];
    const at = (i) => P[((i % P.length) + P.length) % P.length];
    const spans = closed ? pts.length : pts.length - 1;
    for (let s = 0; s < spans; s++) {
      const [p0, p1, p2, p3] = closed ? [at(s - 1), at(s), at(s + 1), at(s + 2)] : [P[s], P[s + 1], P[s + 2], P[s + 3]];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((c) => 0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
      }
    }
    if (!closed) out.push(pts[pts.length - 1].slice());
    return out;
  }
  // corner-cutting (Chaikin) on a closed polygon: sharp tips become soft
  function soften(pts, rounds = 2) {
    let P = pts;
    for (let r = 0; r < rounds; r++) {
      const Q = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        Q.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
      }
      P = Q;
    }
    return P;
  }
  const circle = (c, r, n = 28) => [...Array(n)].map((_, k) => [c[0] + r * Math.cos(2 * Math.PI * k / n), c[1] + r * Math.sin(2 * Math.PI * k / n)]);
  const ellipse = (c, rx, ry, n = 40) => [...Array(n)].map((_, k) => [c[0] + rx * Math.cos(2 * Math.PI * k / n), c[1] + ry * Math.sin(2 * Math.PI * k / n)]);
  const line = (a, b, o = {}) => Line(a, b, Object.assign({ stroke: K.text, width: 2 }, o));
  const path = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.text, width: 2 }, o));
  const closedPath = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.text, width: 2, closed: true }, o));

  // ---------------------------------------------------------------- the desert from above
  // faint dune contours (grey), the same every time
  function dunes() {
    const out = [];
    for (let k = 0; k < 7; k++) {
      const base = -5.3 + k * 1.75, ph = 1.1 + k * 1.9, pts = [];
      for (let x = -10.5; x <= 10.5; x += 0.35) pts.push([x, base + 0.55 * Math.sin(0.47 * x + ph) + 0.25 * Math.sin(1.31 * x + 2 * ph)]);
      out.push(path(pts, { stroke: K.dune, width: 1.2, z: 1 }));
    }
    return out;
  }
  // a giant bird in one continuous stroke: a new drawing, wings spread, centered at c and `w` units wide
  // right half from the beak tip down to the middle of the tail; the left half is its mirror image
  const BIRD_R = [[5, 8.8], [5.22, 8.0], [5.62, 7.5], [5.7, 6.9], [5.4, 6.4], [5.5, 6.0], [7.2, 6.2], [8.8, 5.9], [10, 5.0],
    [9.9, 4.0], [9.3, 4.6], [9.0, 3.5], [8.4, 4.2], [7.9, 3.1], [7.3, 3.9], [6.8, 2.8], [6.3, 3.5], [5.9, 2.6], [5.75, 1.8],
    [6.6, 0.4], [6.0, 0.9], [5.4, 0.0], [5, 0.7]];
  const BIRD = [...BIRD_R, ...BIRD_R.slice(1, -1).reverse().map(([x, y]) => [10 - x, y])];
  function bird(c, w, o = {}) {
    const k = w / 10;
    const pts = soften(BIRD.map(([x, y]) => [c[0] + (x - 5) * k, c[1] + (y - 4) * k]), 1);
    return closedPath(pts, Object.assign({ stroke: K.text, width: 2.2, z: 3 }, o));
  }
  // a small post seen from above: an upright with a pointed top (used at the ends of the desert lines)
  function smallPost(p, s = 0.34, o = {}) {
    return closedPath([[p[0] - s * 0.3, p[1] - s], [p[0] + s * 0.3, p[1] - s], [p[0] + s * 0.3, p[1] + s * 0.55], [p[0], p[1] + s], [p[0] - s * 0.3, p[1] + s * 0.55]], Object.assign({ stroke: K.text, width: 2, z: 6 }, o));
  }

  // ---------------------------------------------------------------- posts and strings (a side view with a little depth)
  const POST_H = 1.3;   // from the foot to the tie point
  // a wooden post whose string ties on at `tie` (a point in world units); returns { body, foot }
  function post(tie, o = {}) {
    const x = tie[0], y = tie[1], w = 0.15;
    const body = closedPath([[x - w, y - POST_H], [x + w, y - POST_H], [x + w, y + 0.08], [x, y + 0.34], [x - w, y + 0.08]], Object.assign({ stroke: K.text, width: 2, z: 10 }, o));
    const foot = path([[x - 0.5, y - POST_H - 0.02], [x - 0.2, y - POST_H - 0.07], [x + 0.2, y - POST_H - 0.07], [x + 0.5, y - POST_H - 0.02]], { stroke: K.dune, width: 1.6, z: 2 });
    return { body, foot, mobs: [foot, body] };
  }
  const footOf = (tie) => [tie[0], tie[1] - POST_H];
  // a string that lies slack from a tie point to a loose end on the ground: 30 points
  function slackPts(tie, dx = 4.4, n = 30) {
    const g = tie[1] - POST_H;
    const sp = spline([tie, ap(tie, [0.42, -0.14]), ap(tie, [0.78, -0.62]), [tie[0] + dx * 0.36, g + 0.12], [tie[0] + dx * 0.7, g - 0.12], [tie[0] + dx, g + 0.04]], false, 12);
    return resample(sp, n);
  }
  function resample(pts, n) {
    const L = G.pathLength(pts), out = [];
    for (let i = 0; i < n; i++) out.push(G.alongPath(pts, L * i / (n - 1)));
    return out;
  }
  const straightPts = (a, b, n = 30) => [...Array(n)].map((_, i) => [a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]);
  // a coil of string lying on the ground at c, with a tail that ends at `tie`
  function coil(c, tie, o = {}) {
    const pts = [];
    for (let k = 0; k <= 36; k++) { const a = k * 0.5, r = 0.08 + 0.02 * k; pts.push([c[0] + r * Math.cos(a), c[1] + 0.45 * r * Math.sin(a)]); }
    const end = pts[pts.length - 1];
    const tail = spline([end, [(end[0] + tie[0]) / 2 + 0.2, (end[1] + tie[1]) / 2 - 0.3], tie], false, 8);
    return path([...pts, ...tail], Object.assign({ stroke: K.text, width: 2, z: 9 }, o));
  }
  // the string that is pulled taut, with the same look as the coil
  const string = (a, b, o = {}) => line(a, b, Object.assign({ stroke: K.text, width: 2.5, z: 12 }, o));
  // a dashed grey mark for the gap between the string and a post it misses
  const gapMark = (a, b) => line(a, b, { stroke: K.muted, width: 2, style: { dash: '4 4' }, z: 11 });

  // ---------------------------------------------------------------- a camera on a stand (three or four legs), oblique view
  // returns { rock: mobs that move when the stand rocks, ground: the marks on the floor, feet: [point], tip }
  function stand(c, legs, o = {}) {
    const gy = c[1], rx = 1.55, ry = 0.55, top = gy + 2.05;
    const angles = legs === 3 ? [270, 30, 150] : [315, 45, 135, 225];
    const shortIdx = legs === 4 ? 3 : -1, lift = 0.32;
    const feet = angles.map((a, i) => {
      const p = [c[0] + rx * Math.cos(a * Math.PI / 180), gy + ry * Math.sin(a * Math.PI / 180)];
      return i === shortIdx ? [p[0], p[1] + lift] : p;
    });
    const ground = angles.map((a) => { const p = [c[0] + rx * Math.cos(a * Math.PI / 180), gy + ry * Math.sin(a * Math.PI / 180)]; return closedPath(ellipse(p, 0.26, 0.09, 16), { stroke: K.dune, width: 1.4, z: 2 }); });
    const rock = [];
    const mount = [c[0], top];
    for (const f of feet) rock.push(line(mount, f, { width: 2.2, z: 8 }));
    for (const f of feet) rock.push(new Dot(f, { r: 4.5, style: { fill: K.text, stroke: 'none' }, z: 9 }));
    const bx = c[0], by = top;
    // the camera: a box with a lens on its front
    rock.push(closedPath([[bx - 0.7, by], [bx + 0.7, by], [bx + 0.7, by + 0.8], [bx - 0.7, by + 0.8]], { width: 2, z: 8 }));
    rock.push(closedPath([[bx - 0.7, by + 0.8], [bx + 0.7, by + 0.8], [bx + 0.95, by + 1.0], [bx - 0.45, by + 1.0]], { width: 2, z: 8 }));
    rock.push(path([[bx + 0.7, by], [bx + 0.95, by + 0.2], [bx + 0.95, by + 1.0]], { width: 2, z: 8 }));
    rock.push(closedPath(circle([bx, by + 0.4], 0.24, 22), { width: 2, z: 8 }));
    const pivot = [c[0], gy];
    return { rock, ground, feet, pivot, mount, top };
  }
  // a flat board in oblique view: centre c, half-width a along x, half-depth b along the slanted direction
  function boardPts(c, a = 2.1, b = 0.9, shear = [0.8, 0.78]) {
    return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, t]) => [c[0] + s + shear[0] * t, c[1] + shear[1] * t]);
  }
  const board = (pts, o = {}) => closedPath(pts, Object.assign({ stroke: K.lav, width: 2, fill: K.lav, fillOpacity: 0.16, z: 4 }, o));
  // a pin pushed into a board at p: a short upright with a round head
  function pin(p, o = {}) {
    const shaft = line(p, [p[0], p[1] + 0.62], { stroke: K.text, width: 2.2, z: 14 });
    const head = new Dot([p[0], p[1] + 0.66], { r: 5.5, style: { fill: K.text, stroke: 'none' }, z: 15 });
    return { shaft, head, mobs: [shaft, head] };
  }

  // ---------------------------------------------------------------- the dog and the girl (the ruler is a shared widget)
  // The dog faces us with its mouth open; the corners of its mouth are at x0 and x1, on the line y = yLip.
  function dog(x0, x1, yLip) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;           // half the mouth
    const X = (u) => cx + u * hw, Y = (v) => yLip + v * hw;  // face units: 1 = half the mouth
    const out = [];
    // head outline: from one jaw hinge, up over the skull, to the other
    out.push(path(spline([[X(-1.28), Y(0.3)], [X(-1.62), Y(1.3)], [X(-1.32), Y(2.4)], [X(-0.6), Y(3.15)], [X(0), Y(3.35)], [X(0.6), Y(3.15)], [X(1.32), Y(2.4)], [X(1.62), Y(1.3)], [X(1.28), Y(0.3)]], false, 8), { width: 2, z: 6 }));
    // floppy ears
    const ear = (s) => closedPath(spline([[X(s * 1.2), Y(3.0)], [X(s * 1.95), Y(2.75)], [X(s * 2.2), Y(1.6)], [X(s * 1.9), Y(0.5)], [X(s * 1.55), Y(0.95)], [X(s * 1.4), Y(1.9)]], true, 7), { width: 2, z: 5 });
    out.push(ear(-1), ear(1));
    // the open mouth: upper lip, lower jaw, tongue
    out.push(path(spline([[X(-1), Y(0)], [X(-0.55), Y(0.58)], [X(0), Y(0.72)], [X(0.55), Y(0.58)], [X(1), Y(0)]], false, 8), { width: 2.2, z: 7 }));
    out.push(path(spline([[X(-1), Y(0)], [X(-0.62), Y(-0.55)], [X(0), Y(-0.78)], [X(0.62), Y(-0.55)], [X(1), Y(0)]], false, 8), { width: 2.2, z: 7 }));
    out.push(path(spline([[X(-0.55), Y(-0.5)], [X(-0.28), Y(-0.1)], [X(0), Y(0.02)], [X(0.28), Y(-0.1)], [X(0.55), Y(-0.5)]], false, 8), { width: 1.8, z: 7 }));
    // two fangs
    out.push(closedPath([[X(-0.5), Y(0.55)], [X(-0.38), Y(0.18)], [X(-0.26), Y(0.64)]], { width: 1.6, z: 7 }));
    out.push(closedPath([[X(0.26), Y(0.64)], [X(0.38), Y(0.18)], [X(0.5), Y(0.55)]], { width: 1.6, z: 7 }));
    // nose and the line down to the lip
    out.push(closedPath(spline([[X(-0.3), Y(1.35)], [X(0), Y(1.2)], [X(0.3), Y(1.35)], [X(0.16), Y(1.05)], [X(-0.16), Y(1.05)]], true, 6), { width: 2, z: 7 }));
    out.push(line([X(0), Y(1.05)], [X(0), Y(0.72)], { width: 1.8, z: 7 }));
    // eyes and brows
    for (const s of [-1, 1]) {
      out.push(new Dot([X(s * 0.72), Y(2.0)], { r: 3.6, style: { fill: K.text, stroke: 'none' }, z: 7 }));
      out.push(path(spline([[X(s * 0.42), Y(2.3)], [X(s * 0.72), Y(2.52)], [X(s * 1.02), Y(2.3)]], false, 6), { width: 1.6, z: 7 }));
    }
    return out;
  }
  // The girl stands at the left and holds the ruler's end at `hand`.
  function girl(hand) {
    const hx = hand[0] - 1.35, hy = hand[1] + 1.6;           // centre of her head
    const out = [];
    out.push(closedPath(circle([hx, hy], 0.62, 30), { width: 2, z: 6 }));
    // hair: a cap over the top and two pigtails
    out.push(path(spline([[hx - 0.62, hy + 0.05], [hx - 0.55, hy + 0.5], [hx - 0.1, hy + 0.7], [hx + 0.4, hy + 0.56], [hx + 0.62, hy + 0.1]], false, 8), { width: 2, z: 7 }));
    out.push(path(spline([[hx - 0.58, hy + 0.2], [hx - 0.95, hy - 0.05], [hx - 0.98, hy - 0.5], [hx - 0.7, hy - 0.78]], false, 6), { width: 2, z: 6 }));
    out.push(path(spline([[hx + 0.58, hy + 0.2], [hx + 0.95, hy - 0.05], [hx + 0.98, hy - 0.5], [hx + 0.7, hy - 0.78]], false, 6), { width: 2, z: 6 }));
    out.push(new Dot([hx - 0.2, hy + 0.04], { r: 3, style: { fill: K.text, stroke: 'none' }, z: 7 }), new Dot([hx + 0.22, hy + 0.04], { r: 3, style: { fill: K.text, stroke: 'none' }, z: 7 }));
    out.push(path(spline([[hx - 0.2, hy - 0.26], [hx, hy - 0.36], [hx + 0.22, hy - 0.26]], false, 6), { width: 1.8, z: 7 }));
    // a dress, and an arm out to the ruler
    out.push(closedPath([[hx - 0.2, hy - 0.62], [hx + 0.2, hy - 0.62], [hx + 0.85, hy - 2.7], [hx - 0.95, hy - 2.7]], { width: 2, z: 6 }));
    out.push(path(spline([[hx + 0.12, hy - 0.95], [hx + 0.6, hy - 1.15], [hand[0] - 0.3, hand[1] - 0.2], hand], false, 8), { width: 2, z: 7 }));
    out.push(new Dot(hand, { r: 4, style: { fill: K.text, stroke: 'none' }, z: 9 }));
    return out;
  }

  // ---------------------------------------------------------------- small helpers
  // a KaTeX label placed at a world point with a pixel offset
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 20, color: K.text, z: 30 }, o));
  const word = (s, at, o = {}) => Text(s, Object.assign({ at, size: 18, color: K.text, z: 30 }, o));
  // a ring (hollow dot) around a world point; r is in screen pixels
  const ring = (p, r, color = K.text, width = 1.6) => new Dot(p, { r, style: { fill: 'none', stroke: color, width }, z: 20 });

  const FIG = { K, spline, soften, circle, ellipse, path, closedPath, line, dunes, bird, smallPost, post, footOf, POST_H, slackPts, resample, straightPts, coil, string, gapMark,
    stand, boardPts, board, pin, dog, girl, tex, word, ring, ap };
  root.FIG = FIG;
})(window);
