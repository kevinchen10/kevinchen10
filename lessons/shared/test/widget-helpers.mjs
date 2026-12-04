// Shared by the widget browser tests: jump to a beat of the widgets fixture and drive it with real mouse and touch input.
import { chromium, VIEWPORTS, openPage, buildWidgets } from './helpers.mjs';
export { chromium, VIEWPORTS, buildWidgets };

export const BEAT = { opts: 0, optsWrong: 1, sort: 2, sortEuler: 3, connect: 4, connectLine: 5, proof: 6, nlMarker: 7, nlRuler: 8, ifthen: 9, chain: 10, order: 11, eulerChoice: 12, truth: 13, nlBars: 14, optsLong: 15, chainLong: 16, orderLong: 17, sortTex: 18, sortSame: 19, ifthenPhone: 20, chainCollapse: 21, orderFit: 22, ifthenDrop: 23, nlReversed: 24 };
const FIX = (mode) => `test/fixture-widgets/index.html?mode=${mode}`;

export async function open(browser, vpName, { mode = 'learn', beat = 0, state = 'asking' } = {}) {
  const vp = VIEWPORTS[vpName];
  const { ctx, page, errors } = await openPage(browser, FIX(mode), vp, () => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.waitForFunction(() => window.player);
  const h = makeDriver(page, vp, errors);
  await h.goto(beat, state);
  h.ctx = ctx;
  return h;
}

export function makeDriver(page, vp, errors) {
  const touch = !!vp.hasTouch;
  const h = {
    page, errors, touch, vp,
    async goto(beat, state = 'asking') {
      await page.evaluate((i) => { player.goTo(i); }, beat);
      await page.waitForFunction(([i, s]) => +document.body.dataset.beat === i && document.body.dataset.mode === s, [beat, state], { timeout: 20000 });
      await page.waitForTimeout(250);
    },
    async box(sel) { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error(`no element ${sel}`); return b; },
    async center(sel) { const b = await h.box(sel); return [b.x + b.width / 2, b.y + b.height / 2]; },
    async tapAt(x, y) { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); },
    async tap(sel) { const [x, y] = await h.center(sel); await h.tapAt(x, y); },
    async drag(from, to, steps = 8) {
      const [fx, fy] = from, [tx, ty] = to;
      await page.mouse.move(fx, fy); await page.mouse.down(); await page.mouse.move(tx, ty, { steps }); await page.mouse.up();
    },
    async dragSel(a, b) { await h.drag(await h.center(a), await h.center(b)); },
    async ev(fn, arg) { return page.evaluate(fn, arg); },
    async next() { await page.evaluate(() => document.getElementById('next').click()); },
    locked: () => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true'),
    toScreen: (p) => page.evaluate((q) => window.scene.cam.toScreen(q), p),
    async tapWorld(p) { const [x, y] = await h.toScreen(p); await h.tapAt(x, y); },
    // all svg paths and circles of a given stroke color, as a count
    strokeCount: (color) => page.evaluate((c) => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res([...document.querySelectorAll('#stage path, #stage circle')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && e.getAttribute('opacity') !== '0').length)))), color),
  };
  return h;
}
export const inside = (b, vp) => b.x >= -1 && b.y >= -1 && b.x + b.width <= vp.width + 1 && b.y + b.height <= vp.height + 1;
