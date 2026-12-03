// Screenshots each front page (with one Learn theme) at laptop and phone: node shoot-fronts.mjs <outdir> [theme]
import path from 'node:path';
import { chromium } from '../../shared/test/helpers.mjs';
const out = process.argv[2]; const theme = process.argv[3] || 'contents'; const pg = path.resolve('../playground/playground.html');
const b = await chromium.launch(); const errs = [];
for (const k of (process.argv[4] ? process.argv[4].split(',') : ['circles', 'frontpage', 'gamefirst'])) for (const [f, w, h] of [['laptop', 1280, 900], ['phone', 390, 1000]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => errs.push(`${k}/${f}: ${e.message}`));
  await p.goto(`file://${pg}?front=${k}&theme=${theme}&frame=${f}`); await p.waitForTimeout(7500);
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errs.push(`${k}/${f}: horizontal scroll`);
  await p.screenshot({ path: `${out}/front-${k}-${f}.png` });
  await p.close();
}
await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors');
