import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { chromium, root, VIEWPORTS, openPage, noHScroll } from './helpers.mjs';

test('page shell renders at every viewport with KaTeX and no horizontal scroll', async () => {
  execFileSync('node', [join(root, 'build.mjs')]);
  const browser = await chromium.launch();
  try {
    for (const [name, vp] of Object.entries(VIEWPORTS)) {
      const { ctx, page, errors } = await openPage(browser, 'index.html', vp);
      assert.equal(await page.title(), 'Geometric Proof and Axiomatic Reasoning');
      assert.ok(await noHScroll(page), `${name}: no horizontal scroll`);
      const k = await page.evaluate(() => katex.renderToString('a+b>c'));
      assert.match(k, /katex/);
      const box = await page.locator('#stage').boundingBox();
      assert.ok(box.height > 200, `${name}: stage is tall enough (${box.height})`);
      const next = await page.locator('#next').boundingBox();
      assert.ok(next.y + next.height <= vp.height, `${name}: Continue button is on screen`);
      assert.deepEqual(errors, [], `${name}: no page errors`);
      await ctx.close();
    }
  } finally { await browser.close(); }
});
