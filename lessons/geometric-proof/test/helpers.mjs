import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const VIEWPORTS = {
  laptop125: { width: 1093, height: 530, deviceScaleFactor: 1 },
  laptop150: { width: 1280, height: 630, deviceScaleFactor: 1 },
  phone: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  phone360: { width: 360, height: 740, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
};
export const pageUrl = (file) => pathToFileURL(join(root, file)).href;
export async function openPage(browser, file, vp, init) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  if (init) await page.addInitScript(init);
  await page.goto(pageUrl(file));
  return { ctx, page, errors };
}
export const noHScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.body.scrollWidth <= window.innerWidth);
