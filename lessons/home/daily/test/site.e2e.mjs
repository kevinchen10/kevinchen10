// The site build of the Daily (dist/site.html): solo, with no server and no lab. Plays today's
// puzzle (as the New York date of a chosen moment) with the keyboard, and checks the results,
// the saved run, the home after a reload, and a phone's width.
//   node test/site.e2e.mjs        exits 1 on any failure
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { solve } from '../tools/load-solver.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const FILE = new URL('../dist/site.html', import.meta.url).pathname;
const sched = JSON.parse(fs.readFileSync(new URL('../src/schedule.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

// keyboard moves for a solution tree: [a, op, b] with 1-based card positions, as the game reads them
function movesFor(nums, tree) {
  let cards = nums.map((v, i) => ({ v, id: i })), next = nums.length; const used = new Set(), out = [];
  const leafId = v => { const c = cards.find(c => c.v === v && !used.has(c.id) && c.id < nums.length); used.add(c.id); return c.id; };
  const walk = n => {
    if (n.leaf) return leafId(n.v[0]);
    const l = walk(n.l), r = walk(n.r), a = cards.findIndex(c => c.id === l), b = cards.findIndex(c => c.id === r);
    out.push([a + 1, n.op, b + 1]);
    const c = cards.slice(); c[b] = { id: next++ }; c.splice(a, 1); cards = c; return c.find(x => x.id === next - 1).id;
  };
  walk(tree); return out;
}

const AT = Date.UTC(2027, 0, 20, 15); // 10 AM in New York on January 20, 2027: day 36, No. 37
const day = sched.days[36], nums = day.slice(0, 4), target = day[4];
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
async function open(ctx, vp) {
  const p = await ctx.newPage(); if (vp) await p.setViewportSize(vp);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(at => { const off = at - Date.now(), RN = Date.now.bind(Date); Date.now = () => RN() + off; }, AT);
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); return { p, errs };
}
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
const { p, errs } = await open(ctx);
ok(await p.locator('#lab').count() === 0, 'no lab panel');
const homeText = (await p.textContent('#home')).replace(/\s+/g, ' ');
ok(/No\. 37 · Wednesday, January 20/.test(homeText), `home shows No. 37 for January 20 (${homeText.slice(0, 80)})`);
ok(!/rank/i.test(homeText), 'home says nothing about ranks');
ok(await p.evaluate(() => getComputedStyle(document.querySelector('.game')).width) === '1280px', 'the game fills the width');
await p.click('#start'); await p.waitForTimeout(7600);
const cardVals = await p.$$eval('#cards .card .num', e => e.map(x => x.textContent));
ok(cardVals.join() === nums.join(), `today's cards ${cardVals} are the schedule's ${nums}`);
ok((await p.getAttribute('#tsvg', 'aria-label')) === 'Target ' + target, 'target ' + target);
const sol = solve(nums, target).sols[0];
for (const [a, op, b] of movesFor(nums, sol.tree)) { await p.keyboard.press(String(a)); await p.keyboard.press(op); await p.keyboard.press(String(b)); await p.waitForTimeout(450); }
await p.waitForTimeout(5200);
const res = (await p.textContent('#results')).replace(/\s+/g, ' ');
ok(/Solved/.test(res) && /\d:\d\d\.\d/.test(res), 'results: Solved with a time');
ok(/#\d+ of \d+/.test(res) && /faster than \d+% of solvers/.test(res) && !/% of today's players|Refresh/.test(res), 'results: a rank against the sample, no solve rate or Refresh');
ok(!/simulated|Real rankings are coming/i.test(res), 'results: no note saying the curve is simulated');
ok(/Play again for practice/.test(res), 'results: Play again for practice');
ok(!/simulated/i.test(await p.evaluate(() => (document.querySelector('#curve') || {}).getAttribute?.('aria-label') || '')), 'results: the curve label does not say simulated');
const n = await p.evaluate(() => +((document.querySelector('#curve') || {}).getAttribute?.('aria-label') || '').match(/sample of (\d+)/)?.[1]);
ok(n >= 300 && n <= 500, `sample size ${n} is 300 to 500`);
ok(await p.locator('#curve .bin').count() > 5 && await p.locator('#curve #mark').count() === 1, 'curve bars and your mark');
const share = await p.textContent('#shareText').catch(() => '');
ok(/^QuantL Daily #37 · \d+:\d\d · quantl\.net$/.test(share), `share text "${share}"`);
ok(await p.evaluate(() => window.__soundLog.filter(x => x === 'win').length) === 1, 'the double thud played once');
const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('quantl:daily:v1')));
const run = saved && saved.attempts && saved.attempts.find(a => a.date === '2027-01-20' && a.ranked);
ok(saved && saved.v === 1 && run && run.status === 'solved' && run.time_ms > 0, 'the run is saved on the device');
// the same sample every time for that day
const n2 = await p.evaluate(() => { document.querySelector('#toHome').click(); return 0; });
await p.reload(); await p.waitForTimeout(2500);
const home2 = (await p.textContent('#home')).replace(/\s+/g, ' ');
ok(/You solved today's puzzle in \d:\d\d\.\d/.test(home2) && /See results/.test(home2), 'after a reload the home says you solved it');
ok(/Play again for practice/.test(await p.textContent('#start')), 'Start becomes Play again for practice');
await p.click('#seeRes'); await p.waitForTimeout(3500);
const n3 = await p.evaluate(() => +document.querySelector('#curve').getAttribute('aria-label').match(/sample of (\d+)/)[1]);
ok(n3 === n, 'the same sample when you look again');
ok(await p.evaluate(() => window.__soundLog.filter(x => x === 'win').length) === 0, 'looking again plays no thud');
ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
// a phone
const pc = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const ph = await open(pc);
const w = await ph.p.evaluate(() => document.documentElement.scrollWidth);
ok(w === 390, 'phone: no sideways scroll (' + w + ')');
ok(ph.errs.length === 0, 'phone: no page errors');
// the next New York day is a new puzzle with a fresh Start, though yesterday's run is still saved
await p.evaluate(() => { document.querySelector('#toHome') && document.querySelector('#toHome').click(); });
const p2 = await ctx.newPage();
await p2.addInitScript(at => { const off = at - Date.now(), RN = Date.now.bind(Date); Date.now = () => RN() + off; }, AT + 864e5);
await p2.goto('file://' + FILE); await p2.waitForTimeout(2500);
const h3 = (await p2.textContent('#home')).replace(/\s+/g, ' ');
ok(/No\. 38 · Thursday, January 21/.test(h3) && !/You solved/.test(h3) && (await p2.textContent('#start')).trim() === 'Start', 'the next day: No. 38 and a fresh Start');
// damaged or foreign saved data is ignored, never trusted
const bad = await browser.newContext();
for (const junk of ['{nope', JSON.stringify({ v: 1, attempts: [{ id: 1, date: '2027-01-20', status: 'solved', time_ms: 'x', ranked: true }, 5, null] }), JSON.stringify({ v: 2, attempts: [] })]) {
  const q = await bad.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
  await q.addInitScript(([at, j]) => { const off = at - Date.now(), RN = Date.now.bind(Date); Date.now = () => RN() + off; try { localStorage.setItem('quantl:daily:v1', j); } catch (e) {} }, [AT, junk]);
  await q.goto('file://' + FILE); await q.waitForTimeout(2000);
  ok(e2.length === 0 && (await q.textContent('#start')).trim() === 'Start', 'bad saved data ignored: ' + junk.slice(0, 40));
  await q.close();
}
await browser.close();
console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
