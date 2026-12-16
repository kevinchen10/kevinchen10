// Version 1 of the daily game (play/v1/ in the built site, dist/quantl) in a real browser: its end screen
// shows a simulated rank ("#N of M · better than X% of players", against a field seeded by the day) and
// "Play again for practice"; a practice run's end screen shows today's run and its rank; a kept run goes
// back under the game's key once its day is past. See home/site/v1-rank.js.
//   node lessons/home/tools/check-v1-rank.mjs [shotdir]     exits 1 on any failure
import path from 'node:path';
import net from 'node:net';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const [,, shots = ''] = process.argv;
const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const DIST = path.join(REPO, 'dist/quantl');
if (shots) fs.mkdirSync(shots, { recursive: true });
const port = await new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', DIST], { stdio: 'ignore' });
const BASE = `http://127.0.0.1:${port}/play/v1/`;
for (let i = 0; i < 50; i++) { try { await fetch(BASE); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }

let fails = 0;
const ok = (c, m) => { console.log((c ? '  ok  ' : '  FAIL') + ' ' + m); if (!c) fails++; };
const RANK = /^#(\d[\d,]*) of (\d[\d,]*) · better than (\d+)% of players$/;
const PRACTICE = /^Practice run\. Today’s run: (\d[\d,]*), #(\d[\d,]*) of (\d[\d,]*)$/;
const num = s => +String(s).replace(/,/g, '');
const browser = await chromium.launch();

async function open(ctx, query = '?limit=3&debug') {
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' || /Content.Security.Policy/i.test(m.text())) errs.push(m.text()); });
  await p.goto(BASE + query); await p.waitForTimeout(2500);
  return { p, errs };
}
const phase = p => p.evaluate(() => window.__quantl?.app?.phase);
// plays all six rounds by letting each one run out (?limit=3), then waits for the end screen to settle
async function playToEnd(p) {
  await p.click('#primary');
  for (let i = 0; i < 300 && await phase(p) !== 'end'; i++) {
    const t = await p.evaluate(() => { const b = document.getElementById('primary'); return b.hidden || b.disabled ? '' : b.textContent; });
    if (t && !/Copy result/.test(t)) await p.click('#primary').catch(() => {});
    await p.waitForTimeout(500);
  }
  await p.waitForTimeout(15000);
}
const endState = p => p.evaluate(() => ({
  rank: document.getElementById('quantl-v1-rank')?.textContent.replace(/\s+/g, ' ').trim() ?? null,
  again: document.getElementById('quantl-v1-again')?.textContent.trim() ?? null,
  againInRow: !!document.querySelector('#controls > .share-actions > #quantl-v1-again'),
  rankColor: document.querySelector('#quantl-v1-rank .qr-n') ? getComputedStyle(document.querySelector('#quantl-v1-rank .qr-n')).color : null,
  rankFont: document.getElementById('quantl-v1-rank') ? getComputedStyle(document.getElementById('quantl-v1-rank')).fontFamily : null,
  day: (() => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; })(),
  hudTotal: document.getElementById('hud-total')?.textContent.trim(),
}));
const inView = p => p.evaluate(() => ['quantl-v1-rank', 'quantl-v1-again'].every(id => {
  const r = document.getElementById(id)?.getBoundingClientRect();
  return r && r.width > 0 && r.left >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5 && document.documentElement.scrollWidth <= innerWidth;
}));

