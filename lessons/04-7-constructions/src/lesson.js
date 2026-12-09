// "Constructions": the opening quote, then 41 beats, written for someone meeting the topic for the first time: every tool
// and figure is on screen before it is named or asked about, one idea per beat, a reason after each step.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (tools) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors (one per quantity): construction arcs and circles gray 1.5 px; tools white line art, the compass's opening glowing
// in the color of the length it holds. Segment copy: AB and CD gold. Angle copy: the four radii (AD, AE, BF, BG) gold, the
// chords DE and FG pink, ∠A and ∠B teal. Triangle copy: AB/DE gold, AC/DF pink, BC/EF violet. Difference: AR gold, CO
// pink, the result XZ blue. PUMA: PU gold, UM pink, MA violet, AP lavender. The learner's guess yellow, the truth blue;
// green and red only mean right and wrong. Captions take the colors of what they name (tint), never more than three.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, TransformMatchingTex } = E;
  const FIG = root.FIG;
  const K = {
    text: '#ffffff', muted: '#888888', teal: '#5cd0b3', pink: '#ee8fc6', gold: '#f0ac5f', lav: '#c08ce8', violet: '#8c93f5',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (...ms) => ms.flat(Infinity).filter((m) => m && m.scene);
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const sw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const LBL = (ctx) => (ctx.narrow ? 17 : 19);
  const tri = (ctx, verts, o = {}) => CH4.poly(ctx.scene, verts, Object.assign({ width: sw(ctx), labelSize: LBL(ctx), z: 10 }, o));
  const later = (ctx, fn) => { try { fn(); } catch (e) { /* the learner has moved on */ } };
  const pt = (p) => (typeof p === 'function' ? p() : p);

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of ctx.scene.mobs.slice()) ctx.scene.remove(m);
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of list) if (m.scene) m.scene.remove(m);
  }
  const fadeAnim = (mobs, runTime = 0.5) => { const l = live(mobs); return l.length ? FadeOut(l, { runTime }) : E.Wait(0); };
  const drop = (mobs) => { for (const m of live(mobs)) m.scene.remove(m); };

  // ---------------------------------------------------------------- caption colors
  // The tints in force are exactly those of the last call: every pattern used before and not listed now is removed.
  const USED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...USED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    for (const p of keep) USED.add(p);
    ctx.tint([...rm, ...list]);
  }
  const segs = (ids, c) => ids.map((id) => [id, c]);
  const angs = (ids, c) => ids.flatMap((id) => [[`∠${id}`, c], [`∡${id}`, c], [`\\angle ${id}`, c, 'tex'], [`\\measuredangle ${id}`, c, 'tex']]);

  // ---------------------------------------------------------------- the camera
  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus px margins for labels
  // (lp, rp, tp, bp), so the labels always have room whatever the zoom. `ins` are extra insets (options, lines on top).
  function fitScale(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    return Math.max(4, Math.min((bw - lp - rp) / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0), (o.maxS ?? 200) * ui));
  }
  function fitBox(ctx, o) {
    const ui = ctx.uiScale, s = fitScale(ctx, o);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    return [o.x0 - lp / s, o.y0 - bp / s, o.x1 + rp / s, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  const merge = (...ins) => { const o = {}; for (const x of ins) if (x) for (const k in x) o[k] = (o[k] || 0) + x[k]; return o; };
  const spec = (b, ins, pads = {}) => Object.assign({ x0: b[0], y0: b[1], x1: b[2], y1: b[3], lp: 20, rp: 20, tp: 20, bp: 20, ins }, pads);

  const topY = (ctx) => ctx.insets.top + Math.round(6 * ctx.uiScale);
  const topIns = (ctx, h) => ({ top: Math.ceil(h + 10 * ctx.uiScale) });
  // a block of centered lines at the top of the stage: items [{ text | tex, size, color, gap }] (plain text wraps)
  function topBlock(ctx, items, o = {}) {
    const ui = ctx.uiScale, width = Math.min(stageW(ctx), (o.maxW ?? 760) * ui);
    let y = topY(ctx) + (o.y ?? 0);
    const y0 = y;
    const mobs = items.map((it, k) => {
      if (k) y += (it.gap ?? 6) * ui;
      const m = it.tex ? W.measure(it.tex, { tex: true, size: it.size * ui }) : W.measure(it.text, { size: it.size * ui, width });
      const at = [centerX(ctx), y + m.h / 2];
      y += m.h;
      return it.tex ? new Label(it.tex, { space: 'hud', at, size: it.size, color: it.color || K.text, z: 30 })
        : T(it.text, at, { size: it.size, width, color: it.color || K.text });
    });
    return { mobs, h: y - y0 + (o.y ?? 0) };
  }
  // a label at a world point (or a function), pushed `px` along a heading (degrees, y up; a function heading is read live)
  const atHeading = (ctx, s, p, deg, px, o = {}) => {
    const k = px * ctx.uiScale;
    const m = new Label(s, Object.assign({ at: typeof p === 'function' ? p : p.slice(), size: LBL(ctx), color: K.text, z: 26 }, o));
    const put = () => { const d = pt(deg) * Math.PI / 180; m.dx = Math.cos(d) * k; m.dy = -Math.sin(d) * k; };
    put();
    if (typeof deg === 'function') m.addUpdater(put);
    return m;
  };
  // a word in gray at a world point
  const word = (ctx, s, p, deg, px, o = {}) => atHeading(ctx, `\\text{${s}}`, p, deg, px, Object.assign({ size: ctx.narrow ? 14 : 16, color: K.muted }, o));
  const pdot = (p, color = K.text, r = 4.5) => {
    const d = new Dot(pt(p), { r, z: 14, style: { fill: color, stroke: 'none', width: 0 } });
    if (typeof p === 'function') d.addUpdater((m) => { m.p = p(); });
    return d;
  };
  // a segment (points or functions, followed live)
  const seg = (ctx, p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], { stroke: o.color || K.text, width: (o.w ?? sw(ctx)) * ctx.uiScale, z: o.z ?? 9, cap: 'round' });
    if (o.dash) m.style.dash = o.dash.map((x) => x * ctx.uiScale).join(' ');
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  // a line with arrowheads at both ends
  const lineMobs = (ctx, p, q) => {
    const d = [q[0] - p[0], q[1] - p[1]];
    const o = { stroke: K.text, width: sw(ctx) * ctx.uiScale, z: 9 };
    return [seg(ctx, p, q), W.chevron(q, d, o), W.chevron(p, [-d[0], -d[1]], o)];
  };
  const drawLine = (ms, runTime = 0.9) => Succession([Create(ms[0], { runTime }), AnimGroup(ms.slice(1).map((m) => FadeIn(m, { runTime: 0.3 })))]);
  // a gray arc (center, radius, headings), live when any of them is a function
  const arcMob = (ctx, c, r, a0, a1, o = {}) => {
    const make = () => FIG.arcPts(pt(c), pt(r), pt(a0), pt(a1));
    const m = new PathMob(make(), { stroke: o.color || K.muted, width: (o.w ?? 1.5) * ctx.uiScale, z: o.z ?? 7, cap: 'round' });
    if ([c, r, a0, a1].some((x) => typeof x === 'function')) m.addUpdater((mm) => { mm.pts = make(); });
    return m;
  };
  // a light fill over a polygon (points or functions)
  const shade = (pts, color = K.text, op = 0.14) => {
    const m = new PathMob(pts.map(pt), { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: op, z: 4 });
    if (pts.some((p) => typeof p === 'function')) m.addUpdater((mm) => { mm.pts = pts.map(pt); });
    return m;
  };
  // an object's own Anim: begin / update(a) / finish, with `a` eased (quintic) unless `linear`
  const tweenAnim = (runTime, update, o = {}) => new E.Anim({ runTime, rateFunc: o.linear ? E.rate.linear : undefined }, {
    begin: () => { if (o.begin) o.begin(); }, update, finish: () => { update(1); if (o.finish) o.finish(); },
  });
  const compass = (ctx, o) => CH4.compass(ctx.scene, Object.assign({ leg: 3 }, o));
  // numbered lines in the middle of the stage (the takeaway)
  function numbered(ctx, lines, o = {}) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, (o.maxW ?? 760) * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 36) * ui, size = o.size || (n ? 15 : 19), lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = lines.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 12 : 16) * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    return lines.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
  }

  // ================================================================== the two tools (the hook)
  const TL = FIG.TOOLS;
  const tl = (ctx) => (ctx.narrow ? FIG.TOOLS_NARROW : TL);
  const TOOLS_SPEC = (ctx, ins) => spec(tl(ctx).box, ins);
  beat('tools', {
    learn: 'Euclid drew his figures with just two tools, and people still do: a straightedge for lines and a compass for circles.',
    teach: 'Look at the two tools',
    ask: 'What two tools did Euclid draw his figures with, and what does each draw?',
    answer: 'A straightedge, which draws lines, and a compass, which draws circles.',
  }, async (ctx) => {
    reset();
    tints(ctx, []);
    ctx.say();
    camNow(ctx, TOOLS_SPEC(ctx));
    const se = (S.se = CH4.straightedge(ctx.scene, { at: tl(ctx).edge.at, len: tl(ctx).edge.len, deg: 0 }));
    const c = tl(ctx).compass, cp = (S.cp = compass(ctx, { at: c.at, r: c.r, heading: c.heading, leg: c.leg }));
    S.toolNames = [word(ctx, 'straightedge', tl(ctx).edge.at, -90, 26), word(ctx, 'compass', [c.at[0] + c.r / 2, c.at[1]], -90, 26)];
    await ctx.play(LaggedStart([se.show(), cp.show()], { lagRatio: 0.6 }));
    await ctx.play(LaggedStart(S.toolNames.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  beat('straightedge', {
    learn: 'A straightedge is a ruler with no marks on it. It draws the line through two points, but it can\'t measure anything.',
    teach: 'Watch a line get drawn',
    ask: 'What can a straightedge do, and what can\'t it do?',
    answer: 'It draws the line through two points; with no marks on it, it cannot measure a length.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.toolNames, 0.4);
    S.toolNames = null;
    const [p, q] = tl(ctx).two;
    S.two = [pdot(p), pdot(q)];
    await ctx.play(LaggedStart(S.two.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.5 }));
    const l = S.se.draw(p, q, { extend: 1.2, runTime: 1.2 });
    S.line = l.mob;
    await ctx.play(l.anim);
  });

  beat('compass', {
    learn: 'A compass has a metal point and a pencil. Fix the point and swing the pencil around: it stays the same distance away, drawing a circle.',
    teach: 'Watch the compass draw a circle',
    ask: 'How does a compass draw a circle?',
    answer: 'The metal point stays fixed while the pencil swings around it; the pencil stays the same distance from the point, so it traces a circle.',
  }, async (ctx) => {
    ctx.say();
    const c = tl(ctx).compass;
    S.parts = [word(ctx, 'metal point', c.at, -90, 22), word(ctx, 'pencil', [c.at[0] + c.r, c.at[1]], 0, 40)];
    await ctx.play(LaggedStart(S.parts.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([Indicate(S.parts[0], { scale: 1.2 })]));
    const k = S.cp.circle({ runTime: 2 });
    S.circle = k.mob;
    await ctx.play(k.anim);
  });

  beat('circle-def', {
    learn: 'A *circle* is made of all the points in a plane that lie one fixed distance from one fixed point: its *center*. That distance is its *radius*.',
    teach: 'Read the definition of a circle',
    ask: 'What is a circle? What are its center and its radius?',
    answer: 'All the points in a plane at one fixed distance from one fixed point; the point is the center, the distance is the radius.',
  }, async (ctx) => {
    ctx.say();
    const c = tl(ctx).compass.at, r = tl(ctx).compass.r;
    await ctx.play(AnimGroup([S.cp.hide(), fadeAnim([S.parts, S.line, S.two], 0.5)]));
    drop([S.parts, S.line, S.two]);
    S.parts = S.line = S.two = null;
    const st = (S.rad = { h: 30 });
    S.center = pdot(c);
    S.radius = seg(ctx, c, () => FIG.polar(c, r, st.h));
    S.radName = atHeading(ctx, '\\text{radius}', () => FIG.polar(c, r / 2, st.h), () => st.h + 90, 16, { size: ctx.narrow ? 14 : 16 });
    S.cName = word(ctx, 'center', c, -90, 20, { color: K.text });
    await ctx.play(AnimGroup([FadeIn(S.center, { runTime: 0.4 }), Write(S.cName, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Create(S.radius, { runTime: 0.6 }), Write(S.radName, { runTime: 0.6 })]));
    // the radius sweeps once round: the same length to every point of the circle
    await ctx.play(tweenAnim(2.4, (a) => { st.h = 30 + 360 * a; }, { linear: true }));
  });

  beat('arc', {
    learn: 'Part of a circle is an *arc*. Where an arc crosses a line or another arc, it marks a point; the straightedge then joins such points.',
    teach: 'Watch the arc cross a line and mark a point',
    ask: 'What is an arc, and what does it do where it crosses a line or another arc?',
    answer: 'Part of a circle. Where it crosses a line or another arc it marks a point; the straightedge then draws lines through such points.',
  }, async (ctx) => {
    ctx.say();
    const a = tl(ctx).arc;
    // a short line for the arc to cross: through the arc's point at heading 40, slanting down to the right
    const X = FIG.polar(a.at, a.r, 40), u = [Math.cos(-25 * FIG.RAD), Math.sin(-25 * FIG.RAD)];
    S.crossLine = seg(ctx, [X[0] - 0.6 * u[0], X[1] - 0.6 * u[1]], [X[0] + 1.1 * u[0], X[1] + 1.1 * u[1]]);
    await ctx.play(Create(S.crossLine, { runTime: 0.6 }));
    S.cp.setState({ at: a.at, r: a.r, heading: a.from });
    await ctx.play(S.cp.show());
    const k = S.cp.arc(a.from, a.to, { runTime: 1.2 });
    S.arc = k.mob;
    await ctx.play(k.anim);
    S.crossDot = pdot(X, K.text, 5);
    await ctx.play(AnimGroup([FadeIn(S.crossDot, { runTime: 0.4 }), Indicate(S.crossDot, { scale: 1.6 })]));
    S.arcName = word(ctx, 'arc', FIG.polar(a.at, a.r, 75), 75, 18, { color: K.text });
    await ctx.play(Write(S.arcName, { runTime: 0.5 }));
  });

  // a gray ruler (a strip with marks) and a gray protractor (a half disc with marks), which slide away
  function otherTools(ctx) {
    const ui = ctx.uiScale, o = { stroke: K.muted, width: 1.5 * ui, z: 8 };
    const T = tl(ctx), rx0 = T.ruler.x0, rx1 = T.ruler.x1, ry = T.ruler.y, rh = 0.6;
    const ruler = [new PathMob([[rx0, ry], [rx1, ry], [rx1, ry + rh], [rx0, ry + rh]], Object.assign({ closed: true }, o))];
    for (let k = 0; k <= Math.round((rx1 - rx0) / 0.5); k++) { const x = rx0 + 0.5 * k; ruler.push(new PathMob([[x, ry + rh], [x, ry + rh - (k % 2 ? 0.15 : 0.28)]], o)); }
    const pc = T.prot.at, pr = T.prot.r;
    const prot = [new PathMob([...FIG.arcPts(pc, pr, 0, 180, 3), [pc[0] - pr, pc[1]]], Object.assign({ closed: true }, o))];
    for (let d = 15; d < 180; d += 15) prot.push(new PathMob([FIG.polar(pc, pr, d), FIG.polar(pc, pr - (d % 45 ? 0.18 : 0.32), d)], o));
    return { ruler, prot, all: [...ruler, ...prot] };
  }
  beat('construction-def', {
    learn: 'Use only these two tools, no ruler and no protractor, and what you draw is called a *construction*. Nothing in it gets measured.',
    teach: 'Read what a construction is',
    ask: 'What is a construction? Which tools are not allowed?',
    answer: 'A drawing made with only a straightedge and a compass; a ruler with marks and a protractor are left out, so nothing is measured.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.circle, S.center, S.radius, S.radName, S.cName, S.arc, S.arcName, S.crossLine, S.crossDot], 0.5));
    drop([S.circle, S.center, S.radius, S.radName, S.cName, S.arc, S.arcName, S.crossLine, S.crossDot]);
    S.circle = S.center = S.radius = S.radName = S.cName = S.arc = S.arcName = S.rad = S.crossLine = S.crossDot = null;
    const c = tl(ctx).compass;
    await ctx.play(AnimGroup([S.se.show(), S.cp.setTo(c.at, [c.at[0] + c.r, c.at[1]], { runTime: 1 })]));
    const ot = (S.other = otherTools(ctx));
    const T = tl(ctx);
    S.otherNames = [word(ctx, 'ruler', [(T.ruler.x0 + T.ruler.x1) / 2, T.ruler.y + 0.3], -90, 30), word(ctx, 'protractor', T.prot.at, -90, 18)];
    await ctx.play(AnimGroup([LaggedStart(ot.all.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.03 }), FadeIn(S.otherNames, { runTime: 0.6 })]));
    await ctx.wait(0.5);
    const gone = [...ot.all, ...S.otherNames];
    await ctx.play(AnimGroup([E.Shift(ot.all, [-6, 0], { runTime: 1.2 }), FadeOut(gone, { runTime: 1.2 })]));
    drop(gone);
    S.other = S.otherNames = null;
    await ctx.play(AnimGroup([Indicate(S.se.mobs, { scale: 1.05 }), Indicate(live(S.cp.mobs), { scale: 1.05 })]));
  });

  // ================================================================== the question we hold until the end
  const HOOK_SPEC = (ins) => spec([FIG.ABC.A[0], FIG.ABC.A[1], FIG.ABC.B[0], FIG.ABC.C[1]], ins, { lp: 40, rp: 40, tp: 40, bp: 40 });
  beat('hook-q', {
    learn: 'Here\'s △ABC. With only a straightedge and a compass, could you draw an exact copy of it? Tap Yes or No below, then ›.',
    teach: 'Tap Yes or No below, then ›',
    ask: 'With only a straightedge and a compass, could you draw an exact copy of △ABC?',
    answer: 'Hold the answer until the end of the lesson. (Yes: copy one side, then two arcs locate the third vertex, and S.S.S. makes the copy congruent.)',
  }, async (ctx) => {
    await wipe(ctx);
    S.se = S.cp = null;
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    camNow(ctx, HOOK_SPEC({ bottom: w.inset().bottom }));
    S.abc = tri(ctx, FIG.ABC);
    await ctx.play(S.abc.show({ runTime: 1.2 }));
    await ctx.play(w.show());
    S.hookPick = await ctx.ask(w, { default: 'yes' });
    ctx.say('Saved: we\'ll come back to it at the end. We\'ll build up to it, one piece at a time.', 'Saved for the end');
    await ctx.play(w.hide());
    S.opts = null;
    await ctx.wait(1.2); // a moment to read the note (it also keeps a quick double tap on › from skipping ahead)
  });

  // ================================================================== copying a segment
  const SG = FIG.SEG;
  // a narrow (phone) screen gets AB right above C, so the scene is less wide; C, ℓ and D stay put
  const SEG_WIDE = { A: SG.A, B: SG.B, line: SG.line, track: SG.track };
  const SEG_NARROW = { A: [-4, 2], B: [0, 3], line: [[-4.8, -2], [4.8, -2]], track: [[-4, -2], [4.8, -2]] };
  const useSeg = (ctx) => Object.assign(SG, ctx.narrow ? SEG_NARROW : SEG_WIDE);
  const SEG_SPEC = (ins) => spec([SG.line[0][0], SG.C[1], SG.line[1][0], 5.1], ins, { bp: 34 });
  beat('seg-given', {
    learn: 'First, a single segment. Here\'s $\\overline{AB}$ and a line ℓ with a point C on it.',
    teach: 'Look at segment AB and line ℓ',
    ask: 'What is given?',
    answer: 'A segment AB, and a line ℓ with a point C on it.',
  }, async (ctx) => {
    await wipe(ctx);
    useSeg(ctx);
    S.abc = null;
    tints(ctx, segs(['AB'], K.gold));
    ctx.say();
    camNow(ctx, SEG_SPEC());
    S.ab = seg(ctx, SG.A, SG.B, { color: K.gold, w: 3 });
    S.abPts = [pdot(SG.A), pdot(SG.B), atHeading(ctx, 'A', SG.A, 194, 16), atHeading(ctx, 'B', SG.B, 14, 16)];
    S.l = lineMobs(ctx, SG.line[0], SG.line[1]);
    S.lName = atHeading(ctx, '\\ell', [SG.line[1][0] - 0.4, SG.line[1][1]], 90, 18);
    S.cPts = [pdot(SG.C), atHeading(ctx, 'C', SG.C, -90, 18)];
    await ctx.play(AnimGroup([Create(S.ab, { runTime: 0.8 }), LaggedStart(S.abPts.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.2 })]));
    await ctx.play(AnimGroup([drawLine(S.l), Write(S.lName, { runTime: 0.5 })]));
    await ctx.play(LaggedStart(S.cPts.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
  });

  const segGap = (s) => Math.abs(s - SG.len);
  // the miss is told as a multiple of AB: the picture has no scale, so units would mean nothing
  const SAY_SEG = (s) => (segGap(s) <= FIG.SEG_CLOSE
    ? 'Close: your CD is nearly as long as AB. Eyes can get close, but the compass will put D exactly.'
    : `Your mark makes CD about ${Math.max(0.1, s / SG.len).toFixed(1)} times AB: eyes are rough. The compass will put D exactly.`);
  beat('seg-guess', {
    learn: 'By eye, where on ℓ should D go, so that CD = AB? Drag the gray dot along line ℓ, then ›.',
    teach: 'Drag the gray dot along line ℓ, then ›',
    ask: 'By eye, where on ℓ should D go so that CD = AB?',
    answer: 'To the right of C, exactly as far from C as B is from A. An eye estimate can be close, but only the compass will put D exactly.',
  }, async (ctx) => {
    tints(ctx, segs(['AB'], K.gold)); // CD turns gold only once the gold CD is drawn (seg-copy)
    ctx.say();
    const m = (S.mark = W.pathMarker(ctx.scene, SG.track, { start: FIG.SEG_START, step: 0.1, bigStep: 1, label: 'Point D: drag the gray dot along line ℓ' }));
    const s = (S.segGuess = await ctx.ask(m, { default: SG.len }));
    ctx.say(SAY_SEG(s), segGap(s) <= FIG.SEG_CLOSE ? 'Close: nearly as long as AB' : 'An eye estimate is rough');
    await ctx.play(Indicate(S.ab, { scale: 1.04 })); // point back at the length the mark was meant to match
    await ctx.wait(1.2); // a moment to read the note (it also keeps a quick double tap on › from skipping ahead)
  });

  beat('seg-idea', {
    learn: 'Like the straightedge, a compass has no marks, but it keeps its opening when you lift it. Could that carry AB over to ℓ?',
    teach: 'Think: how to carry AB over?',
    ask: 'A compass keeps its opening when it is lifted. How could that help copy AB onto ℓ?',
    answer: 'Open the compass to fit AB exactly, then carry it to C without changing the opening.',
  }, async (ctx) => {
    tints(ctx, segs(['AB'], K.gold));
    ctx.say();
    const cp = (S.cp = compass(ctx, { at: [3, 0.8], r: 1.4, heading: 0 }));
    await ctx.play(cp.show());
    await ctx.play(cp.open(2.4, { runTime: 0.7 }));
    await ctx.play(cp.open(1.8, { runTime: 0.6 }));
    await ctx.play(cp.moveTo([4.2, 1.4], { runTime: 0.9 }));
    // the "?" beside the compass, left of its hinge and clear of both legs
    const c = cp.state(), hinge = [c.at[0] + c.r / 2, c.at[1] + Math.sqrt(9 - c.r * c.r / 4)];
    S.q = new Label('?', { at: [hinge[0] - 1.2, hinge[1] - 0.5], size: ctx.narrow ? 20 : 24, color: K.muted, z: 26 });
    await ctx.play(FadeIn(S.q, { runTime: 0.5 }));
    await ctx.wait(1.2);
  });

  beat('seg-set', {
    learn: 'Put the compass\'s metal point on A and its pencil on B. Now its opening is exactly AB, and it keeps that opening.',
    teach: 'Watch the compass open from A to B',
    ask: 'How is the compass set to the length AB?',
    answer: 'Metal point on A, pencil on B: its opening then equals AB, without any measuring.',
  }, async (ctx) => {
    tints(ctx, segs(['AB'], K.gold));
    ctx.say();
    await fadeAway(ctx, [S.q], 0.3);
    S.q = null;
    await ctx.play(S.cp.setTo(SG.A, SG.B, { runTime: 1.2 }));
    await ctx.play(S.cp.glow(K.gold));
  });

  beat('seg-copy', {
    learn: 'Keep that opening, put the metal point on C, and swing an arc across ℓ. It crosses ℓ at $D$, and CD = AB.',
    teach: 'Watch the arc cross ℓ at D',
    ask: 'Where does the arc cross ℓ, and what do we know about CD?',
    answer: 'At D; CD = AB, because the compass kept the opening AB.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AB', 'CD'], K.gold), ['D', K.truth, 'tex']]);
    ctx.say();
    await ctx.play(S.cp.moveTo(SG.C, { runTime: 1 }));
    const k = S.cp.arc(FIG.SEG_ARC[0], FIG.SEG_ARC[1], { runTime: 1 });
    S.segArc = k.mob;
    await ctx.play(k.anim);
    S.cd = seg(ctx, SG.C, SG.D, { color: K.gold, w: 3, z: 10 });
    S.dPts = [pdot(SG.D, K.truth, 5.5), atHeading(ctx, 'D', SG.D, -40, 20, { color: K.truth })];
    await ctx.play(LaggedStart(S.dPts.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(Create(S.cd, { runTime: 0.8 }));
    await ctx.play(AnimGroup([Indicate(S.ab, { scale: 1.04 }), Indicate(S.cd, { scale: 1.04 })]));
  });

  beat('seg-why', {
    learn: 'Why exactly AB? Every point on that arc is AB away from C, because that\'s what a circle is. $D$ is on the arc and on ℓ.',
    teach: 'Watch the radius sweep the arc',
    ask: 'Why is CD exactly equal to AB?',
    answer: 'The arc is part of a circle with center C and radius AB, so every point on it, D included, is AB away from C.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AB'], K.gold), ['D', K.truth, 'tex']]);
    ctx.say();
    await ctx.play(S.cp.hide());
    const st = (S.sweep = { h: FIG.SEG_ARC[1] });
    const end = () => FIG.polar(SG.C, SG.len, st.h);
    S.r = seg(ctx, SG.C, end, { color: K.gold, w: 2.5, z: 11 });
    S.rName = atHeading(ctx, 'AB', () => FIG.polar(SG.C, SG.len * 0.55, st.h), () => st.h + 90, 16, { color: K.gold, size: ctx.narrow ? 15 : 17 });
    await ctx.play(AnimGroup([Create(S.r, { runTime: 0.5 }), Write(S.rName, { runTime: 0.5 })]));
    await ctx.play(tweenAnim(1.8, (a) => { st.h = FIG.SEG_ARC[1] + (FIG.SEG_ARC[0] - FIG.SEG_ARC[1]) * a; }));
    await ctx.play(tweenAnim(1.2, (a) => { st.h = FIG.SEG_ARC[0] * (1 - a) + 9 * a; }));
  });

  // ================================================================== copying an angle
  const AG = FIG.ANG;
  // a narrow (phone) screen puts the ray from B below ∠A instead of beside it; ∠A stays put
  const ANG_WIDE = { B: AG.B, C: AG.C, box: [-8.2, -2.5, 6.8, 4.1] }, ANG_NARROW = { B: [-6, -8], C: [-1, -8], box: [-8.4, -8.7, -0.3, 3.2] };
  let ANGBOX = ANG_WIDE.box;
  const useAng = (ctx) => { const L = ctx.narrow ? ANG_NARROW : ANG_WIDE; AG.B = L.B; AG.C = L.C; ANGBOX = L.box; };
  const ANG_SPEC = (ins) => spec(ANGBOX, ins);
  const th = () => S.fan.ray('up').deg();
  const ang = () => FIG.angle(th());
  // the angle figure: ∠A (a fan of two sides, the upper one turnable), the ray from B, the names; all of it follows the opening
  function angleFigure(ctx) {
    const f = AN.fan(ctx.scene, { at: AG.A, len: AG.side, rays: [{ id: 'lo', deg: 0, arrow: false, width: sw(ctx) * ctx.uiScale }, { id: 'up', deg: AG.theta, arrow: false, width: sw(ctx) * ctx.uiScale }] });
    S.fan = f;
    const ui = ctx.uiScale;
    const rayEnd = [AG.B[0] + AG.ray, AG.B[1]];
    S.bc = [seg(ctx, AG.B, rayEnd), W.chevron(rayEnd, [1, 0], { stroke: K.text, width: sw(ctx) * ui, z: 9 })];
    S.aArc = CH4.arcs(ctx.scene, AG.A, () => ang().lowTip, () => ang().upTip, 1, { color: K.teal, width: 2.5, rpx: ctx.narrow ? 24 : 28 });
    S.aPts = [pdot(AG.A), atHeading(ctx, 'A', AG.A, 225, 16)];
    S.bPts = [pdot(AG.B), atHeading(ctx, 'B', AG.B, 225, 16), pdot(AG.C), atHeading(ctx, 'C', AG.C, -90, 18)];
  }
  beat('ang-given', {
    learn: 'Next, copy an angle. Here\'s ∠A and a ray $\\overrightarrow{BC}$ that will be one side of the copy.',
    teach: 'Look at ∠A and the ray from B',
    ask: 'What is given, and what are we asked to draw?',
    answer: 'An angle, ∠A, and a ray BC; we want a second ray from B so that the angle at B equals ∠A.',
  }, async (ctx) => {
    await wipe(ctx);
    S.cp = S.mark = S.ab = S.cd = S.r = S.rName = S.segArc = S.dPts = S.abPts = S.l = S.lName = S.cPts = null;
    useAng(ctx);
    tints(ctx, angs(['A'], K.teal));
    ctx.say();
    camNow(ctx, ANG_SPEC());
    angleFigure(ctx);
    await ctx.play(AnimGroup([S.fan.show({ lag: 0.3 }), LaggedStart(S.aPts.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(S.aArc.show());
    await ctx.play(AnimGroup([Succession([Create(S.bc[0], { runTime: 0.9 }), FadeIn(S.bc[1], { runTime: 0.3 })]), LaggedStart(S.bPts.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.25 })]));
  });

  beat('ang-need', {
    learn: 'We need a second side from B that opens exactly as wide as ∠A. By eye it could be off, and a compass can\'t measure angles.',
    teach: 'Note: by eye, the new side could be off',
    ask: 'Why can\'t we just draw the second side by eye?',
    answer: 'An eye estimate is rough, and neither tool measures angles: the straightedge has no marks and the compass only copies lengths.',
  }, async (ctx) => {
    tints(ctx, angs(['A'], K.teal));
    ctx.say();
    // three tries by eye: gray dashed sides from B at slightly wrong openings, each with a "?"
    S.tries = [42, 57, 66].map((d) => [
      seg(ctx, AG.B, FIG.polar(AG.B, 4.2, d), { color: K.muted, w: 1.6, dash: [7, 6] }),
      new Label('?', { at: FIG.polar(AG.B, 4.7, d), size: ctx.narrow ? 16 : 19, color: K.muted, z: 26 }),
    ]);
    await ctx.play(LaggedStart(S.tries.map(([l, q]) => AnimGroup([Create(l, { runTime: 0.6 }), FadeIn(q, { runTime: 0.6 })])), { lagRatio: 0.5 }));
    await ctx.wait(0.6);
  });

  // the straw triangle of the lesson before: three thick straws, joints free
  const STRAW_WIDE = [[-1.6, 1.6], [0.6, 1.6], [-0.5, 3.5]], STRAW_NARROW = [[-3.6, -4.6], [-1.6, -4.6], [-2.6, -2.8]];
  beat('ang-idea', {
    learn: 'A compass copies only lengths. Can lengths alone hold an angle in place? Think back to the straw triangle: what held its angles?',
    teach: 'Think of the straw triangle',
    ask: 'Can lengths alone fix an angle? Think of the straw triangle.',
    answer: 'Yes: a triangle\'s three sides fix its shape, angles included (the straw triangle could not change shape). So a triangle built inside ∠A can carry the angle over.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await fadeAway(ctx, S.tries, 0.5);
    S.tries = null;
    const ui = ctx.uiScale, STRAW = ctx.narrow ? STRAW_NARROW : STRAW_WIDE;
    S.straws = STRAW.map((p, i) => new PathMob([p, STRAW[(i + 1) % 3]], { stroke: K.text, width: 4 * ui, z: 12, cap: 'round' }));
    S.joints = STRAW.map((p) => pdot(p, K.text, 4));
    await ctx.play(LaggedStart(S.straws.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(FadeIn(S.joints, { runTime: 0.4 }));
    // push its top: it barely moves and springs back
    const top = STRAW[2].slice();
    await ctx.play(tweenAnim(0.7, (a) => { const k = 0.18 * Math.sin(a * Math.PI * 3) * (1 - a); S.straws[1].pts = [STRAW[1], [top[0] + k, top[1]]]; S.straws[2].pts = [[top[0] + k, top[1]], STRAW[0]]; S.joints[2].p = [top[0] + k, top[1]]; }, { linear: true }));
    await ctx.wait(1.2);
  });

  beat('ang-arc1', {
    learn: 'Yes: three sides fix a triangle. So make one at A: with any opening, an arc centered on A crosses the sides at D and E.',
    teach: 'Watch the arc cross both sides of ∠A',
    ask: 'Where is the arc centered, and where does it cross the sides?',
    answer: 'At A, with any opening; it crosses the sides at D and E, so AD = AE (each is the arc\'s radius). With DE, they make a triangle inside ∠A.',
  }, async (ctx) => {
    tints(ctx, angs(['A'], K.teal));
    ctx.say();
    await fadeAway(ctx, [S.straws, S.joints], 0.5);
    S.straws = S.joints = null;
    const a = ang();
    const cp = (S.cp = compass(ctx, { at: AG.A, r: AG.r, heading: a.arcA[0] }));
    await ctx.play(cp.show());
    const k = cp.arc(a.arcA[0], a.arcA[1], { runTime: 1.1 });
    S.arcA = k.mob;
    await ctx.play(AnimGroup([k.anim, cp.glow(K.gold)]));
    S.dPt = [pdot(() => ang().D), atHeading(ctx, 'D', () => ang().D, () => th() - 40, 18)];
    S.ePt = [pdot(a.E), atHeading(ctx, 'E', a.E, -45, 18)];
    await ctx.play(LaggedStart([...S.dPt, ...S.ePt].map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.25 }));
    // the two radii AD and AE draw in gold and stay gold (AD follows the opening when ∠A is dragged later)
    S.rAD = seg(ctx, AG.A, () => ang().D, { color: K.gold, w: 3, z: 11 });
    S.rAE = seg(ctx, AG.A, a.E, { color: K.gold, w: 3, z: 11 });
    await ctx.play(AnimGroup([Create(S.rAD, { runTime: 0.6 }), Create(S.rAE, { runTime: 0.6 })]));
  });

  beat('ang-arc2', {
    learn: 'Same opening at B, so the copy\'s sides match AD and AE. Swing a long arc about B: it crosses $\\overrightarrow{BC}$ at F, and the new side will cross it too.',
    teach: 'Watch the arc from B cross the ray at F',
    ask: 'Why keep the same compass opening for the arc about B?',
    answer: 'So that BF (and later BG) equal AD and AE: the sides of the copy\'s triangle match those of the triangle inside ∠A.',
  }, async (ctx) => {
    tints(ctx, segs(['AD', 'AE'], K.gold));
    ctx.say();
    await ctx.play(S.cp.moveTo(AG.B, { runTime: 1 }));
    const k = S.cp.arc(FIG.ARC_B[0], FIG.ARC_B[1], { runTime: 1.6 });
    S.arcB = k.mob;
    await ctx.play(k.anim);
    const a = ang();
    S.fPt = [pdot(a.F), atHeading(ctx, 'F', a.F, -45, 18)];
    await ctx.play(LaggedStart(S.fPt.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    S.rBF = seg(ctx, AG.B, a.F, { color: K.gold, w: 3, z: 11 });
    await ctx.play(Create(S.rBF, { runTime: 0.6 }));
    await ctx.play(S.cp.glow(null));
    await ctx.play(S.cp.hide()); // put away until the next opening, so it doesn't cover B
  });

  const SAY_STEP3 = {
    de: 'Yes: DE shows how far apart the two sides are at that radius. Copying it fixes how wide the new angle opens.',
    ad: 'AD is the radius we already copied to B. How far the sides spread is DE, between the crossings, so copy that.',
    none: 'With only the long arc, the new side could cross it anywhere. Copying DE pins down where it crosses.',
  };
  beat('ang-step3', {
    learn: 'The arc from B matches the one from A. What should the compass do next, to copy how wide ∠A opens? Tap a box below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'Which length should the compass copy next?',
    answer: 'DE, the distance between the two crossings: it fixes how far apart the sides of ∠A are at that radius.',
  }, async (ctx) => {
    tints(ctx, angs(['A'], K.teal));
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'de', text: 'DE, between the two crossings' }, { id: 'ad', text: 'AD, the first arc\'s radius' }, { id: 'none', text: 'No new opening needed' }]));
    await ctx.play(cam(ctx, ANG_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'de' });
    tints(ctx, [...segs(['DE'], K.pink), ...segs(['AD'], K.gold)]);
    ctx.say(SAY_STEP3[g], 'Copy DE, between the crossings');
    await ctx.play(w.reveal('de'));
    S.de = seg(ctx, () => ang().D, () => ang().E, { color: K.pink, w: 3, z: 11 });
    await ctx.play(Create(S.de, { runTime: 0.8 }));
  });

  beat('ang-g', {
    learn: 'Set the compass to DE and put its point on F: the new arc crosses the long arc at G. The ray $\\overrightarrow{BG}$ then makes ∠B, which should match ∠A.',
    teach: 'Watch the arcs meet at G',
    ask: 'How is G found, and what is drawn through it?',
    answer: 'An arc about F with radius DE crosses the long arc about B at G; the straightedge draws the ray BG.',
  }, async (ctx) => {
    tints(ctx, [...segs(['DE'], K.pink), ...angs(['A', 'B'], K.teal)]);
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(cam(ctx, ANG_SPEC(), { runTime: 0.6 }));
    const a = ang();
    // the compass comes back at D still closed a little, and is seen opening to E (the step the caption names)
    S.cp.setState({ at: a.D, r: 0.6 * a.chord, heading: FIG.heading(a.D, a.E) });
    await ctx.play(S.cp.show());
    await ctx.play(S.cp.setTo(a.D, a.E, { runTime: 0.8 }));
    await ctx.play(S.cp.glow(K.pink));
    await ctx.play(S.cp.moveTo(a.F, { runTime: 1 }));
    const k = S.cp.arc(a.arcF[0], a.arcF[1], { runTime: 1 });
    S.arcF = k.mob;
    await ctx.play(k.anim);
    S.gPt = [pdot(() => ang().G), atHeading(ctx, 'G', () => ang().G, () => th() + 45, 18)];
    await ctx.play(AnimGroup([S.cp.hide(), LaggedStart(S.gPt.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    const se = CH4.straightedge(ctx.scene, {});
    const l = se.draw(AG.B, a.rayTip, { ray: true, runTime: 1 });
    S.bg = l.mob;
    await ctx.play(l.anim);
    // BG, a radius of the long arc, gold like the other three
    S.rBG = seg(ctx, AG.B, () => ang().G, { color: K.gold, w: 3, z: 11 });
    await ctx.play(Create(S.rBG, { runTime: 0.6 }));
    S.bArc = CH4.arcs(ctx.scene, AG.B, () => ang().F, () => ang().rayTip, 1, { color: K.teal, width: 2.5, rpx: ctx.narrow ? 24 : 28 });
    await ctx.play(S.bArc.show());
  });

  const SAY_WHY = {
    sss: 'Yes: the four gold sides all come from one compass opening, and FG = DE. Three pairs of equal sides: S.S.S.',
    sas: 'S.A.S. needs ∡B = ∡A already, and that\'s what we want. We copied only lengths, three pairs of sides: S.S.S.',
    asa: 'We copied no angles at all, only lengths with the compass. Three pairs of equal sides give S.S.S.',
  };
  beat('ang-why-guess', {
    learn: 'Why is ∡B = ∡A? Look at the shaded △BFG and △AED. Which reason makes them congruent? Tap a box below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'Which reason proves △BFG ≅ △AED?',
    answer: 'S.S.S.: BF = AE and BG = AD (one compass opening), and FG = DE (copied). All three pairs of sides are equal.',
  }, async (ctx) => {
    tints(ctx, angs(['A', 'B'], K.teal));
    ctx.say();
    S.fg = seg(ctx, () => ang().F, () => ang().G, { color: K.pink, w: 2.5, z: 11, dash: [6, 5] });
    S.shades = [shade([AG.A, () => ang().E, () => ang().D]), shade([AG.B, () => ang().F, () => ang().G])];
    await ctx.play(AnimGroup([Create(S.fg, { runTime: 0.7 }), FadeIn(S.shades, { runTime: 0.6 })]));
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }, { id: 'sss', text: 'S.S.S.' }]));
    await ctx.play(cam(ctx, ANG_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sss' });
    tints(ctx, [...segs(['FG', 'DE'], K.pink), ...angs(['A', 'B'], K.teal)]);
    ctx.say(SAY_WHY[g], 'S.S.S.: three pairs of equal sides');
    await ctx.play(w.reveal('sss'));
    // the three pairs, in turn: the gold radii BF and AE, then BG and AD, then the pink chords
    await ctx.play(Succession([
      AnimGroup([Indicate(S.rBF, { scale: 1.06 }), Indicate(S.rAE, { scale: 1.06 })]),
      AnimGroup([Indicate(S.rBG, { scale: 1.06 }), Indicate(S.rAD, { scale: 1.06 })]),
      AnimGroup([Indicate(S.fg, { scale: 1.06 }), Indicate(S.de, { scale: 1.06 })]),
    ]));
  });

  beat('ang-cpct', {
    learn: 'So △BFG ≅ △AED. ∠B and ∠A are corresponding angles, and corresponding parts of congruent triangles are equal.',
    teach: 'Match ∠B with ∠A',
    ask: 'Why does △BFG ≅ △AED make ∡B = ∡A?',
    answer: '∠B and ∠A are corresponding angles of the congruent triangles, and corresponding parts of congruent triangles are equal.',
  }, async (ctx) => {
    tints(ctx, angs(['A', 'B'], K.teal));
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const b = topBlock(ctx, [{ tex: tc(K.teal, '\\measuredangle B = \\measuredangle A'), size: ctx.narrow ? 17 : 20 }]);
    S.eq = b.mobs; S.eqH = b.h;
    await ctx.play(cam(ctx, ANG_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }));
    await ctx.play(AnimGroup([Indicate(S.aArc.mobs, { scale: 1.4 }), Indicate(S.bArc.mobs, { scale: 1.4 })]));
    await ctx.play(Write(S.eq[0], { runTime: 0.8 }));
  });

  // the static arcs about A and F become live ones (same picture), so the whole construction follows the opening
  function makeLive(ctx) {
    if (S.liveArcs) return;
    drop([S.arcA, S.arcF]);
    S.arcA = arcMob(ctx, AG.A, AG.r, () => ang().arcA[0], () => ang().arcA[1]);
    S.arcF = arcMob(ctx, () => ang().F, () => ang().chord, () => ang().arcF[0], () => ang().arcF[1]);
    drop([S.bg]);
    S.bg = seg(ctx, AG.B, () => ang().rayTip);
    ctx.scene.add(S.arcA, S.arcF, S.bg);
    S.liveArcs = true;
  }
  const readTex = () => {
    const a = ang(), da = Math.round(FIG.angleAt(a.A, a.lowTip, a.upTip)), db = Math.round(FIG.angleAt(a.B, a.C, a.G));
    return tc(K.teal, `\\measuredangle A = ${da}^\\circ`) + '\\qquad ' + tc(K.teal, `\\measuredangle B = ${db}^\\circ`);
  };
  const ANY_DONE = 'Narrow or wide, ∡B follows ∡A. The same arcs and the same reason, S.S.S., work for any angle.';
  beat('ang-any', {
    learn: 'Does this work for every angle? Drag the gray ring at the end of ∠A\'s upper side: make ∠A narrow, then wide. The copy redraws itself.',
    teach: 'Drag the gray ring on ∠A\'s side',
    ask: 'Does the construction copy every angle, narrow or wide?',
    answer: 'Yes: whatever the opening, the arcs give a triangle at B with the same three sides as the one at A, so S.S.S. makes ∡B = ∡A.',
  }, async (ctx) => {
    tints(ctx, angs(['A', 'B'], K.teal));
    const st = ctx.store, seen = st.seen || (st.seen = {});
    const done = () => !!(seen.narrow && seen.wide);
    if (done()) ctx.say(ANY_DONE, 'Narrow or wide, ∡B follows ∡A'); else ctx.say();
    await ctx.play(AnimGroup([fadeAnim([S.shades, S.eq], 0.5)]));
    drop([S.shades, S.eq]);
    S.shades = S.eq = null;
    makeLive(ctx);
    if (st.th !== undefined) S.fan.set('up', st.th);
    const ui = ctx.uiScale, n = ctx.narrow, size = n ? 16 : 19;
    const count = () => `Tried: ${(seen.narrow ? 1 : 0) + (seen.wide ? 1 : 0)} of 2 (narrow under ${AG.narrow}°, wide over ${AG.wide}°)`;
    const b = topBlock(ctx, [{ tex: readTex(), size }, { text: count(), size: n ? 14 : 16, color: K.muted }]);
    S.read = b.mobs;
    await ctx.play(AnimGroup([cam(ctx, ANG_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }), FadeIn(S.read, { runTime: 0.5 })]));
    let last = '';
    const update = () => {
      const t = th();
      st.th = t;
      if (t < AG.narrow) seen.narrow = true;
      if (t > AG.wide) seen.wide = true;
      const tex = readTex();
      if (tex !== last) { last = tex; S.read[0].setContent(tex); }
      S.read[1].setContent(count());
      if (done() && !S.saidAny) { S.saidAny = true; later(ctx, () => ctx.say(ANY_DONE, 'Narrow or wide, ∡B follows ∡A')); }
      ctx.poke();
    };
    const w = (S.drag = S.fan.drag('up', { range: AG.range, snap: 1, label: 'The upper side of angle A: drag to open or close the angle', onRelease: update }));
    w.on(update);
    await ctx.explore({ done });
    if (st.th !== undefined) S.fan.set('up', st.th);
    w.lock();
    S.read[0].setContent(readTex());
    S.read[1].setContent(count());
    if (ctx.rebuilding) return;
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== copying a triangle
  // the triangle copy: side by side on a wide screen; on a narrow one △ABC sits above line ℓ and the copy
  let ABC, DF, TF, TLINE, TBOX;
  function useTri(ctx) {
    const t = FIG.triAt(ctx.narrow), d = FIG.TRI_SHIFT[ctx.narrow ? 'narrow' : 'wide'].def;
    ABC = { A: t.A, B: t.B, C: t.C };
    DF = { D: t.D, E: t.E };
    TF = t.F;
    TLINE = FIG.TRI_LINE.map((p) => [FIG.clean(p[0] + d[0]), FIG.clean(p[1] + d[1])]);
    TBOX = ctx.narrow ? [-3.4, -2.1, 3.6, 7.9] : [-7.4, -2.1, 6.3, 3.6];
  }
  const TRI_SPEC = (ins) => spec(TBOX, ins, { bp: 30 });
  beat('tri-given', {
    learn: 'Now the whole △ABC. Three sides fix a triangle, so copy its sides: first $\\overline{AB}$ onto line ℓ as $\\overline{DE}$, the way we copied a segment.',
    teach: 'Watch AB copied onto ℓ as DE',
    ask: 'What is the first step in copying △ABC?',
    answer: 'Copy one side, AB, onto a line ℓ as DE: compass from A to B, then an arc from D across ℓ.',
  }, async (ctx) => {
    await wipe(ctx);
    S.fan = S.bc = S.aArc = S.bArc = S.aPts = S.bPts = S.cp = S.arcA = S.arcB = S.arcF = S.dPt = S.ePt = S.fPt = S.gPt = S.de = S.fg = S.bg = S.read = S.drag = S.rAD = S.rAE = S.rBF = S.rBG = null;
    S.liveArcs = false;
    useTri(ctx);
    tints(ctx, segs(['AB', 'DE'], K.gold));
    ctx.say();
    camNow(ctx, TRI_SPEC());
    const abc = (S.abc = tri(ctx, ABC));
    await ctx.play(abc.show({ runTime: 1 }));
    S.l = lineMobs(ctx, TLINE[0], TLINE[1]);
    S.lName = atHeading(ctx, '\\ell', [TLINE[1][0] - 0.3, TLINE[1][1]], -90, 18);
    S.dPt = [pdot(DF.D), atHeading(ctx, 'D', DF.D, -90, 18)];
    await ctx.play(AnimGroup([drawLine(S.l, 0.7), Write(S.lName, { runTime: 0.4 }), FadeIn(S.dPt, { runTime: 0.4 })]));
    const cp = (S.cp = compass(ctx, { at: ABC.A, r: 1.5, heading: 0 }));
    await ctx.play(cp.show());
    await ctx.play(AnimGroup([cp.setTo(ABC.A, ABC.B, { runTime: 0.8 }), abc.color('AB', K.gold)]));
    await ctx.play(cp.glow(K.gold));
    await ctx.play(cp.moveTo(DF.D, { runTime: 0.9 }));
    const k = cp.arc(-14, 14, { runTime: 0.8 });
    S.arcDE = k.mob;
    await ctx.play(k.anim);
    S.ePt = [pdot(DF.E), atHeading(ctx, 'E', DF.E, -45, 18)];
    S.deLine = seg(ctx, DF.D, DF.E, { color: K.gold, w: 2.5, z: 10 });
    await ctx.play(AnimGroup([FadeIn(S.ePt, { runTime: 0.4 }), Create(S.deLine, { runTime: 0.7 })]));
  });

  beat('tri-idea', {
    learn: 'D copies A, so the third vertex must be AC away from D. Which points are exactly AC away from D? Think before you go on.',
    teach: 'Think: which points are AC away from D?',
    ask: 'Which points are exactly AC away from D?',
    answer: 'All the points of the circle with center D and radius AC.',
  }, async (ctx) => {
    tints(ctx, segs(['AC'], K.pink));
    ctx.say();
    await ctx.play(AnimGroup([S.cp.setTo(ABC.A, ABC.C, { runTime: 1 }), S.abc.color('CA', K.pink)]));
    await ctx.play(S.cp.glow(K.pink));
    S.q = new Label('?', { at: [DF.D[0] + 1.2, 2.2], size: ctx.narrow ? 20 : 24, color: K.muted, z: 26 });
    await ctx.play(FadeIn(S.q, { runTime: 0.5 }));
    await ctx.wait(1.2);
  });

  beat('tri-arc1', {
    learn: 'They make up the circle with center D and radius AC. Draw an arc of it above ℓ: the third vertex is somewhere on that arc.',
    teach: 'Watch the arc from D',
    ask: 'Why is the third vertex somewhere on the arc about D?',
    answer: 'The arc is part of the circle of points AC away from D, and the copy\'s side from D must equal AC.',
  }, async (ctx) => {
    tints(ctx, segs(['AC'], K.pink));
    ctx.say();
    await fadeAway(ctx, [S.q], 0.3);
    S.q = null;
    await ctx.play(S.cp.moveTo(DF.D, { runTime: 0.9 }));
    // swept downward, so the compass ends with its hinge above D, clear of △ABC
    const k = S.cp.arc(FIG.TRI_ARC_D[1], FIG.TRI_ARC_D[0], { runTime: 1.1 });
    S.arc1 = k.mob;
    await ctx.play(k.anim);
    await ctx.play(AnimGroup([S.cp.glow(null), S.cp.hide()])); // put away until the next opening
  });

  const SAY_TRI = {
    bc: 'Yes: E copies B, so the side from E must match the side from B to C. The compass takes BC.',
    ac: 'AC belongs at D, which copies A. E copies B, so its arc needs BC, the side from B to C.',
    ab: 'AB is already copied as DE. The side from E must match the one from B to C: BC.',
  };
  beat('tri-guess', {
    learn: 'One more arc, centered at E, will pin down the third vertex. Which length should the compass take? Tap a box below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'Which length should the compass take for the arc centered at E?',
    answer: 'BC: E is the copy of B, so the side from E to the third vertex must equal BC.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'bc', text: 'BC' }, { id: 'ac', text: 'AC' }, { id: 'ab', text: 'AB' }]));
    await ctx.play(cam(ctx, TRI_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'bc' });
    tints(ctx, [...segs(['BC'], K.violet), ...(g === 'ac' ? segs(['AC'], K.pink) : g === 'ab' ? segs(['AB', 'DE'], K.gold) : [])]);
    ctx.say(SAY_TRI[g], 'E copies B: use BC');
    await ctx.play(w.reveal('bc'));
    await ctx.play(S.abc.color('BC', K.violet));
    await ctx.play(S.abc.glow('BC'));
    await ctx.wait(0.6); // a moment to read the note (it also keeps a quick double tap on › from skipping ahead)
  });

  beat('tri-f', {
    learn: 'The arcs cross at F, just as two circles found the third corner of Euclid\'s equilateral triangle. Draw $\\overline{DF}$ and $\\overline{EF}$ to close it.',
    teach: 'Watch the two arcs find F',
    ask: 'How is F found?',
    answer: 'Where the arc of radius AC about D crosses the arc of radius BC about E: two arcs pin down the third corner, as two circles did for Euclid\'s equilateral triangle.',
  }, async (ctx) => {
    tints(ctx, [...segs(['DF'], K.pink), ...segs(['EF'], K.violet)]);
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(cam(ctx, TRI_SPEC(), { runTime: 0.6 }));
    S.cp.setState({ at: ABC.B, r: FIG.BC_LEN, heading: FIG.heading(ABC.B, ABC.C) });
    await ctx.play(S.cp.show());
    await ctx.play(S.cp.glow(K.violet));
    await ctx.play(S.cp.moveTo(DF.E, { runTime: 0.9 }));
    const k = S.cp.arc(FIG.TRI_ARC_E[0], FIG.TRI_ARC_E[1], { runTime: 1.1 });
    S.arc2 = k.mob;
    await ctx.play(k.anim);
    S.fPt = [pdot(TF), atHeading(ctx, 'F', TF, 90, 18)];
    await ctx.play(AnimGroup([S.cp.hide(), FadeIn(S.fPt, { runTime: 0.4 })]));
    const se = CH4.straightedge(ctx.scene, {});
    const l1 = se.draw(DF.D, TF, { side: 1, runTime: 0.8 }), l2 = se.draw(DF.E, TF, { side: -1, runTime: 0.8 });
    await ctx.play(l1.anim);
    await ctx.play(l2.anim);
    drop([l1.mob, l2.mob, S.deLine]);
    S.deLine = null;
    // the copy as a figure of its own (the same picture), its sides colored like the sides they copy
    const def = (S.def = tri(ctx, { D: DF.D, E: DF.E, F: TF }, { labels: false }));
    await ctx.play(def.show({ runTime: 0.01, labels: false }));
    // each side of the copy takes the color of the length it copies, as the caption does
    await ctx.play(AnimGroup([def.color('DE', K.gold), def.color('FD', K.pink), def.color('EF', K.violet)]));
  });

  beat('tri-sss', {
    learn: 'Each side of the copy matches the side it was copied from, as the matching ticks show. Three pairs of equal sides: by S.S.S., △DEF ≅ △ABC.',
    teach: 'Watch the matching ticks on both triangles',
    ask: 'Why is △DEF ≅ △ABC?',
    answer: 'DE = AB, DF = AC and EF = BC, each copied with the compass; three pairs of equal sides, so S.S.S.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const def = S.def;
    // matching ticks on both triangles, pair by pair
    await ctx.play(LaggedStart([
      AnimGroup([S.abc.mark('AB', { n: 1, color: K.gold }), def.mark('DE', { n: 1, color: K.gold })]),
      AnimGroup([S.abc.mark('CA', { n: 2, color: K.pink }), def.mark('FD', { n: 2, color: K.pink })]),
      AnimGroup([S.abc.mark('BC', { n: 3, color: K.violet }), def.mark('EF', { n: 3, color: K.violet })]),
    ], { lagRatio: 0.6 }));
  });

  // the copy for any △ABC: C is dragged inside FIG.TRI_C_BOX; the two arcs (radii AC about D and BC about E), F, the copy
  // and the two angle readings at the top follow
  const TRI_SPAN = 1.5; // how far (world units, across plus up and down) C must have been dragged before Continue opens
  const TRI_DONE = 'Any shape: the arcs always take the new AC and BC, so △DEF ≅ △ABC by S.S.S., and ∡F matches ∡C every time.';
  beat('tri-any', {
    learn: 'Does this work for every triangle? Drag the white dot at C to reshape △ABC, and watch ∡C and ∡F at the top.',
    teach: 'Drag the white dot at C to reshape △ABC',
    ask: 'As C moves, the arcs about D and E and the copy follow. Does the copy still match △ABC?',
    answer: 'Yes: the arcs always take the new AC and BC as their radius, so they meet at an F with DF = AC and EF = BC. With DE = AB, S.S.S. makes △DEF ≅ △ABC for every shape, so ∡F always equals ∡C.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AC'], K.pink), ...segs(['BC'], K.violet)]);
    ctx.say();
    const ui = ctx.uiScale, st = { c: ABC.C.slice() }, f = () => FIG.triAt(ctx.narrow, st.c);
    const read = () => { const o = f(); return `∡C = ${Math.round(FIG.angleAt(o.C, o.A, o.B))}°  ∡F = ${Math.round(FIG.angleAt(o.F, o.D, o.E))}°`; };
    const size = ctx.narrow ? 15 : 17, h = W.measure(read(), { size: size * ui }).h;
    // the compass's two arcs give way to live ones (the same circles), and F to a live point
    drop([S.arc1, S.arc2, S.fPt]);
    const hd = () => FIG.heading(f().D, f().F), he = () => FIG.heading(f().E, f().F);
    S.arc1 = arcMob(ctx, DF.D, () => FIG.dist(f().A, f().C), () => hd() - 22, () => hd() + 22);
    S.arc2 = arcMob(ctx, DF.E, () => FIG.dist(f().B, f().C), () => he() - 22, () => he() + 22);
    S.fPt = [pdot(() => f().F), atHeading(ctx, 'F', () => f().F, 90, 18)];
    ctx.scene.add(S.arc1, S.arc2, ...S.fPt);
    S.read = [T(read(), [centerX(ctx), topY(ctx) + h / 2], { size })];
    await ctx.play(AnimGroup([cam(ctx, TRI_SPEC(topIns(ctx, h)), { runTime: 0.8 }), FadeIn(S.read, { runTime: 0.5 })]));
    let x0 = st.c[0], x1 = st.c[0], y0 = st.c[1], y1 = st.c[1], told = false;
    const span = () => (x1 - x0) + (y1 - y0);
    const w = (S.drag = W.dragPoint(ctx.scene, st.c.slice(), { bounds: FIG.TRI_C_BOX(ctx.narrow), label: 'The white dot at C: drag it to reshape the triangle' }));
    w.on((v) => {
      if (!v) return;
      st.c = v.slice();
      const o = f();
      S.abc.setVerts({ C: o.C }); S.def.setVerts({ F: o.F });
      S.read[0].setContent(read());
      x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]);
      if (!told && span() >= TRI_SPAN) { told = true; later(ctx, () => ctx.say(TRI_DONE, 'Any shape: ∡F matches ∡C')); }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.play(Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 }));
    await ctx.explore({ done: () => span() >= TRI_SPAN, progress: () => Math.min(1, span() / TRI_SPAN) });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== adding and taking away lengths
  const DD = FIG.DIFF;
  const DIFF_SPEC = (ins) => spec([-6.2, -2.2, 4.1, 3.9], ins, { bp: 30 });
  beat('diff-q', {
    learn: 'Constructions can do arithmetic, too. How could you build a segment of length ${AR - CO}$ from the segments $\\overline{AR}$ and $\\overline{CO}$ shown here?',
    teach: 'Look at segments AR and CO',
    ask: 'How could a straightedge and compass make a segment of length AR − CO?',
    answer: 'Copy AR onto a line, then copy CO from its end back toward its start; what is left is AR − CO.',
  }, async (ctx) => {
    await wipe(ctx);
    S.abc = S.def = S.cp = S.l = S.lName = S.dPt = S.ePt = S.fPt = S.arcDE = S.arc1 = S.arc2 = S.read = S.drag = null;
    tints(ctx, [...segs(['AR'], K.gold), ...segs(['CO'], K.pink)]);
    ctx.say();
    camNow(ctx, DIFF_SPEC());
    const mk = (pq, a, b, color) => [seg(ctx, pq[0], pq[1], { color, w: 3 }), pdot(pq[0]), pdot(pq[1]), atHeading(ctx, a, pq[0], 90, 16), atHeading(ctx, b, pq[1], 90, 16)];
    S.ar = mk(DD.AR, 'A', 'R', K.gold);
    S.co = mk(DD.CO, 'C', 'O', K.pink);
    await ctx.play(AnimGroup([Create(S.ar[0], { runTime: 0.8 }), FadeIn(S.ar.slice(1), { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(S.co[0], { runTime: 0.6 }), FadeIn(S.co.slice(1), { runTime: 0.5 })]));
  });

  const SAY_DIFF = {
    back: 'Yes: going back from Y by CO takes that much away. What\'s left, from X to the new point, is ${AR - CO}$ long.',
    on: 'Going on past Y adds CO, giving ${AR + CO}$ instead. To take CO away, copy it back toward X.',
  };
  beat('diff-guess', {
    learn: 'AR is copied onto a line as $\\overline{XY}$ here. Now copy CO from Y. Which way makes ${AR - CO}$ appear? Tap a box below, then ›.',
    teach: 'Tap one of the two boxes, then ›',
    ask: 'With the compass set to CO and its point on Y, which way should the arc go to make AR − CO?',
    answer: 'Back toward X: that takes CO away from XY, leaving XZ = AR − CO. Going on past Y would add, giving AR + CO.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AR', 'XY'], K.gold), ...segs(['CO'], K.pink)]);
    ctx.say();
    S.l = lineMobs(ctx, DD.line[0], DD.line[1]);
    S.xPt = [pdot(DD.X), atHeading(ctx, 'X', DD.X, -90, 18)];
    await ctx.play(AnimGroup([drawLine(S.l, 0.7), FadeIn(S.xPt, { runTime: 0.4 })]));
    const cp = (S.cp = compass(ctx, { at: DD.AR[0], r: 1.5, heading: 0 }));
    await ctx.play(cp.show());
    await ctx.play(cp.setTo(DD.AR[0], DD.AR[1], { runTime: 0.8 }));
    await ctx.play(cp.glow(K.gold));
    await ctx.play(cp.moveTo(DD.X, { runTime: 0.9 }));
    const k = cp.arc(-14, 14, { runTime: 0.8 });
    S.arcY = k.mob;
    await ctx.play(k.anim);
    S.yPt = [pdot(DD.Y), atHeading(ctx, 'Y', DD.Y, -45, 18)];
    S.xy = seg(ctx, DD.X, DD.Y, { color: K.gold, w: 3, z: 10 });
    await ctx.play(AnimGroup([FadeIn(S.yPt, { runTime: 0.4 }), Create(S.xy, { runTime: 0.7 })]));
    await ctx.play(cp.setTo(DD.CO[0], DD.CO[1], { runTime: 0.9 }));
    await ctx.play(cp.glow(K.pink));
    await ctx.play(cp.moveTo(DD.Y, { runTime: 0.9 }));
    // stood upright on Y, its pencil raised off ℓ, so the opening points neither way before the choice
    const h0 = cp.state().heading;
    await ctx.play(tweenAnim(0.6, (a) => cp.setState({ heading: h0 + (90 - h0) * a })));
    const w = (S.opts = options(ctx, [{ id: 'back', text: 'Back toward X' }, { id: 'on', text: 'On past Y' }]));
    await ctx.play(cam(ctx, DIFF_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'back' });
    tints(ctx, [...segs(['AR'], K.gold), ...segs(['CO'], K.pink)]);
    ctx.say(SAY_DIFF[g], 'Copy CO back toward X');
    await ctx.play(w.reveal('back'));
    await ctx.play(Indicate(S.xy, { scale: 1.04 })); // the length CO is taken from
    await ctx.wait(1); // a moment to read the note (it also keeps a quick double tap on › from skipping ahead)
  });

  // the three lines at the top of diff-show: XY = AR and YZ = CO side by side, then XZ = XY − YZ under them
  const EQ_COPY = [`${tc(K.gold, 'XY')} = ${tc(K.gold, 'AR')}`, `${tc(K.pink, 'YZ')} = ${tc(K.pink, 'CO')}`];
  const EQ_XZ = `${tc(K.truth, 'XZ')} = ${tc(K.gold, 'XY')} - ${tc(K.pink, 'YZ')}`;
  const EQ_DONE = `${tc(K.truth, 'XZ')} = ${tc(K.gold, 'AR')} - ${tc(K.pink, 'CO')}`;
  beat('diff-show', {
    learn: 'XZ is what\'s left: ${XZ = AR - CO}$ exactly. Copying a length onward adds it; copying it back takes it away.',
    teach: 'Watch XZ light up',
    ask: 'Why is XZ = AR − CO?',
    answer: 'XZ = XY − YZ because Z lies between X and Y; XY was copied from AR and YZ from CO, so substituting gives XZ = AR − CO.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AR'], K.gold), ...segs(['CO'], K.pink), ...segs(['XZ'], K.truth)]);
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const ui = ctx.uiScale, n = ctx.narrow, size = n ? 17 : 20, cx = centerX(ctx);
    const h1 = W.measure(EQ_COPY[0], { tex: true, size: size * ui }).h, gap = 8 * ui;
    const y0 = topY(ctx) + h1 / 2, y1 = y0 + h1 + gap;
    const dx = (n ? 70 : 90) * ui;
    S.eqs = [new Label(EQ_COPY[0], { space: 'hud', at: [cx - dx, y0], size, z: 30 }), new Label(EQ_COPY[1], { space: 'hud', at: [cx + dx, y0], size, z: 30 })];
    await ctx.play(cam(ctx, DIFF_SPEC(topIns(ctx, 2 * h1 + gap)), { runTime: 0.8 }));
    const k = S.cp.arc(166, 194, { runTime: 0.9 });
    S.arcZ = k.mob;
    await ctx.play(k.anim);
    S.zPt = [pdot(DD.Z), atHeading(ctx, 'Z', DD.Z, -45, 18)];
    S.yz = seg(ctx, DD.Z, DD.Y, { color: K.pink, w: 3, z: 11 });
    await ctx.play(AnimGroup([S.cp.hide(), FadeIn(S.zPt, { runTime: 0.4 }), Create(S.yz, { runTime: 0.6 })]));
    S.xz = seg(ctx, DD.X, DD.Z, { color: K.truth, w: 4, z: 12 });
    await ctx.play(Create(S.xz, { runTime: 0.8 }));
    await ctx.play(LaggedStart(S.eqs.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.5 }));
    // both rows of the morph share one left edge, so "XZ =" stays still when the row's width changes
    const left = cx - W.measure(EQ_XZ, { tex: true, size: size * ui }).w / 2;
    S.eqXZ = new Label(EQ_XZ, { space: 'hud', at: [left, y1], align: 'left', size, z: 30 });
    await ctx.play(Write(S.eqXZ, { runTime: 0.8 }));
    await ctx.wait(0.4);
    // XY and YZ give way to the lengths they copy: AR and CO fly down from the line above
    const to = new Label(EQ_DONE, { space: 'hud', at: [left, y1], align: 'left', size, z: 30 });
    await ctx.play(TransformMatchingTex(S.eqXZ, to, { extra: S.eqs, key: [['XY', null], ['YZ', null], [null, 'AR'], [null, 'CO']], runTime: 1.4 }));
    S.eqXZ = to;
    await ctx.play(Indicate(S.xz, { scale: 1.04 }));
  });

  // ================================================================== your turn: the quadrilateral PUMA
  const PM = FIG.PUMA, psegs = (ctx) => (ctx.narrow ? FIG.PUMA_SEGS_NARROW : FIG.PUMA_SEGS);
  const PCOL = { PU: K.gold, UM: K.pink, MA: K.violet, AP: K.lav };
  const PUMA_SPEC = (ctx, ins) => spec(ctx.narrow ? [-3.2, -2.1, 3.2, 6.8] : [-4.1, -2.1, 4.9, 4.5], ins, { bp: 30 });
  // the four given segments only: the build gets a beat of its own, with each step named in the caption
  beat('puma-given', {
    learn: 'One last figure. These four segments, one in each color, will be the sides of a *quadrilateral* (a four-sided figure) named PUMA.',
    teach: 'Look at the four segments',
    ask: 'What is given, and what will be built from it?',
    answer: 'Four segments, PU, UM, MA and AP; they will be the sides of a quadrilateral named PUMA.',
  }, async (ctx) => {
    await wipe(ctx);
    S.cp = S.l = S.xPt = S.yPt = S.zPt = S.xy = S.yz = S.xz = S.ar = S.co = S.eqs = S.eqXZ = S.arcY = S.arcZ = null;
    tints(ctx, []);
    ctx.say();
    camNow(ctx, PUMA_SPEC(ctx));
    // the four given segments, two rows at the top
    S.given = psegs(ctx).map((s) => [seg(ctx, s.p, s.q, { color: PCOL[s.id], w: 3 }), pdot(s.p, K.text, 3.5), pdot(s.q, K.text, 3.5),
      atHeading(ctx, s.a, s.p, 180, 10, { size: ctx.narrow ? 15 : 17 }), atHeading(ctx, s.b, s.q, 0, 10, { size: ctx.narrow ? 15 : 17 })]);
    await ctx.play(LaggedStart(S.given.map((g) => AnimGroup([Create(g[0], { runTime: 0.6 }), FadeIn(g.slice(1), { runTime: 0.5 })])), { lagRatio: 0.35 }));
  });

  beat('puma-build', {
    learn: 'First $\\overline{PU}$ is copied, as before. M must be UM from U, so the compass takes UM, swings an arc centered on U, and M is put on that arc.',
    teach: 'Watch PU copied and M put on an arc',
    ask: 'How are P, U and M placed?',
    answer: 'PU is copied first; then, since M must be UM from U, M is put on the arc of radius UM centered on U.',
  }, async (ctx) => {
    tints(ctx, [...segs(['PU'], PCOL.PU), ...segs(['UM'], PCOL.UM)]);
    ctx.say();
    const PSEGS = psegs(ctx), q = FIG.pumaAt(PM.angleU), cp = (S.cp = compass(ctx, { at: PSEGS[0].p, r: 1.2, heading: 0 })), rt = 0.7;
    const named = (p, s, deg) => [pdot(p), atHeading(ctx, s, p, deg, 17)];
    // PU first
    await ctx.play(cp.show());
    await ctx.play(cp.setTo(PSEGS[0].p, PSEGS[0].q, { runTime: rt }));
    S.pPt = named(PM.P, 'P', -135);
    await ctx.play(AnimGroup([cp.moveTo(PM.P, { runTime: rt }), FadeIn(S.pPt, { runTime: 0.4 })]));
    S.arcs = [cp.arc(-12, 12, { runTime: rt })];
    await ctx.play(S.arcs[0].anim);
    S.uPt = named(PM.U, 'U', -45);
    S.pu = seg(ctx, PM.P, PM.U, { color: PCOL.PU, w: 3 });
    await ctx.play(AnimGroup([FadeIn(S.uPt, { runTime: 0.4 }), Create(S.pu, { runTime: 0.6 })]));
    // M: any point on the arc of radius UM about U
    await ctx.play(cp.setTo(PSEGS[1].p, PSEGS[1].q, { runTime: rt }));
    await ctx.play(cp.moveTo(PM.U, { runTime: rt }));
    S.arcs.push(cp.arc(FIG.PUMA_ARC_U[0], FIG.PUMA_ARC_U[1], { runTime: 0.9 }));
    await ctx.play(S.arcs[1].anim);
    S.mPt = named(q.M, 'M', 45);
    await ctx.play(FadeIn(S.mPt, { runTime: 0.4 }));
    await ctx.play(cp.hide());
  });

  beat('puma-a', {
    learn: 'Last, A: it must be AP from P and MA from M. An arc of radius AP about P and one of radius MA about M cross at A.',
    teach: 'Watch the two arcs find A',
    ask: 'How is A found?',
    answer: 'A is where the arc of radius AP centered on P crosses the arc of radius MA centered on M; then the straightedge draws the last three sides.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AP'], PCOL.AP), ...segs(['MA'], PCOL.MA)]);
    ctx.say();
    const PSEGS = psegs(ctx), q = FIG.pumaAt(PM.angleU), cp = S.cp, rt = 0.7;
    const se = CH4.straightedge(ctx.scene, {});
    const named = (p, s, deg) => [pdot(p), atHeading(ctx, s, p, deg, 17)];
    await ctx.play(cp.show());
    // A: AP from P and MA from M
    await ctx.play(cp.setTo(PSEGS[3].p, PSEGS[3].q, { runTime: rt }));
    await ctx.play(cp.moveTo(PM.P, { runTime: rt }));
    const hA = FIG.heading(PM.P, q.A), hM = FIG.heading(q.M, q.A);
    S.arcs.push(cp.arc(hA - 18, hA + 18, { runTime: rt }));
    await ctx.play(S.arcs[2].anim);
    await ctx.play(cp.setTo(PSEGS[2].p, PSEGS[2].q, { runTime: rt }));
    await ctx.play(cp.moveTo(q.M, { runTime: rt }));
    S.arcs.push(cp.arc(hM - 14, hM + 14, { runTime: rt }));
    await ctx.play(S.arcs[3].anim);
    S.aPt = named(q.A, 'A', 200);
    await ctx.play(AnimGroup([cp.hide(), FadeIn(S.aPt, { runTime: 0.4 })]));
    const ls = [se.draw(PM.U, q.M, { side: -1, runTime: 0.6, color: PCOL.UM, width: 3 }), se.draw(q.M, q.A, { side: -1, runTime: 0.6, color: PCOL.MA, width: 3 }), se.draw(q.A, PM.P, { side: -1, runTime: 0.6, color: PCOL.AP, width: 3 })];
    for (const l of ls) await ctx.play(l.anim);
    S.sides = ls.map((l) => l.mob);
  });

  const SAY_YT = {
    no: 'Right: four sides don\'t fix a quadrilateral. Like the straw square, it can lean and keep the same four lengths.',
    yes: 'Tempting, since three sides fix a triangle. But M could have gone anywhere on its arc. The next step shows what that allows.',
  };
  beat('your-turn', {
    learn: 'Your turn: if someone else builds a PUMA from the same four segments, must theirs be congruent to this one? Tap a box below, then ›.',
    teach: 'Your turn: tap one of the two boxes, then ›',
    ask: 'Must every PUMA built from these four segments be congruent to this one?',
    answer: 'No, not necessarily: four sides don\'t fix a quadrilateral. The point M can sit anywhere on its arc, so the figure can lean into other shapes with the same four sides.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'No, not necessarily' }], { markWrong: true }));
    await ctx.play(cam(ctx, PUMA_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = (S.ytPick = await ctx.ask(w, { default: 'no' }));
    ctx.say(SAY_YT[g], 'No: a quadrilateral can flex');
    await ctx.play(w.reveal('no'));
    await ctx.play(Indicate(S.arcs[1].mob, { scale: 1.06 })); // the arc about U, where M could have gone anywhere
    await ctx.wait(1); // a moment to read the note (it also keeps a quick double tap on › from skipping ahead)
  });

  const WHY_YES = 'Three sides fix a triangle, but a four-sided frame can flex: the same four sides, different shapes. S.S.S. is for triangles only.';
  beat('your-turn-why', {
    learn: 'Watch it flex: the same four sides, different shapes. S.S.S. fixes triangles, but four sides don\'t fix a quadrilateral.',
    teach: 'Watch PUMA flex',
    ask: 'Why don\'t four sides fix a quadrilateral, when three sides fix a triangle?',
    answer: 'A four-sided frame can flex at its corners: the angle at U can change while every side keeps its length, so different shapes have the same four sides. S.S.S. is about triangles only.',
  }, async (ctx) => {
    tints(ctx, []);
    if (S.ytPick === 'yes') ctx.say(WHY_YES, 'Watch PUMA flex'); else ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    // the drawn PUMA gives way to four sides that follow the angle at U; a gray tracing of the first shape stays behind
    const q = FIG.pumaAt(PM.angleU), ui = ctx.uiScale;
    S.ghost = new PathMob([q.P, q.U, q.M, q.A], { closed: true, stroke: K.muted, width: 1.5 * ui, z: 6 });
    S.ghost.style.dash = `${6 * ui} ${4 * ui}`;
    await ctx.play(AnimGroup([fadeAnim([S.arcs.map((a) => a.mob), S.given, S.sides, S.pu], 0.6), cam(ctx, PUMA_SPEC(ctx), { runTime: 0.8 })]));
    drop([S.arcs.map((a) => a.mob), S.given, S.sides, S.pu]);
    S.arcs = S.given = S.sides = S.pu = null;
    // four plain sides and four corner dots, all read from the angle at U (nothing on it can be dragged)
    const st = (S.flex = { t: PM.angleU });
    const at = () => FIG.pumaAt(st.t), corner = (k) => () => at()[k];
    const ids = ['P', 'U', 'M', 'A'], cols = [PCOL.PU, PCOL.UM, PCOL.MA, PCOL.AP];
    S.frame = [...ids.map((k, i) => seg(ctx, corner(k), corner(ids[(i + 1) % 4]), { color: cols[i], w: 3, z: 10 })), ...ids.map((k) => pdot(corner(k)))];
    drop([S.mPt, S.aPt, S.pPt, S.uPt]);
    // each name sits outside the shape, away from the corner's two sides (A and M read their heading from the shape's middle)
    const mid = () => { const p = at(); return [(p.P[0] + p.U[0] + p.M[0] + p.A[0]) / 4, (p.P[1] + p.U[1] + p.M[1] + p.A[1]) / 4]; };
    const out = (k) => () => { const p = at()[k], c = mid(); return FIG.heading(c, p); };
    S.pPt = [atHeading(ctx, 'P', q.P, 215, 18)];
    S.uPt = [atHeading(ctx, 'U', q.U, -35, 18)];
    S.mPt = [atHeading(ctx, 'M', corner('M'), out('M'), 18)];
    S.aPt = [atHeading(ctx, 'A', corner('A'), out('A'), 18)];
    ctx.scene.add(S.ghost);
    await ctx.play(AnimGroup([LaggedStart(S.frame.slice(0, 4).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), FadeIn(S.frame.slice(4), { runTime: 0.4 }), FadeIn([...S.pPt, ...S.uPt, ...S.mPt, ...S.aPt], { runTime: 0.4 })]));
    const bend = (to, runTime) => { let t0 = 0; return tweenAnim(runTime, (a) => { st.t = t0 + (to - t0) * a; }, { begin: () => { t0 = st.t; } }); };
    await ctx.play(bend(PM.bends[0], 1.6));
    await ctx.wait(0.4);
    await ctx.play(bend(PM.bends[1], 2));
    await ctx.play(Indicate(S.ghost, { scale: 1.03 }));
  });

  // ================================================================== back to △ABC
  const RES_SAY = {
    yes: 'You said yes, and it\'s true: copy one side, swing two arcs, and S.S.S. guarantees the copy is exact.',
    no: 'It can be done after all: copy one side, swing two arcs, and S.S.S. guarantees the copy is exact.',
  };
  beat('resolve', {
    learn: 'Back to △ABC: yes, it can be copied exactly. Copy one side, swing two arcs, and S.S.S. guarantees the copy is exact.',
    teach: 'Compare your guess with the copy',
    ask: 'Can △ABC be copied exactly with only a straightedge and a compass? How?',
    answer: 'Yes: copy AB onto a line as DE, swing an arc of radius AC about D and one of radius BC about E; they cross at F, and △DEF ≅ △ABC by S.S.S.',
  }, async (ctx) => {
    await wipe(ctx);
    S.frame = S.flex = S.ghost = S.mPt = S.aPt = S.pPt = S.uPt = S.cp = null;
    useTri(ctx);
    tints(ctx, []);
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    w.setDraft(S.hookPick || 'yes');
    w.lock();
    camNow(ctx, TRI_SPEC({ bottom: w.inset().bottom }));
    ctx.say(RES_SAY[S.hookPick] || RES_SAY.yes, 'Compare your guess with the copy');
    const abc = (S.abc = tri(ctx, ABC)), def = (S.def = tri(ctx, { D: DF.D, E: DF.E, F: TF }));
    await ctx.play(AnimGroup([abc.show({ runTime: 0.9 }), w.show()]));
    const arcs = [arcMob(ctx, DF.D, FIG.AB_LEN, -14, 14), arcMob(ctx, DF.D, FIG.AC_LEN, FIG.TRI_ARC_D[0], FIG.TRI_ARC_D[1]), arcMob(ctx, DF.E, FIG.BC_LEN, FIG.TRI_ARC_E[0], FIG.TRI_ARC_E[1])];
    S.resArcs = arcs;
    S.l = lineMobs(ctx, TLINE[0], TLINE[1]);
    await ctx.play(AnimGroup([drawLine(S.l, 0.6), LaggedStart(arcs.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.5 })]));
    await ctx.play(def.show({ runTime: 0.9 }));
    await ctx.play(LaggedStart([
      AnimGroup([abc.mark('AB', { n: 1, color: K.gold }), def.mark('DE', { n: 1, color: K.gold })]),
      AnimGroup([abc.mark('CA', { n: 2, color: K.pink }), def.mark('FD', { n: 2, color: K.pink })]),
      AnimGroup([abc.mark('BC', { n: 3, color: K.violet }), def.mark('EF', { n: 3, color: K.violet })]),
    ], { lagRatio: 0.5 }));
    await ctx.play(w.reveal('yes'));
  });

  const KEEP = [
    'A compass copies a length exactly: every point of a circle is the same distance, the radius, from its center.',
    'Copied lengths fix a triangle (S.S.S.), so a whole triangle, and an angle inside one, can be copied exactly.',
    'Copying a length onward adds it; copying it back takes it away.',
    'Four sides don\'t fix a quadrilateral: it can flex.',
  ];
  beat('takeaway', {
    learn: 'What to keep: a compass copies lengths exactly. Copied lengths fix triangles by S.S.S., so angles and whole triangles can be copied too.',
    teach: 'What to keep from this lesson',
    ask: 'What does a compass copy, and why does that let us copy angles and triangles?',
    answer: 'Lengths. Three copied sides make a congruent triangle by S.S.S., so a triangle, and an angle placed inside a triangle, can be copied exactly.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    S.abc = S.def = S.opts = S.resArcs = S.l = null;
    tints(ctx, []);
    ctx.say();
    const rows = numbered(ctx, KEEP, { size: ctx.narrow ? 14 : 18 });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser: a rusted compass
  beat('teaser', {
    learn: 'Next: a friend\'s compass has rusted stuck at one opening. Can it still find the exact middle of a segment?',
    teach: 'Next: More Constructions',
    ask: 'Could a compass stuck at one opening still find the exact middle of a segment?',
    answer: 'The next lesson shows how: step in from both ends by the stuck opening, then bisect the shorter segment, which has the same middle.',
  }, async (ctx) => {
    await wipe(ctx);
    S.keep = null;
    tints(ctx, []);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const name = 'Next: More Constructions', size = n ? 17 : 20;
    const titled = ui === 1; // learning mode only: in teaching mode the direction already names the next lesson
    const th0 = titled ? W.measure(name, { size: size * ui }).h : 0;
    S.next = titled ? T(name, [centerX(ctx), topY(ctx) + th0 / 2], { size }) : null;
    camNow(ctx, spec([-4.5, -2.4, 4.5, 3.2], topIns(ctx, th0 + 8 * ui)));
    if (S.next) await ctx.play(Write(S.next, { runTime: 0.8 }));
    S.seg = [seg(ctx, [-4, -2], [4, -2]), pdot([-4, -2]), pdot([4, -2]), atHeading(ctx, 'A', [-4, -2], 180, 14), atHeading(ctx, 'B', [4, -2], 0, 14)];
    await ctx.play(AnimGroup([Create(S.seg[0], { runTime: 0.8 }), FadeIn(S.seg.slice(1), { runTime: 0.5 })]));
    const cp = (S.cp = CH4.compass(ctx.scene, { at: [-1.4, -2], r: 1.8, heading: 0, leg: 3, rust: true }));
    await ctx.play(cp.show());
    await ctx.play(cp.open(3.2));
    await ctx.wait(0.3);
    await ctx.play(cp.open(3.4));
  });

  root.LESSON = { title: 'Constructions', beats, tint: [] };
})(window);
