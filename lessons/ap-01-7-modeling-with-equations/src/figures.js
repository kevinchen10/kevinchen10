// Shapes and numbers for "Modeling with Equations" (window.FIG): the colors, the lesson's numbers, every one-lesson drawing
// (the reservoir and its gauge, the model loop, the bill, the $50,000 bar, the garden, the shadows, the three containers, the
// trip table, the lot, the fence) and the world boxes the lesson frames, with the upright-phone layouts where a drawing turns
// on its side. World units are feet unless noted (the bar: thousands of dollars; the bill, the loop, the containers and the
// table: plain layout units), y up. Also the step chips (FIG.steps), a HUD row of the four modeling steps.
// The quantity colors: white the first thing in each example and settled results; lavender the second thing beside it; gold
// the across lengths and the shadows on the ground; pink the up lengths and the heights; blue a truth at its reveal; gray step
// chips not in use, notes, rays of sunlight and the gauge's ticks.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };

  // ---------------------------------------------------------------- boxes: [x0, y0, x1, y1]
  F.pts = (b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
  F.area = (b) => (b[2] - b[0]) * (b[3] - b[1]);
  F.center = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  F.overlap = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1e-9 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1e-9;
  // a rectangle with rounded corners (radius r), as a closed list of points
  F.rounded = (b, r, n = 6) => {
    const out = [];
    const corner = (cx, cy, a0) => { for (let k = 0; k <= n; k++) { const a = ((a0 + (90 * k) / n) * Math.PI) / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    corner(b[2] - r, b[1] + r, -90); corner(b[2] - r, b[3] - r, 0); corner(b[0] + r, b[3] - r, 90); corner(b[0] + r, b[1] + r, 180);
    return out;
  };
  // a quadratic curve from p to q through the control point c, as points
  F.curve = (p, c, q, n = 24) => Array.from({ length: n + 1 }, (_, k) => {
    const t = k / n, u = 1 - t;
    return [u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]];
  });

  // ---------------------------------------------------------------- the lesson's numbers
  F.N = {
    a: 3, b: 6, together: 2, // spillway A alone 3 h, B alone 6 h; both 2 h
    bill: { days: 3, perDay: 40, perMile: 0.2, total: 186, miles: 330 },
    juice: 40, speed: 400,
  };

  // ---------------------------------------------------------------- the reservoir (not to scale: 1 ft of water drawn as 1 unit)
  // On an upright phone the reservoir is shorter (the bank closer to the dam) and the gauge closer, so the drawing is larger.
  F.res = (narrow = false) => {
    const bank = narrow ? [[10, 10], [13, 0]] : [[-4, 10], [2, 0]];
    const g0 = narrow ? 24 : 26;
    const gauge = [g0, 3, g0 + 2, 9];
    const R = {
      bank, floor: [bank[1], [20, 0]], dam: [20, 0, 22, 11],
      gateA: [20, 6.2, 22, 7.8], gateB: [20, 3.4, 22, 4.2], gauge,
      box: narrow ? [9, -2, 29.5, 12] : [-5, -2, 31, 12],
      sixths: Array.from({ length: 6 }, (_, j) => [g0, 3 + j, g0 + 2, 4 + j]),
      fill: ['A', 'A', 'B', 'A', 'A', 'B'],
      ticks: [4, 5, 6, 7, 8].map((y) => [[g0, y], [g0 + 2, y]]),
      level: (filled) => 9 - filled / 6, // the surface drops 1 ft as the gauge fills its six sixths
      labA: [19.4, 7], labB: [19.4, 3.8], // right-aligned, in the water beside each gate
    };
    R.bankX = (y) => bank[0][0] + ((bank[1][0] - bank[0][0]) * (bank[0][1] - y)) / (bank[0][1] - bank[1][1]);
    return R;
  };
  // the water under the surface y = level, between the bank and the dam
  F.water = (R, level) => [[R.bankX(level), level], R.bank[1], [R.dam[0], 0], [R.dam[0], level]];
  // three curved strokes pouring from a gate (a horizontal jet that falls), each landing short of the gauge
  F.streams = (R, which) => {
    const g = which === 'A' ? R.gateA : R.gateB, x0 = R.dam[2], room = R.gauge[0] - x0 - 0.4;
    return [0, 1, 2].map((k) => {
      const y0 = g[1] + ((g[3] - g[1]) * (k + 1)) / 4, reach = room * (0.55 + 0.2 * k) * (0.75 + 0.25 * (y0 / 8));
      return Array.from({ length: 17 }, (_, i) => { const s = i / 16; return [x0 + reach * s, y0 * (1 - s * s)]; });
    });
  };

  // ---------------------------------------------------------------- the model loop
  F.loop = {
    world: [0, 0, 6, 3], model: [10, 0, 16, 3],
    make: F.curve([3, 3.1], [8, 7.6], [13, 3.1]),
    use: F.curve([13, -0.1], [8, -4.6], [3, -0.1]),
    makeAt: [8, 5.35], useAt: [8, -2.35],
  };

  // ---------------------------------------------------------------- the bill (layout units): rows, and where each row's algebra goes
  F.bill = (narrow = false) => (narrow
    ? { outline: [0, 0, 11, 8], days: [0.6, 7.2], daysAlg: [0.6, 6.2], miles: [0.6, 4.9], milesAlg: [0.6, 3.9], rule: 2.8, total: [0.6, 1.5], note: [5.2, 3.9] }
    : { outline: [0, 0, 11, 8], days: [0.6, 6.6], daysAlg: [12, 6.6], miles: [0.6, 5], milesAlg: [12, 5], rule: 3.8, total: [0.6, 2.4], note: [12, 4.1] });

  // ---------------------------------------------------------------- the $50,000 bar (thousands of dollars)
  F.split = {
    a: (x) => 50 * x, b: (x) => 30 * (50 - x), t: (x) => 1500 + 20 * x, goal: 2100,
    solve: () => (2100 - 1500) / 20,
    // the bar is taller on an upright phone, where 50 thousand dollars is about 230 px across; the handle's track is the same
    // everywhere, just under the bar
    layout: (narrow = false) => (narrow ? { y0: 1.6, h: 5.5, track: -0.7 } : { y0: 0, h: 1.8, track: -0.7 }),
    snap: 1, start: 25, need: 3,
  };

  // ---------------------------------------------------------------- the garden (feet): a 4 ft walkway round a planted square
  F.garden = {
    whole: [0, 0, 100, 100], planted: [4, 4, 96, 96], side: 92,
    walk: [[0, 0, 100, 4], [0, 96, 100, 100], [0, 4, 4, 96], [96, 4, 100, 96]],
    xAcross: [50, 9], xUp: [9, 50], ft4: [50, -11], ft4End: [-13, 2], total: [50, 108],
    leader: [[50, -7], [50, 2]], leaderEnd: [[-8.5, 2], [2, 2]],
    outAcross: [50, -11], outUp: [-11, 50],
  };

  // ---------------------------------------------------------------- the shadows (feet, to scale)
  F.shadow = (() => {
    const small = [[46, 0], [46, 5], [50, 0]], big = [[0, 0], [0, 45], [36, 0]];
    return {
      ground: [[-10, 0], [56, 0]], building: [-6, 0, 0, 45], shade: [[0, 0], [36, 0]], ray: [[0, 45], [36, 0]],
      pshade: [[46, 0], [50, 0]], pray: [[46, 5], [50, 0]], small, big,
      person: { head: [46, 4.55], r: 0.45, neck: [46, 4.1], hip: [46, 2.1], foot: [46, 0], feet: [[45.35, 0], [46.65, 0]], hands: [[45.25, 2.7], [46.75, 2.7]], shoulder: [46, 3.6] },
      hLab: [-6, 22.5], ft36: [18, 0], ft5: [42.5, 2.5], ft5Leader: [[43.2, 2.5], [45.4, 2.5]], ft4: [53.5, -5], ft4Leader: [[48.2, -0.3], [52.4, -3.9]],
      // the small triangle lifts off, grows ×9 about its right-angle corner and lands that corner on the building's
      morph: (t) => {
        const k = 1 + 8 * t, lift = 6 * Math.sin(Math.PI * t), c = [46 * (1 - t), lift];
        return small.map((p) => [c[0] + k * (p[0] - 46), c[1] + k * p[1]]);
      },
    };
  })();

  // ---------------------------------------------------------------- the containers (not to scale; layout units)
  F.mix = (narrow = false) => (narrow
    ? { tank1: [0, 16, 10, 22], jug: [3, 10, 7, 13], tank3: [0, 0, 10, 6], plus: [5, 14.5], eq: [5, 8], band1: 0.24, band3: 0.6, jugSide: 'right' }
    : { tank1: [0, 0, 10, 6], jug: [15, 0, 19, 3], tank3: [24, 0, 34, 6], plus: [12.5, 3], eq: [21.5, 3], band1: 0.24, band3: 0.6, jugSide: 'under' });

  // ---------------------------------------------------------------- the trip table (layout units): heads, row names, cells[row][col]
  // On an upright phone it turns on its side: the three headings run down the left and "out" and "back" head two columns.
  F.jet = (narrow = false) => {
    if (narrow) {
      const xs = [4.8, 7.6], ys = [6, 4, 1.9];
      return { heads: ys.map((y) => [0, y]), rows: xs.map((x) => [x, 7.6]), cells: [0, 1].map((r) => ys.map((y) => [xs[r], y])) };
    }
    const xs = [5, 10, 15.5], ys = [2.3, 0.7];
    return { heads: xs.map((x) => [x, 3.6]), rows: ys.map((y) => [0, y]), cells: ys.map((y) => xs.map((x) => [x, y])) };
  };

  // ---------------------------------------------------------------- the lot (your turn): 32 ft wide, 38 ft long
  F.lot = { w: 32, across: 38, up: 32 };

  // ---------------------------------------------------------------- the fence (1.8's hook): x across, 50 − x up, 100 ft in all
  F.fence = {
    rect: (x) => [0, 0, x, 50 - x],
    path: [25, 10, 40, 25],
    // a post every 5 ft along the fence, counterclockwise from the lower-left corner, with the outward direction there
    posts: (x) => {
      const h = 50 - x, out = [];
      for (let k = 0; k < 20; k++) {
        let s = 5 * k;
        if (s < x) { out.push({ p: [s, 0], n: [0, -1] }); continue; } s -= x;
        if (s < h) { out.push({ p: [x, s], n: [1, 0] }); continue; } s -= h;
        if (s < x) { out.push({ p: [x - s, h], n: [0, 1] }); continue; } s -= x;
        out.push({ p: [0, h - s], n: [-1, 0] });
      }
      return out;
    },
  };

  // ---------------------------------------------------------------- world boxes (narrow = an upright phone's layout)
  const BOX = {
    loop: [-1, -3.4, 17, 6.4],
    bill: [-1, -1, 19, 9], billN: [-1, -1, 12, 9],
    split: [-4, -3, 54, 3.6], splitN: [-4, -3.6, 54, 8.4],
    garden: [-24, -18, 112, 114],
    shadow: [-16, -9, 58, 50],
    mix: [-2, -1.2, 36, 8], mixN: [-2, -1, 12, 23.4],
    jet: [-1.6, -0.4, 18, 4.2], jetN: [-0.6, 0.6, 9, 8.4],
    lot: [-9, -7, 44, 36], lotN: [-9, -7, 40, 36],
    fence: [-9, -6, 46, 46],
  };
  F.box = (name, narrow = false) => {
    if (name === 'res') return F.res(narrow).box;
    return (narrow && BOX[name + 'N']) || BOX[name];
  };

  // ---------------------------------------------------------------- the step chips (HUD; in the browser only)
  // Four chips "1 Name", "2 Translate", "3 Model", "4 Solve": the lit one white with a white outline, the others gray. Top left on
  // stages at least 700 px wide, centered at the top on upright phones; inset() → { top } (the rows' height plus 10 px). On an
  // upright phone the row keeps between the Back and Continue zones: when one row of four does not fit there (phone360, and
  // every upright phone in teaching mode, where the type is a quarter larger) the chips go in two rows of two.
  F.STEPS = ['1 Name', '2 Translate', '3 Model', '4 Solve'];
  F.steps = (ctx, lit = 0) => {
    const E = root.E, Wd = root.W, u = ctx.uiScale, narrow = ctx.narrow;
    const base = ctx.scene.baseInsets, W = ctx.size.w;
    let size = (narrow ? 14 : 15) * u;
    const padX = 7 * u, gap = 6 * u;
    const widths = () => F.STEPS.map((t) => Wd.measure(t, { size }).w + 2 * padX);
    const rowW = (ws) => ws.reduce((a, w) => a + w, 0) + gap * (ws.length - 1);
    let ws = widths();
    let rows = [[0, 1, 2, 3]];
    if (narrow) {
      const room = W - base.left - base.right - 8;
      if (rowW(ws) > room) rows = [[0, 1], [2, 3]];
      // two rows that still do not fit shrink, never under 12 px
      const widest = () => Math.max(...rows.map((r) => rowW(r.map((k) => ws[k]))));
      if (widest() > room) { size = Math.max(12, size * room / widest()); ws = widths(); }
    } else {
      const room = W - 16;
      if (rowW(ws) > room) { size = Math.max(14, size * (room / rowW(ws))); ws = widths(); }
    }
    const hgt = Math.max(...F.STEPS.map((t) => Wd.measure(t, { size }).h)) + 8 * u;
    const y0 = base.top + 4;
    const chips = [];
    rows.forEach((r, j) => {
      let x = narrow ? base.left + (W - base.left - base.right - rowW(r.map((k) => ws[k]))) / 2 : base.left;
      const y = y0 + j * (hgt + gap);
      for (const k of r) {
        const w = ws[k];
        const box = Wd.rectMob([x, y, w, hgt], { stroke: K.muted, width: 1.5, z: 40 });
        const lab = E.Text(F.STEPS[k], { space: 'hud', at: [x + w / 2, y + hgt / 2], size: size / u, color: K.muted, z: 41 });
        x += w + gap;
        chips[k] = { box, lab };
      }
    });
    const y = y0 + (rows.length - 1) * (hgt + gap); // the top of the last row
    let on = lit;
    const paint = (k, t) => chips.forEach((c, i) => {
      const was = i + 1 === on ? K.text : K.muted, will = i + 1 === k ? K.text : K.muted;
      const col = E.lerpColor(was, will, t);
      c.lab.color = col; c.box.style.stroke = col;
    });
    paint(lit, 1);
    const S = {
      mobs: chips.flatMap((c) => [c.box, c.lab]),
      lit: () => on,
      inset: () => ({ top: Math.round(y - base.top + hgt + 10) }),
      height: () => Math.round(y - base.top + hgt + 10),
      show: (runTime = 0.5) => E.FadeIn(S.mobs, { runTime }),
      hide: (runTime = 0.4) => E.FadeOut(S.mobs, { runTime }),
      // light chip k (0: none), fading from the chip lit before
      light: (k, runTime = 0.4) => new E.Anim({ runTime }, { update: (t) => paint(k, t), finish: () => { paint(k, 1); on = k; } }),
    };
    return S;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
