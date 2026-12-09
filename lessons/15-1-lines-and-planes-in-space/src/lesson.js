// "Lines and Planes in Space": the opening quote, then the beats, written for someone meeting solid geometry for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries
// its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first
// real beat (stairs) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: gold a line perpendicular to a plane (ℓ, the block's upright edges, q); pink the leaning line m; lavender the
// lines lying in a plane through the foot of a perpendicular (n, o, the wall's upright line through T); periwinkle (called violet)
// the walls' planes B, C and D. Points, the block, the railing and k white; the ground (plane A) and every other plane gray.
// The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Line, Dot, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, MoveAlong } = E;
  const FIG = root.FIG, K = FIG.K, RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const k of ['sp', 'sp2']) if (S[k]) { S[k].destroy(); S[k] = null; }
  }
  const newSpace = (ctx, o) => { if (S.sp) S.sp.destroy(); S.sp = CH15.space(ctx.scene, o); return S.sp; };
  // the box of some 3D points as the space projects them now
  const boxOf = (sp, pts, p = 0.5) => {
    const q = pts.map((x) => sp.view().project(x));
    return [Math.min(...q.map((v) => v[0])) - p, Math.min(...q.map((v) => v[1])) - p, Math.max(...q.map((v) => v[0])) + p, Math.max(...q.map((v) => v[1])) + p];
  };
  const joinBox = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  // a plane's name: a capital in a gray frame at a 3D point (letter colored like the plane's role)
  const tag = (sp, p3, letter, color = K.text) => {
    const ob = sp.label(p3, `\\mathrm{${letter}}`, { color, size: 17, dir: () => null, gap: 0 });
    const lab = ob.label, mk = lab.createEl;
    lab.createEl = function () { const el = mk.call(this); el.style.border = `1px solid ${K.muted}`; el.style.padding = '1px 5px'; return el; };
    return ob;
  };
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  // a gray counter just above the caption band, and a status line at the top of the stage
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const topAt = (ctx, k = 0) => [centerX(ctx), ctx.insets.top + (16 + 26 * k) * ctx.uiScale];
  const topIns = (ctx, rows = 1) => ({ top: Math.round((8 + 26 * rows) * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
  // a pick item for CH7.pick from a CH15 segment: the segment's mob, a wide transparent hit band, a mark below-left of its
  // left end (clear of the meeting points, which lie far to the right)
  const segItem = (ctx, sp, id, seg, label) => {
    const pts = () => seg.ends3().map((p) => sp.view().project(p));
    // the band bends by a hair at its middle so a level segment's box is not zero-high (a zero-high box counts as hidden)
    const band = () => { const [a, c] = pts(); return [a, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.004], c]; };
    const hit = new E.PathMob(band(), { stroke: '#000000', strokeOpacity: 0, width: 24 * ctx.uiScale, cap: 'butt', z: 7.5 });
    hit.addUpdater(() => { hit.pts = band(); });
    return {
      id, mob: seg.mob, hit, hitMode: 'stroke', label,
      markAt: () => { const [a] = pts(), k = 26 * ctx.uiScale / ctx.scene.cam.s; return [a[0] - k, a[1] - 0.7 * k]; },
    };
  };

  // ================================================================== the impossible staircase (hook)
  const ST = FIG.STAIRS;
  const noteText = (ctx) => (ctx.narrow ? 'After M. C. Escher’s print Ascending and Descending' : 'A drawing standing in for M. C. Escher’s print Ascending and Descending (1960)');
  const makeNote = (ctx) => T(noteText(ctx), topAt(ctx), { size: ctx.narrow ? 12 : 14, color: K.muted });
  beat('stairs', {
    learn: 'In a print by M. C. Escher, people on a rooftop staircase climb at every step, yet keep coming around again.',
    teach: 'An impossible staircase, after a print.',
    ask: 'What is strange about the staircase in the print?',
    answer: 'The people on its outside climb at every step, yet they go around and around: the staircase can exist only in a drawing.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, ST.box, topIns(ctx));
    S.stairs = FIG.stairs(ctx);
    S.note = makeNote(ctx);
    await ctx.play(S.stairs.show());
    await ctx.play(FadeIn(S.note, { runTime: 0.6 }));
  });

  const STAIRS_OPTS = [{ id: 'no', text: 'No, it cannot be built' }, { id: 'yes', text: 'Yes, if it is built carefully' }, { id: 'round', text: 'Only if the loop is round' }];
  beat('stairs-q', {
    learn: 'Could a real staircase climb at every step, yet bring you back to the start? Tap a box below; we answer it at the end.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Could a real staircase climb at every step and still bring you back to where you began?',
    answer: 'Held until the end: no. Every tread lies in a level plane, each step up reaches a higher one, and parallel planes never meet.',
  }, async (ctx) => {
    ctx.say();
    const dot = new Dot(FIG.walkPath()[0], { r: 5, style: { fill: K.text, stroke: 'none', width: 0 }, z: 12 });
    // the "?" sits just outside the loop, above-left of the first step
    const m = ST.mid[0][0];
    const q = new Label('?', { at: [m[0] - 0.5, m[1] + 1.1], size: 30, color: K.text, z: 12 });
    S.walker = [dot, q];
    await ctx.play(FadeIn(dot, { runTime: 0.3 }));
    await ctx.play(MoveAlong(dot, FIG.walkPath(), { runTime: 5 }));
    await ctx.play(FadeIn(q, { runTime: 0.4 }));
    const w = (S.opts = options(ctx, STAIRS_OPTS));
    await ctx.play(cam(ctx, ST.box, ins(topIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.stairsGuess = await ctx.ask(w, { default: 'no' });
    ctx.say('Your guess is saved. To settle it, we first need to see how lines and planes can sit in space.', 'Guess saved; it comes back at the end.');
    await ctx.play(Indicate(q, { scale: 1.6, runTime: 1 }));
  });

  // ================================================================== into space: the block world
  const B = FIG.BLOCK;
  const blockSpace = (ctx, view = {}) => newSpace(ctx, Object.assign({ scale: B.scale, at: B.at }, view));
  // plane A's tag: at the front-left corner, or (once the block is gone and k runs to the front-left) the back-left one
  const groundTag = (sp, at = [-5.7, -4.3, 0]) => tag(sp, at, 'A');
  // the block world's pieces (not on stage yet)
  const makeBlock = (sp, o = {}) => {
    const Bk = {};
    Bk.ground = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: B.ground.a, b: B.ground.b });
    Bk.tagA = groundTag(sp, o.tagAt);
    Bk.box = sp.box(B.box.corner, B.box.dims);
    if (o.rail) {
      Bk.rail = sp.seg(B.rail.a, B.rail.b, { color: K.text, width: 2.5 });
      Bk.posts = B.rail.posts.map((x) => sp.seg([x, -4, 0], [x, -4, 1.2], { color: K.muted, width: 1.5 }));
    }
    return Bk;
  };
  const wallPlane = (sp, w, color = K.peri, opacity = 0.12) => sp.plane(w, { fill: color, fillOpacity: opacity, stroke: color, width: 1 });
  const groundBox = (sp, extra = []) => boxOf(sp, [[-7, -5, 0], [7, -5, 0], [7, 5, 0], [-7, 5, 0], ...extra], 0.4);
  const BLOCK_PTS = [[-4, -2.5, 4], [4, -2.5, 4], [4, 2.5, 4], [-4, 2.5, 4]];

  beat('space', {
    learn: 'Most figures so far lay flat on one plane, the page; a few, like the cube, stood in space. Buildings and stairs live there too.',
    teach: 'From the flat page into space.',
    ask: 'How is space different from the flat page?',
    answer: 'On the page a figure lies in one plane; in space lines and planes can sit in new ways (a line above a plane, two planes meeting).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    // the ground's own rectangle, seen from straight above (it looks like a flat page), then tipped to a slant
    const sp = blockSpace(ctx, { yaw: 0, pitch: 90 });
    S.ground = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: B.ground.a, b: B.ground.b });
    camNow(ctx, sp.region(0.4, { anyView: true }));
    await ctx.play(S.ground.show({ runTime: 0.8 }));
    await ctx.wait(0.4);
    await ctx.play(sp.turnTo({ yaw: -30, pitch: 20 }, { runTime: 2.4 }));
  });

  beat('plane-drawn', {
    learn: 'A plane goes on forever, so we can’t draw all of it. We draw a rectangle lying in it, seen at a slant, and name the plane: plane A.',
    teach: 'A plane: drawn as a slanted rectangle.',
    ask: 'How do we draw a plane, which goes on forever?',
    answer: 'As a rectangle lying in it, seen at a slant (so it looks like a parallelogram), with a capital letter in a small frame: plane A.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(cam(ctx, groundBox(sp, BLOCK_PTS), null, 1));
    await ctx.play(S.ground.flash());
    S.tagA = groundTag(sp);
    await ctx.play(S.tagA.show({ runTime: 0.6 }));
  });

  beat('building', {
    learn: 'A plain block stands in for the building, on the ground’s plane A. In front runs a railing, like the one a person leans on in the print.',
    teach: 'A block and its railing on plane A.',
    ask: 'What stands on plane A?',
    answer: 'A plain block standing in for the building, and in front of it a railing on three gray posts.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.box = sp.box(B.box.corner, B.box.dims);
    S.rail = sp.seg(B.rail.a, B.rail.b, { color: K.text, width: 2.5 });
    S.posts = B.rail.posts.map((x) => sp.seg([x, -4, 0], [x, -4, 1.2], { color: K.muted, width: 1.5 }));
    await ctx.play(S.box.show({ runTime: 1.2 }));
    await ctx.play(LaggedStart(S.posts.map((p) => p.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(S.rail.show({ runTime: 0.8 }));
  });

  const TURN_NEED = 60;
  const turnText = (d) => `turned: ${Math.min(TURN_NEED, Math.round(d))}° of ${TURN_NEED}°`;
  beat('turn', {
    learn: 'Drag across the picture to turn the block. Watch the railing as you look at it from different sides.',
    teach: 'Drag the picture to turn the block.',
    ask: 'As you turn the block, what stays true of the railing?',
    answer: 'From every side it stays level: the same height above the ground along its whole length.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    S.counter = T(turnText(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, sp.region(0.3, { anyView: true }), counterIns(ctx), 0.8), FadeIn(S.counter, { runTime: 0.4 })]));
    const ob = (S.orbit = sp.orbit({ id: 'block', yaw: [-75, 15], pitch: [10, 35] }));
    ob.on('change', () => S.counter.setContent(turnText(ob.turned())));
    ob.on('release', () => {
      ctx.store.view = ob.draft(); ctx.store.turned = ob.turned();
      if (ob.turned() >= TURN_NEED) sayNow(ctx, 'From every side, the railing stays level: the same height above the ground along its whole length.', 'The railing stays level.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.view) ob.setDraft(ctx.store.view);
      S.counter.setContent(turnText(ctx.store.turned || TURN_NEED));
      ob.lock();
      return;
    }
    await ctx.explore({ done: () => ob.turned() >= TURN_NEED });
    ob.lock();
    await moveOn(ctx);
  });

  // ================================================================== a line and a plane that never meet
  const LN = FIG.LINES;
  const lineZ = (name, x) => LN[name].z(x);
  const linePt = (name, x) => [x, LN[name].y, lineZ(name, x)];
  const linesSpace = (ctx) => newSpace(ctx, LN.view);
  const linesPlane = (sp) => sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: LN.patch.a, b: LN.patch.b });
  const linesTag = (sp) => tag(sp, [-5.75, -3.5, 0], 'A');
  const LINES_PTS = [[-6, -4, 0], [6, -4, 0], [6, 4, 0], [-6, 4, 0], [-5, 2.5, 4.2]];
  const MEET_SAY = {
    level: 'Yes. The steep line meets plane A just past its end, and the gentle one far away. The level line keeps its height and never meets it.',
    gentle: 'It looks almost level, but it sinks a little with every step to the right, so far away it meets plane A. Only the level line never does.',
    steep: 'The steep line meets plane A just past its end. The level line keeps its height forever, so it never meets the plane.',
  };
  beat('meet-q', {
    learn: 'Three lines above plane A; gray dashes show each end’s height. Picture each going on forever. Tap the line that never meets plane A.',
    teach: 'Tap one of the three white lines.',
    ask: 'Each line goes on forever both ways. Which of the three never meets plane A?',
    answer: 'The level one. The steep line meets plane A just past its drawn end and the gentle one far to the right (10 units on); the level line keeps its height and never meets it.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = linesSpace(ctx);
    camNow(ctx, boxOf(sp, LINES_PTS, 0.4));
    S.plane = linesPlane(sp);
    S.tagA = linesTag(sp);
    S.lines = {};
    const drops = [];
    for (const name of ['level', 'gentle', 'steep']) {
      S.lines[name] = sp.seg(linePt(name, LN.x0), linePt(name, LN.x1), { color: K.text, width: 2.5 });
      for (const x of [LN.x0, LN.x1]) {
        drops.push(sp.seg(linePt(name, x), [x, LN[name].y, 0], { color: K.muted, width: 1.2, dash: '4 4' }));
        drops.push(sp.point([x, LN[name].y, 0], { color: K.muted, size: 2.5 }));
      }
    }
    S.drops = drops;
    await ctx.play(AnimGroup([S.plane.show({ runTime: 0.6 }), S.tagA.show({ runTime: 0.6 })]));
    await ctx.play(LaggedStart(['steep', 'gentle', 'level'].map((k) => S.lines[k].show({ runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(drops.map((d) => d.show({ runTime: 0.4 })), { lagRatio: 0.15 }));
    const items = ['level', 'gentle', 'steep'].map((k) => segItem(ctx, sp, k, S.lines[k], `${k} line`));
    const w = (S.pick = CH7.pick(ctx.scene, items));
    const g = await ctx.ask(w, { default: 'level' });
    ctx.say(MEET_SAY[g] || MEET_SAY.level, 'Only the level line never meets plane A.');
    // the lines go on: each extends gray and dashed both ways; the plane grows to show where the gentle one lands
    const ext = {
      level: [-8, 12], gentle: [-8, 11.2], steep: [-6.5, 4.2],
    };
    const exts = Object.entries(ext).map(([name, [a, b]]) => sp.seg(linePt(name, a), linePt(name, b), { color: K.muted, width: 1.5, dash: '6 5' }));
    const meets = [[FIG.meetX(LN.steep), LN.steep.y, 0], [FIG.meetX(LN.gentle), LN.gentle.y, 0]].map((p) => sp.point(p, { color: K.text, size: 4.5 }));
    S.exts = [...exts, ...meets];
    const far = boxOf(sp, [[-8, -4, 0], [12.5, -4, 0], [12.5, 4, 0], [-8, 4, 0], [-8, 0, LN.gentle.z(-8)], [-6.5, 2.5, LN.steep.z(-6.5)]], 0.4);
    await ctx.play(AnimGroup([S.plane.toPatch({ a: [-8, 12.5] }, { runTime: 1 }), cam(ctx, far, null, 1)]));
    await ctx.play(AnimGroup(exts.map((m) => m.show({ runTime: 1.2 }))));
    await ctx.play(LaggedStart(meets.map((m) => m.show({ runTime: 0.4 })), { lagRatio: 0.6 }));
    await ctx.play(w.reveal('level'));
  });

  // the tilting line: its height at x, where it meets plane A, and its parts above and below the plane
  const TL = FIG.TILT, TX = [-6.5, 6.5];
  const tiltZ = (x) => TL.level + (S.zR - TL.level) * (x - TL.L[0]) / (TL.Rx - TL.L[0]);
  const tiltParts = () => {
    const xm = FIG.tiltMeet(S.zR);
    const P = (x) => [x, 0, tiltZ(x)];
    if (xm === null || xm <= TX[0] || xm >= TX[1]) return { above: [P(TX[0]), P(TX[1])], below: null };
    return S.zR < TL.level ? { above: [P(TX[0]), P(xm)], below: [P(xm), P(TX[1])] } : { above: [P(xm), P(TX[1])], below: [P(TX[0]), P(xm)] };
  };
  const tiltStatus = () => {
    const xm = FIG.tiltMeet(S.zR);
    if (xm === null) return 'never meets plane A';
    if (xm > 6) return 'meets plane A far to the right';
    if (xm < -6) return 'meets plane A far to the left';
    return 'meets plane A at the gray dot';
  };
  const ZSPAN = TL.z[1] - TL.z[0];
  const zOfT = (t) => TL.z[0] + ZSPAN * t;
  const tOfZ = (z) => (z - TL.z[0]) / ZSPAN;
  beat('tilt', {
    learn: 'Drag the big white dot along the gray dashed post to tilt the line. The words at the top say where it meets plane A. Make it never meet.',
    teach: 'Drag the white dot on the gray dashed post.',
    ask: 'How must a line sit so that it never meets plane A?',
    answer: 'Level. Tilted even a little, it meets plane A somewhere (far away if the tilt is small); only a level line never meets it.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([fadeOf([S.pick ? S.pick.mobs : [], ...Object.values(S.lines).map((l) => l.mobs), ...S.drops.map((d) => d.mobs), ...S.exts.map((d) => d.mobs)], 0.5), S.plane.toPatch({ a: LN.patch.a }, { runTime: 0.8 })]));
    for (const o of [...Object.values(S.lines), ...S.drops, ...S.exts]) o.destroy();
    S.zR = 0.6;
    const above = sp.seg(() => tiltParts().above[0], () => tiltParts().above[1], { color: K.text, width: 2.5 });
    const below = sp.seg(() => (tiltParts().below || tiltParts().above)[0], () => (tiltParts().below || tiltParts().above)[1], { color: K.text, width: 2, behind: true });
    below.mob.addUpdater(() => { below.mob.style.strokeOpacity = tiltParts().below ? 1 : 0; });
    const meet = sp.point(() => [Math.max(-6, Math.min(6, FIG.tiltMeet(S.zR) ?? 0)), 0, 0], { color: K.muted, size: 4.5 });
    meet.dot.addUpdater(() => { const xm = FIG.tiltMeet(S.zR); meet.dot.style.opacity = xm !== null && Math.abs(xm) <= 6 ? 1 : 0; });
    const post = sp.seg([TL.Rx, 0, TL.z[0]], [TL.Rx, 0, TL.z[1]], { color: K.muted, width: 1, dash: '3 4' });
    const fixed = sp.point(TL.L, { color: K.muted, size: 4 });
    S.tilt = { above, below, meet, post, fixed };
    S.status = T(tiltStatus(), topAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.text });
    S.status.addUpdater(() => S.status.setContent(tiltStatus()));
    const box = boxOf(sp, [...LINES_PTS, [-6.5, 0, 3]], 0.4);
    await ctx.play(cam(ctx, box, topIns(ctx), 0.6));
    await ctx.play(AnimGroup([post.show({ runTime: 0.4 }), fixed.show({ runTime: 0.4 }), above.show({ runTime: 0.8 }), below.show({ runTime: 0.8 }), meet.show({ runTime: 0.4 }), FadeIn(S.status, { runTime: 0.4 })]));
    const proj = sp.track.segment([TL.Rx, 0, TL.z[0]], [TL.Rx, 0, TL.z[1]], { snaps: [tOfZ(TL.level)], snapTol: TL.snapTol / ZSPAN });
    sp.spot('down', [TL.Rx, 0, 0.9]);
    sp.spot('level', [TL.Rx, 0, TL.level]);
    const h = (S.hR = CH10.handle(ctx.scene, proj.at(tOfZ(S.zR)), { id: 'R', project: proj, valueText: () => tiltStatus() }));
    const leveled = () => Math.abs(S.zR - TL.level) < 1e-6;
    h.on('change', (v) => { S.zR = zOfT(proj.param(v.p)); ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved && leveled()) S.leveled = true;
      ctx.store.zR = S.zR; ctx.store.leveled = !!S.leveled;
      if (S.leveled && leveled()) sayNow(ctx, 'Tilted even a little, it meets plane A somewhere. Only a level line never meets it: then the line and the plane are parallel.', 'Level: the line never meets the plane.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.zR = ctx.store.zR ?? TL.level;
      h.setDraft(proj.at(tOfZ(S.zR)));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => !!S.leveled && leveled() });
    h.lock();
    await moveOn(ctx);
  });

  beat('parallel-def', {
    learn: 'So here is the definition. Recall that iff, short for “if and only if”, means each half of the sentence follows from the other.',
    teach: 'Parallel: line and plane never meet.',
    ask: 'When is a line parallel to a plane?',
    answer: 'Exactly when the two never meet: a line is parallel to a plane iff the two have no point in common.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(fadeOf([S.hR.mobs, S.status, S.tilt.post.mobs], 0.4));
    const c = (S.card = cardOf(ctx, 'Parallel line and plane (definition)', 'A line is parallel to a plane iff the two never meet.'));
    await ctx.play(cam(ctx, boxOf(sp, [...LINES_PTS, [-6.5, 0, 3]], 0.4), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== a line perpendicular to a plane
  const FT = FIG.FOOT;
  const footSpace = (ctx) => newSpace(ctx, { scale: FT.scale, at: FT.at });
  const FOOT_PTS = [[-4, -3, 0], [4, -3, 0], [4, 3, 0], [-4, 3, 0], [0, 0, FT.ell + 0.5], [0, 0, -FT.below]];
  const footBox = (sp, extra = []) => boxOf(sp, [...FOOT_PTS, ...extra], 0.5);
  // the foot world's ground, ℓ and P (made once; `place` puts them on stage at once)
  const makeFoot = (sp) => {
    const F = {};
    F.plane = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: FT.patch.a, b: FT.patch.b });
    F.tagA = tag(sp, [-3.3, -2.5, 0], 'A');
    F.ell = sp.seg(FT.P, [0, 0, FT.ell], { color: K.gold, width: 2.5 });
    F.ellLow = sp.seg(FT.P, [0, 0, -FT.below], { color: K.gold, width: 2, behind: true });
    F.ellName = sp.label([0, 0, FT.ell], '\\ell', { color: K.gold, size: 22, dir: 20, gap: 8 });
    F.P = sp.point(FT.P, { name: 'P', dir: 200 });
    return F;
  };
  const nEnd = (k = 1) => () => FIG.nDir(S.theta).map((v) => v * FT.n * k);
  // right-angle marks are drawn larger on a phone, where 0.45 units is only a few pixels
  const rightSize = (ctx) => (ctx.narrow ? 1 : 0.45);
  const makeNO = (ctx, sp) => {
    S.n = sp.seg(nEnd(-1), nEnd(1), { color: K.lav, width: 2.5 });
    // n's name sits at the end away from its handle (the handle rides the other end)
    S.nName = sp.label(nEnd(-1.13), 'n', { color: K.lav, size: 20, dir: () => null, gap: 0 });
    S.o = sp.seg([0, -FT.n, 0], [0, FT.n, 0], { color: K.lav, width: 2.5 });
    S.oName = sp.label([0, FT.n * 1.13, 0], 'o', { color: K.lav, size: 20, dir: () => null, gap: 0 });
    S.rN = sp.right(FT.P, [0, 0, 1], () => FIG.nDir(S.theta), { size: rightSize(ctx) });
    S.rO = sp.right(FT.P, [0, 0, 1], [0, 1, 0], { size: rightSize(ctx) });
  };

  beat('edges', {
    learn: 'Each upright edge of the block stands straight up. Here is one alone: line $\\ell$, meeting plane A at the point P.',
    teach: '$\\ell$ stands on plane A at P.',
    ask: 'How do the block’s upright edges sit on the ground?',
    answer: 'Each stands straight up and meets plane A in one point; one of them, alone, is line ℓ meeting plane A at P.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    let sp = blockSpace(ctx);
    const Bk = makeBlock(sp);
    camNow(ctx, groundBox(sp, [...BLOCK_PTS, [-4, -2.5, 5.4], [4, 2.5, 5.4]]));
    await ctx.play(AnimGroup([Bk.ground.show({ runTime: 0.6 }), Bk.tagA.show({ runTime: 0.6 }), Bk.box.show({ runTime: 0.8 })]));
    const corners = [[-4, -2.5], [4, -2.5], [4, 2.5], [-4, 2.5]];
    const ups = corners.map(([x, y], i) => sp.seg([x, y, 0], [x, y, 5.4], { color: K.gold, width: 2.5, behind: i === 3 }));
    const downs = corners.map(([x, y]) => sp.seg([x, y, 0], [x, y, -1.2], { color: K.gold, width: 2, behind: true }));
    const feet = corners.map(([x, y]) => sp.point([x, y, 0], { size: 4 }));
    await ctx.play(LaggedStart(ups.map((m) => m.show({ runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([...downs.map((m) => m.show({ runTime: 0.5 })), ...feet.map((m) => m.show({ runTime: 0.4 }))]));
    await ctx.wait(0.5);
    await wipe(ctx, 0.5);
    sp = footSpace(ctx);
    S.theta = 0;
    S.foot = makeFoot(sp);
    camNow(ctx, footBox(sp));
    const F = S.foot;
    await ctx.play(AnimGroup([F.plane.show({ runTime: 0.6 }), F.tagA.show({ runTime: 0.6 })]));
    await ctx.play(AnimGroup([F.ell.show({ runTime: 0.8 }), F.ellLow.show({ runTime: 0.8 }), F.P.show({ runTime: 0.5 })]));
    await ctx.play(F.ellName.show({ runTime: 0.5 }));
  });

  beat('no-angle', {
    learn: 'We’d like to call $\\ell$ perpendicular to plane A. But perpendicular means meeting at right angles, and a line and a plane make no angle.',
    teach: 'A line and a plane form no angle.',
    ask: 'Why can’t we just say ℓ makes a right angle with plane A?',
    answer: 'An angle is made by two rays or lines; a plane is not a line, so a line and a plane form no angle at all.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.wob = { d: 0, r: 0.01 };
    const arc = sp.arc(FT.P, [0, 0, 1], () => FIG.nDir(S.wob.d).map((v, i) => (i === 2 ? 0 : v)), { r: 1.1, color: K.muted });
    arc.mob.addUpdater(() => { arc.mob.partial = [0, Math.max(0.001, S.wob.r)]; });
    const q = sp.label([0.9, -0.9, 0], '?', { color: K.muted, size: 24, dir: () => null, gap: 0 });
    S.noAngle = [arc, q];
    await ctx.play(arc.show({ runTime: 0.01 }));
    await ctx.play(E.tween(S.wob, { r: 1 }, { runTime: 0.6 }));
    await ctx.play(E.tween(S.wob, { d: 120 }, { runTime: 0.9 }));
    await ctx.play(E.tween(S.wob, { d: -70 }, { runTime: 1.1 }));
    await ctx.play(E.tween(S.wob, { d: 40, r: 0.01 }, { runTime: 0.8 }));
    await ctx.play(arc.hide({ runTime: 0.3 }));
    await ctx.play(q.show({ runTime: 0.5 }));
  });

  const FOOT_OPTS = [{ id: 'foot', text: 'The lines in plane A through P' }, { id: 'every', text: 'Every line in plane A' }, { id: 'rim', text: 'The edges of the drawn rectangle' }];
  const FOOT_SAY = {
    foot: 'Yes. A line of plane A through P meets $\\ell$, so they form an angle. Here two such lines, $n$ and $o$, each make a right angle with it.',
    every: 'A line of plane A that misses P never meets $\\ell$, so they form no angle at all. The lines through P, like $n$ and $o$, do.',
    rim: 'The rectangle is only our drawing of the plane; its edges could be anywhere. The lines through P, like $n$ and $o$, are what count.',
  };
  beat('foot-q', {
    learn: 'An angle needs two lines. So which lines of plane A should $\\ell$ make right angles with? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which lines of plane A should ℓ make right angles with, for us to call it perpendicular to the plane?',
    answer: 'The lines of plane A through P: only they meet ℓ and so form an angle with it. Here n and o each make a right angle with ℓ.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(fadeOf(S.noAngle[1].mobs, 0.3));
    await ctx.play(S.foot.P.flash());
    const w = (S.opts = options(ctx, FOOT_OPTS));
    await ctx.play(cam(ctx, footBox(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'foot' });
    ctx.say(FOOT_SAY[g] || FOOT_SAY.foot, 'Test $\\ell$ against the lines through P.');
    await ctx.play(w.reveal('foot'));
    makeNO(ctx, sp);
    await ctx.play(AnimGroup([S.n.show({ runTime: 0.8 }), S.o.show({ runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.nName.show({ runTime: 0.4 }), S.oName.show({ runTime: 0.4 })]));
    await ctx.play(LaggedStart([S.rN.show({ runTime: 0.4 }), S.rO.show({ runTime: 0.4 })], { lagRatio: 0.6 }));
  });

  // n's dot rides a circle of radius 3 about P in plane A
  const SPIN_NEED = 180;
  const spinText = (d) => `turned: ${Math.min(SPIN_NEED, Math.round(d))}° of ${SPIN_NEED}°`;
  const angTex = (a, b) => `\\text{angle between } ${a} \\text{ and } ${b}`;
  const nHandle = (ctx, sp, snaps = []) => {
    const proj = sp.track.circle(FT.P, [1, 0, 0], [0, 1, 0], FT.n, { snaps, snapTol: 4 });
    const h = CH10.handle(ctx.scene, proj.at(S.theta), { id: 'n', project: proj, valueText: () => `n points at ${Math.round(S.theta)} degrees` });
    h.on('change', (v) => { S.theta = proj.param(v.p); ctx.scene.requestRender(); });
    return { h, proj };
  };
  beat('spin', {
    learn: 'Drag the white dot at the end of $n$ to turn it around P in plane A. Watch the angle between $\\ell$ and $n$, shown at the top.',
    teach: 'Drag the white dot at the end of $n$ around P.',
    ask: 'As n turns around P in plane A, what happens to the angle between ℓ and n?',
    answer: 'It stays 90°: wherever n points, it makes a right angle with ℓ.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    await ctx.play(AnimGroup([S.opts.hide(), S.o.hide({ runTime: 0.5 }), S.oName.hide({ runTime: 0.5 }), S.rO.hide({ runTime: 0.5 })]));
    S.ro = CH10.readout(ctx.scene, [{ id: 'a', tex: angTex(col(K.gold, '\\ell'), col(K.lav, 'n')), value: () => Math.acos(Math.abs(FIG.nDir(S.theta)[2])) / RAD, unit: '°', dp: 0 }], { place: 'top', size: n ? 16 : 19 });
    S.counter = T(spinText(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    sp.spot('n90', [0, FT.n, 0]);
    sp.spot('n180', [-FT.n, 0, 0]);
    await ctx.play(AnimGroup([cam(ctx, footBox(sp), ins(S.ro.inset(), counterIns(ctx)), 0.6), S.ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const { h, proj } = nHandle(ctx, sp);
    S.hN = h;
    const turned = () => (ctx.rebuilding ? SPIN_NEED : proj.turned());
    h.on('change', () => S.counter.setContent(spinText(proj.turned())));
    h.on('release', () => {
      ctx.store.theta = S.theta;
      if (proj.turned() >= SPIN_NEED - 2) sayNow(ctx, 'Wherever $n$ points, it makes a right angle with $\\ell$. That is what we want “perpendicular to a plane” to mean.', '$\\ell$ makes a right angle with every such line.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.theta = ctx.store.theta ?? 180;
      h.setDraft(proj.at(S.theta));
      S.counter.setContent(spinText(turned()));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => proj.turned() >= SPIN_NEED - 2 });
    h.lock();
    await moveOn(ctx);
  });

  beat('perp-def', {
    learn: 'So the definition asks for right angles with every line of the plane through the meeting point, as $\\ell$ makes with $n$ wherever it turns.',
    teach: 'Perpendicular: ⊥ all lines through P.',
    ask: 'When is a line perpendicular to a plane?',
    answer: 'When it meets the plane and is perpendicular to every line of the plane through the meeting point.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(fadeOf([S.hN.mobs, S.counter], 0.4));
    const c = (S.card = cardOf(ctx, 'Perpendicular line and plane (definition)', 'We call a line perpendicular to a plane iff it meets the plane and makes a right angle with each line of the plane through the meeting point.'));
    await ctx.play(cam(ctx, footBox(sp), ins(S.ro.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
    await ctx.play(S.rN.flash());
  });

  const angMN = () => FIG.angleMN(S.theta);
  const atSnap = () => [90, 270].some((s) => Math.abs(((S.theta - s) % 360 + 540) % 360 - 180) < 1e-6);
  beat('lean', {
    learn: 'Line $m$ also meets plane A at P, but it leans. Drag the white dot again: can you make a right angle between $m$ and $n$?',
    teach: 'Drag the white dot at the end of $n$ around P.',
    ask: 'm meets plane A at P but leans. Can m make a right angle with a line of plane A through P? Is m perpendicular to plane A?',
    answer: 'Yes, with exactly two positions of n (90° and 270°); with every other position the angle is anywhere from 55° to 125°. So m is not perpendicular to plane A.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow, F = S.foot;
    await ctx.play(AnimGroup([S.card.hide(), S.ro.hide(), fadeOf([F.ell.mobs, F.ellLow.mobs, F.ellName.mobs, S.rN.mobs], 0.5)]));
    await ctx.play(E.tween(S, { theta: S.theta > 180 ? 360 : 0 }, { runTime: 0.8 }));
    S.theta = 0;
    S.m = sp.seg(FT.P, FIG.mDir().map((v) => v * FT.mLen), { color: K.pink, width: 2.5 });
    S.mName = sp.label(FIG.mDir().map((v) => v * FT.mLen), 'm', { color: K.pink, size: 20, dir: 20, gap: 8 });
    S.arcMN = sp.arc(FT.P, FIG.mDir(), () => FIG.nDir(S.theta), { r: 1.1, color: K.text });
    S.rMN = sp.right(FT.P, FIG.mDir(), () => FIG.nDir(S.theta), { size: rightSize(ctx) });
    S.arcMN.mob.addUpdater(() => { S.arcMN.mob.style.strokeOpacity = atSnap() ? 0 : 1; });
    S.rMN.mob.addUpdater(() => { S.rMN.mob.style.strokeOpacity = atSnap() ? 1 : 0; });
    await ctx.play(AnimGroup([S.m.show({ runTime: 0.8 }), S.mName.show({ runTime: 0.6 })]));
    S.ro2 = CH10.readout(ctx.scene, [{ id: 'a', tex: angTex(col(K.pink, 'm'), col(K.lav, 'n')), value: angMN, unit: '°', dp: 0 }], { place: 'top', size: n ? 16 : 19 });
    await ctx.play(AnimGroup([cam(ctx, footBox(sp), S.ro2.inset(), 0.6), S.ro2.show(), S.arcMN.show({ runTime: 0.5 }), S.rMN.show({ runTime: 0.01 })]));
    const { h, proj } = nHandle(ctx, sp, [90, 270]);
    S.hN = h;
    h.on('release', () => {
      ctx.store.theta = S.theta;
      if (atSnap()) { S.madeRight = true; sayNow(ctx, '$m$ makes a right angle with this one line $n$, yet other angles with other lines through P. So $m$ is not perpendicular to plane A.', 'One right angle is not enough.'); }
      ctx.store.made = !!S.madeRight;
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.theta = ctx.store.theta ?? 90;
      h.setDraft(proj.at(S.theta));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => !!S.madeRight });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== two planes: parallel walls
  const wallsWorld = (ctx) => {
    const sp = blockSpace(ctx);
    const Bk = makeBlock(sp);
    S.Bk = Bk;
    S.phi = 90;
    // plane B turns about k later (hinge): its up-direction is read from S.phi
    S.planeB = sp.plane({ origin: B.wallB.origin, u: B.wallB.u, v: () => FIG.wallUp(S.phi), a: B.wallB.a, b: B.wallB.b }, { fill: K.peri, fillOpacity: 0.12, stroke: K.peri, width: 1 });
    S.tagB = tag(sp, () => CH15.v3.add(B.wallB.origin, CH15.v3.add([-4.8, 0, 0], FIG.wallUp(S.phi).map((v) => v * 4.4))), 'B', K.peri);
    S.planeC = wallPlane(sp, B.wallC);
    S.tagC = tag(sp, [-4.8, 2.5, 4.4], 'C', K.peri);
    return sp;
  };
  const WALL_PTS = [[-5.5, -2.5, 5], [5.5, -2.5, 5], [-5.5, 2.5, 5], [5.5, 2.5, 5], [-5.5, -2.5, -1.5], [5.5, -2.5, -1.5]];
  beat('walls', {
    learn: 'Next, two planes. The block’s front wall lies in plane B, and its back wall lies in plane C. Each is drawn a little larger than its wall.',
    teach: 'Plane B in front, plane C at the back.',
    ask: 'Which planes do the block’s front and back walls lie in?',
    answer: 'The front wall lies in plane B and the back wall in plane C (each drawn as a patch a little larger than the wall).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = wallsWorld(ctx), Bk = S.Bk;
    camNow(ctx, groundBox(sp, WALL_PTS));
    await ctx.play(AnimGroup([Bk.ground.show({ runTime: 0.6 }), Bk.tagA.show({ runTime: 0.6 }), Bk.box.show({ runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.planeB.show({ runTime: 0.8 }), S.tagB.show({ runTime: 0.6 })]));
    await ctx.play(AnimGroup([S.planeC.show({ runTime: 0.8 }), S.tagC.show({ runTime: 0.6 })]));
  });

  const WALLS_OPTS = [{ id: 'back', text: 'The back wall' }, { id: 'roof', text: 'The roof' }, { id: 'side', text: 'The right side wall' }];
  const WALLS_SAY = {
    back: 'Yes. The roof’s plane and the side wall’s plane each meet plane B along an edge of the block. Plane C, at the back, never meets it.',
    roof: 'The roof’s plane meets plane B all along the block’s top front edge. Only the back wall’s plane, plane C, never meets it.',
    side: 'The side wall’s plane meets plane B all along the block’s front right edge. Only the back wall’s plane, plane C, never meets it.',
  };
  beat('walls-q', {
    learn: 'Extend each face of the block to a whole plane. Which face’s plane never meets plane B? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Each face of the block extends to a whole plane. Which face’s plane never meets plane B, the front wall’s?',
    answer: 'The back wall’s, plane C. The roof’s plane meets plane B along the top front edge and the right wall’s along the front right edge.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.planeC.mob ? E.tween(S.planeC.mob.style, { fillOpacity: 0 }, { runTime: 0.6 }) : E.Wait(0.01)]));
    const w = (S.opts = options(ctx, WALLS_OPTS));
    await ctx.play(cam(ctx, groundBox(sp, WALL_PTS), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'back' });
    ctx.say(WALLS_SAY[g] || WALLS_SAY.back, 'Plane C never meets plane B.');
    await ctx.play(w.reveal('back'));
    const roof = sp.plane(B.roof), side = sp.plane(B.wallD);
    const lr = sp.seg([-5.5, -2.5, 4], [5.5, -2.5, 4], { color: K.text, width: 2.5 });
    const ls = sp.seg([4, -2.5, -1.5], [4, -2.5, 5], { color: K.text, width: 2.5 });
    S.others = [roof, side, lr, ls];
    await ctx.play(AnimGroup([roof.show({ runTime: 0.7 }), side.show({ runTime: 0.7 })]));
    await ctx.play(LaggedStart([lr.show({ runTime: 0.5 }), ls.show({ runTime: 0.5 })], { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([lr.flash(), ls.flash()]));
    await ctx.play(E.tween(S.planeC.mob.style, { fillOpacity: 0.12 }, { runTime: 0.6 }));
  });

  beat('par-planes-def', {
    learn: 'Planes that never meet get the same word as a line and a plane that never meet: parallel. Plane B and plane C are parallel.',
    teach: 'Parallel planes: they never meet.',
    ask: 'When are two planes parallel?',
    answer: 'When they never meet, just as for a line and a plane. The front and back walls’ planes B and C are parallel.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.others.map((o) => o.mobs), 0.5)]));
    for (const o of S.others) o.destroy();
    const c = (S.card = cardOf(ctx, 'Parallel planes (definition)', 'Two planes are parallel iff they never meet.'));
    await ctx.play(cam(ctx, groundBox(sp, WALL_PTS), c.inset(), 0.8));
    await ctx.play(c.show());
    await ctx.play(AnimGroup([S.planeB.flash(), S.planeC.flash()]));
  });

  // ================================================================== two planes that meet: the floor and the front wall
  const kSeg = (sp) => sp.seg([-7, -2.5, 0], [7, -2.5, 0], { color: K.text, width: 2.5 });
  const FLOOR_PTS = [[-7, -2.5, 5], [7, -2.5, 5], [-7, -2.5, -1.5], [7, -2.5, -1.5]];
  const floorBox = (sp) => groundBox(sp, FLOOR_PTS);
  beat('meet-line', {
    learn: 'The ground’s plane A (the block’s floor) and the front wall’s plane B do meet. Where? All along the bottom of the wall, in a line we name $k$.',
    teach: 'Plane A and plane B meet in line $k$.',
    ask: 'Where do the floor’s plane A and the front wall’s plane B meet?',
    answer: 'All along the bottom of the front wall: in a line, k.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.card.hide(), S.planeC.hide(), S.tagC.hide(), S.Bk.box.hide(), S.Bk.tagA.hide()]));
    // plane A's tag moves to the back-left corner, clear of k's left end
    S.tagA = groundTag(sp, [-6.3, 4.2, 0]);
    await ctx.play(S.tagA.show({ runTime: 0.4 }));
    await ctx.play(AnimGroup([S.planeB.toPatch({ a: [-7, 7] }, { runTime: 0.8 }), cam(ctx, floorBox(sp), null, 0.8)]));
    S.k = kSeg(sp);
    S.kName = sp.label([7.6, -2.5, 0], 'k', { color: K.text, size: 20, dir: () => null, gap: 0 });
    await ctx.play(S.k.show({ runTime: 1 }));
    await ctx.play(S.kName.show({ runTime: 0.4 }));
  });

  beat('assume', {
    learn: 'We accept this as a postulate, a rule we take without proof: two planes that meet share a whole line. They can’t touch at just one point.',
    teach: 'Planes that meet share a line.',
    ask: 'What do we assume about two planes that meet?',
    answer: 'The points they share make up a line (the Intersecting Planes Postulate): they never touch at only one point.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const c = (S.card = cardOf(ctx, 'Intersecting Planes Postulate', 'If two planes meet, the points they share make up a line.'));
    await ctx.play(cam(ctx, floorBox(sp), c.inset(), 0.8));
    await ctx.play(c.show());
    await ctx.play(S.k.flash());
  });

  beat('perp-need', {
    learn: 'The wall stands straight up from the floor, so we’d like to call the two planes perpendicular. But two planes form no angle either.',
    teach: 'Two planes form no angle either.',
    ask: 'Why can’t we measure an angle between plane A and plane B directly?',
    answer: 'An angle is made by two lines, and planes are not lines: two planes form no angle, just as a line and a plane don’t.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.card.hide());
    await ctx.play(cam(ctx, floorBox(sp), null, 0.6));
    S.wob = { d: 0, r: 0.01 };
    const at = [-3, -2.5, 0];
    const arc = sp.arc(at, [0, -1, 0], () => [0, -Math.cos(S.wob.d * RAD), Math.sin(S.wob.d * RAD)], { r: 1.4, color: K.muted });
    arc.mob.addUpdater(() => { arc.mob.partial = [0, Math.max(0.001, S.wob.r)]; });
    const q = sp.label([-3, -3.2, 0.75], '?', { color: K.muted, size: 26, dir: () => null, gap: 0 });
    S.noAngle = [arc, q];
    await ctx.play(arc.show({ runTime: 0.01 }));
    await ctx.play(E.tween(S.wob, { d: 60, r: 1 }, { runTime: 0.8 }));
    await ctx.play(E.tween(S.wob, { d: 130 }, { runTime: 0.9 }));
    await ctx.play(E.tween(S.wob, { d: 30, r: 0.01 }, { runTime: 0.9 }));
    await ctx.play(arc.hide({ runTime: 0.3 }));
    await ctx.play(q.show({ runTime: 0.5 }));
  });

  const QQ_OPTS = [{ id: 'perp', text: 'The line in plane A perpendicular to k' }, { id: 'along', text: 'The line k itself' }, { id: 'slant', text: 'A line in plane A at 45° to k' }];
  const QQ_SAY = {
    perp: 'Yes: $q$, in the floor through T, perpendicular to $k$. Because the wall stands straight up, $q$ should be ⊥ plane B. Next we check.',
    along: '$k$ lies in plane B itself, so it can’t stand out from it. Use $q$ instead: in the floor, through T, perpendicular to $k$.',
    slant: 'A line at 45° to $k$ runs into the wall at a slant. The line to use is $q$: in the floor, through T, perpendicular to $k$.',
  };
  const TP = B.T;
  beat('q-q', {
    learn: 'We know when a line is ⊥ a plane. T is a point on $k$. Which line through T in plane A should be perpendicular to plane B?',
    teach: 'Tap one of the three boxes below.',
    ask: 'T is a point on k. Which line through T in the floor’s plane A should be perpendicular to plane B?',
    answer: 'The line q in plane A through T perpendicular to k: because the wall stands straight up, q is perpendicular to plane B.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(fadeOf(S.noAngle[1].mobs, 0.3));
    S.T = sp.point(TP, { name: 'T', dir: 300 });
    await ctx.play(S.T.show({ runTime: 0.5 }));
    const w = (S.opts = options(ctx, QQ_OPTS));
    await ctx.play(cam(ctx, floorBox(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'perp' });
    ctx.say(QQ_SAY[g] || QQ_SAY.perp, '$q$: in plane A, perpendicular to $k$.');
    await ctx.play(w.reveal('perp'));
    S.q = sp.seg([TP[0], -5.5, 0], [TP[0], 0.5, 0], { color: K.gold, width: 2.5 });
    S.qName = sp.label([TP[0], 0.95, 0], 'q', { color: K.gold, size: 20, dir: () => null, gap: 0 });
    S.rQK = sp.right(TP, [0, 1, 0], [1, 0, 0], { size: ctx.narrow ? 0.8 : 0.5 });
    await ctx.play(S.q.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.qName.show({ runTime: 0.4 }), S.rQK.show({ runTime: 0.4 })]));
  });

  // a lavender line of plane B through T: S.beta degrees from k toward the wall's up-direction (upright at 90°; it leans with
  // the wall in hinge). Above the floor it is solid; below it, dashed, and longer as it turns toward k, so it stays centered on T.
  const dirB = () => { const b = S.beta * RAD, u = FIG.wallUp(S.phi); return [Math.cos(b), u[1] * Math.sin(b), u[2] * Math.sin(b)]; };
  const upLine = (ctx, sp) => {
    const at = (k) => () => CH15.v3.add(TP, dirB().map((v) => v * k()));
    S.up = sp.seg(at(() => 0), at(() => 4.6), { color: K.lav, width: 2.5 });
    S.upLow = sp.seg(at(() => 0), at(() => -(1.2 + 3.4 * Math.cos(S.beta * RAD) ** 2)), { color: K.lav, width: 2, behind: true });
    S.rQU = sp.right(TP, [0, 1, 0], dirB, { size: ctx.narrow ? 0.8 : 0.5 });
  };
  const angQB = () => Math.acos(Math.min(1, Math.abs(CH15.v3.dot([0, 1, 0], dirB())))) / RAD;
  beat('q-perp', {
    learn: '$q$ meets plane B at T. Drag the white dot on the lavender line to turn it about T in plane B. Watch its angle with $q$, shown at the top.',
    teach: 'Drag the lavender line’s white dot.',
    ask: 'As a line of plane B turns about T, what angle does it make with q? Is q perpendicular to plane B?',
    answer: 'Always 90°: q makes a right angle with every line of plane B through T, so q is perpendicular to plane B.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    await ctx.play(S.opts.hide());
    S.beta = 90;
    upLine(ctx, sp);
    S.ro = CH10.readout(ctx.scene, [{ id: 'a', tex: angTex(col(K.gold, 'q'), `\\text{the } ${col(K.lav, '\\text{lavender line}')}`), value: angQB, unit: '°', dp: 0 }], { place: 'top', size: n ? 13 : 18 });
    S.counter = T(spinText(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, floorBox(sp), ins(S.ro.inset(), counterIns(ctx)), 0.6), S.up.show({ runTime: 0.8 }), S.upLow.show({ runTime: 0.8 })]));
    await ctx.play(S.rQU.show({ runTime: 0.4 }));
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const QB_R = 3;
    const proj = sp.track.arc(TP, [1, 0, 0], [0, 0, 1], QB_R, { from: 0, to: 180 });
    sp.spot('b0', CH15.v3.add(TP, [QB_R, 0, 0]));
    sp.spot('b180', CH15.v3.add(TP, [-QB_R, 0, 0]));
    const h = (S.hB = CH10.handle(ctx.scene, proj.at(S.beta), { id: 'b', project: proj, valueText: () => `the lavender line is turned ${Math.round(S.beta)} degrees from k` }));
    h.on('change', (v) => { S.beta = proj.param(v.p); S.counter.setContent(spinText(proj.turned())); ctx.scene.requestRender(); });
    h.on('release', () => {
      ctx.store.beta = S.beta;
      if (proj.turned() >= SPIN_NEED - 2) sayNow(ctx, 'Wherever the line of plane B through T points, $q$ makes a right angle with it. So $q$ ⊥ plane B.', '$q$ ⊥ plane B.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.beta = ctx.store.beta ?? 0;
      h.setDraft(proj.at(S.beta));
      S.counter.setContent(spinText(SPIN_NEED));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => proj.turned() >= SPIN_NEED - 2 });
    h.lock();
    await moveOn(ctx);
  });

  beat('perp-planes-def', {
    learn: 'So two planes are perpendicular when one of them holds a line perpendicular to the other. Plane A holds $q$, and $q$ ⊥ plane B.',
    teach: '⊥ planes: one has a line ⊥ the other.',
    ask: 'When are two planes perpendicular?',
    answer: 'When one of them contains a line perpendicular to the other: plane A contains q, and q ⊥ plane B.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    // the turning line goes back to stand upright in the wall: the wall's upright line through T
    await ctx.play(AnimGroup([fadeOf([S.hB.mobs, S.counter], 0.4), S.ro.hide(), E.tween(S, { beta: 90 }, { runTime: 0.8 })]));
    const c = (S.card = cardOf(ctx, 'Perpendicular planes (definition)', 'Two planes are perpendicular iff one of them contains a line perpendicular to the other.'));
    await ctx.play(cam(ctx, floorBox(sp), c.inset(), 0.8));
    await ctx.play(c.show());
    await ctx.play(S.q.flash());
  });

  const HG = FIG.HINGE;
  const hingeStatus = () => (Math.abs(S.phi - 90) < 1e-6 ? 'plane A and plane B: perpendicular' : 'plane A and plane B: not perpendicular');
  beat('hinge', {
    learn: 'Drag the white dot on plane B’s upright line to lean the wall toward you or away. When are plane A and plane B perpendicular?',
    teach: 'Drag the white dot on plane B’s upright line.',
    ask: 'As plane B leans about k, when are plane A and plane B perpendicular?',
    answer: 'Only when the wall is upright: then q makes a right angle with the wall’s line through T. Leaning, the angle at T is not 90°.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    await ctx.play(S.card.hide());
    S.arcQ = sp.arc(TP, [0, 1, 0], () => FIG.wallUp(S.phi), { r: 1.2, color: K.text });
    S.arcQ.mob.addUpdater(() => { S.arcQ.mob.style.strokeOpacity = Math.abs(S.phi - 90) < 1e-6 ? 0 : 1; });
    S.rQU.mob.addUpdater(() => { S.rQU.mob.style.strokeOpacity = Math.abs(S.phi - 90) < 1e-6 ? 1 : 0; });
    S.ro = CH10.readout(ctx.scene, [{ id: 'a', tex: `\\text{angle at } T \\text{ between } ${col(K.gold, 'q')} \\text{ and the wall’s line}`, value: () => FIG.angleQ(S.phi), unit: '°', dp: 0 }], { place: 'top', size: n ? 15 : 18 });
    S.status = T(hingeStatus(), [0, 0], { size: n ? 14 : 16, color: K.muted });
    S.status.at = () => [centerX(ctx), ctx.insets.top + S.ro.inset().top + 4 * ctx.uiScale];
    S.status.addUpdater(() => S.status.setContent(hingeStatus()));
    const top = ins(S.ro.inset(), { top: Math.round(26 * ctx.uiScale) });
    // the leaning wall's box at every phi: frame the widest lean once
    const hingeBox = joinBox(floorBox(sp), boxOf(sp, [HG.from, HG.to].flatMap((f) => [-7, 7].map((x) => CH15.v3.add([x, -2.5, 0], FIG.wallUp(f).map((v) => v * 5))))));
    await ctx.play(AnimGroup([cam(ctx, hingeBox, top, 0.6), S.ro.show(), FadeIn(S.status, { runTime: 0.4 }), S.arcQ.show({ runTime: 0.3 })]));
    const proj = sp.track.arc(TP, [0, -1, 0], [0, 0, 1], HG.r, { from: HG.from, to: HG.to, snaps: [HG.snap], snapTol: HG.snapTol });
    sp.spot('lean', CH15.v3.add(TP, FIG.wallUp(HG.lean).map((v) => v * HG.r)));
    sp.spot('upright', CH15.v3.add(TP, FIG.wallUp(90).map((v) => v * HG.r)));
    const h = (S.hW = CH10.handle(ctx.scene, proj.at(S.phi), { id: 'wall', project: proj, valueText: () => hingeStatus() }));
    h.on('change', (v) => { S.phi = proj.param(v.p); ctx.scene.requestRender(); });
    h.on('release', () => {
      ctx.store.phi = S.phi;
      if (Math.abs(S.phi - 90) >= 20) { S.leaned = true; sayNow(ctx, 'Leaning, plane B still meets plane A in $k$, but $q$ is no longer ⊥ the wall’s line through T. Only upright are the planes perpendicular.', 'Upright: perpendicular. Leaning: not.'); }
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.phi = ctx.store.phi ?? HG.lean;
      h.setDraft(proj.at(S.phi));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => !!S.leaned });
    h.lock();
    await moveOn(ctx);
  });

  beat('oblique-def', {
    learn: 'Meeting without being perpendicular has its own name: oblique. Plane B is oblique to plane A, and so is the leaning line $m$.',
    teach: 'Oblique: meeting, but not perpendicular.',
    ask: 'What do we call two planes, or a line and a plane, that meet but are not perpendicular?',
    answer: 'Oblique: the leaning plane B and plane A, and the leaning line m and plane A.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    await ctx.play(fadeOf([S.hW.mobs, S.status, S.ro.mobs], 0.4));
    // the card calls plane B oblique: if the wall was dragged back upright, lean it again first
    if (Math.abs(S.phi - 90) < 20) await ctx.play(E.tween(S, { phi: HG.lean }, { runTime: 0.8 }));
    // the leaning line m on its own small patch of plane A, beside the wall (below it on a phone)
    const sp2 = (S.sp2 = CH15.space(ctx.scene, { scale: 0.42, at: n ? [0, -6.2] : [8.6, -1.4] }));
    const pl = sp2.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: [-3, 3], b: [-2.2, 2.2] });
    const tg = tag(sp2, [-2.4, -1.7, 0], 'A');
    const m = sp2.seg([0, 0, 0], FIG.mDir().map((v) => v * FT.mLen), { color: K.pink, width: 2.5 });
    const mName = sp2.label(FIG.mDir().map((v) => v * FT.mLen), 'm', { color: K.pink, size: 18, dir: 20, gap: 6 });
    const P = sp2.point([0, 0, 0], { size: 4 });
    const c = (S.card = cardOf(ctx, 'Oblique (definition)', 'Two planes, or a line and a plane, are oblique iff they meet but are not perpendicular.', { place: 'bottom' }));
    const box = joinBox(boxOf(S.sp, [[-7, -5, 0], [7, -5, 0], [7, 5, 0], [-7, 5, 0], ...[-7, 7].map((x) => CH15.v3.add([x, -2.5, 0], FIG.wallUp(S.phi).map((v) => v * 5)))], 0.4), sp2.region(0.6));
    await ctx.play(cam(ctx, box, c.inset(), 0.8));
    await ctx.play(AnimGroup([pl.show({ runTime: 0.5 }), tg.show({ runTime: 0.5 }), P.show({ runTime: 0.4 }), m.show({ runTime: 0.8 }), mName.show({ runTime: 0.5 })]));
    await ctx.play(c.show());
  });

  // ================================================================== your turn: two walls on one floor
  const YT_OPTS = [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }];
  const YT_SAY = {
    false: 'False. The front wall and the side wall are both perpendicular to the floor, yet they meet along the corner, so they are not parallel.',
    true: 'Look at the block’s corner: the front and side walls are both perpendicular to the floor, and they meet along it. So they aren’t parallel.',
  };
  const YT_STATEMENT = 'Two planes that are both perpendicular to a third plane are parallel to each other.';
  const cornerWorld = (ctx) => {
    const sp = blockSpace(ctx);
    const Bk = makeBlock(sp);
    S.Bk = Bk;
    S.wB = wallPlane(sp, B.wallB);
    S.tagB = tag(sp, [-4.8, -2.5, 4.4], 'B', K.peri);
    S.wD = wallPlane(sp, B.wallD);
    S.tagD = tag(sp, [4, 3.2, 4.4], 'D', K.peri);
    S.rB = sp.right([-2, -2.5, 0], [0, 0, 1], [0, -1, 0], { size: 0.55 });
    S.rD = sp.right([4, 1, 0], [0, 0, 1], [1, 0, 0], { size: 0.55 });
    S.corner = sp.seg([4, -2.5, -1.5], [4, -2.5, 5], { color: K.text, width: 3 });
    return sp;
  };
  const CORNER_PTS = [...WALL_PTS, [4, 4, 5], [4, -4, -1.5]];
  beat('your-turn', {
    learn: 'Your turn. Is the statement in the box true or false? Tap True or False below.',
    teach: 'Tap True or False below.',
    ask: 'True or false: two planes that are both perpendicular to a third plane are parallel to each other.',
    answer: 'False. The block’s front and side walls are both perpendicular to the floor, yet they meet along the corner edge, so they are not parallel.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow;
    S.stmt = cardOf(ctx, '', YT_STATEMENT, { place: 'top', width: n ? 360 : 600 });
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(S.stmt.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'false' });
    ctx.say(YT_SAY[g] || YT_SAY.false, 'False: two walls on one floor can meet.');
    await ctx.play(w.reveal('false'));
    const sp = cornerWorld(ctx), Bk = S.Bk;
    camNow(ctx, groundBox(sp, CORNER_PTS), ins(S.stmt.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([Bk.ground.show({ runTime: 0.6 }), Bk.tagA.show({ runTime: 0.6 }), Bk.box.show({ runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.wB.show({ runTime: 0.7 }), S.tagB.show({ runTime: 0.5 }), S.wD.show({ runTime: 0.7 }), S.tagD.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.rB.show({ runTime: 0.4 }), S.rD.show({ runTime: 0.4 })]));
    await ctx.play(S.corner.show({ runTime: 0.6 }));
    await ctx.play(S.corner.flash());
  });

  beat('your-turn-why', {
    learn: 'Why it tempts: on a flat page, two lines ⊥ a third are parallel. Not in space, as the cube’s edges showed: these two walls meet.',
    teach: 'Flat-page rules can fail in space.',
    ask: 'Why is “True” tempting, and why is it wrong?',
    answer: 'On a flat page two lines perpendicular to a third line are parallel; in space plane B and plane D are both perpendicular to the floor and still meet along the corner.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow, u = ctx.uiScale;
    await ctx.play(AnimGroup([S.opts.hide(), S.stmt.hide()]));
    // the flat-page picture: two lines perpendicular to a third, parallel (beside the block; above it on a phone)
    const fig = groundBox(sp, CORNER_PTS);
    const c0 = n ? [(fig[0] + fig[2]) / 2, fig[3] + 2.6] : [fig[0] - 3.2, (fig[1] + fig[3]) / 2];
    const L = (a, b, o = {}) => Line([c0[0] + a[0], c0[1] + a[1]], [c0[0] + b[0], c0[1] + b[1]], Object.assign({ stroke: K.text, width: 2, z: 6 }, o));
    const flat = [L([-1.8, -1.2], [1.8, -1.2]), L([-0.9, -1.9], [-0.9, 1.6]), L([0.9, -1.9], [0.9, 1.6])];
    const sq = (x) => E.Poly([[c0[0] + x, c0[1] - 1.2 + 0.32], [c0[0] + x + 0.32, c0[1] - 1.2 + 0.32], [c0[0] + x + 0.32, c0[1] - 1.2]], { stroke: K.text, width: 1.5, z: 6 });
    const marks = [sq(-0.9), sq(0.9)];
    const frame = E.Poly([[c0[0] - 2.3, c0[1] - 2.3], [c0[0] + 2.3, c0[1] - 2.3], [c0[0] + 2.3, c0[1] + 2.3], [c0[0] - 2.3, c0[1] + 2.3]], { closed: true, stroke: K.muted, width: 1.2, z: 5 });
    const word = new Label('\\text{on a flat page}', { at: [c0[0], c0[1] + 2.3], dy: -12 * u, size: n ? 13 : 15, color: K.muted, z: 9 });
    S.flat = [...flat, ...marks, frame, word];
    const box = joinBox(fig, [c0[0] - 2.5, c0[1] - 2.5, c0[0] + 2.5, c0[1] + 2.7]);
    await ctx.play(cam(ctx, box, null, 0.8));
    await ctx.play(AnimGroup([Create(frame, { runTime: 0.5 }), FadeIn(word, { runTime: 0.5 })]));
    await ctx.play(LaggedStart([...flat.map((m) => Create(m, { runTime: 0.5 })), ...marks.map((m) => Create(m, { runTime: 0.3 }))], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.wB.flash(), S.wD.flash()]));
    await ctx.play(S.corner.flash());
  });

  // ================================================================== the staircase again (hook resolved)
  const RESOLVE_SAY = {
    no: 'Right: it can’t be built. Each step’s flat top, its tread, lies in a level plane, parallel to the ground; each step up reaches a higher one.',
    other: 'It can’t be built. Each step’s flat top, its tread, lies in a level plane, parallel to the ground; each step up reaches a higher one.',
  };
  beat('resolve', {
    learn: 'It can’t be built. Each step’s flat top, its tread, lies in a level plane, parallel to the ground; each step up reaches a higher one.',
    teach: 'Each step’s flat top lies in a level plane.',
    ask: 'Back to the staircase: what do its treads tell us?',
    answer: 'Each tread lies in a level plane, parallel to the ground, and every step up reaches a higher such plane.',
  }, async (ctx) => {
    await wipe(ctx);
    const g = S.stairsGuess;
    ctx.say(g === 'no' ? RESOLVE_SAY.no : RESOLVE_SAY.other, 'Each step’s flat top lies in a level plane.');
    const w = (S.opts = options(ctx, STAIRS_OPTS));
    w.setDraft(g); w.lock();
    camNow(ctx, ST.box, ins(topIns(ctx), { bottom: w.inset().bottom }));
    S.stairs = FIG.stairs(ctx);
    S.note = makeNote(ctx);
    await ctx.play(AnimGroup([S.stairs.show(1.6), FadeIn(S.note, { runTime: 0.5 }), w.show()]));
    S.marks = FIG.treadMarks();
    await ctx.play(LaggedStart(S.marks.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.25 }));
  });

  const LP = FIG.LOOP;
  beat('resolve-climb', {
    learn: 'Climb all the way around and you stand on a plane above your first. Parallel planes never meet, so you can’t be back where you began.',
    teach: 'A real loop ends one level higher.',
    ask: 'Why can’t a real staircase that climbs at every step bring you back to your start?',
    answer: 'After one loop you stand on a tread in a plane above the first one; the two level planes are parallel and never meet, so you are not back where you began.',
  }, async (ctx) => {
    ctx.say();
    const w = S.opts;
    await ctx.play(fadeOf([S.stairs.mobs, S.marks, S.note], 0.5));
    const sp = newSpace(ctx, { scale: LP.scale, at: LP.at, yaw: LP.view.yaw, pitch: LP.view.pitch });
    const lo = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: [-LP.patch, LP.patch], b: [-LP.patch, LP.patch] });
    const hi = sp.plane({ origin: [0, 0, LP.steps * LP.rise], u: [1, 0, 0], v: [0, 1, 0], a: [-LP.patch, LP.patch], b: [-LP.patch, LP.patch] });
    const loop = FIG.loop(sp);
    const box = boxOf(sp, [[-4, -4, 0], [4, -4, 0], [4, 4, 0], [-4, 4, 0], [-4, -4, 4.4], [4, 4, 4.4], [4, -4, 4.4], [-4, 4, 4.4]], 0.3);
    await ctx.play(cam(ctx, box, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(LaggedStart(loop.objs.map((o) => o.show({ runTime: 0.3 })), { lagRatio: 0.12 }));
    // the walker climbs every step and ends right above where it started
    const path = FIG.loopWalk(), lens = [0];
    for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + CH15.v3.dist(path[i - 1], path[i]));
    const at3 = (s) => {
      const L = s * lens[lens.length - 1];
      let i = 1; while (i < lens.length - 1 && lens[i] < L) i++;
      const t = (L - lens[i - 1]) / Math.max(1e-9, lens[i] - lens[i - 1]);
      return CH15.v3.lerp(path[i - 1], path[i], Math.max(0, Math.min(1, t)));
    };
    S.walk = { s: 0 };
    const start = sp.point(path[0], { color: K.text, size: 3 });
    const dot = new Dot([0, 0], { r: 5.5, style: { fill: K.text, stroke: 'none', width: 0 }, z: 9 });
    dot.addUpdater(() => { dot.p = sp.view().project(at3(S.walk.s)); });
    await ctx.play(AnimGroup([start.show({ runTime: 0.3 }), FadeIn(dot, { runTime: 0.3 })]));
    await ctx.play(E.tween(S.walk, { s: 1 }, { runTime: 5, rateFunc: E.rate.linear }));
    const drop = sp.seg(path[path.length - 1], path[0], { color: K.muted, width: 1.5, dash: '5 4' });
    await ctx.play(AnimGroup([lo.show({ runTime: 0.8 }), hi.show({ runTime: 0.8 }), drop.show({ runTime: 0.8 })]));
    await ctx.play(w.reveal('no'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Parallel: never meeting, for a line and a plane or for two planes.',
    'A line perpendicular to a plane makes right angles with every line of the plane through the meeting point.',
    'Two planes that meet share a line. They are perpendicular when one holds a line ⊥ the other.',
    'Oblique: they meet, but are not perpendicular.',
  ];
  beat('takeaway', {
    learn: 'Keep these: what parallel, perpendicular and oblique mean for lines and planes in space, and that two planes that meet share a line.',
    teach: 'Takeaway: parallel, ⊥ and oblique.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'Parallel: never meeting. A line ⊥ a plane: right angles with every line of the plane through the meeting point. Planes that meet share a line; they are ⊥ when one holds a line ⊥ the other. Oblique: meeting, not perpendicular.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const TZ = FIG.TEASER;
  beat('teaser', {
    learn: 'Next: skis 6 feet 10 inches long and a closet only 6 feet high. Can the skis fit inside with the door shut? Space holds a surprise.',
    teach: 'Next: Rectangular Solids.',
    ask: 'Can skis 6 feet 10 inches long fit in a closet 6 feet high?',
    answer: 'The next lesson finds out, with the diagonals of a rectangular solid.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { scale: TZ.scale, at: [0, -1.4] });
    const [l, w, h] = TZ.closet;
    const closet = sp.box([-l / 2, -w / 2, 0], [l, w, h]);
    const skis = [-0.25, 0.25].map((x) => sp.box([x - 0.07, 0.6, 2.2], [0.14, 0.05, TZ.ski]));
    const tall = sp.dim([-l / 2, -w / 2, 0], [-l / 2, -w / 2, h], '6\\text{ ft}', { color: K.muted, side: 'auto' });
    camNow(ctx, boxOf(sp, [[-l / 2, -w / 2, 0], [l / 2, w / 2, 0], [l / 2, -w / 2, h], [-l / 2, w / 2, TZ.ski + 2.3], [-l / 2 - 1.5, -w / 2, 0]], 0.6));
    await ctx.play(closet.show({ runTime: 1 }));
    await ctx.play(tall.show({ runTime: 0.5 }));
    await ctx.play(AnimGroup(skis.map((s) => s.show({ runTime: 0.6 }))));
    await ctx.play(AnimGroup(skis.map((s) => s.moveBy([0, 0, -2.2], { runTime: 1.4 }))));
  });

  root.LESSON = {
    title: 'Lines and Planes in Space', beats,
    tint: [['\\ell', K.gold, 'tex'], ['q', K.gold, 'tex'], ['m', K.pink, 'tex'], ['n', K.lav, 'tex'], ['o', K.lav, 'tex'],
      ['plane B', K.peri, 'text'], ['plane C', K.peri, 'text'], ['plane D', K.peri, 'text'],
      ['Plane B', K.peri, 'text'], ['Plane C', K.peri, 'text'], ['Plane D', K.peri, 'text']],
  };
})(window);
