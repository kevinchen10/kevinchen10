// Screenshots every theme in the playground at laptop and phone frames: node shoot-all.mjs <outdir>
import path from 'node:path';
import { chromium } from '../../shared/test/helpers.mjs';
const out = process.argv[2]; const pg = path.resolve('../playground/playground.html');
const b = await chromium.launch(); const errs = [];
for (const k of ['constructions', 'contents', 'shelf', 'timeline']) for (const [f, w, h] of [['laptop', 1280, 800], ['phone', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => errs.push(`${k}/${f}: ${e.message}`));
  await p.goto(`file://${pg}?theme=${k}&frame=${f}`); await p.waitForTimeout(7000);
  const hs = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  if (hs) errs.push(`${k}/${f}: horizontal scroll`);
  await p.screenshot({ path: `${out}/${k}-${f}.png`, fullPage: f === 'laptop' });
  await p.close();
}
await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors');
