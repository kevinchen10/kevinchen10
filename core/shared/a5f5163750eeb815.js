/* src/connect.js */
// W.connect: join points by tapping pairs. A world widget (the points live in the figure).
//
// FINAL API
//   W.connect(scene, pts, opts)
//     pts   [{ id, p: [x, y] world, label (KaTeX), side?: 'above'|'below'|'left'|'right' (default 'above') }]
//     opts  { draw: 'segment' (default) | 'line' (the whole line through the pair, clipped to `clip`, with arrowheads),
//             clip: [x0, y0, x1, y1] world box (required for 'line'),
//             allow(a, b) -> true, or a reason of at most 30 characters ("That's a side.")  (a, b are point ids, in `pts` order),
//             color ('#ffffff'), width (px, 2), need (joins needed before draft is defined; default: number of allowed pairs),
//             drawDots (default true; false when the lesson drew the dots and labels) }
//     Tap a point: it gets a yellow ring. Tap another: the pair joins (draws on in 0.5 s) and the selection clears.
//     Tap the selected point again: unselect. A pair already joined flashes and does not count again. A pair `allow`
//     refuses flashes grey and dashed for 0.6 s with its reason, and is not joined.
//     returns the widget plus joins() -> [[a, b], ...] (in the order drawn) | count() | allPairs() | undo() | clear() Anim
//     draft is undefined until count() >= need, then joins().  setDraft(pairs) draws exactly those joins at once.
//     on(fn) receives { kind: 'select'|'unselect'|'join'|'repeat'|'refused', a, b, reason, count }.
//     DOM: each point's hit circle (r 22 px x uiScale) has data-pt="<id>", role button, aria-label "point <label>", aria-pressed.
(function (root) {
  const { Dot, Line, Text, Label, Create, FadeIn, FadeOut, Anim, AnimGroup, ShowPassingFlash, Wait } = E;
  const { base, chevron, COLORS } = W;
  const { GUESS, GHOST } = COLORS;

  function connect(scene, pts, opts = {}) {
    const draw = opts.draw || 'segment';
    if (draw === 'line' && !opts.clip) throw new Error("W.connect: draw 'line' needs a clip box");
    const w = base();
    const ids = pts.map((p) => p.id), at = Object.fromEntries(pts.map((p) => [p.id, p]));
    const color = opts.color || '#ffffff', width = opts.width ?? 2;
    const idx = (id) => ids.indexOf(id);
    const order = (a, b) => (idx(a) <= idx(b) ? [a, b] : [b, a]);
    const verdict = (a, b) => (opts.allow ? opts.allow(a, b) : true);
    const pairs = () => { const o = []; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (verdict(ids[i], ids[j]) === true) o.push([ids[i], ids[j]]); return o; };
    const need = () => opts.need ?? pairs().length;
    let sel = null, joined = [];

    const parts = [];
    const dots = {}, rings = {}, hitsM = {};
    const cui = scene.uiScale || 1;
    // offsets are screen px, so they scale with the larger teaching-mode text; 20 px clears the 11 px selection ring
    const SIDE = { above: [0, -20 * cui], below: [0, 20 * cui], left: [-18 * cui, 0], right: [18 * cui, 0] };
    for (const q of pts) {
      if (opts.drawDots !== false) {
        const d = new Dot(q.p, { r: 5, z: 30 });
        const s = SIDE[q.side || 'above'];
        const lab = q.label !== undefined && q.label !== '' ? new Label(q.label, { at: q.p, dx: s[0], dy: s[1], size: 18, z: 31, align: q.side === 'left' ? 'right' : q.side === 'right' ? 'left' : 'center' }) : null;
        scene.add(d); if (lab) scene.add(lab);
        parts.push(d, lab);
      }
      rings[q.id] = new Dot(q.p, { r: 11, style: { fill: 'none', stroke: GUESS, width: 2.5, opacity: 0 }, z: 32 });
      hitsM[q.id] = new Dot(q.p, { r: 22, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 40,
        attrs: { 'data-pt': q.id, tabindex: 0, role: 'button', 'aria-label': `point ${q.name || q.aria || q.label || q.id}`, 'aria-pressed': 'false' } });
      scene.add(rings[q.id], hitsM[q.id]);
      hitsM[q.id].el.style.cursor = 'pointer';
      const tap = () => onTap(q.id);
      hitsM[q.id].el.addEventListener('click', tap);
      hitsM[q.id].el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tap(); } });
    }
    w.mobs = [...parts.filter(Boolean), ...Object.values(rings), ...Object.values(hitsM)];

    const fire = (evt) => { evt.count = joined.length; for (const f of w.listeners) f(evt); };
    const sync = () => { w.draft = joined.length >= need() ? w.joins() : undefined; if (w.onChange) w.onChange(w.draft); };
    const select = (id) => {
      if (sel !== null) { rings[sel].set({ opacity: 0 }); hitsM[sel].el.setAttribute('aria-pressed', 'false'); }
      sel = id;
      if (id !== null) { rings[id].set({ opacity: 1 }); hitsM[id].el.setAttribute('aria-pressed', 'true'); }
    };
    const geometry = (a, b) => {
      const pa = at[a].p, pb = at[b].p;
      return draw === 'line' ? (root.G.clipLine(pa, pb, opts.clip) || [pa, pb]) : [pa, pb];
    };
    function makeJoin(a, b, o = {}) {
      const [p, q] = geometry(a, b);
      const main = Line(p, q, { stroke: o.color || color, width: o.width || width, z: 20, style: o.dash ? { dash: o.dash } : undefined });
      const mobs = [main];
      if (draw === 'line' && !o.dash) {
        const d = [q[0] - p[0], q[1] - p[1]];
        mobs.push(chevron(q, d, { stroke: color, width, z: 20 }), chevron(p, [-d[0], -d[1]], { stroke: color, width, z: 20 }));
      }
      return { a, b, main, mobs };
    }
    function addJoin(a, b, animate) {
      const j = makeJoin(a, b);
      joined.push(j);
      if (animate && !scene.instant) {
        scene.add(...j.mobs.slice(1));
        for (const m of j.mobs.slice(1)) m.set({ opacity: 0 });
        scene.play(new AnimGroup([Create(j.main, { runTime: 0.5 }), ...j.mobs.slice(1).map((m) => FadeIn(m, { runTime: 0.5 }))]));
      } else scene.add(...j.mobs);
      return j;
    }
    function tempFlash(a, b, reason) {
      const j = makeJoin(a, b, { color: GHOST, dash: '6 5', width: 2 });
      const mobs = [j.main];
      if (reason) {
        const [p, q] = geometry(a, b);
        mobs.push(Text(reason, { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dy: -16 * cui, size: 14, color: GHOST, z: 45 }));
      }
      scene.add(...mobs);
      scene.play(Wait(0.6)).then(() => scene.remove(...mobs));
    }
    function onTap(id) {
      if (w.locked) return;
      if (sel === null) { select(id); fire({ kind: 'select', a: id }); return; }
      if (sel === id) { select(null); fire({ kind: 'unselect', a: id }); return; }
      const [a, b] = order(sel, id);
      select(null);
      const dup = joined.find((j) => j.a === a && j.b === b);
      if (dup) { scene.play(ShowPassingFlash(dup.main, { color: GUESS, runTime: 0.6 })); fire({ kind: 'repeat', a, b }); return; }
      const v = verdict(a, b);
      if (v !== true) { tempFlash(a, b, v); fire({ kind: 'refused', a, b, reason: v }); return; }
      addJoin(a, b, true);
      sync();
      fire({ kind: 'join', a, b });
    }

    w.joins = () => joined.map((j) => [j.a, j.b]);
    w.count = () => joined.length;
    w.allPairs = pairs;
    w.undo = () => {
      const j = joined.pop();
      if (j) scene.remove(...j.mobs);
      sync();
    };
    w.clear = () => {
      const old = joined; joined = [];
      select(null);
      sync();
      return new AnimGroup(old.flatMap((j) => j.mobs.map((m) => FadeOut(m, { runTime: 0.5 }))));
    };
    w.setDraft = (v) => {
      for (const j of joined) scene.remove(...j.mobs);
      joined = []; select(null);
      for (const pr of v || []) { const [a, b] = order(pr[0], pr[1]); if (at[a] && at[b] && !joined.find((j) => j.a === a && j.b === b)) addJoin(a, b, false); }
      sync();
      scene.requestRender();
    };
    w.lock = () => {
      w.locked = true;
      for (const id of ids) { hitsM[id].set({ hit: false }); hitsM[id].el.setAttribute('tabindex', -1); hitsM[id].el.style.cursor = ''; }
      select(null);
    };
    void Anim;
    return w;
  }
  W.connect = connect;
})(window);

