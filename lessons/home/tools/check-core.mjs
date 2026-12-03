import { chromium } from '../../shared/test/helpers.mjs';
const [,, layout = 'chalkboard', frame = 'laptop', out = '/tmp/core'] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(`file://${process.cwd()}/playground.html?layout=${layout}&frame=${frame}`);
const dev = p.locator('#device');
for (const t of [300, 1200, 3000]) { await p.waitForTimeout(t === 300 ? 300 : t - 300); }
await dev.screenshot({ path: `${out}-home.png` });
await p.locator('#device [data-id=geometry]').first().click();
await p.waitForTimeout(500); await dev.screenshot({ path: `${out}-travel1.png` });
await p.waitForTimeout(2000); await dev.screenshot({ path: `${out}-course.png` });
await p.locator('#device li').first().click();
await p.waitForTimeout(700); await dev.screenshot({ path: `${out}-wipe1.png` });
await p.waitForTimeout(800); await dev.screenshot({ path: `${out}-wipe2.png` });
await p.waitForTimeout(500); await dev.screenshot({ path: `${out}-wipe3.png` });
await p.waitForTimeout(2500); await dev.screenshot({ path: `${out}-after.png` });
console.log(errs.join('\n') || 'no errors');
await b.close();
