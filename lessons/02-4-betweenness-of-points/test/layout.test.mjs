import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal } from './util.mjs';

const GUESS = ['between-guess', 'no-between', 'detour', 'other-way', 'proof', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
const IDS = ['quote', 'upside-down', 'cities', 'between-guess', 'no-between', 'collinear', 'two-trips', 'detour', 'detour-far', 'abc-line', 'ruler-abc', 'less-than', 'other-way', 'letters', 'dash', 'definition', 'parts', 'sum', 'slide-b', 'theorem', 'why-prove', 'idea', 'proof-plan', 'proof-step2', 'proof-step3', 'proof-cancel', 'proof-step4', 'proof', 'confess', 'confess-why', 'your-turn', 'your-sum', 'resolve', 'takeaway', 'teaser'];

test('the pictures stay on the stage, and no page scrolls sideways, at the laptop and phone sizes', async () => {
  for (const vp of [LAPTOP, PHONE, { width: 1280, height: 630 }, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(100);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${id}: sideways scroll at ${vp.width}`);
      // every piece of text on the stage lies inside the screen (a dimmed label of a city off the camera is not shown)
      const off = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => e.textContent.trim() && +getComputedStyle(e).opacity > 0.5).map((e) => { const r = e.getBoundingClientRect(); return { s: e.textContent.trim().slice(0, 20), l: r.left, r: r.right, t: r.top, b: r.bottom }; }).filter((r) => r.l < -1 || r.r > innerWidth + 1 || r.t < -1 || r.b > innerHeight + 1));
      assert.deepEqual(off, [], `${id} at ${vp.width}: text outside the screen`);
    }
    await ctx.close();
  }
});
