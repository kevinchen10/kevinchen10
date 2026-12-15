/* src/options.js */
// Tappable answer boxes and card sorting. Both are HUD widgets built on W.choice / base(), so
// ctx.ask(widget, { default }) works unchanged. Loaded right after widgets.js.
//
// FINAL API
//   W.options(scene, items, opts)
//     items  [{ id, text, tex? }]   text <= 70 characters (plain, or KaTeX when tex is true)
//     opts   { layout: 'auto'|'row'|'column' (auto: row when every box fits on one line and the stage is >= 700 px wide),
//              place: 'bottom'|'top' (bottom = just above the subtitle band), size (font px, 17; 15 narrow),
//              maxBox (px, 300; never more than the stage width minus 68 px, so the mark fits beside a box), markWrong (false),
//              insets: { top, bottom, left, right } extra px kept free on top of the scene's own (the free area is read when the widget is built) }
//     returns the W.choice widget plus
//       show() Anim | reveal(rightId) Anim | hide() Anim | judge() 'right'|'wrong'|undefined (after reveal)
//       rect(id) -> { x, y, w, h } hud px | inset() -> { bottom } or { top } (px band, for ctx.frame insets)
//     on(fn) fires with the picked id. Hit element of each box: data-opt="<id>".
//     Look: key buttons (keys.js): a black face in a square 1.5 px grey frame, standing on a base 5 px deep. Pressing a box
//     drops its face and label onto the base; letting go springs them back in 80 ms. The pick is yellow 2.5 px (face and
//     base); reveal draws a blue 2.5 px frame just outside the right key, base included;
//     check mark beside a right pick, cross beside a wrong pick only when markWrong.
//
//   W.sorter(scene, cards, bins, opts)
//     cards  [{ id, text, tag?, tex?, tagTex? }]  text <= 130 characters; tag <= 22 characters (the label left in the bin;
//            defaults to text when text is short enough, otherwise a tag is required and the call throws).
//            A tex card with no tag uses its TeX source as the tag, drawn with KaTeX (up to 40 characters); tagTex: true makes
//            an explicit tag KaTeX too.
//     bins   [{ id, text }] (2 or 3 labeled boxes in a row above the subtitle band) or euler.regions() from LG.euler
//            ([{ id, hit, anchor }]: the diagram's regions are the bins; tags stack downward starting one row below the anchor,
//            so tapping the anchor again always places the next card)
//     opts   { size (16; 14 narrow), markWrong (false), counter (true: reveal writes "n of N right") }
//     The next card is dealt face up above the bins; tap a bin (or drag the card onto it) to place it.
//     Tap a placed tag to take that card back (it is dealt again next). draft is undefined until every card is placed,
//     then { [cardId]: binId }.  on(fn) fires on every placement or take-back with the partial map.
//     returns the widget plus show() | reveal(key) | score(key) -> { right, total, wrong } | placed() | inset() -> { bottom }
//     The dealt card always uses a band at the bottom of the stage; Euler bins add nothing more (they live in the figure).
//     DOM: dealt card data-card="<id>"; box bins data-bin="<id>"; placed tags data-tag="<cardId>"; Euler bins are the
//     diagram's own data-region paths (their data-region-anchor points mark where tags go).
(function (root) {
  const { Anim, AnimGroup, LaggedStart, Succession, Create, Write, FadeIn, FadeOut, Text, Label } = E;
  const { base, measure, rectMob, mark, draggable, local, COLORS } = W;
  const { GUESS, GHOST } = COLORS;
  const TRUTH = '#58c4dd';
  W.COLORS.TRUTH = TRUTH;

  // the stage minus the edge zones, in px
  // `extra` ({ top, bottom, left, right } px) keeps more of the stage free, on top of the scene's own insets: the area is read
  // when a widget is built, so a beat that needs room (a theorem line above a chain) says so here instead of changing the scene.
  const area = (scene, extra) => {
    const e = extra || {}, b = scene.baseInsets;
    const ins = { left: b.left + (e.left || 0), right: b.right + (e.right || 0), top: b.top + (e.top || 0), bottom: b.bottom + (e.bottom || 0) };
    return { left: ins.left, right: scene.size.w - ins.right, top: ins.top, bottom: scene.size.h - ins.bottom, cx: (ins.left + scene.size.w - ins.right) / 2, w: scene.size.w - ins.left - ins.right - 24 };
  };
  const textLabel = (content, tex, o) => (tex ? new Label(content, o) : Text(content, o));
  // size of one block of text, wrapped to `max` px when it is wider
  function fit(content, tex, size, max) {
    const nat = measure(content, { tex, size });
    if (nat.w <= max) return { w: nat.w, h: nat.h, wrap: false };
    return { w: max, h: measure(content, { tex, size, width: max }).h, wrap: true };
  }

  // ---------------------------------------------------------------- W.options
  function options(scene, items, opts = {}) {
    if (!items || !items.length) throw new Error('W.options: no items');
    for (const it of items) if (String(it.text).length > 70) throw new Error(`W.options: text of "${it.id}" is ${it.text.length} characters (max 70)`);
    const ui = scene.uiScale || 1, narrow = scene.size.w < 700;
    const fontPx = opts.size ?? (narrow ? 15 : 17), size = fontPx * ui;
    const padX = 12 * ui, padY = 8 * ui, gap = 10 * ui, A = area(scene, opts.insets);
    const d = 5 * ui; // depth of each key's base
    // a box never gets wider than the stage minus 34 px on each side, so the check or cross always fits beside it
    const maxBox = Math.min((opts.maxBox ?? 300) * ui, A.w - 68 * ui);
    const dims = items.map((it) => {
      const f = fit(it.text, it.tex, size, maxBox - 2 * padX);
      return { tw: f.w, wrap: f.wrap, w: f.w + 2 * padX, h: Math.max(f.h + 2 * padY, 36 * ui) };
    });
    const rowW = dims.reduce((s, d) => s + d.w, 0) + gap * (items.length - 1);
    let layout = opts.layout || 'auto';
    if (layout === 'auto') layout = scene.size.w >= 700 && rowW <= A.w ? 'row' : 'column';
    const rects = {};
    let H;
    if (layout === 'row') {
      H = Math.max(...dims.map((d) => d.h));
      let x = A.cx - rowW / 2;
      items.forEach((it, i) => { rects[it.id] = { x, y: 0, w: dims[i].w, h: H }; x += dims[i].w + gap; });
    } else {
      const ww = Math.max(...dims.map((d) => d.w));
      let y = 0;
      items.forEach((it, i) => { rects[it.id] = { x: A.cx - ww / 2, y, w: ww, h: dims[i].h }; y += dims[i].h + d + gap; });
      H = y - gap - d;
    }
    const HB = H + d; // the band the keys take, bases included
    const place = opts.place === 'top' ? 'top' : 'bottom';
    const y0 = place === 'top' ? A.top + 6 * ui : A.bottom - 6 * ui - HB;
    for (const id in rects) rects[id].y += y0;

    const frames = items.map((it) => { const r = rects[it.id]; return rectMob([r.x, r.y, r.w, r.h], { z: 50, fill: '#000000', attrs: { 'data-opt': it.id } }); });
    const bases = items.map((it) => { const r = rects[it.id]; return new E.PathMob([[r.x, r.y + r.h], [r.x, r.y + r.h + d], [r.x + r.w, r.y + r.h + d], [r.x + r.w, r.y + r.h]], { space: 'hud', stroke: COLORS.GHOST, width: 1.5, join: 'miter', cap: 'butt', z: 49 }); });
    const labels = items.map((it, i) => { const r = rects[it.id]; return textLabel(it.text, it.tex, { space: 'hud', at: [r.x + r.w / 2, r.y + r.h / 2], size: fontPx, width: dims[i].wrap ? dims[i].tw : null, z: 51 }); });
    const w = W.choice(scene, items.map((it, i) => ({ id: it.id, mob: frames[i], label: it.text })), { pickWidth: 2.5 });
    w.mobs = [...bases, ...frames, ...labels];
    // the base follows its face's colour and width (the pick turns both yellow)
    const setDraft0 = w.setDraft;
    w.setDraft = (id) => { setDraft0(id); frames.forEach((f, i) => bases[i].set({ stroke: f.style.stroke, width: f.style.width })); };
    // the press: face and label drop onto the base; letting go springs them back (keys.js, --key-up)
    let held = null;
    const pressParts = (i) => [frames[i].el, labels[i].el];
    const press = (i) => { if (w.locked || !root.KEY || !frames[i].el) return; held = i; KEY.down(pressParts(i), d); };
    const release = () => { if (held === null) return; KEY.up(pressParts(held)); held = null; };
    frames.forEach((f, i) => {
      f.el.addEventListener('pointerdown', (e) => { if (e.button === undefined || e.button === 0) press(i); });
      f.el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) press(i); });
    });
    for (const t of ['pointerup', 'pointercancel', 'blur']) root.addEventListener(t, release);
    root.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') release(); });
    const extra = [];
    let judged;
    frames.forEach((f) => { f.set({ opacity: 0, hit: false }); f.el.style.cursor = ''; });

    w.show = () => new LaggedStart(items.map((it, i) => new AnimGroup([
      new Anim({ runTime: 0.05 }, { begin: () => { f0(i); } }),
      Create(bases[i], { runTime: 0.9 }), Create(frames[i], { runTime: 0.9 }), Write(labels[i], { runTime: 0.9 }),
    ])), { lagRatio: 0.25 });
    const f0 = (i) => { frames[i].set({ opacity: 1, hit: w.locked ? false : 'all' }); frames[i].el.style.cursor = w.locked ? '' : 'pointer'; };
    w.reveal = (rightId) => {
      const r = rects[rightId];
      if (!r) throw new Error(`W.options: no option "${rightId}"`);
      judged = w.draft === undefined ? undefined : (w.draft === rightId ? 'right' : 'wrong');
      const frame = rectMob([r.x - 4 * ui, r.y - 4 * ui, r.w + 8 * ui, r.h + d + 8 * ui], { stroke: TRUTH, width: 2.5, z: 48 });
      extra.push(frame);
      const anims = [Create(frame, { runTime: 0.8 })];
      if (w.draft !== undefined && (judged === 'right' || opts.markWrong)) {
        const p = rects[w.draft];
        // beside the box in a column; at the box's outer top-right corner in a row (the gap between boxes is too small)
        const room = layout === 'column' && A.right - (p.x + p.w) >= 34 * ui;
        const at = room ? [p.x + p.w + 18 * ui, p.y + p.h / 2] : [p.x + p.w - 6 * ui, place === 'top' ? p.y + p.h + d + 12 * ui : p.y - 12 * ui];
        const m = mark(at, judged === 'right', { space: 'hud' });
        extra.push(m);
        anims.push(FadeIn(m, { runTime: 0.5 }));
      }
      return new AnimGroup(anims);
    };
    w.hide = () => new AnimGroup([FadeOut(bases, { runTime: 0.5 }), FadeOut(frames, { runTime: 0.5 }), FadeOut(labels, { runTime: 0.5 }), FadeOut(extra.filter((m) => m.scene), { runTime: 0.5 })]);
    w.judge = () => judged;
    w.rect = (id) => Object.assign({}, rects[id]);
    w.inset = () => (place === 'top' ? { top: Math.ceil(HB + 12 * ui) } : { bottom: Math.ceil(HB + 12 * ui) });
    return w;
  }

  // ---------------------------------------------------------------- W.sorter
  function sorter(scene, cards, bins, opts = {}) {
    if (!cards || !cards.length) throw new Error('W.sorter: no cards');
    // a tex card without a tag uses its TeX source as the tag, drawn with KaTeX (tagTex: true does the same for an explicit tag)
    const tagOf = (c) => {
      c._tagTex = c.tagTex !== undefined ? !!c.tagTex : (!!c.tex && c.tag === undefined);
      const max = c._tagTex ? 40 : 22;
      const t = c.tag !== undefined ? c.tag : (String(c.text).length <= max ? c.text : null);
      if (t === null) throw new Error(`W.sorter: card "${c.id}" needs a tag of at most ${max} characters (its text is longer)`);
      if (String(t).length > max) throw new Error(`W.sorter: tag of "${c.id}" is ${t.length} characters (max ${max})`);
      return t;
    };
    for (const c of cards) { if (String(c.text).length > 130) throw new Error(`W.sorter: text of "${c.id}" is ${c.text.length} characters (max 130)`); c._tag = tagOf(c); }
    const eulerMode = !!(bins[0] && bins[0].hit);
    if (!eulerMode && (bins.length < 2 || bins.length > 3)) throw new Error('W.sorter: box bins come in twos or threes');
    const w = base();
    const ui = scene.uiScale || 1, narrow = scene.size.w < 700;
    const fontPx = opts.size ?? (narrow ? 14 : 16), size = fontPx * ui, tagPx = fontPx * 0.9, tagSize = tagPx * ui;
    const A = area(scene), N = cards.length;
    const pad = 8 * ui, gapB = 10 * ui;
    const byId = Object.fromEntries(cards.map((c) => [c.id, c]));

    // the dealt card: one fixed frame, sized for the biggest card
    const cardMax = Math.min(A.w, 420 * ui) - 24 * ui;
    const cf = cards.map((c) => fit(c.text, c.tex, size, cardMax));
    const cardTextW = Math.max(...cf.map((f) => f.w));
    const cardW = cardTextW + 24 * ui;
    const cardH = Math.max(...cards.map((c, i) => (cf[i].w < cardTextW ? measure(c.text, { tex: c.tex, size, width: cardTextW }).h : cf[i].h))) + 16 * ui;
    // tags
    const tf = cards.map((c) => measure(c._tag, { size: tagSize, tex: c._tagTex }));
    const bottomY = A.bottom - 6 * ui;
    let binGeom = null, binsTop = bottomY;
    if (!eulerMode) {
      const n = bins.length, bw = Math.min(260 * ui, (A.w - gapB * (n - 1)) / n);
      // each tag keeps 24 px to its right for the check or cross; when that does not fit in the bin (a long one-word tag in a
      // narrow bin) the tag takes the whole inner width and its mark goes on its own row below it
      const markRoom = 24 * ui, natW = Math.max(...tf.map((t) => t.w)) + 4 * ui;
      const below = natW + markRoom > bw - 2 * pad;
      const tagW = below ? bw - 2 * pad : natW;
      const tagH = Math.max(...cards.map((c, i) => (tf[i].w > tagW ? measure(c._tag, { size: tagSize, width: tagW, tex: c._tagTex }).h : tf[i].h)));
      const markRow = 20 * ui;
      const slotH = tagH + 4 * ui + (below ? markRow : 0), gapT = 6 * ui, slotW = below ? tagW : tagW + markRoom;
      const cols = Math.max(1, Math.floor((bw - 2 * pad + gapT) / (slotW + gapT)));
      const rows = Math.ceil(N / cols);
      // the header shrinks until its longest word fits inside the bin
      const longest = (t) => Math.max(...String(t).split(/\s+/).map((wd) => measure(wd, { size: fontPx * ui }).w));
      const hdrPx = Math.max(9, Math.floor(Math.min(fontPx, ...bins.map((b) => fontPx * Math.min(1, (bw - 2 * pad) / longest(b.text)))) * 2) / 2);
      const hdr = Math.max(...bins.map((b) => fit(b.text, false, hdrPx * ui, bw - 2 * pad).h), 18 * ui);
      const bh = pad + hdr + 6 * ui + rows * slotH + pad;
      const x0 = A.cx - (bw * n + gapB * (n - 1)) / 2;
      binsTop = bottomY - bh;
      binGeom = { bw, bh, tagW, tagH, below, markRow, slotW, slotH, gapT, cols, rows, hdr, hdrPx, x0, y: binsTop };
    }
    const cardTop = eulerMode ? bottomY - cardH : binsTop - 10 * ui - cardH;
    const cardRect = { x: A.cx - cardW / 2, y: cardTop, w: cardW, h: cardH };

    // state
    const placed = {}, stacks = {}, entries = {};
    const binIds = bins.map((b) => b.id);
    for (const id of binIds) stacks[id] = [];
    let queue = cards.map((c) => c.id), shown = false, dragging = false, countedLabel = null;
    const extra = [];

    // bin visuals
    const binEl = new Map(); // element -> bin id
    const boxes = [];
    if (!eulerMode) {
      bins.forEach((b, i) => {
        const x = binGeom.x0 + i * (binGeom.bw + gapB);
        const frame = rectMob([x, binGeom.y, binGeom.bw, binGeom.bh], { z: 50, attrs: { 'data-bin': b.id } });
        const header = Text(b.text, { space: 'hud', at: [x + binGeom.bw / 2, binGeom.y + pad + binGeom.hdr / 2], size: binGeom.hdrPx, width: binGeom.bw - 2 * pad, z: 51 });
        scene.add(frame);
        frame.set({ opacity: 0, hit: false });
        boxes.push({ id: b.id, frame, header, x });
      });
    }
    const hits = eulerMode ? bins.map((b) => ({ id: b.id, mob: b.hit, label: b.label || b.id })) : boxes.map((b) => ({ id: b.id, mob: b.frame, label: bins.find((x) => x.id === b.id).text }));
    for (const h of hits) {
      if (!h.mob.scene) scene.add(h.mob);
      h.mob.el.setAttribute('role', 'button'); h.mob.el.setAttribute('tabindex', 0); h.mob.el.setAttribute('aria-label', h.label);
      if (eulerMode) h.mob.set({ hit: 'all' });
      h.mob.el.style.cursor = eulerMode ? 'pointer' : '';
      binEl.set(h.mob.el, h.id);
      const go = () => { if (!w.locked && shown && queue.length) place(queue[0], h.id, true); };
      h.mob.el.addEventListener('click', go);
      h.mob.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } });
    }

    // the dealt card
    const cardFrame = rectMob([cardRect.x, cardRect.y, cardRect.w, cardRect.h], { z: 55, hit: 'all', attrs: { 'data-card': '', role: 'img', 'aria-label': 'card' } });
    const cardLabel = textLabel('', false, { space: 'hud', at: [cardRect.x + cardW / 2, cardRect.y + cardH / 2], size: fontPx, width: cardTextW, z: 56 });
    scene.add(cardFrame);
    cardFrame.set({ opacity: 0, hit: false });
    const dealtId = () => queue[0];
    let dealTok = 0;
    function refreshCard(animate) {
      const tok = ++dealTok;   // a newer deal (or the "no card" state) always wins over a running fade-in
      const id = dealtId();
      if (!shown || id === undefined) {
        cardFrame.set({ opacity: 0, hit: false }); cardLabel.set({ opacity: 0 });
        return;
      }
      const c = byId[id];
      cardLabel.isText = !c.tex; cardLabel.content = null; cardLabel.setContent(c.text);
      if (!cardLabel.scene) scene.add(cardLabel);
      cardFrame.el.setAttribute('data-card', id);
      cardFrame.el.setAttribute('aria-label', 'card: ' + c.text);
      cardFrame.set({ opacity: 1, hit: w.locked ? false : 'all' }); cardLabel.set({ opacity: 1, reveal: 1 });
      if (animate && !scene.instant) {
        const live = () => tok === dealTok;
        const put = (a) => { cardFrame.style.opacity = a; cardLabel.style.opacity = a; cardFrame.offset = [0, -8 * (1 - a)]; cardLabel.offset = [0, -8 * (1 - a)]; };
        scene.play(new Anim({ runTime: 0.35 }, {
          begin: () => { if (live()) put(0); },
          update: (a) => { if (live()) put(a); },
          finish: () => { if (live()) put(1); },
        }));
      }
    }

    // tags: one entry per placed card, plus the blue copies that reveal() writes
    function slot(binId, j) {
      if (eulerMode) {
        const h = hits.find((x) => x.id === binId), reg = bins.find((x) => x.id === binId);
        const a = scene.cam.toScreen(reg.anchor);
        // the first tag sits one row below the anchor, so a tap on the anchor itself never lands on a tag
        return [a[0], a[1] + (j + 1) * size * 1.5];
      }
      const bi = binIds.indexOf(binId), g = binGeom, rows = g.rows;
      const col = Math.floor(j / rows), row = j % rows;
      const x = binGeom.x0 + bi * (g.bw + gapB) + pad + col * (g.slotW + g.gapT) + g.tagW / 2;
      const y = g.y + pad + g.hdr + 6 * ui + row * g.slotH + (g.below ? g.tagH / 2 + 2 * ui : g.slotH / 2);
      return [x, y];
    }
    const posOf = (entry) => slot(entry.bin, stacks[entry.bin].indexOf(entry));
    function addEntry(cardId, binId, kind, animate) {
      const c = byId[cardId];
      const entry = { card: cardId, bin: binId, kind };
      stacks[binId].push(entry);
      const lw = Math.max(tf[cards.indexOf(c)].w + 8 * ui, 24 * ui);
      entry.label = textLabel(c._tag, c._tagTex, { space: 'hud', at: () => posOf(entry), size: tagPx, color: kind === 'copy' ? TRUTH : GUESS, z: 60, width: !eulerMode && tf[cards.indexOf(c)].w > binGeom.tagW ? binGeom.tagW : null });
      entry.w = lw;
      if (kind === 'pick') {
        entry.hit = rectMob([0, 0, 1, 1], { z: 61, stroke: 'none', width: 0, hit: 'all', attrs: { 'data-tag': cardId, role: 'button', tabindex: 0, 'aria-label': `take back: ${c._tag}` } });
        entry.hit.style.fill = '#000000'; entry.hit.style.fillOpacity = 0;
        entry.hit.addUpdater((m) => {
          const p = posOf(entry), hw = (!eulerMode ? Math.min(entry.w, binGeom.tagW + 8 * ui) : entry.w) / 2, hh = (eulerMode ? size * 0.75 : (binGeom.below ? binGeom.tagH / 2 + 2 * ui : binGeom.slotH / 2));
          m.pts = [[p[0] - hw, p[1] - hh], [p[0] + hw, p[1] - hh], [p[0] + hw, p[1] + hh], [p[0] - hw, p[1] + hh]];
        });
        scene.add(entry.hit);
        entry.hit.el.style.cursor = w.locked ? '' : 'pointer';
        if (w.locked) entry.hit.set({ hit: false });
        const back = () => { if (!w.locked) takeBack(cardId, true); };
        entry.hit.el.addEventListener('click', back);
        entry.hit.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); back(); } });
        entries[cardId] = entry;
      }
      scene.add(entry.label);
      if (animate && !scene.instant) scene.play(FadeIn(entry.label, { runTime: 0.3 }));
      return entry;
    }
    function dropEntry(entry) {
      stacks[entry.bin].splice(stacks[entry.bin].indexOf(entry), 1);
      if (entry.label.scene) scene.remove(entry.label);
      if (entry.hit && entry.hit.scene) scene.remove(entry.hit);
    }
    const snapshot = () => Object.assign({}, placed);
    function emit() {
      w.draft = queue.length === 0 ? snapshot() : undefined;
      const part = snapshot();
      for (const f of w.listeners) f(part);
      if (w.onChange) w.onChange(w.draft);
    }
    function place(cardId, binId, animate) {
      if (placed[cardId] !== undefined) return;
      placed[cardId] = binId;
      queue = queue.filter((x) => x !== cardId);
      addEntry(cardId, binId, 'pick', animate);
      refreshCard(animate);
      emit();
    }
    function takeBack(cardId, animate) {
      if (placed[cardId] === undefined) return;
      dropEntry(entries[cardId]); delete entries[cardId]; delete placed[cardId];
      queue = [cardId, ...queue.filter((x) => x !== cardId)];
      refreshCard(animate);
      emit();
    }

    // dragging the dealt card onto a bin
    let start = null;
    draggable(cardFrame.el, {
      start: (e) => { if (w.locked || !shown || dealtId() === undefined) return; dragging = true; start = local(scene, e); },
      move: (e) => {
        if (!dragging) return;
        const p = local(scene, e), off = [p[0] - start[0], p[1] - start[1]];
        cardFrame.offset = off; cardLabel.offset = off; scene.requestRender();
      },
      end: (e) => {
        if (!dragging) return;
        dragging = false;
        cardFrame.offset = [0, 0]; cardLabel.offset = [0, 0]; scene.requestRender();
        let target;
        for (const el of document.elementsFromPoint(e.clientX, e.clientY)) if (binEl.has(el)) { target = binEl.get(el); break; }
        if (target !== undefined && queue.length) place(queue[0], target, true);
      },
    });

    // ---- the widget
    w.mobs = [cardFrame, cardLabel, ...boxes.flatMap((b) => [b.frame, b.header])];
    w.setDraft = (v) => {
      for (const id of Object.keys(entries)) { dropEntry(entries[id]); delete entries[id]; }
      for (const id of binIds) for (const e of [...stacks[id]]) dropEntry(e);
      for (const k of Object.keys(placed)) delete placed[k];
      queue = [];
      for (const c of cards) {
        const b = v && v[c.id];
        if (b !== undefined && stacks[b]) { placed[c.id] = b; addEntry(c.id, b, 'pick', false); } else queue.push(c.id);
      }
      refreshCard(false);
      scene.requestRender();
      emit();
    };
    w.placed = () => Object.keys(placed).length;
    w.score = (key) => root.LG.score(snapshot(), key);
    w.inset = () => ({ bottom: Math.ceil(bottomY - cardTop + 6 * ui + 8 * ui) });
    w.show = () => {
      const anims = [];
      if (!eulerMode) {
        anims.push(new LaggedStart(boxes.map((b) => new AnimGroup([
          new Anim({ runTime: 0.05 }, { begin: () => { b.frame.set({ opacity: 1, hit: w.locked ? false : 'all' }); b.frame.el.style.cursor = w.locked ? '' : 'pointer'; } }),
          Create(b.frame, { runTime: 0.9 }), Write(b.header, { runTime: 0.9 }),
        ])), { lagRatio: 0.25 }));
      }
      anims.push(new AnimGroup([
        new Anim({ runTime: 0.05 }, { begin: () => { shown = true; refreshCard(false); cardLabel.set({ reveal: 0 }); } }),
        FadeIn([cardFrame], { runTime: 0.6, shift: [0, -10] }), Write(cardLabel, { runTime: 0.9 }),
      ]));
      return new Succession(anims);
    };
    w.reveal = (key) => {
      const sc = w.score(key);
      const anims = [];
      for (const c of cards) {
        const e = entries[c.id];
        const ok = e && key[c.id] === e.bin;
        if (e && (ok || opts.markWrong)) {
          const m = mark([0, 0], ok, { space: 'hud', size: 18 });
          // beside the tag as drawn (a wrapped tag is only tagW wide in a box bin)
          const shown = eulerMode ? e.w : Math.min(e.w, binGeom.tagW + 8 * ui);
          m.addUpdater((mm) => { const p = posOf(e); mm.at = !eulerMode && binGeom.below ? [p[0], p[1] + binGeom.tagH / 2 + 2 * ui + binGeom.markRow / 2] : [p[0] + shown / 2 + 14 * ui, p[1]]; });
          extra.push(m);
          anims.push(FadeIn(m, { runTime: 0.5 }));
        }
        if (!ok && stacks[key[c.id]]) {
          const copy = addEntry(c.id, key[c.id], 'copy', false);
          copy.label.set({ opacity: 1 }); scene.remove(copy.label); extra.push(copy.label);
          anims.push(Write(copy.label, { runTime: 0.8 }));
        }
      }
      const out = [new AnimGroup(anims)];
      if (opts.counter !== false) {
        countedLabel = Text(`${sc.right} of ${sc.total} right`, { space: 'hud', at: [cardRect.x + cardW / 2, cardRect.y + cardH / 2], size: fontPx * 1.1, z: 56 });
        extra.push(countedLabel);
        out.push(Write(countedLabel, { runTime: 0.9 }));
      }
      return new Succession(out);
    };
    w.lock = () => {
      w.locked = true;
      cardFrame.set({ hit: false });
      for (const h of hits) { if (!eulerMode) h.mob.set({ hit: false }); h.mob.el.setAttribute('tabindex', -1); h.mob.el.style.cursor = ''; }
      for (const id in entries) { entries[id].hit.set({ hit: false }); entries[id].hit.el.setAttribute('tabindex', -1); entries[id].hit.el.style.cursor = ''; }
      for (const h of hits) if (eulerMode) h.mob.set({ hit: false });
    };
    return w;
  }

  W.area = area; W.fit = fit; W.textLabel = textLabel;
  W.options = options;
  W.sorter = sorter;
})(window);

