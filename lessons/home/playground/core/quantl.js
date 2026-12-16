/* QuantL site core: the Fourier wordmark, the motion vocabulary and the view router.
   Shared by every layout in the playground (and later the real site), so the layouts differ
   in arrangement only. The motion is the game's own (src/game/ui/screens.ts):
     - entry: Create the rule, FadeIn text shifted up 0.15, LaggedStart the rest (lagRatio .15);
     - leaving the site (a lesson, the game): the clicked rule splits into a small zero matrix
       that grows to fill the stage, the page fading out under it, then the zeros fade away;
     - moving inside the site: the clicked rule travels to the next view's rule while the old
       view fades up and out and the new one comes in.
   Plain script; exposes window.QuantL. */
(() => {
  const BLUE = '#58C4DD', GREY = '#888888', WHITE = '#ffffff';
  /** Text for HTML: every layout builds markup with template strings, so any value that is not a
      fixed literal goes through this (or into textContent). Safe in element content and in
      double- or single-quoted attributes. */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /** A finite number, else `d`; optionally clamped to [lo, hi]. For numbers written into markup. */
  const num = (v, d = 0, lo = -Infinity, hi = Infinity) => { const n = typeof v === 'number' ? v : Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
  /** A colour safe to write into an attribute: a #hex colour, else `d`. */
  const hexColor = (c, d = GREY) => (typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c) ? c : d);
  const own = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- timing ---------------- */
  // manim's smooth(): a normalised sigmoid, the game's default rate function.
  const sig = x => 1 / (1 + Math.exp(-x));
  const smooth = (t, inf = 10) => { const e = sig(-inf / 2); return Math.min(1, Math.max(0, (sig(inf * (t - 0.5)) - e) / (1 - 2 * e))); };
  const EASE = 'cubic-bezier(.65,0,.35,1)'; // the game's CSS easing, close to smooth()
  /** Run fn(alpha) every frame for dur seconds after delay seconds. Resolves at the end. */
  function tween(dur, fn, { delay = 0, rate = smooth } = {}) {
    // a frame that throws rejects the tween (rather than leaving it pending forever, and with it
    // the transition that waits on it, the app's busy flag and any overlay)
    return new Promise((res, rej) => {
      const t0 = performance.now() + delay * 1000;
      try { fn(rate(0)); } catch (e) { rej(e); return; }
      const step = now => {
        try {
          const t = (now - t0) / (dur * 1000);
          if (t < 0) { requestAnimationFrame(step); return; }
          fn(rate(Math.min(1, t)));
          if (t >= 1) res(); else requestAnimationFrame(step);
        } catch (e) { rej(e); }
      };
      requestAnimationFrame(step);
    });
  }
  const wait = s => new Promise(r => setTimeout(r, s * 1000));
  const done = a => a.finished.catch(() => {});

  /* ---------------- the wordmark ---------------- */
  const TRAIL = 0.985, FADE_FROM = 0.72, N_TRACE = 3600, LOOP = 18;
  let drawing = null;
  function chain(terms, t, out = []) {
    let x = 0, y = 0; out.length = 0; out.push([0, 0]);
    for (const { k, re, im } of terms) {
      const a = 2 * Math.PI * k * t, c = Math.cos(a), s = Math.sin(a);
      x += re * c - im * s; y += re * s + im * c; out.push([x, y]);
    }
    return out;
  }
  function traced(terms, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = i / n; let x = 0, y = 0;
      for (const { k, re, im } of terms) { const a = 2 * Math.PI * k * t; x += re * Math.cos(a) - im * Math.sin(a); y += re * Math.sin(a) + im * Math.cos(a); }
      out.push([x, y]);
    }
    return out;
  }
  function wordDrawing() {
    if (drawing) return drawing;
    const W = window.QUANTL_WORDMARK;
    const terms = W.terms.map(([k, re, im]) => ({ k, re, im, r: Math.hypot(re, im) }));
    drawing = { terms, trace: traced(terms, N_TRACE), w: W.w, h: W.h, box: W.box };
    return drawing;
  }
  /**
   * Draw "QuantL" on `canvas` with the rotating vectors, forever (a still, finished word under
   * reduced motion). opts.start: where in the 18 s loop to begin (0.9 = the word nearly done, as
   * the game's home does). opts.place(cssW, cssH) -> {ox, oy, k}: origin and scale in CSS px;
   * by default the word is centred and fitted to the canvas with opts.pad px all round.
   * opts.circles (default true): draw the grey epicycles and white vectors.
   * Returns { stop(), fade(alpha) }.
   */
  function playWordmark(canvas, opts = {}) {
    const d = wordDrawing();
    const ctx = canvas.getContext('2d');
    let W = 1, H = 1, cssW = 1, cssH = 1, dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      // layout size, not the drawn size: a view being zoomed is scaled while the observer fires
      cssW = Math.max(1, canvas.clientWidth); cssH = Math.max(1, canvas.clientHeight);
      W = Math.max(1, Math.round(cssW * dpr)); H = Math.max(1, Math.round(cssH * dpr));
      canvas.width = W; canvas.height = H;
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const pad = opts.pad ?? 12;
    const place = opts.place || ((w, h) => {
      const bw = d.box.x1 - d.box.x0, bh = d.box.y1 - d.box.y0;
      const k = Math.min((w - 2 * pad) / bw, (h - 2 * pad) / bh);
      return { ox: w / 2 - (d.box.x0 + d.box.x1) / 2 * k, oy: h / 2 + (d.box.y0 + d.box.y1) / 2 * k, k };
    });
    let ox = 0, oy = 0, scale = 1, alpha = 1;
    const X = p => ox + p[0] * scale, Y = p => oy - p[1] * scale;
    const rmax = Math.max(...d.terms.map(t => t.r));
    const tips = [];
    const still = reduced();
    const circles = opts.circles !== false;
    const start = opts.start ?? 0;
    const t0 = performance.now();
    let raf = 0, stopped = false;
    const frame = now => {
      if (stopped) return;
      if (!canvas.isConnected) { stop(); return; }
      const pl = place(cssW, cssH);
      ox = pl.ox * dpr; oy = pl.oy * dpr; scale = pl.k * dpr;
      const elapsed = still ? LOOP : start * LOOP + (now - t0) / 1000;
      const t = elapsed / LOOP % 1;
      const span = Math.min(elapsed / LOOP, TRAIL);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const M = d.trace.length, end = t * M, len = Math.floor(span * M);
      const bands = Math.max(1, Math.round(60 * span));
      ctx.strokeStyle = BLUE;
      ctx.lineWidth = Math.min(3, Math.max(2, 1.2 * pl.k)) * dpr;
      for (let b = 0; b < bands; b++) {
        const from = Math.floor(end - len + len * b / bands), to = Math.floor(end - len + len * (b + 1) / bands);
        if (to <= from) continue;
        const age = (1 - (b + 0.5) / bands) * span;
        const fade = age <= FADE_FROM ? 0 : Math.pow((age - FADE_FROM) / 0.265, 1.5);
        ctx.globalAlpha = alpha * Math.max(0.04, 1 - 0.94 * fade);
        ctx.beginPath();
        for (let i = from; i <= to; i++) { const q = d.trace[(i % M + M) % M]; if (i === from) ctx.moveTo(X(q), Y(q)); else ctx.lineTo(X(q), Y(q)); }
        ctx.stroke();
      }
      if (!still && circles) {
        const big = 0.53 * d.h * scale;
        chain(d.terms, t, tips);
        for (let i = 0; i < d.terms.length; i++) {
          const rr = d.terms[i].r * scale;
          if (rr < 0.6 * dpr) continue;
          const rel = Math.sqrt(d.terms[i].r / rmax);
          ctx.globalAlpha = alpha * (0.1 + 0.32 * rel) * Math.min(1, big / rr);
          ctx.strokeStyle = GREY; ctx.lineWidth = dpr;
          ctx.beginPath(); ctx.arc(X(tips[i]), Y(tips[i]), rr, 0, 2 * Math.PI); ctx.stroke();
        }
        ctx.strokeStyle = WHITE;
        for (let i = 0; i < d.terms.length; i++) {
          const rel = Math.sqrt(d.terms[i].r / rmax);
          if (d.terms[i].r * scale < 0.4 * dpr) continue;
          ctx.globalAlpha = alpha * (0.35 + 0.6 * rel);
          ctx.lineWidth = (0.8 + 1.4 * rel) * dpr;
          ctx.beginPath(); ctx.moveTo(X(tips[i]), Y(tips[i])); ctx.lineTo(X(tips[i + 1]), Y(tips[i + 1])); ctx.stroke();
        }
        const tip = tips[tips.length - 1];
        ctx.globalAlpha = alpha; ctx.fillStyle = BLUE;
        ctx.beginPath(); ctx.arc(X(tip), Y(tip), 3.5 * dpr, 0, 2 * Math.PI); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    function stop() { stopped = true; cancelAnimationFrame(raf); ro.disconnect(); }
    return { stop, fade(a) { alpha = a; } };
  }
  /** Width / height of the word itself, for sizing a canvas so the word fills it. */
  const wordAspect = () => { const b = window.QUANTL_WORDMARK.box; return (b.x1 - b.x0) / (b.y1 - b.y0); };

  /* ---------------- entry ---------------- */
  // Markup vocabulary (all optional; a view with none of it simply appears):
  //   data-in="fade"    FadeIn shifted up (the game's tag and sub lines), 0.8 s
  //   data-in="write"   wiped in left to right (the game's contents lines), 0.8 s
  //   data-in="create"  SVG strokes inside draw on (the rings, the rule), 0.8 s
  //   data-in="rule"    a hairline grows from its left end (Create of the rule), 0.8 s
  //   data-at="0.4"     start this many seconds after the view begins
  //   data-lag="0.15"   on a parent: its data-in children run as a LaggedStart, lagRatio .15,
  //   data-run="1.2"      over data-run seconds in all (default 1.2), starting at the parent's data-at
  //   data-dur="0.6"    override one item's run time
  function strokesOf(el) {
    const tags = 'path,line,polyline,polygon,circle,ellipse,rect';
    const list = el.matches?.(tags) ? [el] : [...el.querySelectorAll(tags)];
    return list.filter(s => getComputedStyle(s).stroke !== 'none' && typeof s.getTotalLength === 'function');
  }
  function animateIn(el, delay, dur) {
    const kind = el.dataset.in;
    const timing = { duration: dur * 1000, delay: delay * 1000, easing: EASE, fill: 'backwards' };
    if (kind === 'fade') return [el.animate([{ opacity: 0, transform: 'translateY(0.5em)' }, { opacity: 1, transform: 'none' }], timing)];
    if (kind === 'write') return [el.animate([{ clipPath: 'inset(-0.3em 100% -0.3em -0.3em)' }, { clipPath: 'inset(-0.3em -0.3em -0.3em -0.3em)' }], timing)];
    if (kind === 'rule') return [el.animate([{ transform: 'scaleX(0)', transformOrigin: 'left center' }, { transform: 'scaleX(1)', transformOrigin: 'left center' }], timing)];
    if (kind === 'create') {
      const out = [];
      for (const s of strokesOf(el)) {
        let L = 0; try { L = s.getTotalLength(); } catch (e) {}
        if (!L) continue;
        const sw = getComputedStyle(s);
        const fillOp = sw.fill !== 'none' ? (parseFloat(sw.fillOpacity) || 1) : null;
        const kf = [{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }];
        out.push(s.animate(kf, { ...timing, fill: 'backwards' }));
        if (fillOp !== null) out.push(s.animate([{ fillOpacity: 0 }, { fillOpacity: 0, offset: 0.6 }, { fillOpacity: fillOp }], timing));
      }
      // text inside a created group fades in as its outline finishes
      for (const t of el.querySelectorAll('text,span,.q-label')) out.push(t.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], timing));
      return out;
    }
    return [];
  }
  /** Play the entry animation of everything marked data-in under root. Resolves when done. */
  function enter(root, { at = 0 } = {}) {
    if (reduced()) return Promise.resolve();
    const anims = [];
    const lagged = new Set();
    for (const g of [...(root.matches('[data-lag]') ? [root] : []), ...root.querySelectorAll('[data-lag]')]) {
      const items = [...g.querySelectorAll('[data-in]')].filter(x => x.closest('[data-lag]') === g);
      const r = parseFloat(g.dataset.lag) || 0.15, T = parseFloat(g.dataset.run) || 1.2;
      const n = items.length; if (!n) continue;
      const d = T / (1 + r * (n - 1));
      const base = at + (parseFloat(g.dataset.at) || 0);
      items.forEach((x, i) => { lagged.add(x); anims.push(...animateIn(x, base + i * r * d, parseFloat(x.dataset.dur) || d)); });
    }
    for (const x of root.querySelectorAll('[data-in]')) {
      if (lagged.has(x)) continue;
      anims.push(...animateIn(x, at + (parseFloat(x.dataset.at) || 0), parseFloat(x.dataset.dur) || 0.8));
    }
    return Promise.all(anims.map(done));
  }
  /** The reverse, quickly: everything marked data-in fades up and out, top to bottom. */
  function leave(root, { run = 0.45, except = null } = {}) {
    if (reduced()) return Promise.resolve();
    const items = [...root.querySelectorAll('[data-in]')].filter(x => !x.parentElement.closest('[data-in]') && x !== except && !(except && x.contains(except)));
    const tops = items.map(x => x.getBoundingClientRect().top);
    const t0 = Math.min(...tops), t1 = Math.max(...tops);
    const anims = items.map((x, i) => x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-0.4em)' }],
      { duration: run * 600, delay: (t1 > t0 ? (tops[i] - t0) / (t1 - t0) : 0) * run * 400, easing: EASE, fill: 'forwards' }));
    return Promise.all(anims.map(done));
  }

  /* ---------------- overlays ---------------- */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  function overlay(stage) {
    // the stage may be drawn scaled (the playground shrinks its device frames): work in its own px
    const r = stage.getBoundingClientRect();
    const k = r.width / (stage.offsetWidth || r.width) || 1;
    const W = stage.clientWidth || r.width / k, H = stage.clientHeight || r.height / k;
    const s = svgEl('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', 'data-q-overlay': '' });
    s.style.cssText = 'position:absolute;left:0;top:0;z-index:50;pointer-events:all;overflow:visible';
    const host = stage;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    s.style.top = host.scrollTop + 'px';
    host.appendChild(s);
    const rel = (rr) => ({ x0: (rr.left - r.left) / k, x1: (rr.right - r.left) / k, y0: (rr.top - r.top) / k, y1: (rr.bottom - r.top) / k });
    return { svg: s, W, H, rel };
  }
  /** Take away every overlay left on `stage` (a transition that failed or never finished) and
      show again any rule an overlay had hidden, so nothing is left blocking clicks. */
  function clearOverlays(stage) {
    for (const s of stage.querySelectorAll(':scope > svg[data-q-overlay]')) s.remove();
    for (const r of stage.querySelectorAll('[data-rule]')) if (r.style.visibility === 'hidden') r.style.visibility = '';
  }
  /** Where a click's rule sits: the element's [data-rule] if it has one, else its bottom edge. */
  function ruleRect(el) {
    const ruleEl = el.matches?.('[data-rule]') ? el : el.querySelector?.('[data-rule]');
    const r = (ruleEl || el).getBoundingClientRect();
    const y = ruleEl ? (r.top + r.bottom) / 2 : r.bottom;
    return { left: r.left, right: r.right, top: y, bottom: y, el: ruleEl };
  }
  const pts = a => a.map(p => p.join(',')).join(' ');
  const lerpPts = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
  const bracket = (box, side, serif) => side < 0
    ? [[box.x0 + serif, box.y0], [box.x0, box.y0], [box.x0, box.y1], [box.x0 + serif, box.y1]]
    : [[box.x1 - serif, box.y0], [box.x1, box.y0], [box.x1, box.y1], [box.x1 - serif, box.y1]];
  const zeroText = (x, y, fs) => { const t = svgEl('text', { x, y, 'font-size': fs, fill: WHITE, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'KaTeX_Main, Georgia, serif' }); t.textContent = '0'; return t; };

  /**
   * Leave the page the game's way. `from` is the clicked element (its [data-rule], or its bottom
   * edge, becomes the rule). Covers `stage` with a zero matrix while the page fades under it.
   * Resolves { uncover() } once covered: swap the content (or navigate away), then call
   * uncover() to fade the zeros out.
   */
  async function matrixOut(stage, from, opts = {}) {
    if (reduced()) return { uncover: async () => {} };
    const ov = overlay(stage);
    try { return await matrixCover(stage, from, ov, opts); }
    catch (e) { ov.svg.remove(); clearOverlays(stage); throw e; }
  }
  async function matrixCover(stage, from, ov, { fadeTargets = null } = {}) {
    const { svg, W, H } = ov;
    const rr = from ? ruleRect(from) : null;
    let rx0, rx1, ry;
    if (rr) { const b = ov.rel(rr); rx0 = b.x0; rx1 = b.x1; ry = b.y0; }
    else { rx0 = W * 0.3; rx1 = W * 0.7; ry = H / 2; }
    // keep the rule a sensible length: at least 220 px, at most the stage less a margin
    const minL = Math.min(220, W - 40), maxL = Math.min(560, W - 32);
    if (rx1 - rx0 < minL) { const c = (rx0 + rx1) / 2; rx0 = c - minL / 2; rx1 = c + minL / 2; }
    if (rx1 - rx0 > maxL) { rx1 = rx0 + maxL; } // a long row: the rule starts where the row does
    rx0 = Math.max(16, rx0); rx1 = Math.min(W - 16, rx1);
    ry = Math.min(H - 30, Math.max(30, ry));
    if (rr?.el) rr.el.style.visibility = 'hidden';
    const small = Math.max(18, Math.min(26, (rx1 - rx0) / 14));
    const sBox = { x0: rx0, x1: rx1, y0: ry - small * 0.85, y1: ry + small * 0.85 };
    const serif = Math.min(12, (sBox.y1 - sBox.y0) * 0.22);
    const n0 = 7;
    const zc = Array.from({ length: n0 }, (_, i) => rx0 + small * 0.9 + i * (rx1 - rx0 - small * 1.8) / (n0 - 1));
    const centres = [rx0, ...zc, rx1];
    const g = svgEl('g', { fill: 'none', stroke: GREY, 'stroke-width': 1.5, 'stroke-linecap': 'round' });
    svg.appendChild(g);
    const N = 24;
    // the rule, cut into pieces at the midpoints between the zeros-to-be
    const pieces = centres.map((c, i) => {
      const a = i === 0 ? rx0 : (centres[i - 1] + c) / 2;
      const b = i === centres.length - 1 ? rx1 : (c + centres[i + 1]) / 2;
      return [a, b];
    });
    const lb = bracket(sBox, -1, serif), rb = bracket(sBox, 1, serif);
    const lineAs4 = ([a, b]) => [[a, ry], [a + (b - a) / 3, ry], [a + 2 * (b - a) / 3, ry], [b, ry]];
    const leftPl = svgEl('polyline', { points: pts(lineAs4(pieces[0])) });
    const rightPl = svgEl('polyline', { points: pts(lineAs4(pieces[pieces.length - 1])) });
    g.append(leftPl, rightPl);
    const zfs = small;
    const loops = zc.map((c, i) => {
      const [a, b] = pieces[i + 1];
      const flat = Array.from({ length: N }, (_, j) => { const u = j / (N - 1); const v = u < 0.5 ? u * 2 : 2 - u * 2; return [a + (b - a) * v, ry]; });
      const oval = Array.from({ length: N }, (_, j) => { const th = Math.PI / 2 + 2 * Math.PI * j / (N - 1); return [c - Math.cos(th) * zfs * 0.3, ry - Math.sin(th) * zfs * 0.4]; });
      const pl = svgEl('polyline', { points: pts(flat) });
      g.appendChild(pl);
      const z = zeroText(c, ry, zfs); z.style.opacity = 0;
      svg.appendChild(z);
      return { pl, flat, oval, z, c };
    });
    // 1. the rule becomes a small zero matrix (0.85 s)
    await tween(0.85, a => {
      leftPl.setAttribute('points', pts(lerpPts(lineAs4(pieces[0]), lb, a)));
      rightPl.setAttribute('points', pts(lerpPts(lineAs4(pieces[pieces.length - 1]), rb, a)));
      leftPl.setAttribute('stroke', a > 0.5 ? WHITE : GREY); rightPl.setAttribute('stroke', a > 0.5 ? WHITE : GREY);
      leftPl.setAttribute('stroke-width', 1.5 + 0.7 * a); rightPl.setAttribute('stroke-width', 1.5 + 0.7 * a);
      for (const L of loops) {
        L.pl.setAttribute('points', pts(lerpPts(L.flat, L.oval, a)));
        L.pl.style.opacity = String(1 - Math.max(0, (a - 0.6) / 0.4));
        L.z.style.opacity = String(Math.max(0, (a - 0.55) / 0.45));
      }
    });
    loops.forEach(L => L.pl.remove());
    // 2. it grows into a matrix that fills the stage; the page fades out under it
    const step = W < 600 ? [46, 44] : [Math.max(56, Math.min(80, W / 16)), Math.max(48, Math.min(66, H / 10))];
    const bfs = W < 600 ? 26 : 32;
    const midX = (rx0 + rx1) / 2;
    const nx = Math.floor((W / 2 - 40) / step[0]);
    const cxs = Array.from({ length: 2 * nx + 1 }, (_, i) => W / 2 + (i - nx) * step[0]);
    const ny0 = Math.floor((ry - 34) / step[1]), ny1 = Math.floor((H - ry - 34) / step[1]);
    const cells = [];
    for (let j = -ny0; j <= ny1; j++) for (const x of cxs) cells.push([x, ry + j * step[1]]);
    const bBox = { x0: 14, x1: W - 14, y0: 12, y1: H - 12 };
    const bSerif = 14;
    const dist = p => Math.hypot(p[0] - midX, (p[1] - ry) * 1.25);
    const dmax = Math.max(...cells.map(dist), 1);
    const spread = 1.3;
    const when = p => spread * dist(p) / dmax;
    const taken = new Set();
    const moves = loops.map(L => {
      let best = -1, bd = Infinity;
      cells.forEach((q, i) => { if (taken.has(i)) return; const dd = Math.hypot(q[0] - L.c, q[1] - ry); if (dd < bd) { best = i; bd = dd; } });
      taken.add(best);
      return { z: L.z, from: [L.c, ry], to: cells[best] };
    });
    const fresh = cells.filter((_, i) => !taken.has(i)).map(p => {
      const z = zeroText(p[0], p[1], bfs); z.style.opacity = 0; z.style.transformBox = 'fill-box'; z.style.transformOrigin = 'center';
      svg.appendChild(z); return { z, p, op: 1 - 0.5 * dist(p) / dmax };
    });
    // what fades: the stage's marked items (and canvases), each when the wave reaches it
    const targets = fadeTargets || [...stage.querySelectorAll('[data-in], canvas')].filter(x => !x.parentElement.closest('[data-in]') && !svg.contains(x));
    const fades = targets.map(x => {
      const b = ov.rel(x.getBoundingClientRect());
      const p = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
      return x.animate([{ opacity: getComputedStyle(x).opacity, transform: 'none' }, { opacity: 0, transform: 'scale(.85)' }],
        { duration: 300, delay: when(p) * 1000, easing: EASE, fill: 'forwards' });
    });
    const lb2 = bracket(bBox, -1, bSerif), rb2 = bracket(bBox, 1, bSerif);
    await Promise.all([
      tween(spread, a => {
        leftPl.setAttribute('points', pts(lerpPts(lb, lb2, a)));
        rightPl.setAttribute('points', pts(lerpPts(rb, rb2, a)));
      }),
      tween(0.9, a => {
        for (const m of moves) {
          m.z.setAttribute('x', m.from[0] + (m.to[0] - m.from[0]) * a);
          m.z.setAttribute('y', m.from[1] + (m.to[1] - m.from[1]) * a);
          m.z.setAttribute('font-size', zfs + (bfs - zfs) * a);
        }
      }),
      ...fresh.map(f => tween(0.3, a => { f.z.style.opacity = String(f.op * a); f.z.style.transform = `scale(${0.4 + 0.6 * a})`; }, { delay: when(f.p) })),
      ...fades.map(done),
    ]);
    // the stage is covered: the caller swaps what's under it, then uncovers
    const all = [...moves.map(m => ({ z: m.z, p: m.to })), ...fresh];
    return {
      async uncover() {
        try {
          await wait(0.2);
          for (const f of fades) f.cancel();
          for (const a of all) { a.z.style.transformBox = 'fill-box'; a.z.style.transformOrigin = 'center'; }
          await Promise.all([
            ...all.map(a => { const o0 = parseFloat(a.z.style.opacity) || 1; return tween(0.3, t => { a.z.style.opacity = String(o0 * (1 - t)); a.z.style.transform = `scale(${1 - 0.5 * t})`; }, { delay: 0.35 * dist(a.p) / dmax }); }),
            tween(0.55, t => { leftPl.style.opacity = rightPl.style.opacity = String(1 - t); }),
          ]);
        } finally {
          for (const f of fades) f.cancel();
          svg.remove();
          if (rr?.el) rr.el.style.visibility = '';
        }
      },
    };
  }

  /**
   * Move inside the site: the clicked rule travels to the next view's [data-rule] while
   * `oldView` fades up and out and the new view enters. makeNew() inserts the new view (after
   * the old one has faded) and returns it; the caller removes oldView afterwards.
   */
  async function travel(stage, from, oldView, makeNew) {
    if (reduced()) { makeNew(); return; }
    const ov = overlay(stage);
    const fr = from ? ov.rel(ruleRect(from)) : null;
    const line = svgEl('line', { stroke: GREY, 'stroke-width': 1.5, 'stroke-linecap': 'round' });
    if (fr) { line.setAttribute('x1', fr.x0); line.setAttribute('x2', fr.x1); line.setAttribute('y1', fr.y0); line.setAttribute('y2', fr.y0); ov.svg.appendChild(line); }
    ov.svg.style.pointerEvents = 'none';
    const fromRuleEl = from ? ruleRect(from).el : null;
    if (fromRuleEl) fromRuleEl.style.visibility = 'hidden';
    await leave(oldView);
    oldView.style.visibility = 'hidden';
    const newView = makeNew();
    newView.style.visibility = 'hidden';
    const toRuleEl = newView.querySelector('[data-rule="main"]') || newView.querySelector('[data-rule]');
    const to = toRuleEl ? ov.rel(ruleRect(toRuleEl)) : null;
    newView.style.visibility = '';
    if (toRuleEl) toRuleEl.style.visibility = 'hidden';
    const entering = enter(newView, { at: 0.25 });
    try {
      if (fr && to) {
        await tween(0.7, a => {
          line.setAttribute('x1', fr.x0 + (to.x0 - fr.x0) * a); line.setAttribute('x2', fr.x1 + (to.x1 - fr.x1) * a);
          const y = fr.y0 + (to.y0 - fr.y0) * a; line.setAttribute('y1', y); line.setAttribute('y2', y);
        });
      } else if (fr) await tween(0.4, a => { line.style.opacity = String(1 - a); });
    } finally {
      if (toRuleEl) toRuleEl.style.visibility = '';
      ov.svg.remove();
    }
    await entering;
  }


  /**
   * Camera zoom between two views (both whole-stage). The new view is inserted by makeNew().
   *   mode 'in':      zoom into a point of the old view (the clicked element, or its
   *                   [data-zoom-point]); the old view flies outward past the edges while the
   *                   new one grows out of that point.
   *   mode 'out':     the reverse; the point is the new view's element matching `focus` (a
   *                   selector), i.e. where the old view lives inside the new one.
   *   mode 'through': pull back from the old view (it shrinks and fades toward the point),
   *                   then the new view zooms in from small. With `leave`, only the pull back:
   *                   it ends once the old view is gone (the page then goes elsewhere).
   */
  async function zoom(stage, oldView, makeNew, { mode = 'in', from = null, focus = null, K = 5, dur = 1.15, leave = false } = {}) {
    if (reduced()) { oldView.remove(); makeNew(); return; }
    stage.scrollTop = 0;
    const r = stage.getBoundingClientRect();
    const k = r.width / (stage.offsetWidth || r.width) || 1;
    const W = stage.clientWidth, H = stage.clientHeight;
    const centre = el => {
      const t = el.matches?.('[data-zoom-point]') ? el : el.querySelector?.('[data-zoom-point]') || el;
      const b = t.getBoundingClientRect();
      return { x: ((b.left + b.right) / 2 - r.left) / k, y: ((b.top + b.bottom) / 2 - r.top) / k };
    };
    const pin = v => { v.style.position = 'absolute'; v.style.left = '0'; v.style.top = '0'; v.style.width = W + 'px'; v.style.height = H + 'px'; v.style.willChange = 'transform, opacity'; };
    const unpin = v => { for (const p of ['position', 'left', 'top', 'width', 'height', 'willChange', 'transform', 'transformOrigin', 'opacity']) v.style[p] = ''; };
    let P = from ? centre(from) : { x: W / 2, y: H / 2 };
    pin(oldView);
    const newView = makeNew();
    pin(newView);
    if (mode === 'out' && focus) { const f = newView.querySelector(focus); if (f) P = centre(f); }
    const origin = `${P.x}px ${P.y}px`;
    oldView.style.transformOrigin = newView.style.transformOrigin = origin;
    newView.style.opacity = '0';
    oldView.style.pointerEvents = 'none';
    const seg = (a, t0, t1) => Math.min(1, Math.max(0, (a - t0) / (t1 - t0)));
    const ease = t => smooth(t);
    // exponential interpolation of scale reads as a steady camera move
    const sc = (s0, s1, t) => s0 * Math.pow(s1 / s0, t);
    const entering = enter(newView, { at: mode === 'through' ? dur * 0.75 : dur * 0.45 });
    try {
      if (mode === 'through') {
        const S = 0.5, span = leave ? 0.5 : 1;
        await tween(dur * 1.3 * span, a => {
          a *= span;
          const t1 = ease(seg(a, 0, 0.5)), t2 = ease(seg(a, 0.3, 1));
          oldView.style.transform = `scale(${sc(1, S, t1)})`;
          oldView.style.opacity = String(1 - t1);
          newView.style.transform = `scale(${sc(S, 1, t2)})`;
          newView.style.opacity = String(t2);
        }, { rate: t => t });
      } else {
        const [o1, n0] = mode === 'in' ? [K, 1 / K] : [1 / K, K];
        await tween(dur, a => {
          const t = ease(a);
          oldView.style.transform = `scale(${sc(1, o1, t)})`;
          newView.style.transform = `scale(${sc(n0, 1, t)})`;
          oldView.style.opacity = String(1 - seg(t, 0.15, 0.7));
          newView.style.opacity = String(seg(t, 0.3, 0.85));
        }, { rate: t => t });
      }
    } finally {
      // even if a frame failed: the old view goes, the new one is left in place and visible
      oldView.remove();
      unpin(newView);
    }
    await entering;
  }

  /** Swap a region's content in place (e.g. a chapter's lesson list): out, render, in. */
  async function swap(region, render) {
    await leave(region, { run: 0.3 });
    render();
    await enter(region);
  }

  /* ---------------- course glyphs ---------------- */
  // One small drawing per course, on a 120 x 80 box; strokes draw on with data-in="create".
  // White ink, one blue stroke (the idea of the course). Coming-soon courses render in grey.
  const GLYPHS = {
    'algebra-1': '<path d="M12 68H112M20 76V6" class="ax"/><path d="M14 62L106 14" class="key"/><circle cx="48" cy="44" r="3"/><circle cx="76" cy="30" r="3"/><path d="M48 44H76V30" class="aux"/>',
    'geometry': '<circle cx="60" cy="42" r="34" class="aux"/><path d="M60 8L30 59H90Z"/><path d="M60 8L60 59" class="key"/>',
    'algebra-2': '<path d="M12 68H112M62 76V6" class="ax"/><path d="M22 10Q62 120 102 10" class="key"/><path d="M14 30H110" class="aux"/>',
    'precalculus': '<circle cx="34" cy="42" r="24" class="aux"/><path d="M34 42L51 25" /><path d="M58 42H114" class="ax"/><path d="M58 42C66 12 74 12 82 42S98 72 106 42" class="key"/>',
    'calculus': '<path d="M12 68H112M20 76V6" class="ax"/><path d="M22 64C46 62 70 44 106 10" /><path d="M44 72L104 24" class="key"/><circle cx="72" cy="48" r="3"/>',
    'statistics': '<path d="M8 70H112" class="ax"/><path d="M10 69C36 68 44 10 60 10S84 68 110 69" class="key"/><path d="M60 10V70M40 44V70M80 44V70" class="aux"/>',
  };
  function glyph(id, { ready = true, size = 120 } = {}) {
    const ink = ready ? WHITE : '#5a5a5a', key = ready ? BLUE : '#707070', aux = ready ? '#888888' : '#3c3c3c';
    // colour by class, written as attributes so several glyphs on a page don't share one style
    const body = (own(GLYPHS, id) ? GLYPHS[id] : '').replace(/<(path|circle)([^>]*?)\/>/g, (m, tag, attrs) => {
      const cls = (attrs.match(/class="(\w+)"/) || [])[1];
      const col = cls === 'key' ? key : cls ? aux : ink;
      const w = cls === 'key' ? 3 : cls ? 1.4 : 2.2;
      const fill = tag === 'circle' && !cls ? col : 'none';
      return `<${tag}${attrs} stroke="${col}" stroke-width="${w}" fill="${fill}"/>`;
    });
    size = num(size, 120, 1, 2000);
    return `<svg class="q-glyph" viewBox="0 0 120 80" width="${size}" height="${size * 2 / 3}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  }

  /* ---------------- courses ---------------- */
  // The course sequence. Only Geometry has lessons; the others say what they will cover.
  function courses(api) {
    const C = api.course;
    const lessons = C.chapters.flatMap(c => c.lessons);
    return [
      { id: 'algebra-1', name: 'Algebra 1', status: 'soon', covers: 'Equations, linear functions, systems, exponents, quadratics' },
      { id: 'geometry', name: 'Geometry', status: 'ready', covers: C.chapters.filter(c => c.n > 0).map(c => c.title).join(' · '), chapters: C.chapters, lessons },
      { id: 'algebra-2', name: 'Algebra 2', status: 'soon', covers: 'Polynomials, rational functions, exponentials and logarithms, sequences' },
      { id: 'precalculus', name: 'Precalculus', status: 'soon', covers: 'Functions, trigonometry, vectors, polar coordinates, limits' },
      { id: 'calculus', name: 'Calculus', status: 'soon', covers: 'Limits, derivatives, integrals and the fundamental theorem' },
      { id: 'statistics', name: 'Statistics', status: 'soon', covers: 'Data, probability, distributions, sampling and inference' },
    ];
  }
  /** Lesson progress summary for a ready course: done, started, total, and the lesson to continue. */
  function courseProgress(api, course) {
    let done = 0, started = 0, next = null, total = 0;
    for (const l of course.lessons) {
      if (l.status !== 'ready') continue;
      total++;
      const p = api.progress(l.dir);
      const fin = p && p.i >= p.beats;
      if (fin) done++; else if (p && p.i > 0) { started++; if (!next) next = l; }
    }
    if (!next) next = course.lessons.find(l => l.status === 'ready' && !(api.progress(l.dir) && api.progress(l.dir).i >= api.progress(l.dir).beats)) || course.lessons[0];
    return { done, started, total, next, nextProgress: next ? api.progress(next.dir) : null };
  }
  /** Lesson label in the course's numbering: "Introduction", "1.4", "3.6". */
  function lessonNo(course, l) {
    const ch = course.chapters.find(c => c.lessons.includes(l));
    return !ch || ch.n === 0 ? 'Introduction' : `${ch.n}.${l.n}`;
  }

  /* ---------------- today's puzzle (the daily game) ---------------- */
  /** Today's puzzle, whatever `game` holds: status 'new' (not played yet), 'done' (solved or given up) or
      'abandoned' (started and left); timeMs, the time of a solve (null when it wasn't solved). */
  function dayOf(game) {
    const status = game && (game.status === 'done' || game.status === 'abandoned') ? game.status : 'new';
    const t = game ? num(game.timeMs, NaN) : NaN;
    const timeMs = status === 'done' && t > 0 && t < 864e5 ? t : null;
    return { status, timeMs };
  }
  // the game's clock: m:ss.t, tenths cut, not rounded
  const clockText = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}`;
  /** The day's four number cards as SVG, outlined like the game's: grey before today's run; once it's solved,
      the one card they became, blue, with a check; dimmed when it was given up or left. `size` is a card's height. */
  function cards(game, { size = 34, gap } = {}) {
    size = num(size, 34, 4, 400);
    const d = dayOf(game), w = size * 0.77, g = num(gap, size * 0.26, 0, 400), W = d.timeMs !== null ? w : 4 * w + 3 * g;
    const f = n => Math.round(n * 100) / 100, rx = f(size * 0.07), sw = 1.6;
    const box = (x, col, op = 1) => `<rect x="${f(x + sw / 2)}" y="${sw / 2}" width="${f(w - sw)}" height="${f(size - sw)}" rx="${rx}" fill="none" stroke="${col}" stroke-width="${sw}"${op < 1 ? ` stroke-opacity="${op}"` : ''}/>`;
    const words = { new: "not played yet", abandoned: 'left unsolved', done: d.timeMs !== null ? 'solved' : 'given up' }[d.status];
    let s = `<svg class="q-cards" viewBox="0 0 ${f(W)} ${size}" width="${f(W)}" height="${size}" role="img" aria-label="Today's puzzle: ${words}">`;
    if (d.timeMs !== null) {
      s += `<g data-in="create">${box(0, BLUE)}<path d="M${f(w * 0.3)} ${f(size * 0.52)}L${f(w * 0.45)} ${f(size * 0.64)}L${f(w * 0.71)} ${f(size * 0.37)}" fill="none" stroke="${BLUE}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    } else {
      for (let i = 0; i < 4; i++) s += `<g data-in="create">${box(i * (w + g), GREY, d.status === 'new' ? 1 : 0.4)}</g>`;
    }
    return s + '</svg>';
  }
  /** The words on the home's game button. */
  function playLabel(g) {
    const d = dayOf(g);
    if (d.status === 'abandoned') return "You left today's puzzle unsolved";
    if (d.status === 'done') return d.timeMs !== null ? `Solved in ${clockText(d.timeMs)}` : 'You gave up today';
    return "Play today's puzzle";
  }

  /* ---------------- the app shell ---------------- */
  /**
   * Mount a layout into `root` (the stage: transitions are clipped to it).
   * layout.views: { home(el, ctx), course(el, ctx, {course, chapter}) }; each renders into an
   * empty element and may return a cleanup function, or { cleanup, move(route, fromEl, opts) }:
   * a view with move() is asked first whenever the app goes to another route, and may handle it
   * in place (animating its own content) by returning a promise; returning false lets the app
   * render the route's view as usual. ctx:
   *   ctx.api, ctx.courses, ctx.game
   *   ctx.go(route, fromEl)       route: {view:'home'} | {view:'course', course:'geometry', chapter?}
   *   ctx.lesson(dir, fromEl)     open a lesson (zero-matrix wipe first)
   *   ctx.play(fromEl)            open today's game (the view pulls back first, as for Learn)
   *   ctx.wordmark(canvas, opts)  start the Fourier wordmark; stopped automatically on view change
   *   ctx.route                   the current route
   */
  const EXIT_WAIT = 12, EXIT_DOG = 30;
  function mountApp(root, layout, api, { initial = { view: 'home' }, onRoute, layoutClass = '' } = {}) {
    root.classList.add('q-app');
    if (layoutClass) root.classList.add(layoutClass);
    let current = null, cleanup = null, busy = false;
    const players = [];
    const list = courses(api);
    const makeCtx = route => ({
      api, route, courses: list, game: api.game,
      progress: c => courseProgress(api, c), lessonNo,
      go, lesson, play,
      wordmark(canvas, opts) { const p = playWordmark(canvas, opts); players.push(p); return p; },
    });
    function render(route) {
      const el = document.createElement('div');
      el.className = 'q-view q-view-' + route.view;
      root.appendChild(el);
      const fn = (own(layout.views, route.view) && layout.views[route.view]) || layout.views.home;
      const out = fn(el, makeCtx(route), route);
      if (typeof out === 'function') return { el, cleanup: out, move: null };
      const obj = out && typeof out === 'object' ? out : {};
      return { el, cleanup: typeof obj.cleanup === 'function' ? obj.cleanup : null, move: typeof obj.move === 'function' ? obj.move : null };
    }
    function stopPlayers() { while (players.length) players.pop().stop(); }
    /**
     * Move to another view. opts.transition: 'travel' (default: the clicked rule travels to the
     * new view's main rule), 'zoom-in', 'zoom-out' (opts.focus: selector of the old view's
     * place inside the new one), 'through' (pull back, then zoom in) or 'cut' (no move: the new view
     * replaces the old at once, e.g. once a phone has turned its screen). See zoom().
     */
    async function go(route, fromEl, opts = {}) {
      if (busy) return; busy = true;
      try {
        // the current view may move to the route in place (e.g. a number line changing its range)
        let inPlace = false;
        try { inPlace = current.move ? current.move(route, fromEl, opts) : false; } catch (e) { console.error(e); }
        if (inPlace) {
          try { await inPlace; } catch (e) { console.error(e); }
          current.route = route;
          onRoute?.(route);
          return;
        }
        const old = current;
        const oldCleanup = cleanup;
        const keep = players.splice(0);
        let next = null;
        let oldGone = false;
        const dropOld = () => { if (oldGone) return; oldGone = true; keep.forEach(p => p.stop()); oldCleanup?.(); old.el.remove(); };
        const make = () => {
          next = render(route); next.route = route;
          return next.el;
        };
        const tr = opts.transition || 'travel';
        try {
          if (tr === 'travel') {
            await travel(root, fromEl, old.el, () => { dropOld(); root.scrollTop = 0; return make(); });
          } else if (tr === 'cut') {
            dropOld(); make();
          } else {
            await zoom(root, old.el, make, { mode: tr.replace('zoom-', ''), from: fromEl, focus: opts.focus });
          }
        } catch (e) { console.error(e); }
        dropOld();
        if (!next) make();
        current = next; cleanup = next.cleanup;
        root.scrollTop = 0;
        onRoute?.(route);
      } finally { clearOverlays(root); busy = false; }
    }
    /**
     * Leave the view, run then() (which navigates away or opens something), and come back.
     * By default the zero matrix covers the stage and uncovers after; with
     * opts.transition 'through' the view pulls back the way go() leaves it for another view
     * (zoom(), mode 'through'), and is drawn again after. The cover blocks clicks, so it must
     * never stay: then() gets at most EXIT_WAIT seconds, any failure still uncovers, and a
     * watchdog clears whatever is left after EXIT_DOG seconds (rAF-driven tweens stall in a
     * background tab).
     */
    async function exitVia(fromEl, then, opts = {}) {
      if (busy) return; busy = true;
      const dog = setTimeout(() => clearOverlays(root), EXIT_DOG * 1000);
      let cover = null, blank = null;
      try {
        try {
          if (opts.transition === 'through') {
            const make = () => { blank = root.appendChild(document.createElement('div')); return blank; };
            try { await zoom(root, current.el, make, { mode: 'through', from: fromEl, leave: true }); }
            catch (e) { console.error(e); current.el.remove(); }
          } else cover = await matrixOut(root, fromEl);
          await Promise.race([Promise.resolve().then(then), wait(EXIT_WAIT)]);
        } catch (e) { console.error(e); }
        // playground: we stay on the page, so redraw this view fresh (under the zeros)
        const route = current.route;
        blank?.remove();
        stopPlayers(); cleanup?.(); current.el.remove();
        const next = render(route); next.route = route;
        current = next; cleanup = next.cleanup;
        const uncovering = cover ? cover.uncover() : Promise.resolve();
        await wait(0.25);
        await Promise.all([uncovering, enter(current.el)]);
      } catch (e) { console.error(e); }
      finally { clearTimeout(dog); clearOverlays(root); busy = false; }
    }
    function lesson(dir, fromEl) { return exitVia(fromEl, () => api.open(dir)); }
    function play(fromEl) { return exitVia(fromEl, () => api.playGame(), { transition: 'through' }); }   // the move Learn makes (go(), 'through')
    const first = render(initial); first.route = initial;
    current = first; cleanup = first.cleanup;
    enter(current.el);
    return {
      go,
      unmount() { stopPlayers(); cleanup?.(); root.innerHTML = ''; root.classList.remove('q-app'); if (layoutClass) root.classList.remove(layoutClass); },
    };
  }

  window.QuantL = {
    BLUE, GREY, EASE, smooth, tween, wait, esc, num, hexColor,
    playWordmark, wordAspect,
    enter, leave, matrixOut, travel, zoom, swap, clearOverlays,
    glyph, courses, courseProgress, lessonNo, cards, playLabel,
    mountApp,
  };
})();
