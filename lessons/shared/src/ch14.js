// Chapter 14 parts: window.CH14. Loaded after ch8.js by the shared build; it uses G, E, W, AN and CH5 only (never CH6 or later).
// The pure helpers also load in Node (module.exports), for unit tests.
//
// FINAL API (the full description is in LESSON_TEMPLATE.md, section 16)
//   World units, y up; angles in degrees, counterclockwise from +x. A point is [x, y]. Sizes in px are CSS px x scene.uiScale.
//   Every method that animates returns an engine Anim that carries its scene, so finish() (instant replay, Back, resize) lands
//   exactly where playing does; every animated method has an instant twin (setN / toN, setR / toR, setRows / addRow, place / run).
//   Colors default to white #FFFFFF, gray #888888 or the chapter roles: gold #F0AC5F radius, teal #5CD0B3 apothem, lavender
//   #C08CE8 central angle, pink #EE8FC6 length around, periwinkle #8C93F5 area. Nothing defaults to the guess yellow, the truth
//   blue (except table.highlight, which marks a revealed row), right green or wrong red. Point names are white.
//   World widgets have region(pad) -> [x0, y0, x1, y1]; HUD widgets (slider, table) have inset() -> { top | right | bottom | left }.
//
//   Pure helpers (Node and browser):
//     CH14.sinDeg(d) CH14.cosDeg(d) CH14.N(n) CH14.M(n) CH14.side(n, r) CH14.apothem(n, r) CH14.perimeter(n, r) CH14.area(n, r)
//     CH14.verts(c, r, n, rot = 90) CH14.resample(pts, k) CH14.name(n) CH14.fmt(x, dp, { cut })
//   Browser:
//     CH14.ngon(scene, opts) -> { mobs, region, n, r, c, verts, s, h, rho, alpha, N, M, central, show, hide, setN, toN, setR, toR,
//                                 part, parts, set, flash, pull }
//     CH14.slider(scene, opts) -> { mobs, value, draft, setDraft, on, onRelease, visited, lock, show, hide, inset, rect }
//     CH14.table(scene, opts) -> { mobs, show, addRow, setRows, rows, highlight, note, limitLine, hide, inset, rect }
//     CH14.turtle(scene, opts) -> { mobs, body, show, hide, forward, right, left, run, place, trail, trailPts, pos, heading, spin, region }
(function (root) {
  const CH14 = {};
  const RAD = Math.PI / 180;
  const WHITE = '#FFFFFF', GRAY = '#888888', TRUTH = '#58C4DD';
  const GOLD = '#F0AC5F', TEAL = '#5CD0B3', LAVENDER = '#C08CE8', PINK = '#EE8FC6', PERIWINKLE = '#8C93F5';
  CH14.COLORS = { WHITE, GRAY, GOLD, TEAL, LAVENDER, PINK, PERIWINKLE };

  // ------------------------------------------------------------ pure helpers
  // exact at multiples of 90 degrees, so a square's corners are exact
  CH14.sinDeg = (d) => {
    const m = ((d % 360) + 360) % 360;
    if (m === 0 || m === 180) return 0;
    if (m === 90) return 1;
    if (m === 270) return -1;
    return Math.sin(d * RAD);
  };
  CH14.cosDeg = (d) => {
    const m = ((d % 360) + 360) % 360;
    if (m === 90 || m === 270) return 0;
    if (m === 0) return 1;
    if (m === 180) return -1;
    return Math.cos(d * RAD);
  };
  CH14.N = (n) => n * CH14.sinDeg(180 / n);
  CH14.M = (n) => n * CH14.sinDeg(180 / n) * CH14.cosDeg(180 / n);
  CH14.side = (n, r) => 2 * r * CH14.sinDeg(180 / n);
  CH14.apothem = (n, r) => r * CH14.cosDeg(180 / n);
  CH14.perimeter = (n, r) => 2 * CH14.N(n) * r;
  CH14.area = (n, r) => CH14.M(n) * r * r;
  CH14.verts = (c, r, n, rot = 90) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = rot + 360 * i / n;
      out.push([c[0] + r * CH14.cosDeg(a), c[1] + r * CH14.sinDeg(a)]);
    }
    return out;
  };
  // k points spaced evenly by length along the closed polyline pts, starting at pts[0]
  CH14.resample = (pts, k) => {
    const n = pts.length;
    if (!n) return [];
    if (n === 1) return Array.from({ length: k }, () => pts[0].slice());
    const L = [];
    let total = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], d = Math.hypot(q[0] - p[0], q[1] - p[1]); L.push(d); total += d; }
    const out = [], step = total / k;
    let seg = 0, acc = 0;
    for (let j = 0; j < k; j++) {
      const s = j * step;
      while (seg < n - 1 && acc + L[seg] < s) { acc += L[seg]; seg++; }
      const p = pts[seg], q = pts[(seg + 1) % n], t = L[seg] > 0 ? Math.min(1, Math.max(0, (s - acc) / L[seg])) : 0;
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
    return out;
  };
  const NAMES = { 3: 'equilateral triangle', 4: 'square', 5: 'regular pentagon', 6: 'regular hexagon', 7: 'regular heptagon', 8: 'regular octagon', 9: 'regular nonagon', 10: 'regular decagon' };
  CH14.name = (n) => NAMES[n] || null;
  // round |v| to d decimal places through the decimal string (so 1.005 rounds up, as written)
  const roundAbs = (v, d) => {
    const s = String(v);
    if (/e/i.test(s)) return Math.round(v * 10 ** d) / 10 ** d;
    return Number(Math.round(Number(s + 'e' + d)) + 'e-' + d);
  };
  CH14.fmt = (x, dp, o = {}) => {
    const v = Number(x);
    if (!Number.isFinite(v)) return String(v);
    const d = Math.max(0, Math.floor(dp || 0));
    const a = Math.abs(v);
    let out;
    if (o.cut) {
      const s = roundAbs(a, 10).toFixed(10), [ip, fp] = s.split('.');
      const keep = fp.slice(0, d), dropped = fp.slice(d);
      out = d > 0 ? `${ip}.${keep}` : ip;
      if (/[1-9]/.test(dropped)) out += '…';
    } else {
      out = roundAbs(a, d).toFixed(d);
    }
    const neg = v < 0 && /[1-9]/.test(out);
    return (neg ? '−' : '') + out;
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = CH14; return; }
  if (!root.E || !root.W || !root.AN || typeof document === 'undefined') { root.CH14 = CH14; return; }

  // ------------------------------------------------------------ browser parts
  const { Anim, AnimGroup, LaggedStart, Succession, Create, Write, FadeIn, FadeOut, Indicate, PathMob, Dot, Label, Arc } = E;
  const ui = (scene) => scene.uiScale || 1;
  const own = (scene, a) => { a.scene = scene; return a; };
  const onStage = (m) => !!(m && m.scene);
  const uniq = (ms) => [...new Set(ms.filter(Boolean))];
  const fadeAll = (scene, ms, runTime = 0.5) => own(scene, AnimGroup(uniq(ms).map((m) => FadeOut(m, { runTime }))));
  // KaTeX's fonts load only when a formula first uses them, so a formula measured before that is measured in a fallback font.
  // Ask for them as soon as this file loads; sizes are cached only once they are in.
  let fontsIn = false;
  const sizeCache = new Map();
  if (document.fonts && document.fonts.load) {
    Promise.all(['1em KaTeX_Main', 'italic 1em KaTeX_Main', 'bold 1em KaTeX_Main', 'italic 1em KaTeX_Math', '1em KaTeX_AMS', '1em KaTeX_Size1', '1em KaTeX_Size2']
      .map((f) => document.fonts.load(f).catch(() => null))).then(() => { fontsIn = true; sizeCache.clear(); });
  } else fontsIn = true;
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (sizeCache.has(key)) return sizeCache.get(key);
    const m = W.measure(content, { tex: true, size });
    if (fontsIn) sizeCache.set(key, m);
    return m;
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // a point name as KaTeX: letters upright, primes and digits as TeX; TeX passes through
  const nameTex = (name) => {
    const s = String(name);
    if (s.includes('\\')) return s;
    let out = '';
    for (const ch of s) {
      if (ch === '′' || ch === "'") out += "'";
      else if (/[A-Za-z0-9]/.test(ch)) out += `\\mathrm{${ch}}`;
      else out += ch;
    }
    return out;
  };

  // the lesson's tint list (empty outside a lesson page), and text through it
  const tints = () => { try { return (root.player && root.player.tintList && root.player.tintList()) || []; } catch (e) { return []; } };
  const tintTex = (tex) => {
    const list = tints();
    if (!list.length || !root.P || !root.P.tint) return tex;
    const t = root.P.tint.tex(tex, list);
    if (t === tex) return t;
    try { katex.renderToString(t, { throwOnError: true }); return t; } catch (e) { return tex; }
  };
  const texHTML = (tex) => { try { return katex.renderToString(tintTex(String(tex)), { throwOnError: false, output: 'html' }); } catch (e) { return esc(tex); } };
  // text with $…$ KaTeX, through the tint list
  const richHTML = (text) => {
    const list = tints();
    if (list.length && root.P && root.P.tint) return root.P.tint.captionHTML(text, list);
    let html = '';
    for (const part of String(text).split(/(\$[^$]+\$)/)) {
      if (!part) continue;
      if (part[0] === '$' && part.length > 1 && part[part.length - 1] === '$') {
        try { html += katex.renderToString(part.slice(1, -1), { throwOnError: false, output: 'html' }); } catch (e) { html += esc(part); }
      } else html += esc(part);
    }
    return html;
  };
  // HUD text: "$…$" text, or plain KaTeX
  const hudHTML = (s) => (String(s).includes('$') ? richHTML(s) : texHTML(s));
  // a value as KaTeX: digits, signs, "…" and "°"; anything else is HUD text
  const NUMLIKE = /^[\d\s.,−\-+…°]*$/;
  const numTex = (s) => String(s).replace(/−/g, '-').replace(/…/g, '\\ldots').replace(/°/g, '^{\\circ}').replace(/,/g, '{,}');
  const valueHTML = (s) => (NUMLIKE.test(String(s)) ? texHTML(numTex(s)) : hudHTML(s));
  const defaultFmt = (v) => (typeof v === 'number' ? String(v).replace('-', '−') : String(v ?? ''));

  // page style for the HUD parts (one style element, added once)
  function addStyle() {
    if (document.getElementById('ch14-style')) return;
    const s = document.createElement('style');
    s.id = 'ch14-style';
    s.textContent = [
      '#labels .ch14-hud { position: absolute; left: 0; top: 0; box-sizing: border-box; color: #fff; font-family: var(--text-serif);',
      '  white-space: nowrap; will-change: transform, opacity; transform-origin: 50% 50%; pointer-events: none; }',
      '#labels .ch14-table table { border-collapse: collapse; }',
      '#labels .ch14-table th { font-weight: normal; padding: 0 .45em .2em; border-bottom: 1px solid #888888; }',
      '#labels .ch14-table td { padding: .12em .45em 0; }',
      '#labels .ch14-table .ch14-title { color: #888888; text-align: center; margin-bottom: .25em; }',
      '#labels .ch14-table .ch14-note, #labels .ch14-table .ch14-hl { position: absolute; }',
      '#labels .ch14-table .ch14-hl { box-sizing: border-box; border: 2px solid; }',
      '#labels .ch14-table tfoot td.ch14-rule { border-top: 1.5px dashed #FFFFFF; }',
      '#labels .ch14-table tfoot td.ch14-limit { text-align: right; padding-top: .15em; }',
    ].join('\n');
    document.head.appendChild(s);
  }

  // the free stage (the chrome's edge zones and bands, plus `extra` px), in px
  const area = (scene, extra) => {
    const b = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 }, e = extra || {};
    const A = { left: b.left + (e.left || 0), right: scene.size.w - b.right - (e.right || 0), top: b.top + (e.top || 0), bottom: scene.size.h - b.bottom - (e.bottom || 0) };
    A.w = A.right - A.left; A.cx = (A.left + A.right) / 2;
    return A;
  };

  let classes = null;
  const cls = () => classes || (classes = {
    // an HTML block in the label layer at a px position (x, y); `anchor` 'right' keeps its right edge at x
    HudBox: class extends E.Mob {
      constructor(el, o = {}) { super(Object.assign({ space: 'hud' }, o)); this.el = el; this.x = o.x || 0; this.y = o.y || 0; this.anchor = o.anchor || 'left'; this.onDraw = o.onDraw || null; }
      parentEl(scene) { return scene.labels; }
      createEl() { return this.el; }
      left() { const w = this.el.offsetWidth; return this.anchor === 'right' ? this.x - w : this.anchor === 'center' ? this.x - w / 2 : this.x; }
      center() { return [this.left() + this.el.offsetWidth / 2, this.y + this.el.offsetHeight / 2]; }
      draw(scene) {
        const [ox, oy] = this.offset;
        this.el.style.transform = `translate(${(this.left() + ox).toFixed(2)}px, ${(this.y + oy).toFixed(2)}px) scale(${this.scale})`;
        this.el.style.opacity = this.style.opacity;
        if (this.onDraw) this.onDraw(scene);
      }
    },
    // the robot turtle: line art in its own units (x forward, y to its left), drawn at `at`, turned to `heading`
    TurtleBody: class extends E.Mob {
      constructor(o) { super(o); this.at = o.at.slice(); this.heading = o.heading; this.size = o.size; this.pen = o.pen; }
      createEl() {
        const g = E.svgEl('g');
        this.path = E.svgEl('path', { d: TURTLE_D, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', pathLength: 1 });
        this.penDot = E.svgEl('circle', { cx: 0, cy: 0, r: 0.06 });
        g.appendChild(this.path); g.appendChild(this.penDot);
        return g;
      }
      center() { return this.scene.cam.toScreen(this.at); }
      draw(scene) {
        const [x, y] = scene.cam.toScreen(this.at), k = scene.cam.s * this.size * this.scale, [ox, oy] = this.offset;
        this.el.setAttribute('transform', `translate(${(x + ox).toFixed(2)} ${(y + oy).toFixed(2)}) scale(${k.toFixed(4)} ${(-k).toFixed(4)}) rotate(${this.heading.toFixed(3)})`);
        const s = this.style, p = this.path;
        p.setAttribute('stroke', s.stroke); p.setAttribute('stroke-width', (s.width * ui(scene) / k).toFixed(5));
        p.setAttribute('fill', '#000000');
        const [t0, t1] = this.partial, f = Math.max(0, t1 - t0);
        p.setAttribute('fill-opacity', E.clamp01(2 * f - 1));
        if (f >= 1) { p.removeAttribute('stroke-dasharray'); p.removeAttribute('stroke-dashoffset'); }
        else { p.setAttribute('stroke-dasharray', `${f.toFixed(4)} 2`); p.setAttribute('stroke-dashoffset', (-t0).toFixed(4)); }
        this.penDot.setAttribute('fill', this.pen || 'none');
        this.penDot.setAttribute('opacity', this.pen ? E.clamp01(2 * f - 1) : 0);
        this.el.setAttribute('opacity', s.opacity);
        this.el.setAttribute('pointer-events', 'none');
      }
      getGeom() { return { at: this.at.slice() }; }
      setGeom(fn, g) { this.at = fn(g.at); }
    },
  });

  // the turtle's outline at size 1: a shell 1.2 by 0.9 with plates, a head with antennae, four wheels and a tail
  const TURTLE_D = [
    'M0.6 0A0.6 0.45 0 1 0 -0.6 0A0.6 0.45 0 1 0 0.6 0Z',
    'M0.3 0L0.15 0.22L-0.15 0.22L-0.3 0L-0.15 -0.22L0.15 -0.22Z',
    'M0.3 0L0.6 0M0.15 0.22L0.27 0.4M-0.15 0.22L-0.27 0.4M-0.3 0L-0.6 0M-0.15 -0.22L-0.27 -0.4M0.15 -0.22L0.27 -0.4',
    'M0.95 0A0.17 0.17 0 1 0 0.61 0A0.17 0.17 0 1 0 0.95 0Z',
    'M0.88 0.09L1 0.2M0.88 -0.09L1 -0.2',
    'M0.2 0.42h0.22v0.12h-0.22ZM-0.42 0.42h0.22v0.12h-0.22ZM0.2 -0.42h0.22v-0.12h-0.22ZM-0.42 -0.42h0.22v-0.12h-0.22Z',
    'M-0.6 0.07L-0.76 0L-0.6 -0.07',
  ].join('');

  // ------------------------------------------------------------ CH14.ngon
  CH14.ngon = (scene, o = {}) => {
    const st = Object.assign({
      c: [0, 0], r: 3.5, n: 5, rot: 90, color: WHITE, width: 2, fill: null, fillOpacity: 0.25, circle: false, center: false,
      radii: false, radiusColor: GOLD, apothem: false, apothemColor: TEAL, central: false, centralColor: LAVENDER, centralLabel: null,
      slices: false, names: null, nameGap: 16, size: 19, maxDraw: 200, z: 0,
    }, o);
    st.c = st.c.slice();
    let opacity = 1, partAlpha = 1, pullD = 0;
    const drawn = () => Math.max(3, Math.min(st.n, st.maxDraw));
    let V = [];                                   // the drawn vertices
    const recompute = () => { V = CH14.verts(st.c, st.r, drawn(), st.rot); };
    recompute();
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const sliceFill = () => st.fill || PERIWINKLE;

    // fixed parts
    const outline = new PathMob(V, { closed: true, stroke: st.color, width: st.width, z: st.z + 2, join: 'miter',
      style: { fill: st.fill && !st.slices ? st.fill : 'none', fillOpacity: st.fillOpacity } });
    const circOpts = st.circle ? Object.assign({ color: GRAY, dash: null }, st.circle === true ? {} : st.circle) : null;
    const circle = circOpts ? new Arc(st.c, st.r, st.rot, st.rot + 360, { n: 180, stroke: circOpts.color, width: 1.5, dash: circOpts.dash, z: st.z }) : null;
    const center = st.center ? new Dot(st.c, { r: 4, style: { fill: WHITE, stroke: 'none' }, z: st.z + 6 }) : null;

    // parts that depend on n (rebuilt when n changes)
    const keys = new Map();                       // key -> mob
    const idx = (spec, m) => (spec === 'all' ? [...Array(m).keys()] : Array.isArray(spec) ? spec.filter((i) => i >= 0 && i < m) : []);
    const ptAt = (i) => () => V[((i % V.length) + V.length) % V.length];
    const ctr = () => st.c;
    let apothemLine = null, apothemMark = null;
    const buildParts = () => {
      keys.clear();
      keys.set('outline', outline);
      if (circle) keys.set('circle', circle);
      if (center) keys.set('center', center);
      const m = V.length;
      for (const i of idx(st.slices, m)) {
        keys.set(`slice:${i}`, new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: sliceFill(), width: 1, strokeOpacity: 0.9, z: st.z + 1,
          style: { fill: sliceFill(), fillOpacity: st.fillOpacity } }));
      }
      for (const i of idx(st.radii, m)) keys.set(`radius:${i}`, new PathMob([[0, 0], [0, 0]], { stroke: st.radiusColor, width: 2.5, z: st.z + 3 }));
      apothemLine = apothemMark = null;
      if (st.apothem !== false && st.apothem != null) {
        const i = ((st.apothem % m) + m) % m;
        const G = () => mid(V[i], V[(i + 1) % m]);
        apothemLine = new PathMob([[0, 0], [0, 0]], { stroke: st.apothemColor, width: 2.5, z: st.z + 3 });
        apothemLine.foot = G;
        apothemMark = AN.arc(scene, G, ctr, ptAt(i + 1), { right: true, rpx: 13, color: WHITE, width: 1.5, z: st.z + 4 });
        keys.set('apothem', apothemLine);
        keys.set('apothem:mark', apothemMark);
      }
      for (const i of idx(st.central, m)) {
        const n0 = st.n;
        keys.set(`central:${i}`, AN.arc(scene, ctr, ptAt(i), ptAt(i + 1), { dir: 'ccw', right: false, rpx: 30, color: st.centralColor, width: 2.5, z: st.z + 4,
          label: st.centralLabel ? () => st.centralLabel(n0) : '' }));
      }
      if (Array.isArray(st.names)) {
        st.names.slice(0, m).forEach((nm, i) => {
          if (nm == null || nm === '') return;
          const lab = new Label(nameTex(nm), { at: ptAt(i), size: st.size, color: WHITE, z: st.z + 8 });
          lab.addUpdater(() => {
            const p = V[i], d = Math.hypot(p[0] - st.c[0], p[1] - st.c[1]) || 1, ux = (p[0] - st.c[0]) / d, uy = (p[1] - st.c[1]) / d;
            const ms = measureTex(lab.content, st.size * ui(scene)), off = st.nameGap * ui(scene) + half(ms, ux, uy);
            lab.dx = ux * off; lab.dy = -uy * off;
          });
          keys.set(`name:${i}`, lab);
        });
      }
    };
    // put every part where the state says (the outline too, unless a morph is drawing it)
    let morphing = false;
    const apply = () => {
      if (!morphing) outline.pts = V.map((p) => p.slice());
      if (circle) { circle.c = st.c.slice(); circle.r = st.r; }
      if (center) center.p = st.c.slice();
      const m = V.length;
      for (const [k, mob] of keys) {
        const [kind, si] = k.split(':'), i = +si;
        if (kind === 'radius') mob.pts = [st.c.slice(), V[i].slice()];
        else if (kind === 'slice') {
          const a = V[i], b = V[(i + 1) % m], bis = mid(a, b), d = Math.hypot(bis[0] - st.c[0], bis[1] - st.c[1]) || 1;
          const off = [(bis[0] - st.c[0]) / d * pullD, (bis[1] - st.c[1]) / d * pullD];
          mob.pts = [st.c, a, b].map((p) => [p[0] + off[0], p[1] + off[1]]);
        } else if (k === 'apothem') mob.pts = [st.c.slice(), mob.foot()];
      }
      scene.requestRender();
    };
    // the mobs a part puts on stage (an angle mark brings its wedge and label)
    const withKids = (m) => (m && m.parts ? [m, m.parts.wedge, m.parts.label] : [m]);
    const kindOf = (k) => (k === 'apothem:mark' ? 'apothem' : k.split(':')[0]);
    const setPartAlpha = (a) => {
      partAlpha = a;
      for (const [k, m] of keys) {
        if (k === 'outline' || k === 'circle' || k === 'center') continue;
        for (const x of withKids(m)) if (x) x.style.opacity = opacity * a;
      }
      scene.requestRender();
    };
    // change n: the parts of each kind that was on stage come back for the new n
    const rebuildFor = (n) => {
      const was = new Set();
      for (const [k, m] of keys) if (!['outline', 'circle', 'center'].includes(k) && onStage(m)) was.add(kindOf(k));
      for (const [k, m] of keys) if (!['outline', 'circle', 'center'].includes(k) && m.scene) m.scene.remove(m);
      st.n = n;
      recompute();
      buildParts();
      apply();
      for (const [k, m] of keys) {
        if (['outline', 'circle', 'center'].includes(k) || !was.has(kindOf(k))) continue;
        for (const x of withKids(m)) if (x) x.style.opacity = opacity * partAlpha;
        scene.add(m);
      }
    };
    buildParts();
    apply();

    const NG = {};
    Object.defineProperty(NG, 'mobs', { get: () => uniq([...keys.values()]) });
    NG.n = () => st.n;
    NG.r = () => st.r;
    NG.c = () => st.c.slice();
    NG.verts = () => CH14.verts(st.c, st.r, st.n, st.rot);
    NG.s = () => CH14.side(st.n, st.r);
    NG.h = () => CH14.apothem(st.n, st.r);
    NG.rho = () => CH14.perimeter(st.n, st.r);
    NG.alpha = () => CH14.area(st.n, st.r);
    NG.N = () => CH14.N(st.n);
    NG.M = () => CH14.M(st.n);
    NG.central = () => 360 / st.n;
    NG.region = (pad = 0.5) => {
      const k = Array.isArray(st.names) ? 0.6 : 0;
      return [st.c[0] - st.r - pad - k, st.c[1] - st.r - pad - k, st.c[0] + st.r + pad + k, st.c[1] + st.r + pad + k];
    };
    NG.part = (key) => { const m = keys.get(key); if (!m) throw new Error(`CH14.ngon: no part "${key}" (n = ${st.n})`); return m; };
    NG.parts = (prefix) => [...keys.entries()].filter(([k]) => k === prefix || k.startsWith(prefix + ':') || (prefix === 'radii' && k.startsWith('radius:'))).map(([, m]) => m);

    NG.show = (so = {}) => {
      const lag = so.lag ?? 0.06, rt = so.runTime ?? 1.2;
      const of = (prefix) => [...keys.entries()].filter(([k]) => k.split(':')[0] === prefix).map(([, m]) => m);
      const groups = [];
      if (circle) groups.push(Create(circle, { runTime: 0.8 }));
      if (center) groups.push(FadeIn(center, { runTime: 0.4 }));
      const radii = of('radius');
      if (radii.length) groups.push(LaggedStart(radii.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: lag }));
      if (apothemLine) groups.push(Succession([Create(apothemLine, { runTime: 0.5 }), apothemMark.show({ runTime: 0.4 })]));
      const cen = of('central');
      if (cen.length) groups.push(LaggedStart(cen.map((m) => m.show({ runTime: 0.5 })), { lagRatio: lag }));
      const sl = of('slice');
      if (sl.length) groups.push(LaggedStart(sl.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: lag }));
      const nm = of('name');
      if (nm.length) groups.push(LaggedStart(nm.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: lag }));
      return own(scene, Succession([
        new Anim({ runTime: 0 }, { begin: () => { setPartAlpha(1); } }),
        Create(outline, { runTime: rt }),
        ...(groups.length ? [LaggedStart(groups, { lagRatio: Math.max(lag, 0.25) })] : []),
      ]));
    };
    NG.hide = (ho = {}) => {
      const ms = [...keys.values()].flatMap(withKids).filter(onStage);
      return fadeAll(scene, ms, ho.runTime ?? 0.5);
    };

    // one change at a time: a new morph first sends the one still running to its end
    let active = null;
    const settle = () => { if (active && !active.done && !active.dead) { active.dead = true; active.jump(); } active = null; };
    NG.setN = (n) => {
      settle();
      morphing = false;
      setPartAlpha(1);
      rebuildFor(Math.max(3, Math.round(n)));
      return NG;
    };
    NG.toN = (n, to = {}) => {
      n = Math.max(3, Math.round(n));
      let A = null, B = null, a0 = 1, swapped = false;
      const K = 720;
      const anim = new Anim({ runTime: to.runTime ?? 0.6 }, {
        begin: () => {
          // decided when it starts, not when it is built: a sequence built ahead of time may come back to the n it started from
          if (n === st.n && !(active && !active.done && !active.dead)) { anim.noop = true; return; }
          const shown = morphing ? outline.pts.map((p) => p.slice()) : null;
          a0 = partAlpha;
          settle();
          setPartAlpha(a0);
          A = shown ? CH14.resample(shown, K) : CH14.resample(V, K);
          B = CH14.resample(CH14.verts(st.c, st.r, Math.max(3, Math.min(n, st.maxDraw)), st.rot), K);
          morphing = true;
          active = anim;
        },
        update: (a) => {
          if (anim.noop || anim.dead || !A) return;
          outline.pts = A.map((p, i) => [p[0] + (B[i][0] - p[0]) * a, p[1] + (B[i][1] - p[1]) * a]);
          if (a < 0.3) setPartAlpha(a0 * (1 - a / 0.3));
          else if (a < 0.7) setPartAlpha(0);
          else setPartAlpha((a - 0.7) / 0.3);
          if (a >= 0.5 && !swapped) { swapped = true; rebuildFor(n); }
          scene.requestRender();
        },
        finish: () => { if (anim.noop || anim.dead) return; anim.jump(); active = null; },
      });
      anim.jump = () => { if (anim.noop) return; if (!swapped || st.n !== n) { swapped = true; rebuildFor(n); } morphing = false; setPartAlpha(1); apply(); };
      return own(scene, anim);
    };
    NG.setR = (r) => { settle(); st.r = r; recompute(); apply(); return NG; };
    NG.toR = (r, to = {}) => {
      let r0 = st.r;
      const anim = new Anim({ runTime: to.runTime ?? 0.8 }, {
        begin: () => { settle(); r0 = st.r; active = anim; },
        update: (a) => { if (anim.dead) return; st.r = r0 + (r - r0) * a; recompute(); apply(); },
        finish: () => { if (anim.dead) return; anim.jump(); active = null; },
      });
      anim.jump = () => { st.r = r; recompute(); morphing = false; setPartAlpha(1); apply(); };
      return own(scene, anim);
    };
    NG.set = (so = {}) => {
      if (so.color !== undefined) { st.color = so.color; outline.set({ stroke: so.color }); }
      if (so.width !== undefined) { st.width = so.width; outline.set({ width: so.width }); }
      if (so.fillOpacity !== undefined) st.fillOpacity = so.fillOpacity;
      if (so.fill !== undefined) st.fill = so.fill;
      if (so.fill !== undefined || so.fillOpacity !== undefined) {
        outline.set({ fill: st.fill && !st.slices ? st.fill : 'none', fillOpacity: st.fillOpacity });
        for (const [k, m] of keys) if (k.startsWith('slice:')) m.set({ fill: sliceFill(), stroke: sliceFill(), fillOpacity: st.fillOpacity });
      }
      if (so.opacity !== undefined) {
        opacity = so.opacity;
        for (const m of [outline, circle, center]) if (m) m.set({ opacity });
        setPartAlpha(partAlpha);
      }
      scene.requestRender();
      return NG;
    };
    NG.flash = (key = 'outline') => own(scene, Indicate(NG.part(key), { scale: 1.15 }));
    NG.pull = (d, po = {}) => own(scene, new Anim({ runTime: po.runTime ?? 1.0, rateFunc: E.rate.thereAndBack }, {
      update: (a) => { pullD = d * a; apply(); },
      finish: () => { pullD = 0; apply(); },
    }));
    return NG;
  };

  // ------------------------------------------------------------ CH14.slider
  CH14.slider = (scene, o = {}) => {
    if (!o.id) throw new Error('CH14.slider: give an id');
    const values = (o.values || []).slice();
    if (values.length < 2) throw new Error('CH14.slider: give at least two values');
    for (let i = 1; i < values.length; i++) if (!(values[i] > values[i - 1])) throw new Error('CH14.slider: values must increase');
    if (o.log && values[0] <= 0) throw new Error('CH14.slider: log spacing needs positive values');
    const st = Object.assign({ name: 'n', fmt: (v) => String(v), log: false, arrows: false, place: 'bottom', color: WHITE, label: 'Slide to choose n', insets: null }, o);
    const k = ui(scene), narrow = scene.size.w < 700, A = area(scene, st.insets);
    const count = values.length;
    const indexOf = (v) => { let best = 0; for (let i = 1; i < count; i++) if (Math.abs(values[i] - v) < Math.abs(values[best] - v)) best = i; return best; };
    let cur = indexOf(st.start ?? values[0]);

    // layout (px)
    const width = Math.max(120, Math.min(o.width != null ? o.width * k : 560 * k, A.w - 16));
    const x0 = Math.round(A.cx - width / 2), x1 = x0 + width;
    const nameTexS = tintTex(String(st.name));
    const nameSize = 19, labSize = narrow ? 12 : 13;
    const nameW = st.name ? measureTex(nameTexS, nameSize * k).w : 0;
    const bw = 30 * k, bh = 28 * k, d = 5 * k, gap = 10 * k;
    const H = Math.round(Math.max(44 * k, st.arrows ? bh + d + 8 * k : 0));
    const y0 = st.place === 'top' ? Math.round(A.top + 6 * k) : Math.round(A.bottom - 6 * k - H);
    const ty = y0 + Math.round(14 * k);
    let xx = x0;
    const nameX = xx; if (st.name) xx += nameW + gap;
    const leftBtn = st.arrows ? [xx, ty - bh / 2, bw, bh] : null; if (st.arrows) xx += bw + gap;
    const rightBtn = st.arrows ? [x1 - bw, ty - bh / 2, bw, bh] : null;
    const xEnd = st.arrows ? x1 - bw - gap : x1;
    const texts = values.map((v) => { const s = st.fmt(v); return NUMLIKE.test(String(s)) ? numTex(s) : String(s); });
    const labW = texts.map((t) => measureTex(t, labSize * k).w);
    const padL = Math.max(10 * k, labW[0] / 2 + 2), padR = Math.max(10 * k, labW[count - 1] / 2 + 2);
    const tx0 = xx + padL, tx1 = Math.max(tx0 + 40, xEnd - padR);
    const frac = (i) => (st.log ? (Math.log(values[i]) - Math.log(values[0])) / (Math.log(values[count - 1]) - Math.log(values[0])) : i / (count - 1));
    const xs = values.map((_, i) => tx0 + (tx1 - tx0) * frac(i));
    // labels: every stop, or every other (narrow, more than 12), or sparser until they do not touch; first and last always
    const shownLabels = (() => {
      const minGap = 6 * k;
      const fits = (ids) => ids.every((id, j) => j === 0 || xs[id] - labW[id] / 2 - (xs[ids[j - 1]] + labW[ids[j - 1]] / 2) >= minGap);
      for (let step = narrow && count > 12 ? 2 : 1; step < count; step++) {
        const ids = [];
        for (let i = 0; i < count; i += step) ids.push(i);
        if (ids[ids.length - 1] !== count - 1) ids.push(count - 1);
        while (ids.length > 2 && !fits(ids.slice(-2))) ids.splice(ids.length - 2, 1);
        if (fits(ids)) return new Set(ids);
      }
      return new Set([0, count - 1]);
    })();

    // the parts
    const track = new PathMob([[tx0, ty], [tx1, ty]], { space: 'hud', stroke: GRAY, width: 2, z: 54 });
    const ticks = xs.map((x) => new PathMob([[x, ty - 5 * k], [x, ty + 5 * k]], { space: 'hud', stroke: GRAY, width: 1.5, z: 54 }));
    const labels = xs.map((x, i) => (shownLabels.has(i) ? new Label(texts[i], { space: 'hud', at: [x, ty + 19 * k], size: labSize, color: GRAY, z: 55 }) : null));
    const nameLab = st.name ? new Label(nameTexS, { space: 'hud', at: [nameX, ty], align: 'left', size: nameSize, color: WHITE, z: 55 }) : null;
    const ring = new Dot([xs[cur], ty], { r: 15, space: 'hud', style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z: 56 });
    const handle = new Dot([xs[cur], ty], { r: 9, space: 'hud', style: { fill: st.color, stroke: '#000000', width: 2 }, z: 57 });
    handle.attrs = { 'data-handle': o.id };
    // one hit group: the track (role slider) holding a hit area per stop
    const HitG = class extends E.Mob {
      constructor() { super({ space: 'hud', z: 60 }); }
      createEl() {
        const g = E.svgEl('g', { 'data-slider': o.id, role: 'slider', tabindex: 0, 'aria-label': st.label, 'aria-valuemin': values[0], 'aria-valuemax': values[count - 1] });
        g.style.cursor = 'pointer';
        g.style.outline = 'none';
        this.bg = E.svgEl('rect', { fill: '#000000', 'fill-opacity': 0 });
        g.appendChild(this.bg);
        this.stops = values.map((v, i) => {
          const r = E.svgEl('rect', { fill: '#000000', 'fill-opacity': 0, 'data-stop': v, role: 'button', tabindex: -1, 'aria-label': `${st.name} = ${st.fmt(v)}` });
          g.appendChild(r);
          return r;
        });
        return g;
      }
      draw() {
        const top = ty - 18 * k, h = 42 * k;
        const set = (el, x, w) => { el.setAttribute('x', x.toFixed(2)); el.setAttribute('y', top.toFixed(2)); el.setAttribute('width', Math.max(0, w).toFixed(2)); el.setAttribute('height', h.toFixed(2)); };
        set(this.bg, tx0 - padL, tx1 - tx0 + padL + padR);
        this.stops.forEach((el, i) => {
          const a = i === 0 ? tx0 - padL : (xs[i - 1] + xs[i]) / 2, b = i === count - 1 ? tx1 + padR : (xs[i] + xs[i + 1]) / 2;
          set(el, a, b - a);
        });
        const pe = locked ? 'none' : 'all';
        this.el.setAttribute('pointer-events', pe);
        for (const el of [this.bg, ...this.stops]) el.setAttribute('pointer-events', pe);
        this.el.setAttribute('opacity', 1);
      }
    };
    const hit = new HitG();
    // arrow keys (the shared key look: a frame on a base; the face drops on press and springs back in 80 ms)
    const arrows = [];
    if (st.arrows) {
      for (const [dir, r] of [[-1, leftBtn], [1, rightBtn]]) {
        const [bx, by, w, h] = r;
        const frame = W.rectMob([bx, by, w, h], { z: 58, fill: '#000000', stroke: GRAY, width: 1.5, hit: 'all',
          attrs: { 'data-step': String(dir), role: 'button', tabindex: 0, 'aria-label': dir < 0 ? `Previous value of ${st.name}` : `Next value of ${st.name}` } });
        frame.style.fillOpacity = 1;
        const base = new PathMob([[bx, by + h], [bx, by + h + d], [bx + w, by + h + d], [bx + w, by + h]], { space: 'hud', stroke: GRAY, width: 1.5, join: 'miter', cap: 'butt', z: 57 });
        const cx = bx + w / 2, cy = by + h / 2, s = 6 * k;
        const tri = new PathMob(dir < 0 ? [[cx + s * 0.6, cy - s], [cx - s * 0.8, cy], [cx + s * 0.6, cy + s]] : [[cx - s * 0.6, cy - s], [cx + s * 0.8, cy], [cx - s * 0.6, cy + s]],
          { space: 'hud', closed: true, stroke: 'none', width: 0, z: 59, style: { fill: WHITE, fillOpacity: 1 } });
        arrows.push({ dir, frame, base, tri });
      }
    }
    const mobs = uniq([track, ...ticks, ...labels, nameLab, ring, handle, hit, ...arrows.flatMap((a) => [a.base, a.frame, a.tri])]);

    // state
    let locked = false, dragging = false, dragX = null, lastFired = cur;
    const visited = new Set([values[cur]]);
    const onFns = [], relFns = [];
    const fire = (i) => { lastFired = i; visited.add(values[i]); for (const f of onFns) f({ value: values[i], index: i }); };
    const release = (i) => { for (const f of relFns) f({ value: values[i], index: i }); };
    const nearest = (x) => { let best = 0; for (let i = 1; i < count; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[best] - x)) best = i; return best; };
    const paint = () => {
      const x = dragging && dragX != null ? dragX : xs[cur];
      handle.p = [x, ty]; ring.p = [x, ty];
      handle.style.fill = locked ? GRAY : st.color;
      const shownI = dragging && dragX != null ? nearest(dragX) : cur;
      labels.forEach((l, i) => { if (l) l.color = i === shownI ? WHITE : GRAY; });
      for (const a of arrows) {
        const end = a.dir < 0 ? cur === 0 : cur === count - 1;
        a.tri.style.fill = locked || end ? GRAY : WHITE;
        if (a.frame.el) a.frame.el.style.cursor = locked || end ? '' : 'pointer';
      }
      if (hit.el) {
        hit.el.setAttribute('aria-valuenow', values[shownI]);
        hit.el.setAttribute('aria-valuetext', `${st.name} = ${st.fmt(values[shownI])}`);
      }
      scene.requestRender();
    };
    const go = (i, { silent = false, rel = false } = {}) => {
      i = Math.max(0, Math.min(count - 1, i));
      const changed = i !== cur;
      cur = i;
      paint();
      if (!silent && changed && i !== lastFired) fire(i);
      if (!silent && changed) lastFired = i;
      if (!silent && rel) release(i);
    };

    // input
    const localX = (e) => e.clientX - scene.svg.getBoundingClientRect().left;
    const dragTo = (x) => {
      dragX = Math.max(tx0, Math.min(tx1, x));
      const i = nearest(dragX);
      if (i !== lastFired) fire(i);
      paint();
    };
    const wire = () => {
      if (wire.done || !hit.el) return;
      wire.done = true;
      W.draggable(hit.el, {
        start: () => { if (locked) return; dragging = true; },
        move: (e) => { if (locked || !dragging) return; dragTo(localX(e)); },
        end: () => {
          if (!dragging) return;
          dragging = false;
          const i = dragX == null ? cur : nearest(dragX);
          dragX = null;
          cur = i; lastFired = i;
          paint();
          release(i);
        },
      });
      hit.el.addEventListener('keydown', (e) => {
        if (locked) return;
        let i = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i = cur + 1;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i = cur - 1;
        else if (e.key === 'Home') i = 0;
        else if (e.key === 'End') i = count - 1;
        if (i === null) return;
        e.preventDefault(); e.stopPropagation();
        if (i >= 0 && i < count && i !== cur) go(i, { rel: true });
      });
      hit.el.addEventListener('focus', () => { ring.set({ opacity: locked ? 0 : 1 }); });
      hit.el.addEventListener('blur', () => { ring.set({ opacity: 0 }); });
      for (const a of arrows) {
        const el = a.frame.el, parts = () => [a.frame.el, a.tri.el];
        let held = false;
        const press = () => { if (locked || !root.KEY) return; held = true; KEY.down(parts(), d); };
        const up = () => { if (!held) return; held = false; KEY.up(parts()); };
        el.addEventListener('pointerdown', (e) => { if (e.button === undefined || e.button === 0) press(); });
        for (const t of ['pointerup', 'pointercancel', 'blur']) root.addEventListener(t, up);
        el.addEventListener('click', () => { if (!locked) go(cur + a.dir, { rel: true }); });
        el.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault(); e.stopPropagation();
          if (!e.repeat) press();
          if (!locked) go(cur + a.dir, { rel: true });
        });
        el.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') up(); });
      }
    };

    const SL = { id: o.id, values: values.slice() };
    Object.defineProperty(SL, 'mobs', { get: () => mobs.slice() });
    SL.value = () => values[cur];
    SL.index = () => cur;
    SL.draft = () => (dragging && dragX != null ? values[nearest(dragX)] : values[cur]);
    SL.setDraft = (v) => { const i = indexOf(v); dragging = false; dragX = null; cur = i; lastFired = i; visited.add(values[i]); paint(); return SL; };
    SL.on = (fn) => { onFns.push(fn); return SL; };
    SL.onRelease = (fn) => { relFns.push(fn); return SL; };
    SL.visited = () => new Set(visited);
    SL.lock = () => {
      locked = true; dragging = false; dragX = null;
      if (hit.el) hit.el.setAttribute('tabindex', -1);
      for (const a of arrows) { a.frame.set({ hit: false }); if (a.frame.el) a.frame.el.setAttribute('tabindex', -1); }
      ring.set({ opacity: 0 });
      paint();
      return SL;
    };
    SL.locked = () => locked;
    SL.x = (v) => xs[indexOf(v)];
    SL.show = (so = {}) => own(scene, AnimGroup([
      new Anim({ runTime: 0 }, { begin: () => { for (const m of mobs) if (!m.scene) { if (m !== track && m !== hit) m.style.opacity = 0; scene.add(m); } wire(); paint(); } }),
      Create(track, { runTime: so.runTime ?? 0.5 }),
      ...mobs.filter((m) => m !== track && m !== hit).map((m) => FadeIn(m, { runTime: so.runTime ?? 0.5, to: m === ring ? 0 : 1 })),
      new Anim({ runTime: 0 }, { begin: () => { hit.style.opacity = 1; } }),
    ]));
    SL.hide = (ho = {}) => fadeAll(scene, mobs.filter(onStage), ho.runTime ?? 0.5);
    SL.inset = () => {
      const e = st.insets || {};
      return st.place === 'top' ? { top: Math.ceil((e.top || 0) + H + 12 * k) } : { bottom: Math.ceil((e.bottom || 0) + H + 12 * k) };
    };
    SL.rect = () => [x0, y0, width, H];
    paint();
    return SL;
  };

  // ------------------------------------------------------------ CH14.table
  CH14.table = (scene, o = {}) => {
    const cols0 = (o.cols || []).map((c) => Object.assign({ fmt: defaultFmt, color: WHITE, align: 'right', head: '' }, c));
    if (!cols0.length) throw new Error('CH14.table: give cols');
    const k = ui(scene), narrow = scene.size.w < 700;
    const place = ['right', 'left', 'top', 'bottom'].includes(o.place) ? o.place : narrow ? 'top' : 'right';
    const cols = narrow && Array.isArray(o.narrowCols) ? cols0.filter((c) => o.narrowCols.includes(c.id)) : cols0;
    const size = (o.size ?? (narrow ? 14 : 17)) * k;
    const maxRows = o.maxRows ?? 8;
    const reserve = Math.min(maxRows, o.reserve ?? maxRows);
    const A = area(scene, o.insets), m = 12 * k;
    addStyle();

    const el = document.createElement('div');
    el.className = 'ch14-hud ch14-table';
    el.style.cssText = `font-size:${size.toFixed(2)}px;line-height:1.3;` + (o.width != null ? `width:${(o.width * k).toFixed(1)}px;` : '');
    el.innerHTML = (o.title ? `<div class="ch14-title">${hudHTML(o.title)}</div>` : '') +
      `<table><thead><tr>${cols.map((c) => `<th data-col="${esc(c.id)}" style="color:${c.color};text-align:${c.align}">${hudHTML(c.head)}</th>`).join('')}</tr></thead><tbody></tbody><tfoot></tfoot></table>`;
    const tbody = el.querySelector('tbody'), tfoot = el.querySelector('tfoot');
    const data = [];             // every row given, in order
    const trs = [];              // the <tr> of each row (null once dropped)
    const hls = [];              // { i, color, a, box }
    const notes = [];            // { i, box }
    const rowHTML = (vals) => cols.map((c) => `<td data-col="${esc(c.id)}" style="color:${c.color};text-align:${c.align}">${vals[c.id] == null ? '' : valueHTML(c.fmt(vals[c.id]))}</td>`).join('');
    const makeTr = (vals, i) => { const tr = document.createElement('tr'); tr.dataset.row = i; tr.innerHTML = rowHTML(vals); return tr; };
    // keep at most maxRows rows in the table: the oldest go
    const trim = () => {
      let live = trs.filter(Boolean).length;
      for (let i = 0; i < trs.length && live > maxRows; i++) if (trs[i]) { trs[i].remove(); trs[i] = null; live--; }
    };
    // notes and highlight frames follow their rows (placed every frame, in px inside the table block)
    const place2 = () => {
      const tb = el.querySelector('table');
      if (!tb) return;
      const ox = tb.offsetLeft, oy = tb.offsetTop;
      let noteW = 0;
      for (const n of notes) {
        const a = trs[n.i], b = trs[n.i + 1];
        if (!a) { n.box.style.display = 'none'; continue; }
        n.box.style.display = '';
        const y = b ? (a.offsetTop + a.offsetHeight + b.offsetTop) / 2 : a.offsetTop + a.offsetHeight;
        n.box.style.left = (ox + tb.offsetWidth + 6 * k).toFixed(1) + 'px';
        n.box.style.top = (oy + y - n.box.offsetHeight / 2).toFixed(1) + 'px';
        noteW = Math.max(noteW, n.box.offsetWidth + 8 * k);
      }
      el.style.paddingRight = noteW ? noteW.toFixed(1) + 'px' : '';
      for (const h of hls) {
        const tr = trs[h.i];
        if (!tr) { h.box.style.display = 'none'; continue; }
        h.box.style.display = '';
        const pad = 3 * k;
        h.box.style.left = (ox - pad).toFixed(1) + 'px';
        h.box.style.top = (oy + tr.offsetTop - pad).toFixed(1) + 'px';
        h.box.style.width = (tb.offsetWidth + 2 * pad).toFixed(1) + 'px';
        h.box.style.height = (tr.offsetHeight + 2 * pad).toFixed(1) + 'px';
        h.box.style.opacity = h.a;
      }
    };
    const anchor = place === 'right' ? 'right' : place === 'left' ? 'left' : 'center';
    const ax = place === 'right' ? A.right - m : place === 'left' ? A.left + m : (narrow ? scene.size.w / 2 : A.cx);
    // the block's height with `reserve` rows (for the inset), measured once
    const dims = (() => {
      const probe = el.cloneNode(true);
      const pb = probe.querySelector('tbody');
      const sample = {};
      for (const c of cols) sample[c.id] = '8.8888';
      for (let i = 0; i < Math.max(1, reserve); i++) pb.appendChild(makeTr(sample, i));
      probe.style.visibility = 'hidden';
      (scene.labels || document.body).appendChild(probe);
      const r = { w: Math.ceil(probe.offsetWidth), h: Math.ceil(probe.offsetHeight) };
      probe.remove();
      return r;
    })();
    const y = place === 'bottom' ? Math.round(A.bottom - m / 2 - dims.h) : place === 'top' ? Math.round(A.top + m / 2) : Math.round(A.top + m);
    const box = new (cls().HudBox)(el, { x: ax, y, anchor, z: 60, onDraw: place2 });
    const ensure = () => { if (!box.scene) { box.style.opacity = 1; scene.add(box); } };

    const TB = { el, place };
    Object.defineProperty(TB, 'mobs', { get: () => [box] });
    TB.show = (so = {}) => own(scene, FadeIn(box, { runTime: so.runTime ?? 0.5, shift: [0, 6 * k] }));
    TB.addRow = (vals, ao = {}) => {
      const i = data.length;
      data.push(Object.assign({}, vals));
      const tr = makeTr(vals, i);
      trs.push(tr);
      const cells = () => [...tr.children];
      return own(scene, new Anim({ runTime: ao.runTime ?? 0.4 }, {
        begin: () => { ensure(); tbody.appendChild(tr); trim(); for (const td of cells()) { td.style.opacity = 0; } scene.requestRender(); },
        update: (a) => { for (const td of cells()) { td.style.opacity = a; td.style.transform = `translateY(${((1 - a) * -6 * k).toFixed(2)}px)`; } },
        finish: () => { if (!tr.parentNode && trs[i]) tbody.appendChild(tr); for (const td of cells()) { td.style.opacity = ''; td.style.transform = ''; } scene.requestRender(); },
      }));
    };
    TB.setRows = (rows) => {
      data.length = 0; trs.length = 0; tbody.innerHTML = '';
      for (const r of rows || []) { const i = data.length; data.push(Object.assign({}, r)); const tr = makeTr(r, i); trs.push(tr); tbody.appendChild(tr); }
      trim();
      ensure();
      scene.requestRender();
      return TB;
    };
    TB.rows = () => data.map((r) => Object.assign({}, r));
    TB.highlight = (i, ho = {}) => {
      const color = ho.color || TRUTH;
      const h = { i, a: 0, box: document.createElement('div') };
      h.box.className = 'ch14-hl';
      h.box.style.borderColor = color;
      h.box.dataset.hl = i;
      return own(scene, new Anim({ runTime: ho.runTime ?? 0.6 }, {
        begin: () => { ensure(); el.appendChild(h.box); hls.push(h); scene.requestRender(); },
        update: (a) => { h.a = a; scene.requestRender(); },
        finish: () => { h.a = 1; scene.requestRender(); },
      }));
    };
    TB.note = (i, tex, no = {}) => {
      const n = { i, box: document.createElement('div') };
      n.box.className = 'ch14-note';
      n.box.style.color = no.color || WHITE;
      n.box.style.fontSize = '0.8em';
      n.box.dataset.note = i;
      n.box.innerHTML = valueHTML(tex);
      return own(scene, new Anim({ runTime: no.runTime ?? 0.5 }, {
        begin: () => { ensure(); n.box.style.opacity = 0; el.appendChild(n.box); notes.push(n); scene.requestRender(); },
        update: (a) => { n.box.style.opacity = a; },
        finish: () => { n.box.style.opacity = ''; scene.requestRender(); },
      }));
    };
    TB.limitLine = (colId, tex, lo = {}) => {
      const j = cols.findIndex((c) => c.id === colId);
      if (j < 0) throw new Error(`CH14.table: no column "${colId}"`);
      const rule = document.createElement('tr'), lab = document.createElement('tr');
      rule.innerHTML = (j ? `<td colspan="${j}"></td>` : '') + `<td class="ch14-rule" data-col="${esc(colId)}"></td>` + (cols.length - j - 1 ? `<td colspan="${cols.length - j - 1}"></td>` : '');
      lab.innerHTML = `<td class="ch14-limit" colspan="${j + 1}" style="color:${lo.color || WHITE}">${valueHTML(tex)}</td>` + (cols.length - j - 1 ? `<td colspan="${cols.length - j - 1}"></td>` : '');
      rule.dataset.limit = colId;
      return own(scene, new Anim({ runTime: lo.runTime ?? 0.6 }, {
        begin: () => { ensure(); tfoot.appendChild(rule); tfoot.appendChild(lab); rule.style.opacity = 0; lab.style.opacity = 0; scene.requestRender(); },
        update: (a) => { rule.style.opacity = a; lab.style.opacity = E.clamp01(2 * a - 1); },
        finish: () => { rule.style.opacity = ''; lab.style.opacity = ''; scene.requestRender(); },
      }));
    };
    TB.hide = (ho = {}) => fadeAll(scene, [box].filter(onStage), ho.runTime ?? 0.5);
    TB.rect = () => {
      const w = box.scene ? el.offsetWidth : dims.w, h = Math.max(box.scene ? el.offsetHeight : 0, dims.h);
      const x = anchor === 'right' ? ax - w : anchor === 'center' ? ax - w / 2 : ax;
      return [x, y, w, h];
    };
    TB.inset = () => {
      const e = o.insets || {}, [, , w, h] = TB.rect();
      if (place === 'right') return { right: Math.ceil((e.right || 0) + w + 2 * m) };
      if (place === 'left') return { left: Math.ceil((e.left || 0) + w + 2 * m) };
      if (place === 'top') return { top: Math.ceil((e.top || 0) + h + 1.5 * m) };
      return { bottom: Math.ceil((e.bottom || 0) + h + 1.5 * m) };
    };
    return TB;
  };

  // ------------------------------------------------------------ CH14.turtle
  CH14.turtle = (scene, o = {}) => {
    const st = Object.assign({ at: [0, 0], heading: 0, size: 1, color: WHITE, gray: false, pen: PINK, penWidth: 3, unit: 0.45, turnArcs: true, z: 10 }, o);
    const color = st.gray ? GRAY : st.color;
    const penOn = !st.gray && !!st.pen;
    const body = new (cls().TurtleBody)({ at: st.at, heading: st.heading, size: st.size, pen: penOn ? st.pen : null, z: st.z + 2, style: { stroke: color, width: 2 } });
    const trail = new PathMob([st.at.slice()], { stroke: st.pen || PINK, width: st.penWidth, z: st.z, join: 'round' });
    let pts = [st.at.slice()];
    const arcs = [];
    const dirOf = (h) => [CH14.cosDeg(h), CH14.sinDeg(h)];
    const sync = () => { trail.pts = pts.map((p) => p.slice()); scene.requestRender(); };
    // a lavender mark for a turn at `at`, from straight ahead (h0) to the new heading (live while turning)
    const turnArc = (at, h0, hNow) => {
      const a = at.slice();
      return AN.arc(scene, a, [a[0] + Math.cos(h0 * RAD), a[1] + Math.sin(h0 * RAD)], () => { const h = hNow(); return [a[0] + Math.cos(h * RAD), a[1] + Math.sin(h * RAD)]; },
        { rpx: 18, color: LAVENDER, width: 2, right: false, z: st.z + 1 });
    };
    const TU = { body };
    Object.defineProperty(TU, 'mobs', { get: () => [trail, ...arcs, body] });
    TU.pos = () => body.at.slice();
    TU.heading = () => body.heading;
    TU.trail = () => trail;
    TU.trailPts = () => pts.map((p) => p.slice());
    // a turn mark at every corner of the trail and one at its end, built afresh (the old marks go)
    const buildMarks = () => {
      for (const a of arcs) if (a.scene) a.scene.remove(a);
      arcs.length = 0;
      if (!st.turnArcs || pts.length < 2) return [];
      const hd = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
      const corner = (v, h0, h1) => {
        const gap = Math.abs(((h1 - h0) % 360 + 540) % 360 - 180);
        if (gap < 1e-6) return;
        const arc = turnArc(v, h0, () => h1);
        arcs.push(arc); scene.add(arc);
      };
      for (let i = 1; i < pts.length - 1; i++) corner(pts[i], hd(pts[i - 1], pts[i]), hd(pts[i], pts[i + 1]));
      const n = pts.length, heading = body.heading;
      corner(pts[n - 1], hd(pts[n - 2], pts[n - 1]), heading);
      return arcs.slice();
    };
    TU.show = (so = {}) => {
      const rt = so.runTime ?? 1;
      // place() before show() leaves the marks unbuilt (the body was off the stage): build them once the body is on and fade them in
      let fade = null;
      const marks = new Anim({ runTime: rt, rateFunc: E.rate.linear }, {
        begin: () => {
          if (arcs.length || pts.length < 2 || !st.turnArcs) return;
          const ms = buildMarks();
          if (!ms.length) return;
          fade = FadeIn(ms, { runTime: rt });
          fade.begin(scene);
        },
        update: (a) => { if (fade) fade.update(a); },
        finish: () => { if (fade) fade.finish(); },
      });
      return own(scene, AnimGroup([
        Create(body, { runTime: rt }),
        ...(pts.length > 1 && !trail.scene ? [Create(trail, { runTime: rt })] : []),
        marks,
      ]));
    };
    TU.hide = (ho = {}) => fadeAll(scene, TU.mobs.flatMap((m) => (m.parts ? [m, m.parts.wedge, m.parts.label] : [m])).filter(onStage), ho.runTime ?? 0.5);
    TU.forward = (cm, fo = {}) => {
      const speed = fo.speed ?? 6, d = cm * st.unit;
      let p0 = null, p1 = null, slot = -1;
      return own(scene, new Anim({ runTime: Math.max(0.05, Math.abs(d) / speed), rateFunc: E.rate.linear }, {
        begin: () => {
          p0 = body.at.slice();
          const u = dirOf(body.heading);
          p1 = [p0[0] + d * u[0], p0[1] + d * u[1]];
          if (penOn) {
            if (!trail.scene) scene.add(trail);
            pts.push(p0.slice()); slot = pts.length - 1;
          }
        },
        update: (a) => {
          const p = [p0[0] + (p1[0] - p0[0]) * a, p0[1] + (p1[1] - p0[1]) * a];
          body.at = p;
          if (slot >= 0) { pts[slot] = p.slice(); sync(); }
          scene.requestRender();
        },
        finish: () => { body.at = p1.slice(); if (slot >= 0) { pts[slot] = p1.slice(); sync(); } },
      }));
    };
    const turn = (deg, to = {}) => {
      let h0 = 0, hArc = 0, arc = null;
      return own(scene, new Anim({ runTime: to.runTime ?? 0.4 }, {
        begin: () => {
          h0 = hArc = body.heading;
          if (st.turnArcs && Math.abs(deg) > 1e-9 && Math.abs(deg) < 360 - 1e-9 && body.scene) {
            arc = turnArc(body.at, h0, () => hArc);   // the mark keeps this turn's own end, whatever the turtle does next
            arcs.push(arc);
            scene.add(arc);
          }
        },
        update: (a) => { body.heading = hArc = h0 + deg * a; scene.requestRender(); },
        finish: () => { body.heading = hArc = h0 + deg; },
      }));
    };
    TU.left = (deg, to) => turn(deg, to);
    TU.right = (deg, to) => turn(-deg, to);
    TU.spin = (so = {}) => {
      let h0 = 0;
      return own(scene, new Anim({ runTime: so.runTime ?? 0.8 }, {
        begin: () => { h0 = body.heading; },
        update: (a) => { body.heading = h0 + 360 * a; scene.requestRender(); },
        finish: () => { body.heading = h0; },
      }));
    };
    TU.run = (program, ro = {}) => {
      const reps = Math.max(1, ro.repeat ?? 1), steps = [];
      for (let r = 0; r < reps; r++) {
        for (const [cmd, v] of program) {
          if (cmd === 'fd' || cmd === 'forward') steps.push(TU.forward(v, ro));
          else if (cmd === 'bk' || cmd === 'back') steps.push(TU.forward(-v, ro));
          else if (cmd === 'rt' || cmd === 'right') steps.push(TU.right(v, ro.turn));
          else if (cmd === 'lt' || cmd === 'left') steps.push(TU.left(v, ro.turn));
          else throw new Error(`CH14.turtle: unknown step "${cmd}"`);
        }
      }
      return own(scene, Succession(steps));
    };
    // instant: the turtle at `at` facing `heading`, its trail through trailPts, and a turn mark at every corner
    TU.place = (at, heading, trailPts = []) => {
      for (const a of arcs) if (a.scene) a.scene.remove(a);
      arcs.length = 0;
      body.at = at.slice(); body.heading = heading;
      pts = trailPts.length ? trailPts.map((p) => p.slice()) : [at.slice()];
      sync();
      if (penOn && pts.length > 1 && body.scene && !trail.scene) scene.add(trail);
      if (body.scene) buildMarks();   // off the stage, show() builds them
      scene.requestRender();
      return TU;
    };
    TU.region = (pad = 0.6) => {
      const all = [...pts, body.at], s = 0.8 * st.size;
      const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
      return [Math.min(...xs) - s - pad, Math.min(...ys) - s - pad, Math.max(...xs) + s + pad, Math.max(...ys) + s + pad];
    };
    return TU;
  };

  root.CH14 = CH14;
})(typeof window !== 'undefined' ? window : globalThis);
