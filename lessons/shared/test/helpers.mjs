import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const VIEWPORTS = {
  laptop125: { width: 1093, height: 530, deviceScaleFactor: 1 },
  laptop150: { width: 1280, height: 630, deviceScaleFactor: 1 },
  phone: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  phone360: { width: 360, height: 740, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  // phones held sideways (the site asks for this on phones whose long side is 700 px or more): a 6.1-inch iPhone, and a mini
  phoneSide: { width: 844, height: 390, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  phoneSideMini: { width: 812, height: 375, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  // the same phones sideways with the browser's bar showing (a lesson can't scroll, so the bar never hides): the usual case
  phoneSideBar: { width: 844, height: 340, deviceScaleFactor: 1, isMobile: true, hasTouch: true, screen: { width: 390, height: 844 } },
  phoneSideMiniBar: { width: 812, height: 325, deviceScaleFactor: 1, isMobile: true, hasTouch: true, screen: { width: 375, height: 812 } },
};
// `file` is relative to the shared folder and may end in a query string, e.g. 'test/fixture/index.html?mode=teach'.
export const pageUrl = (file) => {
  const [path, query] = file.split('?');
  return pathToFileURL(join(root, path)).href + (query ? `?${query}` : '');
};
export const buildFixture = () => execFileSync('node', [join(root, 'build.mjs'), join(root, 'test/fixture')], { stdio: 'pipe' });
export const buildWidgets = () => execFileSync('node', [join(root, 'build.mjs'), join(root, 'test/fixture-widgets')], { stdio: 'pipe' });
export async function openPage(browser, file, vp, init) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, ...(vp.screen ? { screen: vp.screen } : {}) });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  if (init) await page.addInitScript(init);
  await page.goto(pageUrl(file));
  return { ctx, page, errors };
}
export const noHScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.body.scrollWidth <= window.innerWidth);
