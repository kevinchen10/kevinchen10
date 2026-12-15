// AP graph kit (the real line): adds AP.line, AP.intervalTex and AP.ivset to window.AP. Inlined only into lessons whose
// lesson.config.json says "course": "ap". Uses E (engine.js), W.chevron (widgets.js), AP.plot.niceStep (ap-plot.js) and, for
// AP.ivset, AP.expr (ap-expr.js). AP.intervalTex and AP.ivset are pure and also load in Node (module.exports is AP).
//
// FINAL API
//   World units are line units: the number c sits at the world point [c, y]. Every method that animates returns an engine Anim
//   whose finish() sets the exact final state, even on an Anim that was never played (instant replay, rebuilds). Nothing takes
//   pointer events. Colors: white #FFFFFF and gray #888888 by default (gold #F0AC5F for a brace); the lesson passes every other
//   color (the kit never picks yellow, blue, green or red). Sizes in px grow with scene.uiScale (teaching mode).
//
//   AP.intervalTex([a, b], [openA = false, openB = false]) -> KaTeX: '(−1,\ 4]', '[2,\ \infty)', '(−\infty,\ 6]'. True minus
//     signs, ",\ " between the ends; an infinite end is always written with a parenthesis, whatever its flag.
//
//   AP.ivset (pure; uses AP.expr): typed intervals and unions of them, for AP.answer's interval kind. A set is a list of pieces
//   { a, b, openA, openB } (ends numbers or ±Infinity).
//     parse(text) -> { ok: true, set } | { ok: false, msg }: piece (∪ piece)*, piece = ( or [, end, comma, end, ) or ]; an end is
//       ∞, −∞ (-∞, +∞) or a number expression (AP.expr.parse with vars [], so 2/3, −1, √2, √(2), 0.5), whose own KaTeX the
//       piece keeps (texA, texB). Spaces are ignored; U, u and ∪ are union; inf and infinity are ∞; an end may hold balanced
//       parentheses (a piece closes at the first ) or ] back at depth 0). Messages: "∞ always takes a parenthesis: write ∞) or
//       (−∞." | "Write each interval as two ends in brackets, like [2, 5) or (−∞, 3]." (also unbalanced parentheses) | "The
//       left end must be smaller than the right end." (a > b, or a = b with an open end; [a, a] is one point) | "Join two
//       intervals with ∪." | an end's own parse message ("Something is missing after “+”") | "Each end must be a number or ∞.".
//     norm(set) -> set: sorted by left end; overlapping pieces, and pieces that share an end either includes, merged; an
//       infinite end open.
//     same(A, B) -> boolean: equal after norm (ends within 1e-9·max(1, |end|), the same open flags). A and B may be texts.
//     endsOnly(A, B) -> boolean: after norm the same pieces and ends, but some open flag differs.
//     tex(set) -> KaTeX: each piece as AP.intervalTex writes it (typed ends as typed: [\frac{2}{3},\ \sqrt{2})), joined by
//       ' \cup '.
//
//   AP.line(scene, { y 0, span: [c0, c1] (required: the drawn part of the line; numbers outside it are not drawn),
//                    numbers true, ticks 'auto' | { every, label = every }, color '#FFFFFF', numColor '#888888',
//                    size 15 (13 on stages narrower than 700 px), arrows true, z 2 }) -> L
//     The line (2 px) runs over the span and 14 px past each end, where an arrowhead points outward. Ticks (10 px) and numbers
//     (under the line) cover the visible part of the span. 'auto' re-spaces them every frame: the step is
//     AP.plot.niceStep(cam.s, 56 · uiScale), so neighboring numbers are 56 to 140 px apart; numbers print with as many decimals
//     as the step needs (up to 6: 0.001 and 0.0001 show), true minus signs and thousands commas; 0 is written.
//     The line is on stage as soon as it is made; show() draws it on.
//     DOM: [data-ap="line"], [data-ap="line-ticks"] (one path), [data-ap="line-num"] (SVG text, one per number).
//     L.show({ runTime 0.8 }) Anim (the line draws from 0 outward, then the ticks and numbers pop in from 0 outward),
//     L.hide() Anim (fades out the line and everything made on it), L.mobs, L.x(c) -> [c, y], L.step() -> the tick step now,
//     L.region(pad = 0.6) -> [x0, y0, x1, y1] world (the span, the numbers below and room for names above, at the camera's
//     scale now).
//     L.point(id, c, { name '' (KaTeX), side 'above' | 'below', color '#FFFFFF', r 5 (px), hollow false })
//       -> { c(), moveTo(c, { runTime 1 }) Anim, show() Anim (the dot pops, the name writes), hide() Anim, mobs }
//       c is a number or a function (read every frame); moveTo tweens to a number. The name is in the point's color.
//       DOM: [data-ap="pt"][data-id=id] (a circle; hollow: black fill, a 2.5 px ring in the color).
//     L.interval(id, [a, b], { open [false, false], color '#FFFFFF', lift 0.5 (world units above the line; 0 puts it on the
//                line), width 6 (px) })
//       -> iv { show({ runTime 0.8 }) Anim (the bar grows left to right, then the end dots pop), to([a, b], { open },
//               { runTime 1 }) Anim (the ends slide; an end's look switches halfway), hide() Anim, tex() -> AP.intervalTex now,
//               ends() -> { a, b, open }, mobs }
//       An open end is a dot of radius 6 px with a black fill and a 2.5 px ring in the bar's color; a closed end a filled dot
//       (radius 6); an end at ±Infinity runs to 8 px inside the camera's inset frame (the stage minus the player's insets,
//       so clear of the Back and Continue zones, and the beat's own) and ends in a filled arrowhead (no dot), measured again
//       every frame. On stage as soon as made; show() grows it.
//       DOM: [data-ap="iv"][data-iv=id] (the bar), [data-ap="iv-end"][data-iv=id][data-end="0" | "1"] (the dots; opacity 0 at
//       an infinite end), [data-ap="iv-arrow"][data-iv=id] (the arrowheads, one path; empty when both ends are finite).
//     L.brace(id, a, b, { side 'above' | 'below', color '#F0AC5F', label '' (KaTeX, or (a, b) => KaTeX), gap 28 (px from the
//             line) }) -> { show() Anim, set(a, b) (instant), hide() Anim, mobs }
//       a and b are numbers or functions. A curly brace whose tips face the line, its label beyond the cusp in the brace's
//       color. DOM: [data-ap="brace"][data-id=id].
(function (root) {
  const AP = root.AP || (root.AP = {});
  const WHITE = '#FFFFFF', GRAY = '#888888', BLACK = '#000000', GOLD = '#F0AC5F';
  const MINUS = '−';
  const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ------------------------------------------------------------ intervalTex (pure)
  const numTex = (v) => String(Math.round(v * 1e10) / 1e10 || 0).replace('-', MINUS);
  const endTex = (v) => (v === Infinity ? '\\infty' : v === -Infinity ? `${MINUS}\\infty` : numTex(v));
  AP.intervalTex = ([a, b], open = [false, false]) => {
    const left = open[0] || !Number.isFinite(a) ? '(' : '[';
    const right = open[1] || !Number.isFinite(b) ? ')' : ']';
    return `${left}${endTex(a)},\\ ${endTex(b)}${right}`;
  };

  // ------------------------------------------------------------ AP.ivset (pure): typed intervals and unions of them
  const IV_MSG = {
    inf: '∞ always takes a parenthesis: write ∞) or (−∞.',
    brackets: 'Write each interval as two ends in brackets, like [2, 5) or (−∞, 3].',
    order: 'The left end must be smaller than the right end.',
    cup: 'Join two intervals with ∪.',
  };
  const ivNear = (a, b) => a === b || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)));
  // one end: ±∞, or a number expression (its own KaTeX kept for the preview)
  function ivEnd(s) {
    if (s === '∞' || s === '+∞') return { v: Infinity, tex: '\\infty' };
    if (s === '−∞' || s === '-∞') return { v: -Infinity, tex: `${MINUS}\\infty` };
    const p = AP.expr.parse(s, { vars: [] });
    if (!p.ok) return { msg: p.msg };
    const v = AP.expr.evaluate(p.ast);
    if (!Number.isFinite(v)) return { msg: 'Each end must be a number or ∞.' };
    return { v, tex: AP.expr.toTex(p.ast) };
  }
  function ivParse(text) {
    const t = String(text).replace(/\s+/g, '').replace(/infinity|inf/gi, '∞').replace(/[uU]/g, '∪').replace(/-/g, MINUS);
    const fail = (k) => ({ ok: false, msg: IV_MSG[k] || k });
    const set = [];
    let i = 0;
    for (;;) {
      if (t[i] !== '(' && t[i] !== '[') return fail('brackets');
      const openA = t[i] === '(';
      let depth = 0, j = i + 1, close = -1;
      const commas = [];
      for (; j < t.length; j++) {
        const c = t[j];
        if (c === '(') depth++;
        else if (c === ')' && depth > 0) depth--;
        else if ((c === ')' || c === ']') && depth === 0) { close = j; break; }
        else if (c === ',' && depth === 0) commas.push(j);
      }
      if (close < 0 || commas.length !== 1) return fail('brackets');
      const A = ivEnd(t.slice(i + 1, commas[0])), B = ivEnd(t.slice(commas[0] + 1, close));
      if (A.msg) return fail(t.slice(i + 1, commas[0]) ? A.msg : 'brackets');
      if (B.msg) return fail(t.slice(commas[0] + 1, close) ? B.msg : 'brackets');
      const openB = t[close] === ')';
      if ((A.v === -Infinity && !openA) || (B.v === Infinity && !openB)) return fail('inf');
      if (A.v > B.v || (A.v === B.v && (openA || openB)) || A.v === Infinity || B.v === -Infinity) return fail('order');
      set.push({ a: A.v, b: B.v, openA, openB, texA: A.tex, texB: B.tex });
      i = close + 1;
      if (i >= t.length) return { ok: true, set };
      if (t[i] === '∪') { i++; continue; }
      return fail(t[i] === '(' || t[i] === '[' ? 'cup' : 'brackets');
    }
  }
  // sorted by left end, overlapping or touching pieces merged, infinite ends open
  function ivNorm(set) {
    const ps = set.map((p) => ({ a: p.a, b: p.b, openA: p.openA || p.a === -Infinity, openB: p.openB || p.b === Infinity }))
      .sort((p, q) => (ivNear(p.a, q.a) ? (p.openA === q.openA ? 0 : p.openA ? 1 : -1) : p.a - q.a));
    const out = [];
    for (const q of ps) {
      const p = out[out.length - 1];
      if (p && ((q.a < p.b && !ivNear(q.a, p.b)) || (ivNear(q.a, p.b) && (!p.openB || !q.openA)))) {
        if (ivNear(q.b, p.b)) p.openB = p.openB && q.openB;
        else if (q.b > p.b) { p.b = q.b; p.openB = q.openB; }
        if (ivNear(q.a, p.a)) p.openA = p.openA && q.openA;
      } else out.push(Object.assign({}, q));
    }
    return out;
  }
  const ivSet = (x) => (typeof x === 'string' ? (ivParse(x).set || null) : x);
  function ivCompare(A, B, flags) {
    A = ivSet(A); B = ivSet(B);
    if (!A || !B) return false;
    const a = ivNorm(A), b = ivNorm(B);
    if (a.length !== b.length) return false;
    let same = true;
    for (let k = 0; k < a.length; k++) {
      if (!ivNear(a[k].a, b[k].a) || !ivNear(a[k].b, b[k].b)) return false;
      if (a[k].openA !== b[k].openA || a[k].openB !== b[k].openB) same = false;
    }
    return flags ? !same : same;
  }
  const ivBr = (open, inf, left) => (open || inf ? (left ? '(' : ')') : left ? '[' : ']');
  AP.ivset = {
    parse: ivParse,
    norm: ivNorm,
    same: (A, B) => ivCompare(A, B, false),
    endsOnly: (A, B) => ivCompare(A, B, true),
    // each piece as AP.intervalTex writes it; an end typed as an expression keeps its own KaTeX (2/3 as a fraction)
    tex: (set) => set.map((p) => (p.texA != null && p.texB != null
      ? `${ivBr(p.openA, p.a === -Infinity, true)}${p.texA},\\ ${p.texB}${ivBr(p.openB, p.b === Infinity, false)}`
      : AP.intervalTex([p.a, p.b], [p.openA, p.openB]))).join(' \\cup '),
  };

  // ------------------------------------------------------------ browser parts (called only in the browser)
  const f2 = (v) => (Math.round(v * 100) / 100).toString();
  const own = (scene, a) => { a.scene = scene; return a; };
  const val = (c) => (typeof c === 'function' ? c() : c);
  // the world rectangle on screen now: [x0, y0, x1, y1]
  const view = (scene) => {
    const c = scene.cam, a = c.toWorld([0, 0]), b = c.toWorld([scene.size.w, scene.size.h]);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };
  // fade out whatever of ms() is on stage when the Anim begins
  const fadeOnStage = (scene, ms, runTime = 0.5) => {
    let inner = null;
    return own(scene, new E.Anim({ runTime, rateFunc: E.rate.linear }, {
      begin: (sc) => { const on = ms().filter((m) => m && m.scene); inner = on.length ? E.FadeOut(on, { runTime }) : null; if (inner) { inner.scene = sc || scene; inner.begin(sc || scene); } },
      update: (t) => { if (inner) inner.update(t); },
      finish: () => { if (inner) inner.finish(); },
    }));
  };
  // values k·step inside [lo, hi], cleaned of floating noise
  const decimals = (step) => Math.min(6, Math.max(0, -Math.floor(Math.log10(step) + 1e-9)));
  const ticks = (lo, hi, step) => {
    const out = [], dp = decimals(step) + 1;
    for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9; i++) out.push(+(i * step).toFixed(dp));
    return out;
  };
  // a tick number: at most dp decimals, trailing zeros dropped, true minus, thousands commas
  const numText = (v, dp) => {
    let s = Math.abs(v).toFixed(dp);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    const [i, f] = s.split('.');
    return (v < 0 && +s !== 0 ? MINUS : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : '');
  };
  // a curly brace opening toward the line: tips at (0, 0) and (w, 0), cusp at (w/2, h + r), in px with y up
  const bracePx = (wpx) => {
    const r = 5, h = 8, pts = [], n = 6;
    const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    const half = Math.max(wpx / 2, 2 * r + 2);
    pts.push([0, 0]);
    arc(r, h - r, Math.PI, Math.PI / 2);
    arc(half - r, h + r, -Math.PI / 2, 0);
    pts.push([half, h + r]);
    const left = pts.slice(1).map((p) => [2 * half - p[0], p[1]]).reverse();
    const all = [...pts, ...left.slice(1), [2 * half, 0]];
    // a span narrower than the brace's two bends: squeeze it, so its tips stay on the two numbers
    const k = wpx / (2 * half);
    return all.map((p) => [p[0] * k, p[1]]);
  };

  let classes = null;
  const cls = () => classes || (classes = {
    // a path whose d (stage px) is rebuilt every frame; its fill comes from the style
    Live: class extends E.Mob {
      constructor(o, make) { super(o); this.make = make; }
      createEl() { return E.svgEl('path', { 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' }); }
      draw(scene) {
        const d = this.make(scene) || '';
        this.el.setAttribute('d', d || 'M0 0');
        this.applyStyle(this.el);
        if (!d) this.el.setAttribute('opacity', 0);
      }
    },
    // the line's numbers: one SVG text each (a pool), each with its own opacity
    Nums: class extends E.Mob {
      constructor(o, want) { super(o); this.want = want; this.pool = []; }
      createEl() { return E.svgEl('g', { 'data-ap': 'line-nums', 'pointer-events': 'none' }); }
      draw(scene) {
        const want = this.want(scene);
        while (this.pool.length < want.length) {
          const t = E.svgEl('text', { 'data-ap': 'line-num', 'dominant-baseline': 'central', 'text-anchor': 'middle', 'pointer-events': 'none' });
          t.style.fontFamily = 'var(--serif)';
          this.el.appendChild(t); this.pool.push(t);
        }
        this.pool.forEach((t, i) => {
          const w = want[i];
          if (!w) { t.style.display = 'none'; return; }
          t.style.display = '';
          if (t.textContent !== w.t) t.textContent = w.t;
          t.setAttribute('fill', this.style.stroke);
          t.setAttribute('font-size', f2(w.size));
          t.setAttribute('x', f2(w.x)); t.setAttribute('y', f2(w.y));
          t.setAttribute('opacity', f2(w.op));
        });
        this.el.setAttribute('opacity', this.style.opacity);
      }
    },
    // a dot whose visibility (0 or 1) comes from its owner, on top of its own opacity
    VDot: class extends E.Dot {
      constructor(p, o) { super(p, o); this.vis = 1; }
      draw(scene) { super.draw(scene); this.el.setAttribute('opacity', this.style.opacity * this.vis); }
    },
  });

  AP.line = (scene, o = {}) => {
    if (!o.span) throw new Error('AP.line: span is required');
    const C = cls();
    const st = Object.assign({ y: 0, numbers: true, ticks: 'auto', color: WHITE, numColor: GRAY, size: null, arrows: true, z: 2 }, o);
    const [c0, c1] = st.span, y = st.y, z = st.z;
    const ui = () => scene.uiScale || 1;
    const auto = st.ticks === 'auto' || !st.ticks;
    const every = auto ? null : st.ticks.every, labelEvery = auto ? null : (st.ticks.label ?? st.ticks.every);
    const made = [];
    const reg = (...ms) => { for (const m of ms) { made.push(m); scene.add(m); } return ms[0]; };
    const g = { grow: 1, pop: 1 }; // the draw-on: the line, then the ticks and numbers
    const L = {};
    L.x = (c) => [c, y];
    L.step = () => (auto ? AP.plot.niceStep(scene.cam.s, 56 * ui()) : every);
    const zero = () => clamp(0, c0, c1);
    const ext = (sc) => 14 * ui() / sc.cam.s;
    // the drawn part of the line now (world x), growing from 0 outward
    const drawn = (sc) => {
      const e = ext(sc), z0 = zero();
      return [z0 + (c0 - e - z0) * g.grow, z0 + (c1 + e - z0) * g.grow];
    };
    // the ticks' and numbers' pop-in: nearest to 0 first
    const popOf = (sc, x) => {
      if (g.pop >= 1) return 1;
      const [vx0, , vx1] = view(sc), z0 = zero();
      const far = Math.max(1e-12, Math.max(Math.abs(clamp(vx0, c0, c1) - z0), Math.abs(clamp(vx1, c0, c1) - z0)));
      return clamp01((g.pop - 0.5 * Math.abs(x - z0) / far) / 0.5);
    };
    // the tick values on screen now, and the decimals their numbers need
    const visibleTicks = (sc) => {
      const [vx0, , vx1] = view(sc), lo = Math.max(c0, vx0), hi = Math.min(c1, vx1);
      if (hi < lo) return { tk: [], lab: [], dp: 0 };
      const step = L.step(), lstep = auto ? step : labelEvery;
      return { tk: ticks(lo, hi, step), lab: lstep ? ticks(lo, hi, lstep) : [], dp: decimals(lstep || step) };
    };

    const main = reg(new C.Live({ stroke: st.color, width: 2, z, attrs: { 'data-ap': 'line' } }, (sc) => {
      const [vx0, , vx1] = view(sc), m = 20 / sc.cam.s;
      const [a, b] = drawn(sc), xa = Math.max(a, vx0 - m), xb = Math.min(b, vx1 + m);
      if (!(xb > xa)) return '';
      const p = sc.cam.toScreen([xa, y]), q = sc.cam.toScreen([xb, y]);
      return `M${f2(p[0])} ${f2(p[1])}H${f2(q[0])}`;
    }));
    const heads = [];
    if (st.arrows) {
      for (const [side, dir] of [[1, [1, 0]], [0, [-1, 0]]]) {
        const h = reg(W.chevron(() => [side ? c1 + ext(scene) : c0 - ext(scene), y], dir, { stroke: st.color, width: 2, z, attrs: { 'data-ap': 'line-arrow' } }));
        h.addUpdater((m) => { m.style.opacity = g.grow >= 1 ? 1 : 0; });
        heads.push(h);
      }
    }
    const tickMob = reg(new C.Live({ stroke: st.color, width: 2, z, attrs: { 'data-ap': 'line-ticks' } }, (sc) => {
      if (g.pop <= 0) return '';
      const h = 5 * ui();
      let d = '';
      for (const v of visibleTicks(sc).tk) {
        if (popOf(sc, v) < 0.5) continue;
        const p = sc.cam.toScreen([v, y]);
        d += `M${f2(p[0])} ${f2(p[1] - h)}V${f2(p[1] + h)}`;
      }
      return d;
    }));
    let numMob = null;
    if (st.numbers) {
      numMob = reg(new C.Nums({ stroke: st.numColor, z: z + 1 }, (sc) => {
        if (g.pop <= 0) return [];
        const size = (st.size ?? (sc.size.w >= 700 ? 15 : 13)) * ui();
        const { lab, dp } = visibleTicks(sc);
        return lab.map((v) => {
          const p = sc.cam.toScreen([v, y]);
          return { t: numText(v, dp), x: p[0], y: p[1] + 8 * ui() + size * 0.55, size, op: popOf(sc, v) };
        });
      }));
    }

    L.show = (so = {}) => own(scene, new E.Anim({ runTime: so.runTime ?? 0.8, rateFunc: E.rate.linear }, {
      begin: (sc) => { for (const m of [main, tickMob, numMob, ...heads]) if (m && !m.scene) (sc || scene).add(m); g.grow = 0; g.pop = 0; },
      update: (t) => { g.grow = E.rate.smooth(clamp01(t / 0.55)); g.pop = clamp01((t - 0.4) / 0.6); },
      finish: () => { g.grow = 1; g.pop = 1; },
    }));
    L.hide = () => fadeOnStage(scene, () => made);
    Object.defineProperty(L, 'mobs', { get: () => made.slice() });
    L.region = (pad = 0.6) => {
      const k = ui() / scene.cam.s;
      return [c0 - pad, y - 34 * k - pad, c1 + pad, y + 40 * k + pad];
    };

    // ---- points
    L.point = (id, c, po = {}) => {
      const pst = Object.assign({ name: '', side: 'above', color: WHITE, r: 5, hollow: false }, po);
      let at = c;
      const P = { mobs: [] };
      P.c = () => val(at);
      const dot = reg(new C.VDot([0, y], {
        r: pst.r, z: z + 5, attrs: { 'data-ap': 'pt', 'data-id': id },
        style: pst.hollow ? { fill: BLACK, stroke: pst.color, width: 2.5 } : { fill: pst.color, stroke: 'none', width: 0 },
      }));
      dot.addUpdater((m) => { m.p = [P.c(), y]; });
      P.mobs.push(dot);
      if (pst.name !== '') {
        const above = pst.side !== 'below';
        const lab = reg(new E.Label(pst.name, { at: () => [P.c(), y], size: 18, color: pst.color, z: z + 6 }));
        lab.addUpdater((m, sc) => { const size = (st.size ?? (sc.size.w >= 700 ? 15 : 13)); m.dy = above ? -(pst.r + 14) * ui() : (14 + size * 1.2 + 14) * ui(); });
        P.mobs.push(lab);
      }
      P.show = () => own(scene, E.AnimGroup([E.Create(dot, { runTime: 0.5 }), ...P.mobs.slice(1).map((m) => E.Write(m, { runTime: 0.7 }))]));
      P.hide = () => fadeOnStage(scene, () => P.mobs);
      P.moveTo = (to, mo = {}) => {
        let from = 0;
        return own(scene, new E.Anim({ runTime: mo.runTime ?? 1 }, {
          begin: () => { from = P.c(); },
          update: (t) => { at = lerp(from, to, t); },
          finish: () => { at = to; },
        }));
      };
      return P;
    };

    // ---- intervals
    L.interval = (id, ends, io = {}) => {
      const ist = Object.assign({ open: [false, false], color: WHITE, lift: 0.5, width: 6 }, io);
      const s = { a: ends[0], b: ends[1], open: ist.open.slice(), grow: 1, pop: 1, tw: null };
      const IV = { mobs: [] };
      const by = () => y + ist.lift;
      // where an end is drawn now (stage px): an infinite end 8 px inside the camera's inset frame (the stage minus the
      // player's insets and the beat's own), so its arrowhead never sits under the Back or Continue zone
      const frameIns = (sc) => sc.fitOpts(sc.cam.spec ? sc.cam.spec.opts : {}).insets;
      const edgeX = (sc, v) => (v === Infinity ? sc.size.w - frameIns(sc).right - 8 : v === -Infinity ? frameIns(sc).left + 8 : sc.cam.toScreen([v, 0])[0]);
      const headLen = () => 14 * ui();
      // the bar's two ends now: [{ x, inf }, { x, inf }] (a tween slides them in stage px, so ∞ ends slide too)
      // (a finite end past the frame's edge keeps an infinite end's arrowhead beyond it, pointing the right way)
      const endsNow = (sc) => {
        let A, B;
        if (!s.tw) { A = { x: edgeX(sc, s.a), v: s.a }; B = { x: edgeX(sc, s.b), v: s.b }; } else {
          const { a0, b0, t } = s.tw, half = t >= 0.5;
          A = { x: lerp(edgeX(sc, a0), edgeX(sc, s.tw.a1), t), v: half ? s.tw.a1 : a0 };
          B = { x: lerp(edgeX(sc, b0), edgeX(sc, s.tw.b1), t), v: half ? s.tw.b1 : b0 };
        }
        if (Number.isFinite(A.v) && !Number.isFinite(B.v)) B.x = Math.max(B.x, A.x + 2 * headLen());
        if (Number.isFinite(B.v) && !Number.isFinite(A.v)) A.x = Math.min(A.x, B.x - 2 * headLen());
        return [A, B];
      };
      const bar = reg(new C.Live({ stroke: ist.color, width: ist.width, z: z + 2, attrs: { 'data-ap': 'iv', 'data-iv': id } }, (sc) => {
        if (s.grow <= 0) return '';
        const [A, B] = endsNow(sc), Y = sc.cam.toScreen([0, by()])[1];
        // an infinite end: the bar stops inside its arrowhead, so its square end never shows past the tip
        const xa = Number.isFinite(A.v) ? A.x : A.x + headLen() * 0.8, xb0 = Number.isFinite(B.v) ? B.x : B.x - headLen() * 0.8;
        const xb = lerp(xa, xb0, s.grow);
        return `M${f2(xa)} ${f2(Y)}L${f2(xb)} ${f2(Y)}`;
      }));
      IV.mobs.push(bar);
      const arrow = reg(new C.Live({ stroke: 'none', width: 0, fill: ist.color, z: z + 3, attrs: { 'data-ap': 'iv-arrow', 'data-iv': id } }, (sc) => {
        if (s.pop <= 0) return '';
        const ends = endsNow(sc), Y = sc.cam.toScreen([0, by()])[1], L0 = headLen() * Math.min(1, s.pop * 2), w = Math.max(ist.width, 6) * 1.2 * ui();
        let d = '';
        for (const [e, dir] of [[ends[0], -1], [ends[1], 1]]) {
          if (Number.isFinite(e.v)) continue;
          const tip = e.x;
          d += `M${f2(tip)} ${f2(Y)}L${f2(tip - dir * L0)} ${f2(Y - w)}L${f2(tip - dir * L0)} ${f2(Y + w)}Z`;
        }
        return d;
      }));
      IV.mobs.push(arrow);
      for (const k of [0, 1]) {
        const d = reg(new C.VDot([0, 0], { r: 6, z: z + 4, attrs: { 'data-ap': 'iv-end', 'data-iv': id, 'data-end': String(k) } }));
        d.addUpdater((m, sc) => {
          const e = endsNow(sc)[k], openNow = s.tw && s.tw.t >= 0.5 ? s.tw.open1[k] : s.open[k];
          m.p = sc.cam.toWorld([e.x, sc.cam.toScreen([0, by()])[1]]);
          m.vis = Number.isFinite(e.v) ? 1 : 0;
          m.partial = [0, s.pop];
          Object.assign(m.style, openNow ? { fill: BLACK, stroke: ist.color, width: 2.5 } : { fill: ist.color, stroke: 'none', width: 0 });
        });
        IV.mobs.push(d);
      }
      IV.ends = () => ({ a: s.a, b: s.b, open: s.open.slice() });
      IV.tex = () => AP.intervalTex([s.a, s.b], s.open);
      IV.show = (so = {}) => own(scene, new E.Anim({ runTime: so.runTime ?? 0.8, rateFunc: E.rate.linear }, {
        begin: (sc) => { for (const m of IV.mobs) if (!m.scene) (sc || scene).add(m); s.grow = 0; s.pop = 0; },
        update: (t) => { s.grow = E.rate.smooth(clamp01(t / 0.65)); s.pop = clamp01((t - 0.6) / 0.4); },
        finish: () => { s.grow = 1; s.pop = 1; },
      }));
      IV.hide = () => fadeOnStage(scene, () => IV.mobs);
      IV.to = (to, oo = {}, ao = {}) => {
        const open1 = (oo.open || s.open).slice();
        return own(scene, new E.Anim({ runTime: ao.runTime ?? 1 }, {
          begin: () => { s.tw = { a0: s.a, b0: s.b, a1: to[0], b1: to[1], open1, t: 0 }; },
          update: (t) => { if (s.tw) s.tw.t = t; },
          finish: () => { s.tw = null; s.a = to[0]; s.b = to[1]; s.open = open1.slice(); },
        }));
      };
      return IV;
    };

    // ---- braces
    L.brace = (id, a, b, bo = {}) => {
      const bst = Object.assign({ side: 'above', color: GOLD, label: '', gap: 28 }, bo);
      const s = { a, b };
      const below = bst.side === 'below', sgn = below ? -1 : 1;
      const cuspPx = 8 + 5;
      const base = (sc) => y + sgn * bst.gap * ui() / sc.cam.s;
      const B = { mobs: [] };
      const path = reg(new E.PathMob([[0, 0], [0, 0]], { stroke: bst.color, width: 2, z: z + 3, attrs: { 'data-ap': 'brace', 'data-id': id } }));
      path.addUpdater((m, sc) => {
        const k = ui() / sc.cam.s, xa = val(s.a), xb = val(s.b), x0 = Math.min(xa, xb), wpx = Math.abs(xb - xa) / k, y0 = base(sc);
        m.pts = bracePx(wpx).map((p) => [x0 + p[0] * k, y0 + sgn * p[1] * k]);
      });
      B.mobs.push(path);
      const lab = reg(new E.Label('', { at: [0, 0], size: 18, color: bst.color, z: z + 6 }));
      lab.addUpdater((m, sc) => {
        const xa = val(s.a), xb = val(s.b);
        m.at = [(xa + xb) / 2, base(sc)];
        m.dy = -sgn * (cuspPx + 12) * ui();
        m.setContent(typeof bst.label === 'function' ? bst.label(xa, xb) : bst.label);
      });
      B.mobs.push(lab);
      B.label = lab;
      B.show = (so = {}) => own(scene, E.AnimGroup([E.Create(path, { runTime: so.runTime ?? 0.8 }), E.Write(lab, { runTime: 0.7 })]));
      B.set = (na, nb) => { if (na !== undefined) s.a = na; if (nb !== undefined) s.b = nb; scene.requestRender(); return B; };
      B.hide = () => fadeOnStage(scene, () => B.mobs);
      return B;
    };

    return L;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AP;
})(typeof window !== 'undefined' ? window : globalThis);
