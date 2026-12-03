// Screenshot every layout's home and Geometry views at each screen: node shoot-layouts.mjs <outdir>
import { chromium } from '../../shared/test/helpers.mjs';
import path from 'node:path';
const out = process.argv[2];
const pg = 'file://' + path.resolve(path.dirname(new URL(import.meta.url).pathname), '../playground/playground.html');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1700, height: 1100 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
for (const ly of ['chalkboard', 'sequence', 'split']) for (const fr of ['laptop', 'winlaptop', 'phone', 'board']) {
  await p.goto(`${pg}?layout=${ly}&frame=${fr}`); await p.waitForTimeout(4500);
  const dev = p.locator('#device');
  const sc = async () => p.evaluate(() => { const d = document.getElementById('device'); return d.scrollHeight - d.clientHeight; });
  await dev.screenshot({ path: `${out}/${ly}-${fr}-home.png` });
  const h = await sc();
  await p.evaluate(() => window.__pg.app.go({ view: 'course', course: 'geometry', chapter: 1 }));
  await p.waitForTimeout(3500);
  await dev.screenshot({ path: `${out}/${ly}-${fr}-course.png` });
  console.log(ly, fr, 'overflow home', h, 'course', await sc());
}
console.log(errs.join('\n') || 'no errors');
await b.close();
