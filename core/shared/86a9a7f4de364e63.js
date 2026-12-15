/* src/proof.js */
// W.proof: a statements-and-reasons table. A HUD widget; it is never tapped (guesses about a row use W.options).
//
// FINAL API
//   W.proof(scene, rows, opts)
//     rows  [{ id, s, r }]: s a statement (KaTeX; \textcolor allowed), r its reason (plain text, <= 60 characters); at most 7 rows
//     opts  { place: 'left'|'right'|'top' (default 'left' on a stage >= 700 px wide, 'top' when narrow),
//             width (px; default 46% of the stage beside a figure, the full width between the side zones on top),
//             size (17; 14 narrow; x uiScale), numbered (true), header (true; never when narrow) }
//     Wide layout: statements white, reasons grey in a second column. Narrow layout: one column, each reason under its
//     statement in grey italic at 0.85 x size.
//     returns
//       show({ from, upTo }) Anim: rows write on one at a time (ids; default first and last)
//       blank(id, part) (instant): cell 's' or 'r' becomes a dashed 1.5 px grey box the size of its text
//       fill(id, part, text, { color }) Anim (default color truth blue) | set(id, part, text, { color }) the same at once
//       flash(id) Anim | mark(id, ok) -> a W.mark glyph beside the row (not yet in the scene) | hide() Anim
//       rowBox(id) -> { x, y, w, h } hud px | inset() -> { left } or { right } beside a figure, { top } on top | mobs
//     DOM: every label of a row carries data-row="<id>" (and data-cell="n|s|r").
(function (root) {
  const { Text, Label, Create, Write, FadeOut, Indicate, Anim, AnimGroup, Succession } = E;
  const { measure, rectMob, mark, area, COLORS } = W;
  const TRUTH = '#58c4dd', GHOST = COLORS.GHOST;

  // an italic plain-text label (the page carries a real italic face)
  function italicText(s, o) {
    const t = Text(s, o);
    const make = t.createEl.bind(t);
    t.createEl = () => { const el = make(); el.style.fontStyle = 'italic'; return el; };
    return t;
  }

  function proof(scene, rows, opts = {}) {
    if (rows.length > 7) throw new Error('W.proof: at most 7 rows');
    for (const r of rows) if (String(r.r).length > 60) throw new Error(`W.proof: reason of "${r.id}" is ${r.r.length} characters (max 60)`);
    const ui = scene.uiScale || 1, narrow = scene.size.w < 700, A = area(scene), ins = scene.baseInsets;
    const place = narrow ? 'top' : (opts.place || 'left');
    const numbered = opts.numbered !== false, header = opts.header !== false && !narrow;
    const width = place === 'top' ? Math.min(opts.width ?? A.w, A.w) : Math.min(opts.width ?? 0.46 * scene.size.w, A.w);
    const x0 = place === 'right' ? scene.size.w - ins.right - 12 - width : ins.left + 12;
    const y0 = ins.top + 8 * ui;
    const numW = numbered ? 26 * ui : 0, gapc = 14 * ui, rowGap = 12 * ui;

    // choose the font size that fits, then lay the rows out
    let px = (opts.size ?? (narrow ? 14 : 17));
    const sOf = (r) => measure(r.s, { tex: true, size: px * ui }).w;
    const colS = () => (narrow ? width - numW : (width - numW - gapc) * 0.58);
    for (let k = 0; k < 8 && Math.max(...rows.map(sOf)) > colS(); k++) px = Math.max(11, px * 0.92);
    const size = px * ui;
    const sW = colS(), rW = narrow ? width - numW : width - numW - gapc - sW;
    const xS = x0 + numW, xR = xS + sW + gapc;
    const hdrH = header ? 22 * ui : 0;
    const geo = {};
    let y = y0 + hdrH;
    for (const r of rows) {
      const sm = measure(r.s, { tex: true, size });
      const rsz = narrow ? size * 0.85 : size;
      const rm = measure(r.r, { size: rsz, width: rW, italic: narrow });
      const rm1 = measure(r.r, { size: rsz, italic: narrow });
      const rh = rm1.w <= rW ? rm1.h : rm.h, rwid = Math.min(rm1.w, rW);
      const h = narrow ? sm.h + 2 * ui + rh : Math.max(sm.h, rh);
      geo[r.id] = { y, h, s: { x: xS, y, w: sm.w, h: sm.h }, r: narrow ? { x: xS, y: y + sm.h + 2 * ui, w: rwid, h: rh } : { x: xR, y, w: rwid, h: rh }, wrapR: rm1.w > rW };
      y += h + rowGap;
    }
    const H = y - rowGap - y0;

    const cells = {};
    const tag = (id, cell) => ({ 'data-row': id, 'data-cell': cell });
    const all = [];
    rows.forEach((r, i) => {
      const g = geo[r.id];
      const num = numbered ? Text(`${i + 1}.`, { space: 'hud', at: [x0, g.y], align: 'left', valign: 'top', size: px, color: GHOST, attrs: tag(r.id, 'n'), z: 30 }) : null;
      const s = new Label(r.s, { space: 'hud', at: [g.s.x, g.s.y], align: 'left', valign: 'top', size: px, color: '#ffffff', attrs: tag(r.id, 's'), z: 30 });
      const rl = (narrow ? italicText : Text)(r.r, { space: 'hud', at: [g.r.x, g.r.y], align: 'left', valign: 'top', size: narrow ? px * 0.85 : px, color: GHOST, width: g.wrapR ? rW : null, attrs: tag(r.id, 'r'), z: 30 });
      cells[r.id] = { num, s: { label: s, geo: g.s, blank: false, box: null }, r: { label: rl, geo: g.r, blank: false, box: null } };
      all.push(num, s, rl);
    });
    const head = header ? [
      Text('statement', { space: 'hud', at: [xS, y0 + 6 * ui], align: 'left', size: px * 0.75, color: GHOST, z: 30 }),
      Text('reason', { space: 'hud', at: [xR, y0 + 6 * ui], align: 'left', size: px * 0.75, color: GHOST, z: 30 }),
    ] : [];
    const w = { mobs: [...all.filter(Boolean), ...head] };
    const boxFor = (c) => rectMob([c.geo.x - 4 * ui, c.geo.y - 2 * ui, c.geo.w + 8 * ui, c.geo.h + 4 * ui], { z: 29, dash: '5 4', width: 1.5 });
    const cellOf = (id, part) => { const c = cells[id] && cells[id][part]; if (!c) throw new Error(`W.proof: no cell ${id}.${part}`); return c; };
    const rowAnim = (r) => {
      const c = cells[r.id], list = [];
      if (c.num) list.push(Write(c.num, { runTime: 0.4 }));
      for (const part of ['s', 'r']) {
        const cell = c[part];
        if (cell.blank) { if (!cell.box) cell.box = boxFor(cell); list.push(Create(cell.box, { runTime: 0.5 })); } else list.push(Write(cell.label, { runTime: 0.8 }));
      }
      return new Succession(list);
    };
    w.show = (o = {}) => {
      const ids = rows.map((r) => r.id);
      const a = o.from ? ids.indexOf(o.from) : 0, b = o.upTo ? ids.indexOf(o.upTo) : rows.length - 1;
      const list = [];
      if (header && a === 0) list.push(Write(head, { runTime: 0.5, lagRatio: 0 }));
      for (let i = a; i <= b; i++) list.push(rowAnim(rows[i]));
      return new Succession(list);
    };
    w.blank = (id, part) => {
      const cell = cellOf(id, part);
      cell.blank = true;
      if (cell.label.scene) scene.remove(cell.label);
      if (!cell.box) cell.box = boxFor(cell);
      const shown = cells[id].s.label.scene || cells[id].r.label.scene || cells[id][part === 's' ? 'r' : 's'].box;
      if (shown && !cell.box.scene) scene.add(cell.box);
    };
    const fillCell = (id, part, text, o = {}) => {
      const cell = cellOf(id, part);
      cell.blank = false;
      if (cell.box && cell.box.scene) scene.remove(cell.box);
      cell.box = null;
      cell.label.setContent(text);
      cell.label.color = o.color || TRUTH;
      return cell.label;
    };
    w.fill = (id, part, text, o) => { const l = fillCell(id, part, text, o); return Write(l, { runTime: 0.8 }); };
    w.set = (id, part, text, o) => { const l = fillCell(id, part, text, o); l.reveal = 1; if (!l.scene) scene.add(l); scene.requestRender(); };
    w.flash = (id) => Indicate(Object.values(cells[id]).flatMap((c) => (c && c.label ? [c.label] : c ? [c] : [])).filter((m) => m.scene), { scale: 1.08 });
    w.mark = (id, ok) => {
      const g = geo[id];
      const at = narrow ? [x0 + width - 8 * ui, g.y + 8 * ui] : [x0 + width + 16 * ui, g.y + g.h / 2];
      return mark(at, ok, { space: 'hud', size: 20 });
    };
    w.rowBox = (id) => { const g = geo[id]; return { x: x0, y: g.y, w: width, h: g.h }; };
    w.inset = () => {
      if (place === 'top') return { top: Math.ceil(hdrH + H + 12 * ui + 8 * ui) };
      return place === 'right' ? { right: Math.ceil(width + 24 * ui) } : { left: Math.ceil(width + 24 * ui) };
    };
    w.hide = () => new AnimGroup([FadeOut(w.mobs.filter((m) => m.scene), { runTime: 0.5 }), FadeOut(Object.values(cells).flatMap((c) => [c.s.box, c.r.box]).filter((m) => m && m.scene), { runTime: 0.5 })]);
    w.destroy = () => { for (const m of [...w.mobs, ...Object.values(cells).flatMap((c) => [c.s.box, c.r.box])]) if (m && m.scene) m.scene.remove(m); };
    void Anim;
    return w;
  }
  W.proof = proof;
})(window);

