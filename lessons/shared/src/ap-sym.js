// AP graph kit (marks over equation lines): adds AP.sym to window.AP. Inlined only into lessons whose lesson.config.json says
// "course": "ap". Uses E (engine.js), KaTeX and a CH10.eqs (ch10.js) the lesson made.
//
// FINAL API
//   Marks are HUD mobs placed from eqs.glyph(id, frag, { nth }) every frame, so they follow their line as it is written, moves
//   in its column or shrinks. A mark built on a line leaves when that line is replaced, merged into another, removed or cleared
//   (or collapses off a narrow stage): it keeps its last place and fades out in 0.4 s, then it is off the stage (at once while
//   the scene replays instantly). Marks take no pointer events. Every Anim's finish() sets the exact final state, even on an
//   Anim that was never played. `nth` counts the fragment's occurrences in reading order, as eqs.glyph does (0 is the first).
//   Colors: gray, white and violet by default; the lesson passes every other color (the kit never picks yellow, blue, green
//   or red).
//
//   AP.sym.cancel(eqs, id, picks: [[frag, nth], …], { color '#888888', runTime 0.6 }) -> Anim
//     For each pick, a 2 px slash drawn on from the lower-left to the upper-right corner of the glyphs' rect, while those
//     glyphs dim to opacity 0.45. The picks animate together. Built when the Anim begins: on a line that is gone by then it
//     draws nothing. DOM: [data-ap="cancel"] (one path per pick); the dimmed glyphs are spans [data-ap-dim] in the line.
//   AP.sym.arrow(eqs, from, to, { color '#FFFFFF', side 'above' | 'below', bend 0.35, label '' (KaTeX), labelColor '#888888',
//                runTime 0.6 }) -> { show() Anim, hide() Anim, label (E.Label), mobs }
//     from, to: { id, frag, nth = 0 }, on one line or two. A quadratic arc from the top center of from's glyphs to the top
//     center of to's (bottom centers with side 'below'), bulging away from the line by bend × its length, with an arrowhead at
//     `to` and the label just beyond the arc's peak. Nothing is on stage until show() begins (the arc draws on, the head and the
//     label come in at the end). DOM: [data-ap="arrow"], [data-ap="arrow-head"].
//   AP.sym.brace(eqs, id, [fromFrag, nthA], [toFrag, nthB], { side 'below' | 'above', color '#8C93F5', label '' (KaTeX),
//                size 18 }) -> { show() Anim, hide() Anim, label (E.Label, usable as an `extra` of eqs.replace), mobs }
//     A curly brace from the left edge of the first glyph group to the right edge of the last, 3 px off the glyphs, its tips
//     toward them, and its label centered beyond the cusp in the brace's color. Nothing is on stage until show() begins.
//     DOM: [data-ap="brace"].
(function (root) {
  const AP = root.AP || (root.AP = {});
  const WHITE = '#FFFFFF', GRAY = '#888888', VIOLET = '#8C93F5';
  const FADE_MS = 400, DIM = 0.45;
  const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const own = (scene, a) => { if (scene) a.scene = scene; return a; };
  const ui = (scene) => (scene && scene.uiScale) || 1;
  const now = () => (root.performance ? root.performance.now() : Date.now());
  const INK = /[^\s​-‍﻿]/;

  // the label of line `id` now, or null when the line is gone
  const lineOf = (eqs, id) => { try { return eqs.line(id); } catch (e) { return null; } };
  const sceneOf = (eqs, id) => { const l = lineOf(eqs, id); return (l && l.scene) || (root.player && root.player.scene) || null; };
  // the glyph texts of a KaTeX fragment (as CH10.eqs.glyph reads them)
  const fragChars = (frag) => {
    const div = document.createElement('div');
    try { root.katex.render(String(frag), div, { throwOnError: false, output: 'html' }); } catch (e) { div.textContent = String(frag); }
    return [...div.textContent].filter((ch) => INK.test(ch));
  };
  // the glyphs of a label as drawn: one per character of its KaTeX text, with its text node, offset and client rect
  const liveUnits = (lab) => {
    const out = [], rootEl = lab.el.querySelector('.katex-html') || lab.el, range = document.createRange();
    const walk = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      let k = 0;
      for (const ch of n.data) {
        if (INK.test(ch)) {
          range.setStart(n, k); range.setEnd(n, k + ch.length);
          const r = range.getBoundingClientRect();
          out.push({ text: ch, node: n, k, len: ch.length, x: r.left, y: r.top, w: r.width });
        }
        k += ch.length;
      }
    }
    return out;
  };
  // the occurrences of seq among the units (no overlaps), in reading order, as CH10.eqs.glyph counts them
  const occurrences = (units, seq) => {
    const out = [];
    for (let i = 0; i + seq.length <= units.length; i++) {
      if (seq.every((c, k) => units[i + k].text === c)) { out.push(seq.map((_, k) => i + k)); i += seq.length - 1; }
    }
    const cx = (u) => u.x + u.w / 2;
    return out.sort((a, b) => { const A = units[a[0]], B = units[b[0]], dx = cx(A) - cx(B); return Math.abs(dx) > 2 ? dx : A.y - B.y; });
  };
  // wrap the picked glyphs of a label in spans of their own (KaTeX writes 2115 as one text), so they can dim alone
  const wrapPicks = (lab, picks) => {
    if (!lab.el) return [];
    const units = liveUnits(lab), want = new Set();
    for (const [frag, nth] of picks) { const hit = occurrences(units, fragChars(frag))[nth || 0]; if (hit) hit.forEach((i) => want.add(i)); }
    const spans = [];
    // last first, so the earlier offsets in a text node stay right
    for (const i of [...want].sort((a, b) => b - a)) {
      const u = units[i];
      const mid = u.k > 0 ? u.node.splitText(u.k) : u.node;
      if (mid.data.length > u.len) mid.splitText(u.len);
      const span = document.createElement('span');
      span.setAttribute('data-ap-dim', '');
      mid.parentNode.insertBefore(span, mid);
      span.appendChild(mid);
      spans.push(span);
    }
    return spans;
  };

  let classes = null;
  const cls = () => classes || (classes = {
    // a HUD path whose opacity is also scaled by its mark's k (the line's fade, the mark's own leaving)
    Path: class extends E.PathMob {
      constructor(mark, o) { super([[0, 0], [0, 0]], Object.assign({ space: 'hud', z: 42 }, o)); this.mark = mark; }
      draw(scene) {
        super.draw(scene);
        if (this.el.getAttribute('opacity') !== '0') this.el.setAttribute('opacity', this.style.opacity * this.mark.k);
        this.mark.paint();
      }
    },
    Label: class extends E.Label {
      constructor(mark, tex, o) { super(tex, Object.assign({ space: 'hud', z: 42 }, o)); this.mark = mark; }
      draw(scene) { super.draw(scene); this.el.style.opacity = this.style.opacity * this.mark.k; }
    },
  });

  // what every mark shares: the lines it sits on, its fade when they go, its last glyph rects
  function makeMark(eqs, ids) {
    const M = { mobs: [], k: 1, gone: false, t0: 0, labs: null, seen: null, dims: [], dim: 1, last: new Map(), dropped: false };
    M.capture = () => { M.labs = ids.map((id) => lineOf(eqs, id)); M.seen = M.labs.map((l) => !!(l && l.scene)); };
    const alive = () => ids.every((id, i) => {
      const l = lineOf(eqs, id);
      if (!l || l !== M.labs[i]) return false;
      if (l.scene) M.seen[i] = true;
      return !!l.scene || !M.seen[i];
    });
    const drop = () => { if (M.dropped) return; M.dropped = true; for (const m of M.mobs) if (m.scene) m.scene.remove(m); };
    // once per mob per frame (cheap): notice the line going, fade, and leave the stage
    M.tick = (scene) => {
      if (!M.labs) M.capture();
      if (!M.gone && !alive()) { M.gone = true; M.t0 = now(); }
      if (!M.gone) { M.k = Math.min(1, ...M.labs.map((l) => (l && l.style ? l.style.opacity : 1))); return; }
      const f = scene.instant ? 0 : clamp01(1 - (now() - M.t0) / FADE_MS);
      M.k = Math.min(M.k, f);
      if (f <= 0) Promise.resolve().then(drop);
      else scene.requestRender();
    };
    // a glyph rect (stage px), frozen once the mark's line is gone
    M.rect = (fn) => { if (!M.gone || !M.last.has(fn)) M.last.set(fn, fn()); return M.last.get(fn); };
    M.paint = () => { for (const s of M.dims) s.style.opacity = String(M.dim); };
    M.add = (m) => { m.addUpdater((mob, scene) => M.tick(scene)); M.mobs.push(m); return m; };
    M.hide = (scene) => {
      let inner = null;
      return own(scene, new E.Anim({ runTime: 0.5, rateFunc: E.rate.linear }, {
        begin: (sc) => { const on = M.mobs.filter((m) => m.scene); inner = on.length ? E.FadeOut(on, { runTime: 0.5 }) : null; if (inner) { inner.scene = sc || scene; inner.begin(sc || scene); } },
        update: (t) => { if (inner) inner.update(t); },
        finish: () => { if (inner) inner.finish(); },
      }));
    };
    return M;
  }
  // a show() that captures the lines when it begins, then plays `make`'s Anim
  const lazy = (scene, runTime, M, make) => {
    let inner = null;
    return own(scene, new E.Anim({ runTime, rateFunc: E.rate.linear }, {
      begin: (sc) => { M.capture(); inner = make(); inner.scene = sc || scene; inner.begin(sc || scene); },
      update: (t) => { if (inner) inner.update(t); },
      finish: () => { if (inner) inner.finish(); },
    }));
  };
  // a mob that comes in over the last part of a show
  const popIn = (m, from = 0.7) => new E.Anim({ rateFunc: E.rate.linear }, {
    begin: (sc) => { m.style.opacity = 0; if (!m.scene) sc.add(m); },
    update: (t) => { m.style.opacity = clamp01((t - from) / (1 - from)); },
    finish: () => { m.style.opacity = 1; },
  });

  // ------------------------------------------------------------ cancel
  const cancel = (eqs, id, picks, o = {}) => {
    const color = o.color || GRAY, rt = o.runTime ?? 0.6;
    let inner = null, M = null;
    return own(sceneOf(eqs, id), new E.Anim({ runTime: rt, rateFunc: E.rate.linear }, {
      begin: (sc) => {
        const lab = lineOf(eqs, id);
        if (!lab || !lab.scene) return;
        M = makeMark(eqs, [id]);
        M.capture();
        const fns = picks.map(([frag, nth]) => eqs.glyph(id, frag, { nth: nth || 0 }));
        const C = cls();
        const slashes = fns.map((fn) => {
          const m = M.add(new C.Path(M, { stroke: color, width: 2 * ui(sc), cap: 'round', attrs: { 'data-ap': 'cancel' } }));
          m.addUpdater(() => { const r = M.rect(fn); m.pts = [[r.x, r.y + r.h], [r.x + r.w, r.y]]; });
          return m;
        });
        M.dims = wrapPicks(lab, picks);
        inner = E.AnimGroup(slashes.map((m) => E.Create(m, { runTime: rt })));
        inner.scene = sc;
        inner.begin(sc);
      },
      update: (t) => { if (inner) { inner.update(t); M.dim = lerp(1, DIM, E.rate.smooth(t)); M.paint(); } },
      finish: () => { if (inner) { inner.finish(); M.dim = DIM; M.paint(); } },
    }));
  };

  // ------------------------------------------------------------ arrow
  const arrow = (eqs, from, to, o = {}) => {
    const st = Object.assign({ color: WHITE, side: 'above', bend: 0.35, label: '', labelColor: GRAY, runTime: 0.6 }, o);
    const C = cls();
    const ga = eqs.glyph(from.id, from.frag, { nth: from.nth || 0 }), gb = eqs.glyph(to.id, to.frag, { nth: to.nth || 0 });
    const scene = sceneOf(eqs, from.id);
    const M = makeMark(eqs, [...new Set([from.id, to.id])]);
    const below = st.side === 'below';
    const geom = () => {
      const A = M.rect(ga), B = M.rect(gb);
      const p0 = [A.x + A.w / 2, below ? A.y + A.h : A.y], p1 = [B.x + B.w / 2, below ? B.y + B.h : B.y];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
      let nx = L ? dy / L : 0, ny = L ? -dx / L : -1;
      if ((below && ny < 0) || (!below && ny > 0)) { nx = -nx; ny = -ny; }
      const c = [(p0[0] + p1[0]) / 2 + nx * st.bend * L, (p0[1] + p1[1]) / 2 + ny * st.bend * L];
      return { p0, p1, c };
    };
    const at = (g, t) => [0, 1].map((k) => (1 - t) * (1 - t) * g.p0[k] + 2 * (1 - t) * t * g.c[k] + t * t * g.p1[k]);
    const path = M.add(new C.Path(M, { stroke: st.color, width: 2, attrs: { 'data-ap': 'arrow' } }));
    path.addUpdater(() => { const g = geom(), pts = []; for (let i = 0; i <= 24; i++) pts.push(at(g, i / 24)); path.pts = pts; });
    const head = M.add(new C.Path(M, { stroke: st.color, width: 2, attrs: { 'data-ap': 'arrow-head' } }));
    head.addUpdater((m, sc) => {
      const g = geom(), tip = g.p1, d = [tip[0] - g.c[0], tip[1] - g.c[1]], a = Math.atan2(d[1], d[0]), len = 9 * ui(sc), ang = 28 * Math.PI / 180;
      const p = (da) => [tip[0] - len * Math.cos(a + da), tip[1] - len * Math.sin(a + da)];
      head.pts = [p(ang), tip.slice(), p(-ang)];
    });
    const label = M.add(new C.Label(M, st.label, { size: 18, color: st.labelColor, valign: below ? 'top' : 'bottom' }));
    label.addUpdater((m, sc) => { label.at = at(geom(), 0.5); label.dy = (below ? 4 : -4) * ui(sc); });
    const A = { mobs: M.mobs, label };
    A.show = () => lazy(scene, st.runTime, M, () => E.AnimGroup([E.Create(path, { runTime: st.runTime }), popIn(head), ...(st.label ? [popIn(label, 0.5)] : [])], { runTime: st.runTime }));
    A.hide = () => M.hide(scene);
    return A;
  };

  // ------------------------------------------------------------ brace
  // a curly brace opening toward the glyphs: tips at (0, 0) and (w, 0), cusp at (w/2, h + r), in px, away from the glyphs
  const bracePx = (wpx) => {
    const r = 5, h = 8, pts = [], n = 6;
    const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    const half = Math.max(wpx / 2, 2 * r + 2);
    pts.push([0, 0]);
    arc(r, h - r, Math.PI, Math.PI / 2);
    arc(half - r, h + r, -Math.PI / 2, 0);
    pts.push([half, h + r]);
    const left = pts.slice(1).map((p) => [2 * half - p[0], p[1]]).reverse();
    const k = wpx / (2 * half);
    return [...pts, ...left.slice(1), [2 * half, 0]].map((p) => [p[0] * k, p[1]]);
  };
  const brace = (eqs, id, [fa, na], [fb, nb], o = {}) => {
    const st = Object.assign({ side: 'below', color: VIOLET, label: '', size: 18 }, o);
    const C = cls();
    const g0 = eqs.glyph(id, fa, { nth: na || 0 }), g1 = eqs.glyph(id, fb, { nth: nb || 0 });
    const scene = sceneOf(eqs, id);
    const M = makeMark(eqs, [id]);
    const below = st.side !== 'above', sgn = below ? 1 : -1;
    const geom = (sc) => {
      const A = M.rect(g0), B = M.rect(g1), u = ui(sc);
      const base = below ? Math.max(A.y + A.h, B.y + B.h) + 3 * u : Math.min(A.y, B.y) - 3 * u;
      return { x0: A.x, x1: B.x + B.w, base, cusp: 13 * u };
    };
    const path = M.add(new C.Path(M, { stroke: st.color, width: 2, attrs: { 'data-ap': 'brace' } }));
    path.addUpdater((m, sc) => {
      const g = geom(sc), u = ui(sc), w = Math.max(0, g.x1 - g.x0);
      path.pts = bracePx(w / u).map((p) => [g.x0 + p[0] * u, g.base + sgn * p[1] * u]);
    });
    const label = M.add(new C.Label(M, st.label, { size: st.size, color: st.color, valign: below ? 'top' : 'bottom' }));
    label.addUpdater((m, sc) => { const g = geom(sc); label.at = [(g.x0 + g.x1) / 2, g.base + sgn * (g.cusp + 3 * ui(sc))]; });
    const B = { mobs: M.mobs, label };
    B.show = (so = {}) => lazy(scene, so.runTime ?? 0.8, M, () => E.AnimGroup([E.Create(path, { runTime: so.runTime ?? 0.8 }), ...(st.label ? [popIn(label, 0.5)] : [])], { runTime: so.runTime ?? 0.8 }));
    B.hide = () => M.hide(scene);
    return B;
  };

  AP.sym = { cancel, arrow, brace };
})(typeof window !== 'undefined' ? window : globalThis);
