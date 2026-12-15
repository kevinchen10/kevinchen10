/* src/widgets.js */
// Interactive guess widgets. Each exposes: draft (undefined until the learner acts),
// setDraft(v), on(fn) for live readouts, onChange (owned by the player), lock(), destroy(), mobs.
(function (root) {
  const GUESS = '#ffff00', GHOST = '#888888', RIGHT = '#83c167', WRONG = '#fc6255';
  const { PathMob, Dot, Line, Arc, Glyph } = E;

  function base() {
    return {
      draft: undefined, onChange: null, listeners: [], locked: false, mobs: [],
      on(fn) { this.listeners.push(fn); return this; },
      emit() { for (const f of this.listeners) f(this.draft); if (this.onChange) this.onChange(this.draft); },
      destroy() { for (const m of this.mobs) if (m.scene) m.scene.remove(m); },
    };
  }
  const local = (scene, e) => {
    const r = scene.svg.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  // Pointer drag with capture, so a release anywhere (even outside the window) ends it.
  function draggable(el, { start, move, end }) {
    let id = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button > 0) return;
      id = e.pointerId;
      try { el.setPointerCapture(id); } catch (err) { /* ignore */ }
      e.preventDefault();
      if (start) start(e);
      if (move) move(e);
    });
    el.addEventListener('pointermove', (e) => { if (e.pointerId === id && move) move(e); });
    const stop = (e) => { if (e.pointerId !== id) return; id = null; try { el.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ } if (end) end(e); };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    el.addEventListener('lostpointercapture', (e) => { if (e.pointerId === id) stop(e); });
  }
  // Keyboard stepping for a focusable slider handle.
  function keys(el, w, { step, big, min, max, start }) {
    el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      const cur = w.draft === undefined ? start : w.draft;
      let v = null;
      const k = e.shiftKey ? big : step;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = cur + (w.draft === undefined ? 0 : k);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = cur - (w.draft === undefined ? 0 : k);
      else if (e.key === 'Home') v = min;
      else if (e.key === 'End') v = max;
      if (v === null) return;
      e.preventDefault(); e.stopPropagation();
      w.setDraft(Math.round(v * 10) / 10);
    });
  }
  function focusRing(hitMob, ringMob) {
    hitMob.el.addEventListener('focus', () => ringMob.set({ opacity: 1 }));
    hitMob.el.addEventListener('blur', () => ringMob.set({ opacity: 0 }));
  }

  // A marker that slides along a world polyline. Value: arc length in meters.
  function pathMarker(scene, pts, opts = {}) {
    const w = base();
    const L = G.pathLength(pts);
    const start = opts.start ?? 0, step = opts.step ?? 1, big = opts.bigStep ?? 5;
    const label = opts.label || 'Your guess: drag along the path';
    const track = new PathMob(pts, { stroke: '#000000', strokeOpacity: 0, width: 40, hit: 'stroke', z: 40 });
    const ring = new Dot(G.alongPath(pts, start), { r: 14, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: 41 });
    const dot = new Dot(G.alongPath(pts, start), { r: 7, style: { fill: GHOST, stroke: 'none' }, z: 42 });
    const hit = new Dot(G.alongPath(pts, start), { r: 24, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 43,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': Math.round(L) } });
    w.mobs = [track, ring, dot, hit];
    scene.add(...w.mobs);
    const place = (s) => { const p = G.alongPath(pts, s); dot.p = p; ring.p = p; hit.p = p; };
    w.setDraft = (v) => {
      if (v === undefined) { w.draft = undefined; dot.set({ fill: GHOST }); place(start); w.emit(); return; }
      w.draft = Math.max(0, Math.min(L, v));
      place(w.draft);
      dot.set({ fill: GUESS });
      hit.el.setAttribute('aria-valuenow', Math.round(w.draft));
      scene.requestRender();
      w.emit();
    };
    w.pointAt = (s) => G.alongPath(pts, s ?? w.draft ?? start);
    const moveTo = (e) => { if (!w.locked) w.setDraft(G.projectToPath(pts, scene.cam.toWorld(local(scene, e))).s); };
    draggable(hit.el, { move: moveTo });
    draggable(track.el, { move: moveTo });
    keys(hit.el, w, { step, big, min: 0, max: L, start });
    focusRing(hit, ring);
    w.lock = () => {
      w.locked = true;
      track.set({ hit: false }); hit.set({ hit: false });
      hit.el.setAttribute('tabindex', -1); ring.set({ opacity: 0 });
    };
    return w;
  }

  // An angle the learner opens from a base ray. Value: degrees.
  function angleMarker(scene, center, baseDeg, opts = {}) {
    const w = base();
    const dir = opts.dir ?? 1, min = opts.min ?? 0, max = opts.max ?? 150;
    const start = opts.start ?? 20, rpx = opts.rpx ?? 40, rayPx = opts.rayPx ?? 92;
    const label = opts.label || 'Your guess: drag to set the angle';
    const arc = new Arc(center, 0, baseDeg, baseDeg + dir * start, { rpx, stroke: GHOST, width: 3, z: 40 });
    const ray = Line(center, center, { stroke: GHOST, width: 2.5, z: 40 });
    const ring = new Dot(center, { r: 14, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: 41 });
    const dot = new Dot(center, { r: 7, style: { fill: GHOST, stroke: 'none' }, z: 42 });
    const hit = new Dot(center, { r: 24, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 43,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': label, 'aria-valuemin': min, 'aria-valuemax': max } });
    w.mobs = [arc, ray, ring, dot, hit];
    const cur = () => (w.draft === undefined ? start : w.draft);
    const tip = () => { const a = (baseDeg + dir * cur()) * Math.PI / 180, r = rayPx / scene.cam.s; return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)]; };
    dot.addUpdater(() => { const t = tip(); dot.p = t; ring.p = t; hit.p = t; ray.pts = [center, t]; arc.deg1 = baseDeg + dir * cur(); });
    scene.add(...w.mobs);
    w.setDraft = (v) => {
      if (v === undefined) { w.draft = undefined; for (const m of [arc, ray, dot]) m.set(m === dot ? { fill: GHOST } : { stroke: GHOST }); w.emit(); return; }
      w.draft = Math.max(min, Math.min(max, v));
      arc.set({ stroke: GUESS }); ray.set({ stroke: GUESS }); dot.set({ fill: GUESS });
      hit.el.setAttribute('aria-valuenow', Math.round(w.draft));
      scene.requestRender();
      w.emit();
    };
    draggable(hit.el, { move: (e) => {
      if (w.locked) return;
      const p = scene.cam.toWorld(local(scene, e));
      let d = dir * (G.heading(center, p) - baseDeg);
      d = ((d % 360) + 540) % 360 - 180;
      if (d < min || d > max) {
        // outside the range: clamp to whichever bound is angularly nearer, never wrap across
        const gap = (x, y) => Math.abs(((x - y) % 360 + 540) % 360 - 180);
        d = gap(d, min) <= gap(d, max) ? min : max;
      }
      w.setDraft(Math.round(d * 2) / 2);
    } });
    keys(hit.el, w, { step: 1, big: 5, min, max, start });
    focusRing(hit, ring);
    w.lock = () => { w.locked = true; hit.set({ hit: false }); hit.el.setAttribute('tabindex', -1); ring.set({ opacity: 0 }); };
    return w;
  }


  // Plain-text or KaTeX size in px, as the page will lay it out: { w, h }. `o`: { tex, size (px, already scaled), width (wrap width), italic }.
  function measure(content, o = {}) {
    const el = document.createElement('div');
    el.className = 'lbl' + (o.tex ? '' : ' text');
    el.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;line-height:1.25;font-size:${o.size || 16}px;` +
      (o.width ? `width:${o.width}px;white-space:normal;text-align:center;` : 'white-space:nowrap;') + (o.italic ? 'font-style:italic;' : '');
    if (o.tex) { try { katex.render(content, el, { throwOnError: false, output: 'html' }); } catch (e) { el.textContent = content; } }
    else el.textContent = content;
    (document.getElementById('labels') || document.body).appendChild(el);
    const r = el.getBoundingClientRect();
    el.remove();
    return { w: Math.ceil(r.width), h: Math.ceil(r.height) };
  }
  // A rectangle outline as a closed hud path (square corners). r = [x, y, w, h] in px.
  function rectMob(r, opts = {}) {
    const [x, y, w, h] = r;
    return new PathMob([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Object.assign({ space: 'hud', closed: true, stroke: GHOST, width: 1.5, join: 'miter', cap: 'butt' }, opts));
  }
  // An open arrowhead (two short strokes) whose tip and direction are world points or functions returning them; its size is in screen px.
  function chevron(tip, dir, opts = {}) {
    const len = opts.len ?? 10, ang = (opts.angle ?? 28) * Math.PI / 180;
    const m = new PathMob([[0, 0], [0, 0], [0, 0]], Object.assign({ stroke: '#ffffff', width: 2 }, opts));
    m.addUpdater((mob, scene) => {
      const t = typeof tip === 'function' ? tip() : tip, d = typeof dir === 'function' ? dir() : dir;
      const a = Math.atan2(d[1], d[0]), k = len * (scene.uiScale || 1) / scene.cam.s;
      const p = (da) => [t[0] - k * Math.cos(a + da), t[1] - k * Math.sin(a + da)];
      mob.pts = [p(ang), t.slice(), p(-ang)];
    });
    return m;
  }

  // Pick one of several items. items: [{id, mob, label, hit?}] — mob is recolored yellow when picked.
  function choice(scene, items, opts = {}) {
    const w = base();
    const orig = new Map(), origW = new Map();
    for (const it of items) {
      const hitMob = it.hit || it.mob;
      orig.set(it.id, it.mob.style.stroke);
      origW.set(it.id, it.mob.style.width);
      if (!hitMob.scene) scene.add(hitMob);
      hitMob.set({ hit: it.hitMode || 'all' });
      hitMob.el.setAttribute('tabindex', 0);
      hitMob.el.setAttribute('role', 'button');
      hitMob.el.setAttribute('aria-label', it.label || it.id);
      hitMob.el.style.cursor = 'pointer';
      const pick = () => { if (!w.locked) w.setDraft(it.id); };
      hitMob.el.addEventListener('click', pick);
      hitMob.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(); } });
      it._hit = hitMob;
    }
    w.setDraft = (id) => {
      w.draft = id;
      for (const it of items) {
        const on = it.id === id;
        it.mob.set({ stroke: on ? GUESS : orig.get(it.id), width: on ? (opts.pickWidth ?? 2.5) : origW.get(it.id) });
        it._hit.el.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      scene.requestRender();
      w.emit();
    };
    w.lock = () => { w.locked = true; for (const it of items) { it._hit.set({ hit: false }); it._hit.el.setAttribute('tabindex', -1); it._hit.el.style.cursor = ''; } };
    return w;
  }

  // A free point inside world bounds (for exploring, not guessing). White handle.
  function dragPoint(scene, p, opts = {}) {
    const w = base();
    const [x0, y0, x1, y1] = opts.bounds || [-Infinity, -Infinity, Infinity, Infinity];
    const ring = new Dot(p, { r: 14, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: 41 });
    const dot = new Dot(p, { r: 8, style: { fill: '#ffffff', stroke: 'none' }, z: 42 });
    const hit = new Dot(p, { r: 26, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 43,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': opts.label || 'Drag the corner' } });
    w.mobs = [ring, dot, hit];
    scene.add(...w.mobs);
    w.value = p.slice();
    w.setDraft = (q) => {
      q = [Math.max(x0, Math.min(x1, q[0])), Math.max(y0, Math.min(y1, q[1]))];
      w.value = q; w.draft = q; dot.p = q; ring.p = q; hit.p = q;
      scene.requestRender(); w.emit();
    };
    draggable(hit.el, { move: (e) => { if (!w.locked) w.setDraft(scene.cam.toWorld(local(scene, e))); }, end: () => { if (opts.onRelease) opts.onRelease(w.value); } });
    hit.el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      const k = e.shiftKey ? 5 : 1, v = w.value.slice();
      if (e.key === 'ArrowRight') v[0] += k; else if (e.key === 'ArrowLeft') v[0] -= k;
      else if (e.key === 'ArrowUp') v[1] += k; else if (e.key === 'ArrowDown') v[1] -= k; else return;
      e.preventDefault(); e.stopPropagation(); w.setDraft(v); if (opts.onRelease) opts.onRelease(w.value);
    });
    focusRing(hit, ring);
    w.lock = () => { w.locked = true; hit.set({ hit: false }); hit.el.setAttribute('tabindex', -1); };
    return w;
  }

  // A green check or red cross placed at a point (world or hud), offset in px.
  function mark(at, ok, opts = {}) {
    return new Glyph(ok ? GLYPH.check : GLYPH.cross, Object.assign({ at, size: opts.size ?? 22, space: opts.space || 'world', dx: opts.dx || 0, dy: opts.dy || 0, style: { stroke: ok ? RIGHT : WRONG, width: 3 } }, opts.mobOpts || {}));
  }

  root.W = { pathMarker, angleMarker, choice, dragPoint, mark, local, draggable, base, measure, rectMob, chevron, COLORS: { GUESS, GHOST, RIGHT, WRONG } };
})(window);

