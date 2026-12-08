// A point inside a tappable part ([data-part="<id>"]) where a tap really lands on that part: a side band can lie over the
// middle of a small angle wedge, so the middle of the part's box is not always safe. Scans the part's box on a grid and
// returns the hit point nearest the box's center.
export async function partPoint(page, id) {
  const p = await page.evaluate((x) => {
    const el = document.querySelector(`[data-part="${x}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2;
    let best = null;
    for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) {
      const px = r.x + (r.width * i) / 16, py = r.y + (r.height * j) / 16;
      if (document.elementFromPoint(px, py) !== el) continue;
      const d = (px - cx) ** 2 + (py - cy) ** 2;
      if (!best || d < best.d) best = { x: px, y: py, d };
    }
    return best && [best.x, best.y];
  }, id);
  if (!p) throw new Error(`no tappable point on part ${id}`);
  return p;
}
// tap it with a finger on a touch device, else click it
export async function tapPart(page, id, touch = false) {
  const [x, y] = await partPoint(page, id);
  if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
}
