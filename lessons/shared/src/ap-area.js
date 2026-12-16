// AP graph kit (rectangles of tiles): adds AP.area to window.AP. Inlined only into lessons whose lesson.config.json says
// "course": "ap". Uses E (engine.js), W.measure (widgets.js) and KaTeX. AP.area.layout is pure and also loads in Node
// (module.exports is AP).
//
// FINAL API
//   World units, y up. A rectangle whose across side is a sum of parts and whose up side is a sum of parts; tile (i, j) is the
//   product of across part i and up part j. Every method that animates returns an engine Anim whose finish() sets the exact
//   final state, even on an Anim that was never played. Nothing takes pointer events. The kit never picks yellow, blue, green
//   or red. Sizes in px grow with scene.uiScale (teaching mode).
//
//   AP.area.layout(at, across, up) -> { tiles: [[x0, y0, x1, y1], …], width, height }
//     at: the lower-left corner; across, up: [{ len }, …] (len a number or a function). tiles are row by row: up part j, then
//     across part i, so tile (i, j) is tiles[j · across.length + i].
//
//   AP.area(scene, { at [0, 0], across: [{ tex, len }], up: [{ tex, len }], tile: (i, j) => KaTeX,
//                    colors { across '#F0AC5F', up '#EE8FC6', tile '#FFFFFF', fill 0.12 }, size 20 (16 on stages narrower
//                    than 700 px), z 4 }) -> A
//     Side labels: the across parts' under the bottom edge, each centered on its part, in colors.across; the up parts' left of
//     the left edge, each centered on its part, in colors.up. Tiles: borders in colors.tile, 1.5 px; fills colors.tile at
//     opacity colors.fill; labels in colors.tile at the tile's center, shrunk to fit the tile (4 px clear of each side) down to
//     11 px, hidden below that. Everything is laid out again every frame (a len function is read every frame).
//     On stage as soon as made; show() draws it on.
//     A.show({ runTime 1.2 }) Anim: the outline draws, then the split lines (and the fills come in), then the side labels, then
//       the tile labels.
//     A.tile(i, j) -> { rect (the fill's E.PathMob), sides { bottom, right, top, left } (E.PathMobs), label (E.Label: after a
//       merge, the merged label), region(pad = 0) -> world box now }
//     A.side('across' | 'up', i) -> E.Label. Tile and side labels are E.Labels, usable as `extra` sources of eqs.replace.
//     A.merge(cells: [[i, j], …], tex, { runTime 1 }) Anim (its .label is the new E.Label at once): the borders between the
//       cells fade to opacity 0, their labels fly into one new label `tex` (TransformMatchingTex from the first, the others as
//       extra sources) at the center of the cells' box, fitted to that box.
//     A.setLen({ across: [len, …], up: [len, …] }) (instant): new lengths (numbers or functions); a list may be shorter than
//       the parts (the rest keep theirs).
//     A.move(i, j, { to: [x, y], turn 0 (degrees, counterclockwise), runTime 1 }) Anim: the tile (fill, sides, label) turns
//       about its center and slides so its box's lower-left corner ends at `to`.
//     A.hide() Anim, A.mobs, A.region(pad = 0.5) -> world box (tiles as they are now, side labels included).
//     DOM: [data-ap="area-tile"][data-tile="i,j"] (fills), [data-ap="area-side"][data-tile="i,j"][data-side="bottom" | "right" |
//     "top" | "left"], [data-ap="area-label"][data-tile="i,j"], [data-ap="area-side-label"][data-part="across:i" | "up:j"].
(function (root) {
  const AP = root.AP || (root.AP = {});
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', WHITE = '#FFFFFF';
  const MIN_PX = 11;
  const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const val = (v) => (typeof v === 'function' ? v() : v);

  // ------------------------------------------------------------ layout (pure)
  const cuts = (start, parts) => { const out = [start]; for (const p of parts) out.push(out[out.length - 1] + val(p.len)); return out; };
  function layout(at, across, up) {
    const xs = cuts(at[0], across), ys = cuts(at[1], up), tiles = [];
    for (let j = 0; j < up.length; j++) for (let i = 0; i < across.length; i++) tiles.push([xs[i], ys[j], xs[i + 1], ys[j + 1]]);
    return { tiles, width: xs[xs.length - 1] - xs[0], height: ys[ys.length - 1] - ys[0], xs, ys };
  }

  // ------------------------------------------------------------ browser parts
  const own = (scene, a) => { a.scene = scene; return a; };
  const rotAbout = (p, c, deg) => {
    const a = deg * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1];
    return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
  };
  const bbox = (pts) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  // a KaTeX label's size at 100 px (measured once the fonts are in)
  const sizes = new Map();
  const natural = (tex) => {
    if (sizes.has(tex)) return sizes.get(tex);
    const m = W.measure(tex, { tex: true, size: 100 });
    if (!document.fonts || document.fonts.status === 'loaded') sizes.set(tex, m);
    return m;
  };
  // an Anim made of others, each played over its own window [a, b] of the whole (all begin at once, so nothing shows early)
  const windows = (scene, runTime, parts) => own(scene, new E.Anim({ runTime, rateFunc: E.rate.linear }, {
    begin: (sc) => { for (const [an] of parts) { an.scene = an.scene || sc; an.begin(sc); } },
    update: (t) => { for (const [an, a, b] of parts) an.update(clamp01((t - a) / Math.max(1e-6, b - a))); },
    finish: () => { for (const [an] of parts) an.finish(); },
  }));

  let classes = null;
  const cls = () => classes || (classes = {
    // a label with a visibility (0 or 1) on top of its own opacity: a tile label too small to read hides
    VLabel: class extends E.Label {
      constructor(c, o) { super(c, o); this.vis = 1; }
      draw(scene) { super.draw(scene); this.el.style.opacity = this.style.opacity * this.vis; }
    },
  });

  function area(scene, o = {}) {
    const C = cls();
    const st = Object.assign({ at: [0, 0], across: [], up: [], tile: () => '', size: null, z: 4 }, o);
    const colors = Object.assign({ across: GOLD, up: PINK, tile: WHITE, fill: 0.12 }, o.colors || {});
    const across = st.across.map((p) => ({ tex: p.tex, len: p.len })), up = st.up.map((p) => ({ tex: p.tex, len: p.len }));
    const ui = () => scene.uiScale || 1;
    const sizePx = () => (st.size ?? (scene.size.w >= 700 ? 20 : 16)) * ui();
    const z = st.z;
    const made = [];
    const reg = (m) => { made.push(m); scene.add(m); return m; };
    const now = () => layout(st.at, across, up);
    const nA = across.length;

    // ---- tiles: a fill, four sides and a label each
    const T = [];
    const cornersOf = (t, L = now()) => {
      const [x0, y0, x1, y1] = L.tiles[t.j * nA + t.i], c = [(x0 + x1) / 2, (y0 + y1) / 2];
      return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((p) => { const q = rotAbout(p, c, t.rot); return [q[0] + t.dx, q[1] + t.dy]; });
    };
    // fit a label into a world box: its size, or hidden under 11 px
    const fit = (lab, box) => {
      const s = scene.cam.s, w = (box[2] - box[0]) * s - 8 * ui(), h = (box[3] - box[1]) * s - 8 * ui();
      const n = natural(lab.content), base = sizePx();
      const px = Math.min(base, n.w > 0 ? 100 * w / n.w : base, n.h > 0 ? 100 * h / n.h : base);
      lab.vis = px >= MIN_PX ? 1 : 0;
      lab.size = Math.max(px, 1) / ui();
    };
    const SIDES = ['bottom', 'right', 'top', 'left'];
    for (let j = 0; j < up.length; j++) for (let i = 0; i < nA; i++) {
      const t = { i, j, dx: 0, dy: 0, rot: 0, group: null, sides: {} };
      const key = `${i},${j}`;
      t.fill = reg(new E.PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, fill: colors.tile, fillOpacity: colors.fill, z, join: 'miter', attrs: { 'data-ap': 'area-tile', 'data-tile': key } }));
      t.fill.addUpdater((m) => { m.pts = cornersOf(t); });
      SIDES.forEach((name, k) => {
        const m = reg(new E.PathMob([[0, 0], [0, 0]], { stroke: colors.tile, width: 1.5, z: z + 1, cap: 'square', attrs: { 'data-ap': 'area-side', 'data-tile': key, 'data-side': name } }));
        m.addUpdater(() => { const c = cornersOf(t); m.pts = [c[k], c[(k + 1) % 4]]; });
        m.outer = (name === 'bottom' && j === 0) || (name === 'top' && j === up.length - 1) || (name === 'left' && i === 0) || (name === 'right' && i === nA - 1);
        t.sides[name] = m;
      });
      t.label = reg(new C.VLabel(String(st.tile(i, j) ?? ''), { at: [0, 0], color: colors.tile, z: z + 2, attrs: { 'data-ap': 'area-label', 'data-tile': key } }));
      t.label.addUpdater((m) => { const b = bbox(cornersOf(t)); m.at = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; fit(m, b); });
      T.push(t);
    }
    const tileAt = (i, j) => { const t = T[j * nA + i]; if (!t) throw new Error(`AP.area: no tile (${i}, ${j})`); return t; };

    // ---- side labels
    const sideLabels = { across: [], up: [] };
    across.forEach((p, i) => {
      const lab = reg(new E.Label(p.tex, { at: [0, 0], valign: 'top', color: colors.across, z: z + 2, attrs: { 'data-ap': 'area-side-label', 'data-part': `across:${i}` } }));
      lab.addUpdater((m) => { const L = now(); m.at = [(L.xs[i] + L.xs[i + 1]) / 2, L.ys[0]]; m.dy = 6 * ui(); m.size = sizePx() / ui(); });
      sideLabels.across.push(lab);
    });
    up.forEach((p, j) => {
      const lab = reg(new E.Label(p.tex, { at: [0, 0], align: 'right', color: colors.up, z: z + 2, attrs: { 'data-ap': 'area-side-label', 'data-part': `up:${j}` } }));
      lab.addUpdater((m) => { const L = now(); m.at = [L.xs[0], (L.ys[j] + L.ys[j + 1]) / 2]; m.dx = -8 * ui(); m.size = sizePx() / ui(); });
      sideLabels.up.push(lab);
    });

    const A = {};
    Object.defineProperty(A, 'mobs', { get: () => made.slice() });
    A.show = (so = {}) => {
      const sides = T.flatMap((t) => SIDES.map((n) => t.sides[n]));
      const outer = sides.filter((m) => m.outer), inner = sides.filter((m) => !m.outer);
      const labs = [...new Set(T.map((t) => t.label))];
      const parts = [[E.AnimGroup(outer.map((m) => E.Create(m, { runTime: 1 }))), 0, 0.35]];
      if (inner.length) parts.push([E.AnimGroup(inner.map((m) => E.Create(m, { runTime: 1 }))), 0.3, 0.6]);
      parts.push([E.AnimGroup(T.map((t) => E.FadeIn(t.fill, { runTime: 1 }))), 0.35, 0.65]);
      parts.push([E.AnimGroup([...sideLabels.across, ...sideLabels.up].map((m) => E.Write(m, { runTime: 1 }))), 0.55, 0.85]);
      parts.push([E.AnimGroup(labs.map((m) => E.Write(m, { runTime: 1 }))), 0.7, 1]);
      return windows(scene, so.runTime ?? 1.2, parts);
    };
    A.hide = () => {
      let inner = null;
      return own(scene, new E.Anim({ runTime: 0.5, rateFunc: E.rate.linear }, {
        begin: (sc) => { const on = made.filter((m) => m.scene); inner = on.length ? E.FadeOut(on, { runTime: 0.5 }) : null; if (inner) { inner.scene = sc || scene; inner.begin(sc || scene); } },
        update: (t) => { if (inner) inner.update(t); },
        finish: () => { if (inner) inner.finish(); },
      }));
    };
    A.tile = (i, j) => {
      const t = tileAt(i, j);
      return { rect: t.fill, sides: Object.assign({}, t.sides), label: t.label, region: (pad = 0) => { const b = bbox(cornersOf(t)); return [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad]; } };
    };
    A.side = (kind, i) => {
      const lab = (sideLabels[kind] || [])[i];
      if (!lab) throw new Error(`AP.area.side: no ${kind} part ${i}`);
      return lab;
    };
    A.setLen = (lo = {}) => {
      (lo.across || []).forEach((v, i) => { if (across[i]) across[i].len = v; });
      (lo.up || []).forEach((v, j) => { if (up[j]) up[j].len = v; });
      scene.requestRender();
      return A;
    };
    A.merge = (cells, tex, mo = {}) => {
      const ts = cells.map(([i, j]) => tileAt(i, j));
      const groupBox = () => bbox(ts.flatMap((t) => cornersOf(t)));
      const nl = new C.VLabel(tex, { at: [0, 0], color: colors.tile, z: z + 2, attrs: { 'data-ap': 'area-label', 'data-tile': cells.map((c) => c.join(',')).join(' ') } });
      nl.addUpdater((m) => { const b = groupBox(); m.at = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; fit(m, b); });
      // the borders shared by two of the cells
      const inSet = (i, j) => ts.some((t) => t.i === i && t.j === j);
      const shared = ts.flatMap((t) => [
        ...(inSet(t.i + 1, t.j) ? [t.sides.right, tileAt(t.i + 1, t.j).sides.left] : []),
        ...(inSet(t.i, t.j + 1) ? [t.sides.top, tileAt(t.i, t.j + 1).sides.bottom] : []),
      ]);
      const rt = mo.runTime ?? 1;
      let tmt = null, others = [], fades = [];
      const a = own(scene, new E.Anim({ runTime: rt, rateFunc: E.rate.linear }, {
        begin: (sc) => {
          sc = sc || scene;
          const olds = [...new Set(ts.map((t) => t.label))].filter((l) => l.scene);
          made.push(nl);
          for (const t of ts) t.label = nl;
          const first = olds[0];
          others = olds.slice(1);
          tmt = first ? E.TransformMatchingTex(first, nl, { extra: others, runTime: rt }) : E.FadeIn(nl, { runTime: rt });
          tmt.scene = sc;
          tmt.begin(sc);
          fades = shared.map((m) => ({ m, from: m.style.opacity }));
        },
        update: (t) => {
          if (tmt) tmt.update(t);
          const k = E.rate.smooth(t);
          for (const f of fades) f.m.style.opacity = f.from * (1 - k);
          for (const l of others) l.style.opacity = 1 - k;
        },
        finish: () => {
          if (tmt) tmt.finish();
          for (const f of fades) f.m.style.opacity = 0;
          for (const l of others) { if (l.scene) l.scene.remove(l); l.style.opacity = 1; }
          if (!nl.scene) scene.add(nl);
        },
      }));
      a.label = nl;
      return a;
    };
    A.move = (i, j, mo = {}) => {
      const t = tileAt(i, j), turn = mo.turn ?? 0, to = mo.to;
      let from = null, target = null;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1 }, {
        begin: () => {
          from = { dx: t.dx, dy: t.dy, rot: t.rot };
          const rot = t.rot + turn, b = bbox(cornersOf({ i, j, dx: 0, dy: 0, rot }));
          target = { rot, dx: to ? to[0] - b[0] : t.dx, dy: to ? to[1] - b[1] : t.dy };
        },
        update: (k) => { for (const key of ['dx', 'dy', 'rot']) t[key] = lerp(from[key], target[key], k); },
        finish: () => { Object.assign(t, target); },
      }));
    };
    A.region = (pad = 0.5) => {
      const b = bbox(T.flatMap((t) => cornersOf(t))), L = now(), k = 1 / scene.cam.s, size = sizePx();
      const upW = Math.max(0, ...up.map((p) => natural(p.tex).w * size / 100)) + 8 * ui();
      return [Math.min(b[0], L.xs[0] - upW * k) - pad, Math.min(b[1], L.ys[0] - (6 * ui() + size * 1.3) * k) - pad, b[2] + pad, b[3] + pad];
    };
    return A;
  }

  area.layout = (at, across, up) => { const L = layout(at, across, up); return { tiles: L.tiles, width: L.width, height: L.height }; };
  AP.area = area;
  if (typeof module !== 'undefined' && module.exports) module.exports = AP;
})(typeof window !== 'undefined' ? window : globalThis);
