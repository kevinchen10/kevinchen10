/* src/logic.js */
// Logic pictures: conditional statements that rearrange themselves, Euler diagrams, statement chains, truth lamps,
// and word highlights. window.LG. Loaded after widgets.js and options.js. The pure parts (LG.layout, LG.anchors,
// LG.regionAt, LG.score) also load in Node (module.exports).
//
// FINAL API
//   Pure: LG.layout(name, ids?) -> { [id]: { c: [x, y], r } } in units of R   (names below; ids are the circle ids, outermost first)
//         LG.anchors(name, ids?) -> { [regionId]: [x, y], out: [x, y] }       (where tags and tokens sit)
//         LG.regionAt(geom, p)  -> id of the smallest circle containing p (ties: the earlier one), 'out' inside the
//                                  diagram's box (|x| <= 1.45, |y| <= 1.2), else null   (p in units of R from the center)
//         LG.score(draft, key)  -> { right, total, wrong: [ids] }
//   LG.euler(scene, { circles: [{ id, label, color, angle? }], layout | geom, center = [0, 0], R = 4, labelSize = 16 })
//     layout 'nested' (ids outer, inner), 'nested3' (c, b, a), 'side' (outer, inner1, inner2), 'same' (first, second), or an explicit
//     geom { [id]: { c, r } } in units of R. Geometry (units of R):
//       nested  outer (0,0) r1; inner (-0.28,-0.18) r0.48; anchors inner (-0.28,-0.18), ring (0.55,0.35), out (1.15,-0.85)
//       nested3 c (0,0) r1; b (-0.2,-0.14) r0.7; a (-0.36,-0.26) r0.36; anchors a (-0.36,-0.26), b (0.2,0.25), c (0.62,0.55), out (1.15,-0.85)
//       side    outer (0,0) r1; inner1 (-0.42,-0.12) r0.36; inner2 (0.42,-0.12) r0.36; anchors inner centers, outer (0,0.62), out
//       same    both (0,0) r1; anchors first (0,0), out
//     returns { show(), morph(layoutOrGeom), moveTo(center), add(circle), remove(id), shade(regionId, color), unshade(regionId),
//               token(id, regionId, { label }), moveToken(id, regionId), ghost(id, regionIds, { label }), regionChoice({ markWrong }),
//               regions(), circle(id), label(id), anchor(regionId), region(), mobs }
//     All but token (returns the Dot mob, already placed), regions, circle, label, anchor, region and regionChoice return Anims.
//     regionChoice: tap the diagram; draft = region id (a yellow dot marks the tap); reveal(rightIds) shades the right regions blue
//     (check mark if the pick is right, cross only with markWrong); judge().
//     DOM: one hit path per region data-region="<id>"; an invisible 2 px data-region-anchor="<id>" point at each anchor.
//   LG.ifThen(scene, { a, b, notA, notB, colors: { a, b }, form, text }, { at, space, width, size = 20, align })
//     phrases may carry *negating words* (drawn white). form: 'if-then' | 'b-if-a' | 'only-if' | 'iff' | 'plain' (text with {a} {b}).
//     returns { show(), converse(), inverse(), contrapositive(), toForm(form), toSymbols(), toWords(), phrase(part), bounds(), askPart({ markWrong }), mobs, state }
//     converse / inverse / contrapositive toggle (swap the halves / negate both / both). state = { form, swapped, negated, symbols }.
//     `at` is the top-center of the sentence (top-left with align 'left'); space 'hud' (default, px) or 'world'.
//     askPart: widget; draft 'a' | 'b'; reveal(rightPart) underlines the right phrase in blue; judge(); DOM data-part="a|b".
//   LG.chain(scene, nodes, opts), LG.truth(scene, at, value, opts), LG.highlight(label, phrase, opts): see their headers below.
(function (root) {
  const LG = {};

  // ---------------------------------------------------------------- pure geometry
  const LAYOUTS = {
    nested: { ids: ['outer', 'inner'], geom: [[0, 0, 1], [-0.28, -0.18, 0.48]], anchors: [[0.55, 0.35], [-0.28, -0.18]], out: [1.15, -0.85] },
    nested3: { ids: ['c', 'b', 'a'], geom: [[0, 0, 1], [-0.2, -0.14, 0.7], [-0.36, -0.26, 0.36]], anchors: [[0.62, 0.55], [0.2, 0.25], [-0.36, -0.26]], out: [1.15, -0.85] },
    side: { ids: ['outer', 'inner1', 'inner2'], geom: [[0, 0, 1], [-0.42, -0.12, 0.36], [0.42, -0.12, 0.36]], anchors: [[0, 0.62], [-0.42, -0.12], [0.42, -0.12]], out: [1.15, -0.85] },
    same: { ids: ['first', 'second'], geom: [[0, 0, 1], [0, 0, 1]], anchors: [[0, 0]], out: [1.15, -0.85] },
  };
  const spec = (name) => { const s = LAYOUTS[name]; if (!s) throw new Error(`LG: unknown layout "${name}"`); return s; };
  LG.layout = (name, ids) => {
    const s = spec(name), use = ids || s.ids;
    const g = {};
    s.geom.forEach(([x, y, r], i) => { g[use[i]] = { c: [x, y], r }; });
    return g;
  };
  LG.anchors = (name, ids) => {
    const s = spec(name), use = ids || s.ids;
    const a = {};
    // a layout with fewer anchors than circles ('same') gives the extra circles the last anchor
    use.forEach((id, i) => { a[id] = (s.anchors[i] || s.anchors[s.anchors.length - 1]).slice(); });
    a.out = s.out.slice();
    return a;
  };
  LG.BOX = [1.45, 1.2];
  LG.regionAt = (geom, p) => {
    let best = null;
    for (const id of Object.keys(geom)) {
      const g = geom[id];
      if (Math.hypot(p[0] - g.c[0], p[1] - g.c[1]) <= g.r + 1e-12 && (best === null || g.r < geom[best].r)) best = id;
    }
    if (best !== null) return best;
    return Math.abs(p[0]) <= LG.BOX[0] && Math.abs(p[1]) <= LG.BOX[1] ? 'out' : null;
  };
  // anchors for an explicit geometry: the deepest point of each region (farthest from every outline)
  LG.autoAnchors = (geom) => {
    const best = {};
    for (let x = -1.45; x <= 1.451; x += 0.025) for (let y = -1.2; y <= 1.201; y += 0.025) {
      const id = LG.regionAt(geom, [x, y]);
      if (id === null) continue;
      let d = Infinity;
      for (const k of Object.keys(geom)) d = Math.min(d, Math.abs(Math.hypot(x - geom[k].c[0], y - geom[k].c[1]) - geom[k].r));
      if (id === 'out') d = Math.min(d, 1.45 - Math.abs(x), 1.2 - Math.abs(y));
      if (!best[id] || d > best[id].d + 1e-9) best[id] = { d, p: [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000] };
    }
    const a = {};
    for (const id of Object.keys(best)) a[id] = best[id].p;
    if (LG.regionAt(geom, [1.15, -0.85]) === 'out') a.out = [1.15, -0.85];
    return a;
  };
  LG.score = (draft, key) => {
    const ids = Object.keys(key), wrong = ids.filter((k) => !draft || draft[k] !== key[k]);
    return { right: ids.length - wrong.length, total: ids.length, wrong };
  };

  // ---------------------------------------------------------------- shared helpers (browser only)
  const WHITE = '#ffffff', GREY = '#888888', GUESS = '#ffff00', TRUTH = '#58c4dd';
  let classes = null;
  const cls = () => classes || (classes = (() => {
    // A text label whose words may be colored and whose *negating words* are white: "[#5CD0B3|you live] in *not* here".
    class RichLabel extends E.Label {
      constructor(content, o) { super(content, Object.assign({}, o, { text: true })); this.negA = 1; this.mono = !!(o && o.mono); }
      render(el) {
        el = el || this.el;
        el.innerHTML = '';
        const re = /\*([^*]+)\*|\[(#[0-9a-fA-F]{3,6})\|([^\]]+)\]/g;
        const segs = [];
        let last = 0, m;
        const s = String(this.content);
        while ((m = re.exec(s))) {
          if (m.index > last) segs.push({ t: s.slice(last, m.index) });
          if (m[1] !== undefined) segs.push({ t: m[1], neg: true }); else segs.push({ t: m[3], color: m[2] });
          last = re.lastIndex;
        }
        if (last < s.length) segs.push({ t: s.slice(last) });
        for (const seg of segs) for (const word of seg.t.split(/(\s+)/)) {
          if (!word) continue;
          const sp = document.createElement('span');
          sp.textContent = word;
          if (seg.color) sp.style.color = seg.color;
          if (seg.neg) { sp.style.color = WHITE; sp.dataset.neg = '1'; }
          el.appendChild(sp);
        }
        this.leaves = null;
      }
      draw(sc) {
        super.draw(sc);
        if (this.negA < 1) for (const n of this.el.querySelectorAll('span[data-neg]')) { n.style.opacity = this.negA; n.style.filter = `blur(${(1 - this.negA) * 3}px)`; }
      }
    }
    return { RichLabel };
  })());
  const plainOf = (s) => String(s).replace(/\*([^*]+)\*/g, '$1').replace(/\[(#[0-9a-fA-F]{3,6})\|([^\]]+)\]/g, '$2');
  const adopt = (mob, kids) => {
    const m0 = mob.mount.bind(mob), u0 = mob.unmount.bind(mob);
    mob.mount = (sc) => { m0(sc); for (const k of kids()) if (k && !k.scene) sc.add(k); };
    mob.unmount = () => { for (const k of kids()) if (k && k.scene) k.scene.remove(k); u0(); };
  };
  const setWrap = (lab, wpx) => {
    lab.width = wpx || null;
    if (lab.el) {
      lab.el.style.width = wpx ? wpx + 'px' : '';
      lab.el.style.whiteSpace = wpx ? 'normal' : '';
      lab.el.style.textAlign = wpx ? 'left' : '';
      lab.el.style.lineHeight = wpx ? '1.25' : '';
    }
  };
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------------------------------------------------------------- LG.euler
  LG.euler = (scene, sp) => {
    const { PathMob, Dot, Label, Text, Create, Write, FadeIn, FadeOut, Uncreate, AnimGroup, LaggedStart, Anim } = E;
    const R = sp.R ?? 4, labelPx = sp.labelSize ?? 16;
    const ctr = (sp.center || [0, 0]).slice();
    const ids = sp.circles.map((c) => c.id);
    const cfg = {};
    sp.circles.forEach((c) => { cfg[c.id] = c; });
    const geomOf = (lay) => (typeof lay === 'string' ? LG.layout(lay, ids) : lay);
    const anchorsOf = (lay, g) => (typeof lay === 'string' ? LG.anchors(lay, ids) : LG.autoAnchors(g));
    const lay0 = sp.layout !== undefined ? sp.layout : sp.geom;
    if (lay0 === undefined) throw new Error('LG.euler: layout or geom is required');
    const cur = {}, anch = {};
    const setGeom = (g, a) => {
      for (const id of Object.keys(g)) cur[id] = { c: g[id].c.slice(), r: g[id].r };
      for (const id of Object.keys(a)) anch[id] = a[id].slice();
    };
    setGeom(geomOf(lay0), anchorsOf(lay0, geomOf(lay0)));
    const world = (p) => [ctr[0] + R * p[0], ctr[1] + R * p[1]];
    const circlePts = (id) => {
      const g = cur[id], pts = [];
      for (let i = 0; i < 96; i++) { const a = (i / 96) * Math.PI * 2; pts.push(world([g.c[0] + g.r * Math.cos(a), g.c[1] + g.r * Math.sin(a)])); }
      return pts;
    };
    const boxPts = () => [world([-1.45, -1.2]), world([1.45, -1.2]), world([1.45, 1.2]), world([-1.45, 1.2])];
    const shadeState = {};
    const parts = {}; // id -> { fill, line, hit, dot, label }
    const made = [];
    const tokens = {};
    const ghosts = [];
    const refreshFills = () => {
      const any = Object.keys(shadeState).length > 0;
      for (const id of Object.keys(parts)) {
        const s = shadeState[id], p = parts[id];
        p.fill.style.fill = s ? E.lerpColor('#000000', s.color, 0.38 * s.amt) : '#000000';
        p.fill.style.fillOpacity = any ? 1 : 0;
      }
    };
    function mkRegion(id, i) {
      const isOut = id === 'out';
      const fill = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: isOut ? 2 : 6 + 2 * i, style: { fill: '#000000', fillOpacity: 0 } });
      fill.addUpdater((m) => { m.pts = isOut ? boxPts() : circlePts(id); });
      const hit = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: isOut ? 3 : (sp.layout === 'same' ? 20 - i : 20 + i), hit: false, style: { fill: '#000000', fillOpacity: 0 }, attrs: { 'data-region': id } });
      hit.addUpdater((m) => { m.pts = isOut ? boxPts() : circlePts(id); });
      const dot = new Dot([0, 0], { r: 1, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: false, z: 30, attrs: { 'data-region-anchor': id } });
      dot.addUpdater((m) => { m.p = world(anch[id] || [0, 0]); });
      const p = { fill, hit, dot, line: null, label: null };
      if (!isOut) {
        const c = cfg[id];
        p.line = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: c.color || WHITE, width: 2.5, z: 8 + 2 * i });
        p.line.addUpdater((m) => { m.pts = circlePts(id); });
        const ang = (c.angle !== undefined ? c.angle : defaultAngle(id, i)) * Math.PI / 180;
        const cs = Math.cos(ang), sn = Math.sin(ang);
        p.label = Text(c.label !== undefined ? c.label : id, { at: () => { const g = cur[id]; return world([g.c[0] + g.r * cs, g.c[1] + g.r * sn]); }, size: labelPx, color: c.color || WHITE, z: 40,
          align: cs < -0.3 ? 'right' : cs > 0.3 ? 'left' : 'center', valign: sn > 0.3 ? 'bottom' : sn < -0.3 ? 'top' : 'middle', dx: cs * 6, dy: -sn * 6 });
      }
      scene.add(fill, hit, dot);
      parts[id] = p;
      for (const m of [fill, hit, dot, p.line, p.label]) if (m) made.push(m); // 'out' has no outline or name
    }
    function defaultAngle(id, i) {
      if (typeof sp.layout === 'string') {
        if (sp.layout === 'side' && i > 0) return 90;
        if (sp.layout === 'same') return i === 0 ? 140 : 40;
        // an inner circle's name goes straight above it, inside the outer circle (130 degrees ran across the outer outline)
        return i === 0 ? 130 : 90;
      }
      return i === 0 ? 130 : 90;
    }
    ids.forEach((id, i) => mkRegion(id, i));
    mkRegion('out', -1);
    refreshFills();

    const D = {};
    D.mobs = made;
    D.region = () => [ctr[0] - 1.45 * R, ctr[1] - 1.2 * R, ctr[0] + 1.45 * R, ctr[1] + 1.2 * R];
    D.circle = (id) => parts[id].line;
    D.label = (id) => parts[id].label;
    D.anchor = (rid) => world(anch[rid]);
    D.regions = () => [...Object.keys(parts)].filter((k) => k !== 'out').concat('out').map((id) => {
      const o = { id, hit: parts[id].hit, label: id === 'out' ? 'outside' : String(cfg[id].label || id) };
      Object.defineProperty(o, 'anchor', { get: () => D.anchor(id), enumerable: true });
      return o;
    });
    D.show = () => {
      const lines = ids.map((id) => Create(parts[id].line, { runTime: 1.1 }));
      const labs = ids.map((id) => Write(parts[id].label, { runTime: 0.8 }));
      return new AnimGroup([new LaggedStart(lines, { lagRatio: 0.5 }), new LaggedStart(labs, { lagRatio: 0.5 })]);
    };
    D.morph = (lay) => {
      let from = null, to = null, afrom = null, ato = null;
      return new Anim({ runTime: 1.4 }, {
        begin: () => {
          const g = geomOf(lay);
          from = {}; to = {}; afrom = {}; ato = {};
          for (const id of Object.keys(g)) { from[id] = cur[id] ? { c: cur[id].c.slice(), r: cur[id].r } : { c: g[id].c.slice(), r: 0 }; to[id] = g[id]; }
          const a = anchorsOf(lay, g);
          for (const id of Object.keys(a)) { afrom[id] = (anch[id] || a[id]).slice(); ato[id] = a[id]; }
        },
        update: (t) => {
          for (const id of Object.keys(to)) cur[id] = { c: [lerp(from[id].c[0], to[id].c[0], t), lerp(from[id].c[1], to[id].c[1], t)], r: lerp(from[id].r, to[id].r, t) };
          for (const id of Object.keys(ato)) anch[id] = [lerp(afrom[id][0], ato[id][0], t), lerp(afrom[id][1], ato[id][1], t)];
        },
      });
    };
    D.moveTo = (center) => {
      let f = null;
      return new Anim({ runTime: 1.2 }, { begin: () => { f = ctr.slice(); }, update: (t) => { ctr[0] = lerp(f[0], center[0], t); ctr[1] = lerp(f[1], center[1], t); } });
    };
    D.add = (c) => {
      if (!c.geom) throw new Error('LG.euler.add: the circle needs geom { c, r } (units of R)');
      cfg[c.id] = c; ids.push(c.id);
      cur[c.id] = { c: c.geom.c.slice(), r: c.geom.r };
      anch[c.id] = (c.anchor || c.geom.c).slice();
      mkRegion(c.id, ids.length - 1);
      return new AnimGroup([Create(parts[c.id].line, { runTime: 1 }), Write(parts[c.id].label, { runTime: 0.8 })]);
    };
    D.remove = (id) => {
      const p = parts[id];
      ids.splice(ids.indexOf(id), 1); delete parts[id];
      scene.remove(p.fill, p.hit, p.dot);
      return new AnimGroup([Uncreate(p.line, { runTime: 0.8 }), FadeOut(p.label, { runTime: 0.6 })]);
    };
    D.shade = (rid, color) => {
      let a0 = 0;
      return new Anim({ runTime: 0.8 }, {
        begin: () => { const s = shadeState[rid]; a0 = s ? s.amt : 0; shadeState[rid] = { color, amt: a0 }; refreshFills(); },
        update: (t) => { shadeState[rid].amt = lerp(a0, 1, t); refreshFills(); },
        finish: () => { shadeState[rid].amt = 1; refreshFills(); },
      });
    };
    D.unshade = (rid) => {
      let a0 = 1;
      return new Anim({ runTime: 0.8 }, {
        begin: () => { a0 = shadeState[rid] ? shadeState[rid].amt : 0; },
        update: (t) => { if (shadeState[rid]) shadeState[rid].amt = a0 * (1 - t); refreshFills(); },
        finish: () => { delete shadeState[rid]; refreshFills(); },
      });
    };
    // tokens
    const tokenPos = (t) => {
      const same = Object.values(tokens).filter((u) => u.region === t.region);
      const i = same.indexOf(t);
      const a = D.anchor(t.region);
      return [a[0], a[1] - i * 0.55];
    };
    D.token = (tid, rid, o = {}) => {
      const t = { id: tid, region: rid, moving: false };
      tokens[tid] = t;
      const dot = new Dot([0, 0], { r: 6, z: 50 });
      const lab = Text(o.label !== undefined ? o.label : tid, { at: () => dot.p, dx: 10, dy: -10, align: 'left', size: labelPx, z: 51 });
      t.dot = dot;
      dot.p = tokenPos(t);
      dot.addUpdater((m) => { if (!t.moving) m.p = tokenPos(t); });
      adopt(dot, () => [lab]);
      scene.add(dot);
      made.push(dot, lab);
      return dot;
    };
    D.moveToken = (tid, rid) => {
      const t = tokens[tid];
      let f = null, g = null;
      return new Anim({ runTime: 1.2 }, {
        begin: () => { f = t.dot.p.slice(); const keep = t.region; t.region = rid; g = tokenPos(t); t.region = keep; t.moving = true; },
        update: (a) => { t.dot.p = [lerp(f[0], g[0], a), lerp(f[1], g[1], a)]; },
        finish: () => { t.region = rid; t.moving = false; },
      });
    };
    D.ghost = (tid, rids, o = {}) => {
      const anims = [];
      for (const rid of rids) {
        const a = D.anchor(rid);
        const dot = new Dot(a, { r: 6, style: { fill: 'none', stroke: TRUTH, width: 1.5, dash: '3 3' }, z: 50 });
        dot.addUpdater((m) => { m.p = D.anchor(rid); });
        const lab = Text(o.label !== undefined ? o.label : '?', { at: () => dot.p, dx: 10, dy: -10, align: 'left', size: labelPx, color: TRUTH, z: 51 });
        adopt(dot, () => [lab]);
        ghosts.push(dot, lab); made.push(dot, lab);
        anims.push(FadeIn(dot, { runTime: 0.7 }), FadeIn(lab, { runTime: 0.7 }));
      }
      return new AnimGroup(anims);
    };
    // tap a region
    D.regionChoice = (co = {}) => {
      const w = W.base();
      let tap = null, tapRegion = null, judged = null;
      const dot = new Dot([0, 0], { r: 6, style: { fill: GUESS, stroke: 'none' }, z: 55 });
      dot.set({ opacity: 0 });
      scene.add(dot);
      w.mobs = [dot];
      for (const r of D.regions()) {
        r.hit.set({ hit: 'all' });
        r.hit.el.setAttribute('role', 'button'); r.hit.el.setAttribute('tabindex', 0); r.hit.el.setAttribute('aria-label', r.label);
        r.hit.el.style.cursor = 'pointer';
        r.hit.el.addEventListener('click', (e) => { if (w.locked) return; tap = scene.cam.toWorld(W.local(scene, e)); tapRegion = r.id; w.setDraft(r.id); });
        r.hit.el.addEventListener('keydown', (e) => { if (w.locked) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tap = null; w.setDraft(r.id); } });
      }
      w.setDraft = (rid) => {
        w.draft = rid;
        if (rid === undefined) dot.set({ opacity: 0 });
        else { dot.p = tap && tapRegion === rid ? tap.slice() : D.anchor(rid); dot.set({ opacity: 1 }); }
        for (const r of D.regions()) r.hit.el.setAttribute('aria-pressed', r.id === rid ? 'true' : 'false');
        scene.requestRender(); w.emit();
      };
      w.lock = () => { w.locked = true; for (const r of D.regions()) { r.hit.set({ hit: false }); r.hit.el.setAttribute('tabindex', -1); r.hit.el.style.cursor = ''; } };
      w.judge = () => judged || undefined;
      w.reveal = (right) => {
        const rs = Array.isArray(right) ? right : [right];
        judged = w.draft === undefined ? null : (rs.includes(w.draft) ? 'right' : 'wrong');
        const anims = rs.map((r) => D.shade(r, TRUTH));
        if (w.draft !== undefined && (judged === 'right' || co.markWrong)) {
          const m = W.mark(dot.p.slice(), judged === 'right', { dx: 20, dy: -20, mobOpts: { z: 60 } });
          made.push(m);
          anims.push(FadeIn(m, { runTime: 0.5 }));
        }
        return new AnimGroup(anims);
      };
      return w;
    };
    return D;
  };

  // ---------------------------------------------------------------- LG.ifThen
  const LOWER = new Set(['It', 'The', 'A', 'An', 'We', 'You', 'He', 'She', 'They', 'There', 'This', 'That', 'His', 'Her', 'Their', 'My', 'Our', 'Your', 'Its', 'These', 'Those', 'Some', 'Every', 'Each', 'All', 'No', 'If', 'When']);
  const fixCase = (t, first) => {
    if (first) return t.replace(/^(\*?)([a-z])/, (m, s, c) => s + c.toUpperCase());
    const m = t.match(/^(\*?)([A-Za-z]+)/);
    if (m && LOWER.has(m[2])) return m[1] + m[2].toLowerCase() + t.slice(m[0].length);
    return t;
  };
  LG.ifThen = (scene, sp, opts = {}) => {
    const { Create, Write, FadeIn, FadeOut, AnimGroup, Succession, Anim } = E;
    const { RichLabel } = cls();
    const ui = scene.uiScale || 1, fontPx = opts.size ?? 20, size = fontPx * ui;
    const space = opts.space || 'hud', align = opts.align || 'center';
    const ins = scene.baseInsets, areaW = scene.size.w - ins.left - ins.right - 24;
    const width = opts.width ?? Math.min(areaW, 760 * ui);
    const anchorPt = opts.at || [(ins.left + scene.size.w - ins.right) / 2, ins.top + 14];
    const ax = () => (space === 'world' ? scene.cam.toScreen(anchorPt)[0] : anchorPt[0]);
    const ay = () => (space === 'world' ? scene.cam.toScreen(anchorPt)[1] : anchorPt[1]);
    const state = { form: sp.form || 'if-then', swapped: false, negated: false, symbols: false };
    const col = (k) => (sp.colors && sp.colors[k]) || WHITE;
    const spaceW = size * 0.28, lineH = size * 1.5;

    function sequence(s) {
      const text = (k) => {
        if (s.symbols) return s.negated ? `*not* ${k}` : k;
        const src = s.negated ? sp['not' + k.toUpperCase()] : sp[k];
        if (src === undefined) throw new Error(`LG.ifThen: ${s.negated ? 'not' + k.toUpperCase() : k} is missing`);
        return src;
      };
      const P = (k) => ({ key: k, kind: k, text: text(k), color: col(k) });
      const Wd = (i, t, sp_) => ({ key: 'w' + i, kind: 'w', text: t, color: WHITE, space: sp_ });
      let order = ['a', 'b'];
      let seq;
      if (s.symbols) {
        if (s.form === 'b-if-a') order = ['b', 'a'];
        if (s.swapped) order.reverse();
        const [x, y] = order;
        seq = [{ ...P(x), space: false }, { ...Wd(1, s.form === 'iff' ? '↔' : '→', true) }, { ...P(y), space: true }];
      } else if (s.form === 'plain') {
        const parts = String(sp.text).split(/(\{a\}|\{b\})/).filter((x) => x !== '');
        let ph = parts.filter((x) => x === '{a}' || x === '{b}').map((x) => x[1]);
        if (s.swapped) ph = ph.reverse();
        let n = 0; seq = [];
        let pendingSpace = false;
        parts.forEach((x, i) => {
          if (x === '{a}' || x === '{b}') { const p = P(ph[n++]); seq.push({ ...p, space: pendingSpace || seq.length > 0 && !/[(‘"]$/.test(seq[seq.length - 1].text) }); pendingSpace = false; }
          else { const lead = /^\s/.test(x), trail = /\s$/.test(x); seq.push({ ...Wd(i, x.trim(), lead && seq.length > 0), nonspace: !lead }); pendingSpace = trail; }
        });
        // a connector word attaches to the previous piece unless it began with a space
        for (const p of seq) if (p.kind === 'w' && p.nonspace) p.space = false;
      } else {
        if (s.form === 'b-if-a') order = ['b', 'a'];
        if (s.swapped) order.reverse();
        const [x, y] = order;
        if (s.form === 'if-then') seq = [Wd(0, 'If', false), { ...P(x), space: true }, Wd(1, ', then', false), { ...P(y), space: true }, Wd(2, '.', false)];
        else if (s.form === 'b-if-a') seq = [{ ...P(x), space: false }, Wd(1, 'if', true), { ...P(y), space: true }, Wd(2, '.', false)];
        else if (s.form === 'only-if') seq = [{ ...P(x), space: false }, Wd(1, 'only if', true), { ...P(y), space: true }, Wd(2, '.', false)];
        else if (s.form === 'iff') seq = [{ ...P(x), space: false }, Wd(1, 'if and only if', true), { ...P(y), space: true }, Wd(2, '.', false)];
        else throw new Error(`LG.ifThen: unknown form "${s.form}"`);
      }
      // in symbol mode the pieces are variable names (a, not b): their case is the lesson's, never a sentence start
      if (!s.symbols) seq.forEach((p, i) => { if (p.kind !== 'w' || /^[A-Za-z]/.test(p.text)) p.text = fixCase(p.text, i === 0); });
      return seq;
    }
    function layoutOf(seq) {
      // Pieces that attach to the one before them (the comma and ", then", the final period: space === false) never start a
      // line: they travel in one unit with the piece before them. A unit wider than a whole line overhangs instead.
      const units = [];
      seq.forEach((p, i) => { if (i > 0 && p.space === false) units[units.length - 1].push(p); else units.push([p]); });
      const items = [];
      let x = 0, y = 0, lh = lineH, lineStart = 0;
      const lines = [];
      const finishLine = () => { lines.push({ from: lineStart, to: items.length, w: x, y, h: lh }); };
      const measured = (p) => {
        const plain = plainOf(p.text);
        const nat = W.measure(plain, { size });
        let w = nat.w, h = nat.h, wrap = null;
        if (w > width) { w = width; h = W.measure(plain, { size, width }).h; wrap = width; }
        return { w, h, wrap };
      };
      for (const unit of units) {
        const ms = unit.map(measured);
        const gap = unit[0].space && x > 0 ? spaceW : 0;
        const uw = ms.reduce((s, m) => s + m.w, 0);
        if (x > 0 && x + gap + uw > width + 0.5) { finishLine(); y += lh; x = 0; lh = lineH; lineStart = items.length; }
        let cx = x > 0 ? x + (unit[0].space ? spaceW : 0) : 0;
        unit.forEach((p, k) => {
          const m = ms[k];
          items.push({ key: p.key, x: cx, y, w: m.w, h: m.h, wrap: m.wrap });
          cx += m.w;
          lh = Math.max(lh, m.h * 1.15);
        });
        x = cx;
      }
      finishLine();
      let maxW = 0;
      for (const ln of lines) {
        const off = align === 'center' ? -ln.w / 2 : 0;
        for (let i = ln.from; i < ln.to; i++) items[i].x += off;
        maxW = Math.max(maxW, ln.w);
      }
      const H = y + lh;
      return { items, w: maxW, h: H };
    }

    const labels = {}, off = {}, size_ = {};
    const made = [];
    let curSeq = sequence(state), curLay = layoutOf(curSeq);
    const itemOf = (lay, key) => lay.items.find((i) => i.key === key);
    function ensureLabel(p, it) {
      if (labels[p.key]) return labels[p.key];
      // a label that has been dropped keeps the offset it had (frozen), so it can fade out where it stood
      const lab = new RichLabel(p.text, { space: 'hud', at: () => { const o = lab.frozenOff || off[p.key]; return [ax() + o[0], ay() + o[1]]; }, align: 'left', valign: 'top', size: fontPx, color: p.color, z: 30 });
      setWrap(lab, it.wrap);
      labels[p.key] = lab; off[p.key] = [it.x, it.y]; made.push(lab);
      return lab;
    }
    curSeq.forEach((p) => ensureLabel(p, itemOf(curLay, p.key)));
    const S = {};
    S.state = state; S.mobs = made;
    S.phrase = (part) => labels[part];
    S.bounds = () => ({ x: ax() + Math.min(...curLay.items.map((i) => i.x)), y: ay(), w: curLay.w, h: curLay.h });
    S.show = () => new Succession(curSeq.map((p) => Write(labels[p.key], { runTime: 0.7 })));

    function go(next) {
      const oldSeq = curSeq, nextSeq = sequence(next), nextLay = layoutOf(nextSeq);
      const swapMotion = next.swapped !== state.swapped;
      Object.assign(state, next);
      const oldLay = curLay;
      curSeq = nextSeq; curLay = nextLay;
      const nextKeys = new Set(nextSeq.map((p) => p.key));
      const moves = [], fades = [];
      const tweens = [];
      for (const p of nextSeq) {
        const it = itemOf(nextLay, p.key);
        const lab = labels[p.key];
        if (lab && lab.scene) {
          const prev = oldSeq.find((q) => q.key === p.key);
          tweens.push({ key: p.key, to: [it.x, it.y], phrase: p.kind !== 'w' });
          const textChanged = !prev || prev.text !== p.text;
          moves.push({ lab, p, it, textChanged, prev, negNew: textChanged && /\*/.test(p.text) && !(prev && /\*/.test(prev.text)) });
        } else {
          const l2 = ensureLabel(p, it);
          off[p.key] = [it.x, it.y];
          setWrap(l2, it.wrap);
          l2.setContent(p.text);
          fades.push(Write(l2, { runTime: 0.7 }));
        }
      }
      for (const q of oldSeq) if (!nextKeys.has(q.key) && labels[q.key]) { const k = q.key, dropped = labels[k]; dropped.frozenOff = (off[k] || [0, 0]).slice(); fades.push(FadeOut(dropped, { runTime: 0.5 })); delete labels[k]; delete off[k]; }
      let from = null;
      const move = new Anim({ runTime: 1.2 }, {
        begin: () => { from = {}; for (const t of tweens) from[t.key] = off[t.key].slice(); for (const m of moves) setWrap(m.lab, m.it.wrap); },
        update: (a) => {
          for (const t of tweens) {
            const f = from[t.key];
            let dy = 0;
            if (swapMotion && t.phrase) dy = (t.key === 'a' ? -1 : 1) * Math.sin(Math.PI * a) * 16 * ui;
            off[t.key] = [lerp(f[0], t.to[0], a), lerp(f[1], t.to[1], a) + dy];
          }
        },
        finish: () => {
          for (const t of tweens) off[t.key] = t.to.slice();
          for (const m of moves) {
            if (!m.textChanged) continue;
            m.lab.color = m.p.color;
            m.lab.setContent(m.p.text);
            if (m.negNew) m.lab.negA = 0;
          }
        },
      });
      const negAnim = new Anim({ runTime: 0.8 }, {
        update: (a) => { for (const m of moves) if (m.negNew) m.lab.negA = a; },
        finish: () => { for (const m of moves) m.lab.negA = 1; },
      });
      return new Succession([new AnimGroup([move, ...fades]), negAnim]);
    }
    const next = (o) => Object.assign({}, state, o);
    S.converse = () => go(next({ swapped: !state.swapped }));
    S.inverse = () => go(next({ negated: !state.negated }));
    S.contrapositive = () => go(next({ swapped: !state.swapped, negated: !state.negated }));
    S.toForm = (f) => go(next({ form: f }));
    S.toSymbols = () => go(next({ symbols: true }));
    S.toWords = () => go(next({ symbols: false }));

    // tap a phrase
    S.askPart = (ao = {}) => {
      const w = W.base();
      const frames = {}, hits = {};
      let judged = null, extra = [];
      // The frame hugs the phrase: sideways padding is at most half the gap to a neighbouring word, and none where the next
      // piece (a comma, ", then", the period) touches the phrase, so it never covers the neighbours.
      const rectOf = (k) => {
        const it = itemOf(curLay, k), o = off[k];
        const i = curSeq.findIndex((p) => p.key === k), nxt = curSeq[i + 1];
        const padL = curSeq[i].space ? Math.min(5 * ui, spaceW * 0.45) : 0, padR = nxt && nxt.space ? Math.min(5 * ui, spaceW * 0.45) : 0;
        return [ax() + o[0] - padL, ay() + o[1] - 3 * ui, it.w + padL + padR, it.h + 6 * ui];
      };
      for (const k of ['a', 'b']) {
        const f = W.rectMob([0, 0, 1, 1], { z: 50, hit: 'all', attrs: { 'data-part': k, role: 'button', tabindex: 0, 'aria-label': plainOf(labels[k].content) } });
        f.addUpdater((m) => { const r = rectOf(k); m.pts = [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0] + r[2], r[1] + r[3]], [r[0], r[1] + r[3]]]; });
        scene.add(f);
        f.el.style.cursor = 'pointer';
        frames[k] = f;
        const pick = () => { if (!w.locked) w.setDraft(k); };
        f.el.addEventListener('click', pick);
        f.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(); } });
      }
      w.mobs = Object.values(frames);
      w.setDraft = (k) => {
        w.draft = k;
        for (const j of ['a', 'b']) { frames[j].set({ stroke: j === k ? GUESS : GREY, width: j === k ? 2.5 : 1.5 }); frames[j].el.setAttribute('aria-pressed', j === k ? 'true' : 'false'); }
        scene.requestRender(); w.emit();
      };
      w.lock = () => { w.locked = true; for (const j of ['a', 'b']) { frames[j].set({ hit: false }); frames[j].el.setAttribute('tabindex', -1); frames[j].el.style.cursor = ''; } };
      w.judge = () => judged || undefined;
      w.reveal = (right) => {
        judged = w.draft === undefined ? null : (w.draft === right ? 'right' : 'wrong');
        const ul = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: TRUTH, width: 2.5, z: 52, cap: 'butt' });
        ul.addUpdater((m) => { const r = rectOf(right); m.pts = [[r[0], r[1] + r[3] + 2], [r[0] + r[2], r[1] + r[3] + 2]]; });
        extra.push(ul);
        const anims = [Create(ul, { runTime: 0.7 })];
        if (w.draft !== undefined && (judged === 'right' || ao.markWrong)) {
          const m = W.mark([0, 0], judged === 'right', { space: 'hud', size: 20 });
          // above the frame's top-right corner: the line of text itself stays clear
          m.addUpdater((mm) => { const r = rectOf(w.draft); mm.at = [r[0] + r[2] - 4 * ui, Math.max(r[1] - 14 * ui, 12 * ui)]; });
          extra.push(m);
          anims.push(FadeIn(m, { runTime: 0.5 }));
        }
        return new AnimGroup(anims);
      };
      return w;
    };
    return S;
  };

  // ---------------------------------------------------------------- LG.truth
  // A statement's truth lamp: true = white filled disc "true"; false = grey hollow ring "false"; null = dashed ring "?". Never green or red.
  //   LG.truth(scene, at, value, { space: 'world'|'hud' (world), size (14), label (true) }) -> Dot mob with set(value) -> Anim (cross-fade)
  LG.truth = (scene, at, value, o = {}) => {
    const { Dot, Text, Anim } = E;
    const size = o.size ?? 14, space = o.space || 'world';
    const look = (val) => (val === true ? { fill: 1, stroke: WHITE, dash: null, word: 'true', col: WHITE } : val === false ? { fill: 0, stroke: GREY, dash: null, word: 'false', col: GREY } : { fill: 0, stroke: GREY, dash: '3 3', word: '?', col: GREY });
    const l0 = look(value);
    const dot = new Dot(at, { r: size / 2, space, style: { fill: WHITE, fillOpacity: l0.fill, stroke: l0.stroke, width: 2, dash: l0.dash }, z: 50 });
    const lab = o.label === false ? null : Text(l0.word, { space, at, dx: size / 2 + 10, align: 'left', size: size + 2, color: l0.col, z: 51 });
    if (lab) adopt(dot, () => [lab]);
    dot.value = value;
    dot.label = lab;
    const setProps = dot.set.bind(dot);
    // set(true | false | null) cross-fades to that lamp; set({ ...style }) is still the usual mob set
    dot.set = (val) => (val === true || val === false || val === null ? dot.setTruth(val) : setProps(val));
    dot.setTruth = (val) => {
      const f = look(dot.value), t = look(val);
      return new Anim({ runTime: 0.7 }, {
        update: (a) => {
          dot.style.fillOpacity = lerp(f.fill, t.fill, a);
          dot.style.stroke = E.lerpColor(f.stroke, t.stroke, a);
          dot.style.dash = a < 0.5 ? f.dash : t.dash;
          if (lab) { lab.color = E.lerpColor(f.col, t.col, a); lab.style.opacity = Math.abs(2 * a - 1); lab.setContent(a < 0.5 ? f.word : t.word); }
        },
        finish: () => { dot.value = val; if (lab) lab.style.opacity = 1; },
      });
    };
    return dot;
  };

  // ---------------------------------------------------------------- LG.highlight
  //   LG.highlight(label, phrase, { color ('#ffffff'), underline (true; else recolors the words), runTime (0.6) }) -> Anim
  //   phrase: a substring of the label's words, or [i, j] indices of its words (inclusive). LG.highlight.clear(label) removes it.
  //   Highlights are re-applied when the label is rebuilt (resize, mode switch).
  const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
  function spansFor(label, phrase) {
    const leaves = label.getLeaves();
    if (Array.isArray(phrase)) return leaves.slice(phrase[0], phrase[1] + 1);
    const words = String(phrase).split(/\s+/).map(norm).filter(Boolean);
    for (let i = 0; i + words.length <= leaves.length; i++) {
      if (words.every((w, k) => norm(leaves[i + k].textContent) === w)) return leaves.slice(i, i + words.length);
    }
    throw new Error(`LG.highlight: "${phrase}" is not in the label`);
  }
  function paint(span, color, underline, p) {
    if (underline) {
      span.style.backgroundImage = `linear-gradient(${color},${color})`;
      span.style.backgroundRepeat = 'no-repeat'; span.style.backgroundPosition = '0 100%';
      span.style.backgroundSize = `${Math.round(p * 100)}% 2px`;
    } else span.style.color = p >= 0.5 ? color : '';
  }
  function unpaint(span) { span.style.backgroundImage = ''; span.style.backgroundSize = ''; span.style.color = ''; }
  LG.highlight = (label, phrase, o = {}) => {
    const color = o.color || WHITE, underline = o.underline !== false;
    if (!label.__hl) {
      label.__hl = [];
      const r0 = label.render.bind(label);
      label.render = function (el) {
        r0(el);
        for (const h of label.__hl) { try { for (const s of spansFor(label, h.phrase)) paint(s, h.color, h.underline, 1); } catch (e) { /* words gone */ } }
      };
    }
    let spans = [];
    return new E.Anim({ runTime: o.runTime ?? 0.6, rateFunc: E.rate.linear }, {
      begin: () => { spans = spansFor(label, phrase); },
      update: (a) => { spans.forEach((s, i) => paint(s, color, underline, Math.max(0, Math.min(1, a * spans.length - i)))); },
      finish: () => { label.__hl.push({ phrase, color, underline }); spans.forEach((s) => paint(s, color, underline, 1)); },
    });
  };
  LG.highlight.clear = (label) => {
    if (label.__hl) label.__hl.length = 0;
    if (label.el) for (const s of label.el.querySelectorAll('span')) unpaint(s);
  };

  // ---------------------------------------------------------------- LG.chain
  //   LG.chain(scene, nodes, opts)
  //     nodes [{ id, text, color?, tex? }]  text <= 80 chars; text may carry [#hex|colored words] and *white words*
  //     opts  { layout: 'auto'|'row'|'snake'|'column' (auto: row if it fits, snake at >= 700 px, column when narrow; a row whose boxes
  //             would be under 110 px wide becomes a column),
  //             place: 'top'|'bottom'|'center' (top), size (17; 14 narrow), boxed (true), arrows (true),
  //             insets: { top, bottom, left, right } extra px kept free on top of the scene's own (the free area is read when the chain is built) }
  //     returns { show({ upTo }), link(), flash(id), relabel({ [id]: { text, tex } }), flip(id, text), strike(id),
  //               contradiction(afterId, text), append(node), collapse(firstId, lastId, text), box(id), order(opts), inset(), mobs }
  //     All but box, order, inset and mobs return Anims. collapse text may use [1|words] and [2|words] for the first and last node's colors.
  //     order({ scramble }) -> widget: nodes start scrambled in a pool; tap a pool node to append it, tap a placed node to return it
  //     and every node after it. draft = array of ids once all are placed. reveal(rightOrder) writes the right order in blue if different.
  //     A node's text wraps inside its frame. DOM: each node frame data-link="<id>".
  LG.chain = (scene, nodes0, o = {}) => {
    const { PathMob, Label, Text, Create, Write, FadeIn, FadeOut, ShowPassingFlash, AnimGroup, Succession, Anim } = E;
    const { RichLabel } = cls();
    const ui = scene.uiScale || 1, narrow = scene.size.w < 700;
    const fontPx = o.size ?? (narrow ? 14 : 17), size = fontPx * ui;
    const A = W.area(scene, o.insets), padX = 12 * ui, padY = 8 * ui, gapA = 34 * ui, rowGap = 30 * ui;
    const place = o.place || 'top', boxed = o.boxed !== false, arrowsOn = o.arrows !== false;
    const nodes = [];
    const made = [];
    const C = {};
    let placeMode = null; // set by order()

    const labelFor = (n) => {
      if (n.lab) { n.lab.isText = !n.tex; n.lab.content = null; n.lab.setContent(n.text); return n.lab; }
      n.lab = n.tex ? new Label(n.text, { space: 'hud', at: () => [n.rect.x + n.rect.w / 2, n.rect.y + n.rect.h / 2], size: fontPx, color: n.color || WHITE, z: 31 })
        : new RichLabel(n.text, { space: 'hud', at: () => [n.rect.x + n.rect.w / 2, n.rect.y + n.rect.h / 2], size: fontPx, color: n.color || WHITE, z: 31 });
      // the label wraps to its frame: whenever the text is wider than the frame's inside, it gets a wrap width
      n.lab.addUpdater((m) => {
        if (n.natText !== n.text || n.natTex !== n.tex) { n.natText = n.text; n.natTex = n.tex; n.nat = W.measure(plainOf(n.text), { tex: n.tex, size }); }
        const tw = Math.max(20, n.rect.w - 2 * padX), wp = n.nat.w > tw + 0.5 ? Math.round(tw) : null;
        if ((m.width || null) === wp) return;
        m.width = wp;
        if (m.el) { m.el.style.width = wp ? wp + 'px' : ''; m.el.style.whiteSpace = wp ? 'normal' : ''; m.el.style.textAlign = wp ? 'center' : ''; m.el.style.lineHeight = wp ? '1.25' : ''; }
      });
      made.push(n.lab);
      return n.lab;
    };
    function mkNode(d) {
      if (String(d.text).length > 80) throw new Error(`LG.chain: text of "${d.id}" is ${d.text.length} characters (max 80)`);
      const n = { id: d.id, text: d.text, tex: !!d.tex, color: d.color, rect: { x: 0, y: 0, w: 10, h: 10 }, shown: false, arrowDrawn: false, plain: !!d.plain, zig: !!d.zig };
      n.frame = W.rectMob([0, 0, 1, 1], { z: 30, stroke: boxed && !n.plain ? (n.color || GREY) : 'none', width: 1.5, attrs: { 'data-link': d.id } });
      n.frame.style.fill = '#000000'; n.frame.style.fillOpacity = 0;
      n.frame.addUpdater((m) => { const r = n.rect; m.pts = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]]; });
      labelFor(n);
      made.push(n.frame);
      return n;
    }
    nodes0.forEach((d) => nodes.push(mkNode(d)));

    // ---- layout
    const natural = (n) => { const m = W.measure(plainOf(n.text), { tex: n.tex, size }); return m; };
    function computeLayout(list, mode) {
      const N = list.length, nat = list.map(natural);
      let layout = mode || 'auto';
      const maxNat = Math.max(...nat.map((m) => m.w)) + 2 * padX;
      const rowFits = nat.reduce((s, m) => s + m.w + 2 * padX, 0) + gapA * (N - 1) <= A.w;
      if (layout === 'auto') layout = narrow ? 'column' : (rowFits ? 'row' : 'snake');
      // a row whose boxes would be squeezed under 110 px (every phone) turns into a column
      if (layout === 'row' && (A.w - gapA * (N - 1)) / N < 110 * ui) layout = 'column';
      const dims = (w) => list.map((n, i) => { const tw = Math.max(20, w - 2 * padX); const h = nat[i].w <= tw ? nat[i].h : W.measure(plainOf(n.text), { tex: n.tex, size, width: tw }).h; return { w, h: h + 2 * padY }; });
      const rects = [], pos = [];
      if (layout === 'row') {
        const w = Math.min(maxNat, (A.w - gapA * (N - 1)) / N);
        const d = dims(w), H = Math.max(...d.map((x) => x.h));
        const total = w * N + gapA * (N - 1);
        d.forEach((x, i) => rects.push({ x: A.cx - total / 2 + i * (w + gapA), y: 0, w, h: H }));
        return { layout, rects, H };
      }
      if (layout === 'column') {
        const w = Math.min(maxNat, A.w);
        const d = dims(w);
        let y = 0;
        d.forEach((x) => { rects.push({ x: A.cx - w / 2, y, w, h: x.h }); y += x.h + rowGap; });
        return { layout, rects, H: y - rowGap };
      }
      // snake
      const w = Math.min(maxNat, 300 * ui), per = Math.max(2, Math.floor((A.w + gapA) / (w + gapA)));
      const d = dims(w), rowsN = Math.ceil(N / per);
      const total = w * per + gapA * (per - 1);
      let y = 0;
      for (let r = 0; r < rowsN; r++) {
        const idx = []; for (let k = 0; k < per && r * per + k < N; k++) idx.push(r * per + k);
        const H = Math.max(...idx.map((i) => d[i].h));
        idx.forEach((i, k) => { const col = r % 2 === 0 ? k : per - 1 - k; rects[i] = { x: A.cx - total / 2 + col * (w + gapA), y, w, h: H }; });
        y += H + rowGap;
      }
      void pos;
      return { layout, rects, H: y - rowGap };
    }
    let lay = null;
    const yBase = (H) => (place === 'bottom' ? A.bottom - 8 * ui - H : place === 'center' ? (A.top + A.bottom - H) / 2 : A.top + 8 * ui);
    function applyLayout(instant) {
      lay = computeLayout(nodes, o.layout);
      const y0 = yBase(lay.H);
      nodes.forEach((n, i) => { const r = Object.assign({}, lay.rects[i], { y: lay.rects[i].y + y0 }); if (instant) n.rect = r; else n.target = r; });
    }
    applyLayout(true);
    // arrows (node i -> i + 1)
    const arrows = new Map();
    function arrowPts(a, b) {
      const ra = a.rect, rb = b.rect;
      const dx = (rb.x + rb.w / 2) - (ra.x + ra.w / 2), dy = (rb.y + rb.h / 2) - (ra.y + ra.h / 2);
      let p, q, d;
      if (Math.abs(dy) > Math.abs(dx) * 0.6 && Math.abs(dy) > 8) {
        const sgn = dy > 0 ? 1 : -1;
        p = [ra.x + ra.w / 2, sgn > 0 ? ra.y + ra.h + 4 : ra.y - 4]; q = [rb.x + rb.w / 2, sgn > 0 ? rb.y - 4 : rb.y + rb.h + 4]; d = [0, sgn];
      } else {
        const sgn = dx > 0 ? 1 : -1;
        p = [sgn > 0 ? ra.x + ra.w + 4 : ra.x - 4, ra.y + ra.h / 2]; q = [sgn > 0 ? rb.x - 4 : rb.x + rb.w + 4, rb.y + rb.h / 2]; d = [sgn, 0];
      }
      return { p, q, d };
    }
    function arrowInto(b) {
      if (arrows.has(b.id)) return arrows.get(b.id);
      const m = new PathMob([[0, 0], [0, 0]], { space: 'hud', stroke: b.zig ? WHITE : '#aaaaaa', width: 1.5, z: 28 });
      m.addUpdater((mm) => {
        const i = nodes.indexOf(b); if (i < 1) return;
        const { p, q, d } = arrowPts(nodes[i - 1], b), k = 7 * ui;
        if (b.zig) {
          const n = 5, L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, pts = [p];
          for (let j = 1; j < n * 2; j++) { const t = j / (n * 2), s = (j % 2 ? 1 : -1) * 6 * ui; pts.push([lerp(p[0], q[0], t) + nx * s, lerp(p[1], q[1], t) + ny * s]); }
          pts.push(q); mm.pts = pts; return;
        }
        const h = (da) => { const a = Math.atan2(d[1], d[0]) + da; return [q[0] - k * Math.cos(a), q[1] - k * Math.sin(a)]; };
        mm.pts = [p, q, h(0.5), q, h(-0.5)];
      });
      arrows.set(b.id, m); made.push(m);
      return m;
    }
    if (arrowsOn) nodes.slice(1).forEach(arrowInto);

    const idx = (id) => { const i = nodes.findIndex((n) => n.id === id); if (i < 0) throw new Error(`LG.chain: no node "${id}"`); return i; };
    const nodeIn = (n) => new AnimGroup([Create(n.frame, { runTime: 0.7 }), Write(n.lab, { runTime: 0.9 })]);
    const arrowIn = (n) => { const a = arrowInto(n); n.arrowDrawn = true; return Create(a, { runTime: 0.6 }); };
    // Slides every node that has a target. A newer slide takes over the nodes it moves: the older one stops touching them,
    // so a tap during a slide can never find a node without its target (and the older anim still ends cleanly).
    let slideSeq = 0;
    const tweenRects = () => {
      const moving = nodes.filter((n) => n.target).map((n) => ({ n, to: n.target }));
      const id = ++slideSeq;
      let from = null;
      return new Anim({ runTime: 0.9 }, {
        begin: () => { from = moving.map(({ n }) => { n.slide = id; return Object.assign({}, n.rect); }); },
        update: (a) => moving.forEach(({ n, to }, i) => { if (n.slide !== id) return; const f = from[i]; n.rect = { x: lerp(f.x, to.x, a), y: lerp(f.y, to.y, a), w: lerp(f.w, to.w, a), h: lerp(f.h, to.h, a) }; }),
        finish: () => moving.forEach(({ n, to }) => { if (n.slide !== id) return; n.rect = to; if (n.target === to) n.target = null; n.slide = 0; }),
      });
    };

    C.mobs = made;
    C.box = (id) => Object.assign({}, nodes[idx(id)].rect);
    C.inset = () => (place === 'bottom' ? { bottom: Math.ceil(lay.H + 20 * ui) } : place === 'top' ? { top: Math.ceil(lay.H + 20 * ui) } : {});
    C.show = (so = {}) => {
      const upTo = so.upTo === undefined ? nodes.length - 1 : (typeof so.upTo === 'number' ? so.upTo : idx(so.upTo));
      const list = [];
      nodes.forEach((n, i) => {
        if (i > upTo || n.shown) return;
        n.shown = true;
        list.push(nodeIn(n));
        if (arrowsOn && i > 0 && nodes[i - 1].shown) list.push(arrowIn(n));
      });
      return new Succession(list);
    };
    C.link = () => {
      const list = [];
      nodes.forEach((n, i) => { if (i > 0 && n.shown && nodes[i - 1].shown && !n.arrowDrawn) list.push(arrowIn(n)); });
      return new AnimGroup(list);
    };
    C.flash = (id) => ShowPassingFlash(arrowInto(nodes[idx(id)]), { color: WHITE, runTime: 0.8 });
    C.relabel = (map) => {
      const list = [];
      for (const id of Object.keys(map)) {
        const n = nodes[idx(id)];
        n.text = map[id].text; if (map[id].tex !== undefined) n.tex = !!map[id].tex;
        labelFor(n);
        if (n.lab.scene) list.push(Write(n.lab, { runTime: 0.8 }));
      }
      applyLayout(false);
      return new AnimGroup([tweenRects(), ...list]);
    };
    C.flip = (id, text) => {
      const n = nodes[idx(id)];
      const mark = Text('↺', { space: 'hud', at: () => [n.rect.x + n.rect.w - 10 * ui, n.rect.y + 4 * ui], size: fontPx * 0.9, color: WHITE, z: 33 });
      made.push(mark);
      return new AnimGroup([C.relabel({ [id]: { text } }), Write(mark, { runTime: 0.6 })]);
    };
    C.strike = (id) => {
      const n = nodes[idx(id)];
      const m = new PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: WHITE, width: 2.5, z: 34 });
      m.addUpdater((mm) => { const r = n.rect; mm.pts = [[r.x - 4, r.y + r.h / 2], [r.x + r.w + 4, r.y + r.h / 2]]; });
      made.push(m);
      return Create(m, { runTime: 0.7 });
    };
    C.append = (d) => {
      const n = mkNode(d);
      const at = d.after !== undefined ? idx(d.after) + 1 : nodes.length;
      nodes.splice(at, 0, n);
      applyLayout(false);
      n.rect = Object.assign({}, n.target); n.target = null;
      const t = tweenRects();
      n.shown = true;
      return new AnimGroup([t, nodeIn(n), ...(arrowsOn && at > 0 ? [arrowIn(n)] : [])]);
    };
    C.contradiction = (afterId, text) => {
      const i = idx(afterId);
      const last = nodes[nodes.length - 1];
      void last;
      const a = C.append({ id: '_contradiction', text, color: WHITE, plain: true, zig: true, after: nodes[i].id });
      return a;
    };
    C.collapse = (firstId, lastId, text) => {
      const i = idx(firstId), j = idx(lastId);
      const group = nodes.slice(i, j + 1);
      const c1 = group[0].color || WHITE, c2 = group[group.length - 1].color || WHITE;
      const body = String(text).replace(/\[1\|([^\]]+)\]/g, `[${c1}|$1]`).replace(/\[2\|([^\]]+)\]/g, `[${c2}|$1]`);
      const merged = mkNode({ id: `${firstId}+${lastId}`, text: body, color: WHITE });
      merged.shown = true;
      nodes.splice(i, group.length, merged);
      const g0 = Object.assign({}, group[0].rect);
      applyLayout(false);
      merged.rect = Object.assign({}, merged.target); merged.target = null;
      const fades = [];
      // every arrow that touched the group goes: the ones into its nodes (and the one into the first, which the merged
      // node gets anew), so none is left lying over the merged box
      for (const n of group) {
        fades.push(FadeOut(n.frame, { runTime: 0.6 }), FadeOut(n.lab, { runTime: 0.6 }));
        const a = arrows.get(n.id);
        if (a) { if (a.scene) fades.push(FadeOut(a, { runTime: 0.4 })); arrows.delete(n.id); }
      }
      for (const [k, m] of [...arrows]) if (!nodes.some((n) => n.id === k)) { if (m.scene) fades.push(FadeOut(m, { runTime: 0.4 })); arrows.delete(k); }
      void g0;
      // the arrow into the first node of the group now points into the merged node
      if (arrowsOn && i > 0) merged.arrowDrawn = false;
      return new Succession([new AnimGroup(fades), new AnimGroup([tweenRects(), nodeIn(merged), ...(arrowsOn && i > 0 ? [arrowIn(merged)] : [])])]);
    };

    // ---- the ordering game
    C.order = (oo = {}) => {
      const w = W.base();
      const ids = nodes.map((n) => n.id);
      let pool;
      if (Array.isArray(oo.scramble)) pool = oo.scramble.slice();
      else { const rnd = G.mulberry32(7); pool = ids.slice(); for (let k = pool.length - 1; k > 0; k--) { const m = Math.floor(rnd() * (k + 1)); [pool[k], pool[m]] = [pool[m], pool[k]]; } if (pool.every((x, k) => x === ids[k])) pool.reverse(); }
      let chosen = [], judged = null;
      const slots = nodes.map((n) => Object.assign({}, n.rect)); // chain positions, by position in the right order
      const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
      const poolLay = () => {
        // the pool: a wrapped row under the chain slots. When that would run off the stage (a phone, teaching mode), the
        // loose statements start right under the nodes already placed instead, so everything always fits where the chain fits.
        const out = {}, avail = A.w, gapP = 12 * ui;
        const rem = pool.filter((id) => !chosen.includes(id));
        const rows = []; let cur = [], curW = 0;
        for (const id of rem) { const r = byId[id].rect; const wd = Math.min(r.w, avail); if (curW + wd + (cur.length ? gapP : 0) > avail && cur.length) { rows.push(cur); cur = []; curW = 0; } cur.push([id, wd, r.h]); curW += wd + (cur.length > 1 ? gapP : 0); }
        if (cur.length) rows.push(cur);
        const poolH = rows.reduce((s, row) => s + Math.max(...row.map((r) => r[2])) + gapP, 0) - gapP;
        const limit = A.bottom - 6 * ui;
        let top = Math.max(...slots.map((r) => r.y + r.h)) + 24 * ui;
        if (rows.length && top + poolH > limit) {
          const k = chosen.length - 1;
          top = k >= 0 ? slots[k].y + slots[k].h + 14 * ui : Math.min(...slots.map((r) => r.y));
        }
        let yy = top;
        for (const row of rows) { const tw = row.reduce((s, r) => s + r[1], 0) + gapP * (row.length - 1); let xx = A.cx - tw / 2; const h = Math.max(...row.map((r) => r[2])); for (const [id, wd, hh] of row) { out[id] = { x: xx, y: yy, w: wd, h: hh }; xx += wd + gapP; } yy += h + gapP; }
        return out;
      };
      const sizeSet = {};
      for (const n of nodes) sizeSet[n.id] = { w: n.rect.w, h: n.rect.h };
      const arrange = (instant) => {
        const pl = poolLay();
        nodes.forEach((n) => {
          const s = sizeSet[n.id], k = chosen.indexOf(n.id);
          let r;
          if (k >= 0) r = Object.assign({}, slots[k], { w: s.w, h: s.h });
          else r = pl[n.id] || n.rect;
          if (instant || scene.instant) n.rect = r; else n.target = r;
        });
        if (!instant && !scene.instant) scene.play(tweenRects());
        scene.requestRender();
      };
      // the arrows connect slot k to slot k + 1: draw them for the chain as far as it is built
      if (arrowsOn) for (const n of nodes) { const a = arrowInto(n); if (!a.scene) scene.add(a); a.set({ opacity: 0 }); }
      for (const n of nodes) { if (!n.frame.scene) scene.add(n.frame); if (!n.lab.scene) { scene.add(n.lab); } n.frame.style.opacity = 0; n.lab.style.opacity = 0; }
      w.show = () => new AnimGroup(nodes.flatMap((n) => [FadeIn(n.frame, { to: 1, runTime: 0.6 }), FadeIn(n.lab, { to: 1, runTime: 0.6 })]));
      const sync = () => {
        for (const n of nodes) { const a = arrows.get(n.id); if (a) a.set({ opacity: chosen.indexOf(n.id) > 0 ? 1 : 0 }); }
      };
      // arrows follow the order of `nodes`, so reorder `nodes` to match the chosen sequence while placed nodes lead
      const reorderNodes = () => {
        const placed = chosen.map((id) => byId[id]);
        const rest = nodes.filter((n) => !chosen.includes(n.id));
        nodes.splice(0, nodes.length, ...placed, ...rest);
      };
      for (const n of nodes) { n.shown = true; n.frame.set({ hit: 'all' }); n.frame.el.setAttribute('role', 'button'); n.frame.el.setAttribute('tabindex', 0); n.frame.el.setAttribute('aria-label', plainOf(n.text)); n.frame.el.style.cursor = 'pointer'; }
      const origOrder = nodes.slice();
      for (const [k, m] of [...arrows]) { void k; void m; }
      const tap = (id) => {
        if (w.locked) return;
        if (chosen.includes(id)) chosen = chosen.slice(0, chosen.indexOf(id)); else chosen = [...chosen, id];
        update(false);
      };
      function update(instant) {
        reorderNodes(); sync(); arrange(instant);
        w.draft = chosen.length === ids.length ? chosen.slice() : undefined;
        for (const n of nodes) n.frame.el.setAttribute('aria-pressed', chosen.includes(n.id) ? 'true' : 'false');
        for (const n of nodes) n.frame.set({ stroke: chosen.includes(n.id) ? GUESS : (boxed && !n.plain ? (n.color || GREY) : 'none'), width: chosen.includes(n.id) ? 2.5 : 1.5 });
        for (const f of w.listeners) f(chosen.slice());
        if (w.onChange) w.onChange(w.draft);
      }
      for (const n of nodes) {
        const go = () => tap(n.id);
        n.frame.el.addEventListener('click', go);
        n.frame.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } });
      }
      w.mobs = nodes.map((n) => n.frame);
      w.setDraft = (v) => { chosen = Array.isArray(v) ? v.slice() : []; update(true); };
      w.lock = () => { w.locked = true; for (const n of nodes) { n.frame.set({ hit: false }); n.frame.el.setAttribute('tabindex', -1); n.frame.el.style.cursor = ''; } };
      w.judge = () => judged || undefined;
      w.reveal = (right) => {
        const ok = w.draft && w.draft.length === right.length && w.draft.every((x, k) => x === right[k]);
        judged = w.draft === undefined ? null : (ok ? 'right' : 'wrong');
        if (ok) return new Anim({ runTime: 0.01 });
        const t = Text(right.map((id) => plainOf(byId[id].text)).join('  →  '), { space: 'hud', at: [A.cx, A.bottom - 24 * ui], size: fontPx * 0.85, color: TRUTH, width: A.w, z: 40 });
        made.push(t);
        return Write(t, { runTime: 1.2 });
      };
      void origOrder;
      update(true);
      w.draft = undefined;
      return w;
    };
    return C;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = LG;
  else root.LG = LG;
})(typeof window !== 'undefined' ? window : globalThis);

