// The text-clearance probe the lesson tests run on a settled beat (stage px): text that overlaps other text or sits under 2 px
// from it, text past the box it sits in (option boxes, cards) or cut by a box or an opaque label plate, a box against text or
// another box, and a drawn stroke through text. Line boxes are trimmed by 20% at top and bottom (a font's box is taller than
// its glyphs). A plane's background grid is not a stroke here; text in a box or on its own plate is not checked against
// strokes (the box or plate covers them), nor stage text with a black halo against strokes drawn before it.
// The player's own words over the stage (the direction line, the caption, the mode label) and the summary button's face
// count as text too: stage text and lines must keep off them (the player lays them out against each other).
// A stroke's stretch under an opaque black shape painted after it (a box, a band) is hidden, so it is not checked.
// textClear(page, { allow }) -> findings (strings), less those that match a pattern in allow.
const probe = (GAP) => {
  const sc = window.scene, svg = sc.svg, labelsEl = sc.labels;
  const W = innerWidth, H = innerHeight;
  const vis = (el) => {
    for (let e = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.15) return false;
      const a = e.getAttribute && e.getAttribute('opacity');
      if (a !== null && a !== undefined && a !== '' && +a < 0.15) return false;
    }
    return true;
  };
  const onScreen = (r) => r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < W && r.top < H;
  const name = (s) => { const t = s.replace(/[​⁡\s]+/g, ''); return t.length > 28 ? t.slice(0, 27) + '…' : t; };
  const box = (r) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
  const trim = (r) => { const d = (r.bottom - r.top) * 0.2; return { left: r.left, right: r.right, top: r.top + d, bottom: r.bottom - d }; };
  // text items: { t, rects: [line boxes] }
  const items = [];
  for (const el of labelsEl.querySelectorAll('.lbl')) {
    if (!vis(el)) continue;
    const rects = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.replace(/[​⁡\s]/g, '')) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) if (onScreen(q)) rects.push(trim(q));
    }
    if (!rects.length) continue;
    // a label on an opaque plate (a background of its own) hides the stage under the plate
    let plate = null;
    for (let e = el; e && e !== labelsEl; e = e.parentElement) {
      const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] >= 0.9)) { plate = box(e.getBoundingClientRect()); break; }
    }
    items.push({ t: name(el.textContent), rects, plate });
  }
  // the player's words over the stage (the direction line, the caption, the mode label) and the summary button (a control:
  // its whole face): stage text and lines keep off them too
  for (const el of document.querySelectorAll('#direction, #caption, #mode-label, #summary-btn')) {
    if (!vis(el)) continue;
    const rects = [];
    if (el.id === 'summary-btn') { const r = el.getBoundingClientRect(); if (onScreen(r)) rects.push(box(r)); } else {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent.replace(/[\u200b\u2061\s]/g, '') || !vis(n.parentElement)) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const q of rg.getClientRects()) if (onScreen(q)) rects.push(trim(q));
      }
    }
    if (rects.length) items.push({ t: `#${el.id} ${name(el.textContent)}`, rects, hud: true });
  }
  for (const el of svg.querySelectorAll('text')) {
    if (!vis(el) || !el.textContent.trim()) continue;
    const q = el.getBoundingClientRect();
    // a black halo painted under the glyphs (paint-order stroke, 3 px or more) is a plate for what is drawn before the text
    const tc = getComputedStyle(el), halo = /^stroke/.test(tc.paintOrder || '') && parseFloat(tc.strokeWidth) >= 3 && (tc.stroke || '').replace(/\s/g, '') === 'rgb(0,0,0)';
    if (onScreen(q)) items.push({ t: name(el.textContent), rects: [trim(q)], svg: true, el, halo });
  }
  const bound = (rs) => rs.reduce((a, r) => ({ left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), top: Math.min(a.top, r.top), bottom: Math.max(a.bottom, r.bottom) }), { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });
  for (const it of items) it.b = bound(it.rects);
  // boxes and strokes
  const boxes = [], strokes = [], covers = []; // covers: opaque black shapes (boxes, bands), hiding the strokes drawn before them
  const fillOf = (el, cs) => (el.getAttribute('fill') || cs.fill || '').replace(/\s/g, '').toLowerCase();
  for (const el of svg.querySelectorAll('path, polygon')) {
    if (labelsEl.contains(el) || !vis(el)) continue;
    const cs = getComputedStyle(el), q = el.getBoundingClientRect();
    if (/^(#000000|#000|rgb\(0, ?0, ?0\)|black)$/.test(el.getAttribute('fill') || cs.fill) && +cs.fillOpacity >= 0.9 && q.width > 8 && q.height > 8) covers.push({ el, b: box(q) });
  }
  for (const el of svg.querySelectorAll('path, line, polyline, polygon')) {
    if (labelsEl.contains(el) || !vis(el)) continue;
    const cs = getComputedStyle(el), st = (cs.stroke || 'none').replace(/\s/g, '').toLowerCase();
    const hasStroke = st !== 'none' && !/^rgba\(.*,0(\.0*)?\)$/.test(st) && parseFloat(cs.strokeWidth) > 0 && +cs.strokeOpacity >= 0.15;
    const fill = fillOf(el, cs), black = (fill === '#000000' || fill === '#000' || fill === 'rgb(0,0,0)' || fill === 'black') && +cs.fillOpacity >= 0.9;
    const q = el.getBoundingClientRect();
    if (black && hasStroke && q.width > 8 && q.height > 8) { boxes.push({ t: el.getAttribute('data-opt') ? `box ${el.getAttribute('data-opt')}` : 'box', b: box(q) }); continue; }
    if (el.getAttribute('data-ap') === 'grid') continue; // a plane's background grid: its numbers and labels sit on it by design
    if (!hasStroke || !onScreen({ left: q.left - 1, right: q.right + 1, top: q.top - 1, bottom: q.bottom + 1, width: q.width + 2, height: q.height + 2 })) continue;
    let len = 0;
    try { len = el.getTotalLength(); } catch (e) { continue; }
    const m = el.getScreenCTM();
    if (!m || !(len > 0)) continue;
    const k = Math.hypot(m.a, m.b) || 1, n = Math.min(3000, Math.max(2, Math.ceil((len * k) / 2)));
    const pts = [];
    const over = covers.filter((c) => el.compareDocumentPosition(c.el) & Node.DOCUMENT_POSITION_FOLLOWING);
    for (let i = 0; i <= n; i++) {
      const p = new DOMPoint(...(({ x, y }) => [x, y])(el.getPointAtLength((len * i) / n))).matrixTransform(m);
      if (!over.some((c) => p.x >= c.b.left && p.x <= c.b.right && p.y >= c.b.top && p.y <= c.b.bottom)) pts.push(p);
    }
    const attr = [...el.attributes].find((a) => a.name.startsWith('data-'));
    const hex = (c) => { const m = c.match(/\d+(\.\d+)?/g); return m ? '#' + m.slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join('') : c; };
    const look = `${cs.strokeDasharray && cs.strokeDasharray !== 'none' ? 'dashed ' : ''}${hex(cs.stroke)}`;
    strokes.push({ t: attr ? `${attr.name.slice(5)}${attr.value ? '=' + attr.value : ''}` : `${el.tagName} ${look}`, pts, el });
  }
  const inside = (b, B) => { const cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2; return cx > B.left && cx < B.right && cy > B.top && cy < B.bottom; };
  const gapOf = (a, b) => Math.max(Math.max(a.left - b.right, b.left - a.right), Math.max(a.top - b.bottom, b.top - a.bottom));
  const minGap = (A, B) => { let g = Infinity; for (const a of A) for (const b of B) g = Math.min(g, gapOf(a, b)); return g; };
  const out = [];
  for (const it of items) it.owner = boxes.find((B) => inside(it.b, B.b)) || null;
  // stage text (tick numbers) is drawn under the boxes: wholly inside one it is hidden; across an edge it is cut
  const within = (b, B) => b.left >= B.left - 0.5 && b.right <= B.right + 0.5 && b.top >= B.top - 0.5 && b.bottom <= B.bottom + 0.5;
  for (const it of items) if (it.svg && it.owner) { if (within(it.b, it.owner.b)) it.hidden = true; else { it.cut = it.owner; it.owner = null; } }
  // and under the labels' plates
  const plates = items.filter((it) => it.plate);
  for (const it of items) {
    if (!it.svg || it.hidden || it.cut) continue;
    const P = plates.find((q) => inside(it.b, q.plate));
    if (P) { if (within(it.b, P.plate)) it.hidden = true; else it.cutBy = P; }
  }
  const shown = items.filter((it) => !it.hidden);
  // text pairs (not two items that belong to different boxes: each box's frame is checked instead)
  for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
    const a = shown[i], b = shown[j];
    if (a.owner !== b.owner && a.owner && b.owner) continue;
    if (a.hud && b.hud) continue; // the player lays out its own words
    if (a.cutBy === b || b.cutBy === a) continue;
    if (gapOf(a.b, b.b) >= GAP) continue;
    const g = minGap(a.rects, b.rects);
    if (g < GAP) out.push(`"${a.t}"~"${b.t}" ${g.toFixed(1)}px`);
  }
  // text past its box; boxes against other boxes and against text that is not theirs
  for (const it of shown) {
    if (it.cut) out.push(`"${it.t}" cut by [${it.cut.t}]`);
    if (it.cutBy) out.push(`"${it.t}" cut by "${it.cutBy.t}"`);
    const B = it.owner && it.owner.b;
    if (B && (it.b.left < B.left - 0.5 || it.b.right > B.right + 0.5 || it.b.top < B.top - 0.5 || it.b.bottom > B.bottom + 0.5)) out.push(`"${it.t}" past [${it.owner.t}] by ${Math.max(B.left - it.b.left, it.b.right - B.right, B.top - it.b.top, it.b.bottom - B.bottom).toFixed(1)}px`);
  }
  for (const Bx of boxes) for (const it of shown) {
    if (it.owner === Bx || it.cut === Bx) continue;
    const g = minGap(it.rects, [Bx.b]);
    if (g < GAP) out.push(`"${it.t}"~[${Bx.t}] ${g.toFixed(1)}px`);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const g = gapOf(boxes[i].b, boxes[j].b);
    if (g < GAP && !inside(boxes[i].b, boxes[j].b) && !inside(boxes[j].b, boxes[i].b)) out.push(`[${boxes[i].t}]~[${boxes[j].t}] ${g.toFixed(1)}px`);
  }
  // strokes through text
  for (const it of shown) {
    if (it.owner || it.plate) continue; // a box's black face, or the label's own plate, hides what is drawn under it
    const hit = new Set();
    for (const s of strokes) {
      if (it.halo && s.el.compareDocumentPosition(it.el) & Node.DOCUMENT_POSITION_FOLLOWING) continue; // drawn first: under the halo
      for (const r of it.rects) {
        const L = r.left + 1, R = r.right - 1, T = r.top, Bm = r.bottom;
        if (R <= L || Bm <= T) continue;
        let c = 0;
        for (const p of s.pts) if (p.x > L && p.x < R && p.y > T && p.y < Bm && ++c >= 2) break;
        if (c >= 2) { hit.add(s.t); break; }
      }
    }
    for (const s of hit) out.push(`"${it.t}" x ${s}`);
  }
  return [...new Set(out)];
};
export const textClear = async (page, o = {}) => (await page.evaluate(probe, 2)).filter((h) => !(o.allow || []).some((re) => re.test(h)));
