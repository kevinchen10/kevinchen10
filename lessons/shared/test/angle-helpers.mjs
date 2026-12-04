// Shared by the angle widget browser tests: jump to a beat of the angles fixture and drive it with real mouse and touch input.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { chromium, VIEWPORTS, openPage, root } from './helpers.mjs';
import { makeDriver } from './widget-helpers.mjs';
export { chromium, VIEWPORTS };

export const BEAT = { arc: 0, fan: 1, fanDrag: 2, prot: 3, guess: 4, guessProt: 5 };
export const buildAngles = () => execFileSync('node', [join(root, 'build.mjs'), join(root, 'test/fixture-angles')], { stdio: 'pipe' });

export async function open(browser, vpName, { mode = 'learn', beat = 0, state = 'asking' } = {}) {
  const vp = VIEWPORTS[vpName];
  const { ctx, page, errors } = await openPage(browser, `test/fixture-angles/index.html?mode=${mode}`, vp, () => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.waitForFunction(() => window.player);
  const h = makeDriver(page, vp, errors);
  await h.goto(beat, state);
  h.ctx = ctx;
  return h;
}
export const inside = (b, vp) => b.x >= -1 && b.y >= -1 && b.x + b.width <= vp.width + 1 && b.y + b.height <= vp.height + 1;

// A real touch drag (touch pointer events), through the browser's own input pipeline.
export async function touchDrag(h, from, to, steps = 8) {
  const cdp = await h.ctx.newCDPSession(h.page);
  const pt = (p) => [{ x: p[0], y: p[1] }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(from) });
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]) });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}