try {
  // 1. today's run: the rank and Play again on the end screen
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
  const { p, errs } = await open(ctx);
  await playToEnd(p);
  ok(await phase(p) === 'end', 'version 1 plays to its end screen');
  const e1 = await endState(p);
  if (shots) await p.screenshot({ path: path.join(shots, 'after-end-1280.png') });
  const m = RANK.exec(e1.rank || '');
  ok(!!m, `the end screen shows "#N of M · better than X% of players" (${e1.rank})`);
  const [rank, of, pct] = m ? [num(m[1]), num(m[2]), +m[3]] : [0, 0, 0];
  ok(of >= 301 && of <= 501 && rank >= 1 && rank <= of, `#${rank} of ${of}: a field of 300 to 500 others`);
  ok(!!m && (Math.abs(100 * (of - rank) / (of - 1) - pct) <= 2 || (pct === 1 && rank === of)), `the rank agrees with the percentage (${pct}%)`);
  ok(e1.again === 'Play again for practice' && e1.againInRow, `"Play again for practice" sits with Monthly Teasers and More (${e1.again})`);
  ok(e1.rankColor === 'rgb(255, 255, 0)' && /KaTeX_Main/.test(e1.rankFont || ''), `the line is in the game's type, the numbers in its yellow (${e1.rankColor}, ${e1.rankFont})`);
  ok(await inView(p), 'the rank line and the button are on screen, with no sideways scroll');
  const kv = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
  const day = e1.day, stateKey = 'quantl:day:' + day;
  ok(!!kv[stateKey], `the game saved the day under ${stateKey}`);

  // 2. the same day gives everyone the same field: a fresh browser with a better run of the same day ranks it the same way
  const better = JSON.parse(kv[stateKey]);
  better.rounds.forEach((r, i) => { r.score = [80, 75, 60, 90, 40, 70][i]; });   // 415, plus 5 for the 80-75 link: 420
  const rankOf = async (state, vp = { width: 1280, height: 860 }, shot) => {
    const c = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, ...(vp.width < 600 ? { isMobile: true, hasTouch: true } : {}) });
    await c.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); } }, [stateKey, JSON.stringify(state)]);
    const o = await open(c, '?debug');
    // a finished day opens on its title screen, with "See your results"
    if (/See your results/.test(await o.p.textContent('#primary'))) await o.p.click('#primary');
    for (let i = 0; i < 60 && await phase(o.p) !== 'end'; i++) await o.p.waitForTimeout(500);
    await o.p.waitForTimeout(15000);
    const s = await endState(o.p), view = await inView(o.p);
    if (shot && shots) await o.p.screenshot({ path: path.join(shots, shot) });
    await c.close(); return { ...s, view, errs: o.errs };
  };
  const b1 = await rankOf(better), b2 = await rankOf(better);
  const mb = RANK.exec(b1.rank || '');
  ok(b1.hudTotal === '420' && !!mb && num(mb[2]) === of, `a finished day reopens on its end screen, total 420 ranked in the same field of ${of} (${b1.hudTotal}, ${b1.rank})`);
  ok(mb && num(mb[1]) < rank && +mb[3] > pct, `420 ranks above the timed-out run (${b1.rank} vs ${e1.rank})`);
  ok(!!b1.rank && b1.rank === b2.rank, `the same day and score give the same rank in another browser (${b2.rank})`);
  const ph = await rankOf(better, { width: 390, height: 844 }, 'after-end-390.png');
  ok(ph.rank === b1.rank && ph.view, `on a phone the line and the button are on screen too (${ph.rank}, ${ph.view})`);
  ok(![...b1.errs, ...ph.errs].length, `no errors and no CSP reports (${[...b1.errs, ...ph.errs].slice(0, 3)})`);

  // 3. Play again: today's run is kept, the game starts afresh, and the practice run's end screen shows today's run
  if (!await p.locator('#quantl-v1-again').count()) throw new Error('no Play again on the end screen: the rest cannot run');
  await p.click('#quantl-v1-again'); await p.waitForTimeout(3000);
  const after = await p.evaluate(k => ({ url: location.search, primary: document.getElementById('primary').textContent.trim(), day: localStorage.getItem(k), kept: localStorage.getItem('quantl:v1:run:' + k.slice('quantl:day:'.length)) }), stateKey);
  const kept = after.kept && JSON.parse(after.kept);
  ok(!/reset/.test(after.url) && after.primary === 'Start' && !after.day, `Play again opens a fresh start screen (${JSON.stringify({ url: after.url, primary: after.primary, saved: !!after.day })})`);
  ok(kept && kept.state && JSON.stringify(kept.state.rounds) === JSON.stringify(JSON.parse(kv[stateKey]).rounds), "today's run is kept under quantl:v1:run:<day>");
  await playToEnd(p);
  const e2 = await endState(p);
  if (shots) await p.screenshot({ path: path.join(shots, 'after-practice-1280.png') });
  const mp = PRACTICE.exec(e2.rank || '');
  ok(!!mp && num(mp[1]) === 0 && num(mp[2]) === rank && num(mp[3]) === of, `the practice run's end screen shows today's run and its rank (${e2.rank})`);
  ok(e2.again === 'Play again for practice', 'and Play again again');
  ok(!errs.length, `no errors and no CSP reports while playing (${errs.slice(0, 3)})`);
  await ctx.close();

  // 4. once its day is past, a kept run goes back under the game's key (so "You vs you" shows it), and the kept copy goes
  const c4 = await browser.newContext();
  const y = await c4.newPage();
  await y.goto(BASE + '?more'); await y.waitForTimeout(1500);
  const back = await y.evaluate(([st]) => {
    const d = new Date(Date.now() - 3 * 864e5), p = n => String(n).padStart(2, '0'), day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    const keptState = { ...st, day }, practice = { ...st, day, rounds: st.rounds.map(r => ({ ...r, score: 1 })) };
    localStorage.setItem('quantl:day:' + day, JSON.stringify(practice));
    localStorage.setItem('quantl:v1:run:' + day, JSON.stringify({ v: 1, day, state: keptState }));
    return day;
  }, [better]);
  await y.goto(BASE + '?more'); await y.waitForTimeout(1500);
  const r4 = await y.evaluate(d => ({ day: JSON.parse(localStorage.getItem('quantl:day:' + d) || 'null'), kept: localStorage.getItem('quantl:v1:run:' + d) }), back);
  ok(r4.day && r4.day.rounds[0].score === 80 && r4.kept === null, `a past day's kept run is put back under quantl:day:${back}`);
  await c4.close();
} catch (e) {
  ok(false, e.message);
} finally {
  await browser.close(); server.kill();
}
console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
