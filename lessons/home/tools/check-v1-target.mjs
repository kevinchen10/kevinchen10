// Version 1 of the daily game (lessons/home/play/v1/, served as it sits, no site build needed) in a real
// browser: every round's card waits for Start with the clock held full, and round 3 is Make the Target,
// version 2's puzzle of the day (four cards, + − × ÷, exact fractions), scored by time: 100 within 30 s,
// then down in a straight line to 40 at 90 s, 0 if not solved (or solved at the limit). Also its practice under
// More, phones, an old saved day (Quick Math in round 3, finished or left mid-way), no network requests, a double
// press at "Next round", round 3's messages against the countdown, "You vs you" with old Quick Math scores,
// long card values, and Quick Math practice's leftovers on the device.
//   node lessons/home/tools/check-v1-target.mjs [shotdir]     exits 1 on any failure
//   ONLY=H,I node ...                                            runs only the parts named
import path from 'node:path';
import net from 'node:net';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
import { solve } from '../daily/tools/load-solver.mjs';

const [,, shots = ''] = process.argv;
const HOME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PLAY = path.join(HOME, 'play');
if (shots) fs.mkdirSync(shots, { recursive: true });
const SCHEDULE = JSON.parse(fs.readFileSync(path.join(HOME, 'daily/src/schedule.json'), 'utf8'));
const port = await new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', PLAY], { stdio: 'ignore' });
const BASE = `http://127.0.0.1:${port}/v1/`;
for (let i = 0; i < 50; i++) { try { await fetch(BASE); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }

let fails = 0;
const ok = (c, m) => { console.log((c ? '  ok  ' : '  FAIL') + ' ' + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shot = (p, name) => shots ? p.screenshot({ path: path.join(shots, name) }).catch(() => {}) : null;

// the day the check plays, and version 2's puzzle for it (schedule.json: days[i] is launch + i)
const DAY = '2026-12-19';
const dayIndex = d => Math.round((Date.UTC(...d.split('-').map((x, i) => +x - (i === 1))) - Date.UTC(...SCHEDULE.launch.split('-').map((x, i) => +x - (i === 1)))) / 864e5);
const PUZZLE = SCHEDULE.days[((dayIndex(DAY) % SCHEDULE.days.length) + SCHEDULE.days.length) % SCHEDULE.days.length];
const NUMBERS = PUZZLE.slice(0, 4), TARGET = PUZZLE[4];
const INSTRUCTION = 'Combine all four numbers with + − × ÷ to make the target.';
// the score the round gives for a solve after t seconds
const expected = t => t <= 30 ? 100 : Math.round(100 - 60 * (t - 30) / 60);

// keyboard moves that play a solver solution, with version 2's merge rule: "a op b" puts the result where b
// was and takes a out. Cards are numbered 1 to n from the left.
function movesFor(numbers, tree) {
  let next = 0;
  const cards = numbers.map(v => ({ id: next++, v, used: false }));
  const moves = [];
  const walk = t => {
    if (t.leaf) { const c = cards.find(c => !c.used && c.v === t.v[0] && t.v[1] === 1); c.used = true; return c.id; }
    const a = walk(t.l), b = walk(t.r);
    const ai = cards.findIndex(c => c.id === a), bi = cards.findIndex(c => c.id === b);
    moves.push([ai + 1, t.op, bi + 1]);
    const nc = { id: next++, v: NaN, used: true };
    cards[bi] = nc; cards.splice(ai, 1);
    return nc.id;
  };
  walk(tree);
  return moves;
}
const SOLUTION = movesFor(NUMBERS, solve(NUMBERS, TARGET).sols[0].tree);

const browser = await chromium.launch();
async function open(opts = {}, query = '?debug&day=' + DAY, seed = null) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, ...opts });
  if (seed) await ctx.addInitScript(kv => { if (!sessionStorage.getItem('seeded')) { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); } }, seed);
  const p = await ctx.newPage(), errs = [], requests = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', r => requests.push(r.url()));
  await p.goto(BASE + query); await p.waitForTimeout(2000);
  return { ctx, p, errs, requests };
}
const appState = p => p.evaluate(() => {
  const a = window.__quantl?.app, b = document.getElementById('primary');
  return {
    phase: a?.phase ?? null,
    card: a?.card ? JSON.parse(JSON.stringify(a.card)) : null,
    target: a?.target ? JSON.parse(JSON.stringify(a.target)) : null,
    timer: a?.timer?.num?.text ?? null,
    running: !!a?.timer?.stopFn,
    primary: b.textContent.trim(), primaryOn: !b.hidden && !b.disabled,
    hint: document.getElementById('hint').textContent.trim(),
    howto: document.querySelector('#controls .hint-inline')?.textContent.trim() ?? null,
    stageCards: [...document.querySelectorAll('#stage button')].map(e => e.textContent.trim()),
  };
});
async function until(p, cond, ms, step = 100) {
  const t = Date.now();
  for (;;) {
    const s = await appState(p);
    if (cond(s)) return s;
    if (Date.now() - t > ms) return null;
    await p.waitForTimeout(step);
  }
}
const sceneTexts = p => p.evaluate(() => {
  const s = window.__quantl?.app?.scene;
  return s ? [...s.world.family(), ...s.fixed.family()].map(m => m.text ?? m.tex).filter(t => typeof t === 'string') : [];
});
const saved = (p, day = DAY) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), 'quantl:day:' + day);
const KEY = { '+': '+', '-': '-', '*': '*', '/': '/' };
async function play(p, moves) {
  for (const [a, op, b] of moves) {
    await p.keyboard.press(String(a)); await p.waitForTimeout(80);
    await p.keyboard.press(KEY[op]); await p.waitForTimeout(80);
    await p.keyboard.press(String(b)); await p.waitForTimeout(250);
  }
}
// a day with its first two rounds played, so it opens on round 3
const seedRound3 = { ['quantl:day:' + DAY]: JSON.stringify({ v: 1, day: DAY, fmt: 3, active: null,
  rounds: [{ task: 'cut', score: 72, answer: null, timedOut: true, result: null }, { task: 'ballpark', score: 64, answer: null, timedOut: true, result: null }, null, null, null, null] }) };
// press Continue on the title screen and wait for round 3's card
async function toRound3Card(p) {
  await p.click('#primary');
  return until(p, s => s.phase === 'intro' && s.card, 10000);
}
const noHScroll = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth);

console.log(`Make the Target on ${DAY}: ${NUMBERS.join(', ')} → ${TARGET}; solution moves ${JSON.stringify(SOLUTION)}`);

// A. A day from the start on a laptop: round 1's card waits, Enter starts round 2, round 3 is Make the Target
async function laptopDay() {
  const { ctx, p, errs } = await open({ deviceScaleFactor: 1 });
  try {
    await p.click('#primary');
    let s = await until(p, s => s.phase === 'intro' && s.card, 10000);
    ok(!!s, `A: after Start on the home screen, round 1's card is up (${JSON.stringify(s?.card)})`);
    if (!s) throw new Error('no round card');
    ok(s.primary === 'Start' && s.primaryOn, `A: the card's button reads Start (${s.primary})`);
    await p.waitForTimeout(2500); await shot(p, 'round1-card-1280.png');
    const full = s.timer;
    await p.waitForTimeout(6000);
    s = await appState(p);
    ok(s.phase === 'intro' && !!s.card && s.timer === full && full === '15' && !s.running, `A: 8.5 s later the card is still up and the clock still shows the full 15 seconds, not running (${s.phase}, ${s.timer})`);
    const lines = s.card?.lines ?? [];
    ok(/^Round 1 of 6 · 15 seconds$/.test(lines[0] ?? '') && lines.length >= 3 && lines[1]?.length > 10, `A: the card shows the round line, the instruction and the how-to (${JSON.stringify(lines)})`);
    await p.click('#primary');
    const t0 = Date.now();
    s = await until(p, s => s.phase !== 'intro', 1500, 50);
    ok(!!s, 'A: Start fades the card at once');
    s = await until(p, s => s.phase === 'play', 4000, 50);
    ok(!!s, `A: round 1 is in play ${((Date.now() - t0) / 1000).toFixed(1)} s after Start (the card fades, then the round's own opening)`);
    const at = s ? +s.timer : NaN;
    const s2 = await until(p, s => +s.timer <= at - 1, 2500, 100);
    ok(!!s2, `A: once in play the clock runs (${at} → ${s2?.timer})`);
    ok(!!s?.howto && lines.includes(s.howto), `A: the card's how-to is the line the round shows at the bottom ("${s?.howto}")`);
    // round 1 runs out; round 2 starts from its card with Enter
    s = await until(p, s => s.phase === 'next', 25000, 250);
    await p.click('#primary');
    s = await until(p, s => s.phase === 'intro' && s.card, 10000);
    ok(!!s && /^Round 2 of 6/.test(s.card.lines[0]), `A: round 2's card is up (${s?.card?.lines?.[0]})`);
    await p.waitForTimeout(1500);
    s = await appState(p);
    ok(s.phase === 'intro', 'A: and stays up');
    await p.keyboard.press('Enter');
    s = await until(p, s => s.phase === 'play', 5000, 50);
    ok(!!s, 'A: Enter starts the round from its card');
    s = await until(p, s => s.phase === 'next', 25000, 250);
    await p.click('#primary');
    // round 3: Make the Target
    s = await until(p, s => s.phase === 'intro' && s.card, 10000);
    ok(s?.card?.name === 'Make the Target', `A: round 3 is Make the Target (${s?.card?.name})`);
    ok(s?.card?.lines?.[0] === 'Round 3 of 6 · 90 seconds' && s.card.lines[1] === INSTRUCTION && s.card.lines.length >= 3, `A: its card says "Round 3 of 6 · 90 seconds", the instruction and the how-to (${JSON.stringify(s?.card?.lines)})`);
    ok(/type 1–4 and \+ − \* \//.test(s?.card?.lines?.[2] ?? '') && !/× ÷\)/.test(s?.card?.lines?.[2] ?? ''), `A: the keyboard how-to names the keys that work, * and / ("${s?.card?.lines?.[2]}")`);
    await p.waitForTimeout(2500); await shot(p, 'round3-card-1280.png');
    s = await appState(p);
    ok(s.timer === '90' && !s.running, `A: the clock shows 90 and waits (${s.timer})`);
    // Start twice quickly, then Enter while the card fades: it starts once
    await p.dblclick('#primary'); await p.keyboard.press('Enter');
    s = await until(p, s => s.phase === 'play', 5000, 50);
    ok(!!s, 'A: a double click on Start (and Enter while it fades) starts round 3');
    const tA = +s?.timer; await p.waitForTimeout(3000);
    const tB = +(await appState(p)).timer;
    ok(tA - tB >= 2 && tA - tB <= 4, `A: and it starts once: 3 s takes 2 to 4 off the clock (${tA} → ${tB})`);
    s = await appState(p);
    ok(JSON.stringify(s.target?.numbers) === JSON.stringify(NUMBERS) && s.target?.target === TARGET, `A: the numbers and target are version 2's for ${DAY} (${JSON.stringify(s.target)})`);
    ok(s.stageCards.length === 4 && s.stageCards.join() === NUMBERS.join(), `A: four cards show the numbers (${s.stageCards})`);
    ok(s.howto && s.card === null, `A: during play the how-to stays at the bottom (${s.howto})`);
    // mid-play: a card and an operation picked
    await p.keyboard.press(String(SOLUTION[0][0])); await p.keyboard.press(KEY[SOLUTION[0][1]]);
    await p.waitForTimeout(400); await shot(p, 'round3-play-1280.png');
    await p.keyboard.press(String(SOLUTION[0][2])); await p.waitForTimeout(250);
    await play(p, SOLUTION.slice(1));
    s = await until(p, s => s.phase === 'next', 30000, 250);
    const st = await saved(p);
    const r3 = st?.rounds?.[2];
    ok(r3?.task === 'target' && r3.score === 100 && !r3.timedOut, `A: solved by keyboard within 10 s scores 100 (${JSON.stringify(r3 && { task: r3.task, score: r3.score, answer: r3.answer })})`);
    await shot(p, 'round3-scored-1280.png');
    ok(!errs.length, `A: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// B. Round 3 from a seeded day: a fraction, division by zero, Escape and reset, then a slow solve
async function slowSolve() {
  const { ctx, p, errs } = await open({}, '?debug&day=' + DAY, seedRound3);
  try {
    let s = await toRound3Card(p);
    ok(s?.card?.name === 'Make the Target', 'B: a day with two rounds played opens on Make the Target');
    await p.waitForTimeout(1000); // Start lets go of presses in the card's first 0.7 s
    await p.click('#primary');
    s = await until(p, s => s.phase === 'play', 5000, 50);
    const t0 = Date.now();
    if (!s) throw new Error('round 3 never started');
    // two equal numbers make 0; dividing by it is refused
    const i = NUMBERS.findIndex((v, k) => NUMBERS.indexOf(v) !== k), j = NUMBERS.indexOf(NUMBERS[i]);
    await play(p, [[j + 1, '-', i + 1]]);
    s = await appState(p);
    ok(s.stageCards.length === 3 && s.stageCards.includes('0'), `B: ${NUMBERS[i]} − ${NUMBERS[i]} merges into a 0 card (${s.stageCards})`);
    const z = s.stageCards.indexOf('0'), other = z === 0 ? 1 : 0;
    await play(p, [[other + 1, '/', z + 1]]);
    s = await appState(p);
    ok(s.stageCards.length === 3 && /divide by 0/i.test(s.hint), `B: dividing by 0 is refused with a message ("${s.hint}")`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    // a fraction shows as a/b
    const [a, b] = [s.stageCards.filter(x => x !== '0')[0], s.stageCards.filter(x => x !== '0')[1]];
    await play(p, [[s.stageCards.indexOf(a) + 1, '/', s.stageCards.indexOf(b) + 1]]);
    s = await appState(p);
    const g = (x, y) => y ? g(y, x % y) : x, d = g(+a, +b);
    ok(s.stageCards.includes(`${a / d}/${b / d}`), `B: ${a} ÷ ${b} shows as ${a / d}/${b / d} (${s.stageCards})`);
    await p.keyboard.press('Backspace'); await p.waitForTimeout(200);
    s = await appState(p);
    ok(s.stageCards.length === 3, `B: Backspace undoes one step (${s.stageCards})`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    s = await appState(p);
    ok(s.stageCards.join() === NUMBERS.join(), `B: Escape with nothing picked goes back to the four starting cards (${s.stageCards})`);
    // solve at about 40 s, with the mouse this time (card, operation button, card)
    await p.waitForTimeout(Math.max(0, 39000 - (Date.now() - t0)));
    for (const [a, op, b] of SOLUTION) {
      await p.click(`#stage button >> nth=${a - 1}`);
      await p.click(`#controls button:text-is("${{ '+': '+', '-': '−', '*': '×', '/': '÷' }[op]}")`);
      await p.click(`#stage button >> nth=${b - 1}`);
    }
    const t = (Date.now() - t0) / 1000;
    s = await until(p, s => s.phase === 'next', 30000, 250);
    const r3 = (await saved(p))?.rounds?.[2];
    ok(r3 && Math.abs(r3.score - expected(t)) <= 1, `B: solved after ${t.toFixed(1)} s it scores ${expected(t)} ± 1 (${r3?.score})`);
    // the cards have gone: none can be seen, clicked or hold the focus, so Enter presses Next round
    const left = await p.evaluate(() => ({ shown: [...document.querySelectorAll('#stage button')].filter(b => b.checkVisibility({ visibilityProperty: true, opacityProperty: true })).length, focus: !!document.activeElement?.closest('#stage') }));
    ok(left.shown === 0 && !left.focus, `B: after the solve no card is left showing or focused (${JSON.stringify(left)})`);
    await p.keyboard.press('Enter');
    ok(!!(await until(p, s => s.phase !== 'next', 3000, 100)), 'B: Enter then goes on to the next round');
    ok(!errs.length, `B: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// C. A whole day with 3-second rounds: round 3 runs out for 0, no request leaves the page, the end screen names it
async function shortDay() {
  const { ctx, p, errs, requests } = await open({}, '?debug&limit=3&day=' + DAY);
  try {
    await p.click('#primary');
    for (let i = 0; i < 400 && (await appState(p)).phase !== 'end'; i++) {
      const s = await appState(p);
      if (s.primaryOn && !/Copy result/.test(s.primary)) await p.click('#primary').catch(() => {});
      await p.waitForTimeout(250);
    }
    await p.waitForTimeout(6000);
    const st = await saved(p);
    ok((await appState(p)).phase === 'end', 'C: a day of 3-second rounds plays to the end screen, each card started with Start');
    const r3 = st?.rounds?.[2];
    ok(r3?.task === 'target' && r3.score === 0 && r3.timedOut === true, `C: round 3 left to run out scores 0 (${JSON.stringify(r3 && { task: r3.task, score: r3.score, timedOut: r3.timedOut })})`);
    const texts = await sceneTexts(p);
    ok(texts.includes('Make the Target') && !texts.some(t => /Quick Math/.test(t)), `C: the end screen names round 3 Make the Target (${texts.filter(t => /Make|Quick/.test(t))})`);
    await shot(p, 'end-1280.png');
    const away = requests.filter(u => !u.startsWith('data:') && !/^http:\/\/127\.0\.0\.1:\d+\/v1\/(index\.html)?(\?.*)?$/.test(u));
    ok(!away.length, `C: no request leaves the page in a whole day (${away.slice(0, 3)})`);
    ok(!errs.length, `C: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// D. Phones, upright and sideways: the card and round 3 fit with no sideways scroll, and the cards are big enough to tap
async function phone(vp, tag) {
  const { ctx, p, errs } = await open({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, '?debug&day=' + DAY, seedRound3);
  try {
    let s = await toRound3Card(p);
    await p.waitForTimeout(2500);
    ok(!!s && await noHScroll(p), `D ${tag}: round 3's card fits with no sideways scroll`);
    await shot(p, `round3-card-${tag}.png`);
    await p.click('#primary');
    s = await until(p, s => s.phase === 'play', 5000, 50);
    await p.waitForTimeout(600);
    const boxes = await p.evaluate(() => [...document.querySelectorAll('#stage button')].map(b => { const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), in: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; }));
    ok(boxes.length === 4 && boxes.every(b => Math.min(b.w, b.h) >= 44 && b.in), `D ${tag}: four cards, each at least 44 px on its short side and on screen (${JSON.stringify(boxes)})`);
    const keys = await p.evaluate(() => [...document.querySelectorAll('#controls button')].filter(b => !b.hidden).map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), h: Math.round(r.height), in: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; }));
    ok(['+', '−', '×', '÷', 'Undo', 'Reset'].every(t => keys.some(k => k.t === t && k.in && k.h >= 40)), `D ${tag}: + − × ÷, Undo and Reset are on screen and tappable (${JSON.stringify(keys)})`);
    // tap a card, an operation, then another card
    const [a, op, b] = SOLUTION[0];
    await p.tap(`#stage button >> nth=${a - 1}`); await p.waitForTimeout(150);
    await p.tap(`#controls button:text-is("${{ '+': '+', '-': '−', '*': '×', '/': '÷' }[op]}")`); await p.waitForTimeout(150);
    await p.waitForTimeout(300); await shot(p, `round3-play-${tag}.png`);
    await p.tap(`#stage button >> nth=${b - 1}`); await p.waitForTimeout(500);
    s = await appState(p);
    ok(s.stageCards.length === 3 && await noHScroll(p), `D ${tag}: tapping a card, an operation and a card merges them, still with no sideways scroll (${s.stageCards})`);
    ok(!errs.length, `D ${tag}: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// E. More lists Make the Target practice; practice has no clock and offers a new puzzle after each solve
async function practice() {
  const { ctx, p, errs } = await open({}, '?more&debug');
  try {
    const more = await p.textContent('#stage');
    ok(/Make the Target practice/.test(more) && !/Quick Math/.test(more), `E: More lists Make the Target practice, no Quick Math (${more.replace(/\s+/g, ' ').slice(0, 120)})`);
    await p.goto(BASE + '?practice&debug'); await p.waitForTimeout(2000);
    let s = await until(p, s => s.card, 8000);
    ok(s?.card?.name === 'Make the Target practice' && s.primary === 'Start', `E: practice opens on its card, waiting for Start (${JSON.stringify(s?.card)})`);
    await p.waitForTimeout(2000);
    await p.click('#primary');
    s = await until(p, s => s.target && s.stageCards.length === 4 && !s.card, 6000);
    ok(!!s, 'E: Start deals a puzzle');
    const before = s.timer;
    await p.waitForTimeout(2000);
    s = await appState(p);
    const idle = await p.evaluate(() => document.getElementById('timer').classList.contains('idle'));
    ok(!s.running && idle && s.timer === before, `E: no clock runs (${before} → ${s.timer}, running ${s.running}, idle ${idle})`);
    const pz = s.target;
    const sol = solve(pz.numbers, pz.target);
    ok(sol.S >= 1, `E: the puzzle (${pz.numbers} → ${pz.target}) has a solution by version 2's solver (${sol.S})`);
    await shot(p, 'practice-1280.png');
    await play(p, movesFor(pz.numbers, sol.sols[0].tree));
    s = await until(p, s => /New puzzle/.test(s.primary) && s.primaryOn, 6000);
    ok(!!s, `E: a solve offers "New puzzle" (${(await appState(p)).primary})`);
    await shot(p, 'practice-solved-1280.png');
    await p.click('#primary');
    s = await until(p, s => s.target && s.target.elapsed === null && s.stageCards.length === 4 && s.stageCards.join() === s.target.cards.join() && JSON.stringify([s.target.numbers, s.target.target]) !== JSON.stringify([pz.numbers, pz.target]) && s.phase !== 'practice-done', 6000);
    ok(!!s, `E: and New puzzle deals another (${JSON.stringify(s?.target)})`);
    ok(!errs.length, `E: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// F. A day saved before this change (Quick Math in round 3) still opens on its end screen, and the archive counts it
async function oldDay() {
  const OLD = '2026-12-18';
  const fixture = { v: 1, day: OLD, tasks: ['cut', 'ballpark', 'quick', 'race', 'stretch', 'centre'], rounds: [
    { task: 'cut', score: 81, answer: null, timedOut: true, result: { achieved: 0, side: 0, target: 0.3 } },
    { task: 'ballpark', score: 74, answer: null, timedOut: true, result: { truth: 96.52460826131335 } },
    { task: 'quick', score: 65, answer: { solved: 13, typed: '' }, timedOut: true, result: { solved: 13, byOp: { '+': 4, '−': 3, '×': 4, '÷': 2 } } },
    { task: 'race', score: 58, answer: null, timedOut: true, result: { truth: 20 } },
    { task: 'stretch', score: 77, answer: null, timedOut: true, result: { area: 3.141592653589793, target: 11 } },
    { task: 'centre', score: 69, answer: null, timedOut: true, result: { miss: 0 } }], active: null, fmt: 3 };
  const { ctx, p, errs } = await open({}, '?debug&day=' + OLD, { ['quantl:day:' + OLD]: JSON.stringify(fixture) });
  try {
    const s0 = await appState(p);
    ok(/See your results/.test(s0.primary), `F: an old finished day opens on its title screen with "See your results" (${s0.primary})`);
    await p.click('#primary');
    const s = await until(p, s => s.phase === 'end', 10000);
    await p.waitForTimeout(8000);
    const texts = await sceneTexts(p);
    ok(!!s && texts.includes('Make the Target') && !texts.some(t => /Quick Math/.test(t)), `F: its end screen shows, round 3 named Make the Target (${texts.filter(t => /Make|Quick|Round/.test(t))})`);
    const total = await p.evaluate(() => document.getElementById('hud-total').textContent.trim());
    ok(total === String(81 + 74 + 65 + 58 + 77 + 69 + 5), `F: with its total (${total})`);
    await p.goto(BASE + '?archive'); await p.waitForTimeout(1500);
    const row = await p.evaluate(d => { const a = [...document.querySelectorAll('.archive-day')].find(a => a.getAttribute('href').includes(d)); return a ? a.textContent.replace(/\s+/g, ' ').trim() : null; }, OLD);
    ok(!!row && /✓/.test(row), `F: the archive counts it as finished (${row})`);
    ok(!errs.length, `F: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// each day's six rounds, as the page deals them (read from ?debug)
async function lineups(days) {
  const ctx = await browser.newContext(), p = await ctx.newPage(), out = {};
  try {
    for (const d of days) {
      await p.goto(BASE + '?debug&day=' + d);
      await p.waitForFunction(() => window.__quantl?.app?.tasks);
      out[d] = await p.evaluate(() => window.__quantl.app.tasks.map(t => t.id));
    }
  } finally { await ctx.close(); }
  return out;
}
const addDays = (d, n) => new Date(Date.UTC(...d.split('-').map((x, i) => +x - (i === 1))) + n * 864e5).toISOString().slice(0, 10);
const hintLook = p => p.evaluate(() => { const h = document.getElementById('hint'); return { text: h.textContent.trim(), bad: h.classList.contains('bad') }; });

// G. A day left in the middle of Quick Math (saved before this change), its clock still running or run out:
// round 3 starts again as Make the Target from its card, with the full 90 seconds
async function oldMidRound(ahead) {
  const tag = ahead ? 'G (clock still running)' : 'G (clock run out)';
  const tasks = (await lineups([DAY]))[DAY].map(t => t === 'target' ? 'quick' : t);
  const state = { v: 1, day: DAY, fmt: 3, tasks, active: { index: 2, deadline: Date.now() + (ahead ? 20000 : -5000), draft: { solved: 3, typed: '1' } },
    rounds: [{ task: tasks[0], score: 72, answer: null, timedOut: true, result: null }, { task: tasks[1], score: 64, answer: null, timedOut: true, result: null }, null, null, null, null] };
  const { ctx, p, errs } = await open({}, '?debug&day=' + DAY, { ['quantl:day:' + DAY]: JSON.stringify(state) });
  try {
    const s0 = await appState(p);
    ok(/round 3 of 6/.test(s0.primary), `${tag}: a day left mid-way through Quick Math opens on round 3 (${s0.primary})`);
    await p.click('#primary');
    let s = await until(p, s => s.phase === 'intro' && s.card, 10000);
    ok(s?.card?.name === 'Make the Target', `${tag}: Continue shows Make the Target's card (${JSON.stringify(s?.card)} ${s?.phase})`);
    await p.waitForTimeout(1500);
    s = await appState(p);
    ok(s.phase === 'intro' && s.timer === '90' && !s.running, `${tag}: and its clock waits, full at 90 (${s.phase}, ${s.timer}, running ${s.running})`);
    ok(!errs.length, `${tag}: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// H. A double press at "Next round" (a double click, two taps, Enter twice, Enter held) does not also press the
// next card's Start: the card stays up 1 s later, and one deliberate press then starts the round
async function doublePress(how) {
  const touch = how === 'two taps';
  const { ctx, p, errs } = await open(touch ? { hasTouch: true } : {}, '?debug&limit=3&day=' + DAY);
  const press = sel => touch ? p.tap(sel) : p.click(sel);
  try {
    await press('#primary');
    let s = await until(p, s => s.phase === 'intro' && s.card, 10000);
    await p.waitForTimeout(1000);
    await press('#primary');
    s = await until(p, s => s.phase === 'next' && s.primaryOn, 30000, 100);
    if (!s) throw new Error('never reached Next round');
    await p.waitForTimeout(500);
    if (how === 'double click') await p.dblclick('#primary');
    else if (touch) { await p.tap('#primary'); await p.waitForTimeout(150); await p.tap('#primary'); }
    else if (how === 'Enter twice') { await p.keyboard.press('Enter'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); }
    else if (how === 'Enter twice on the button') { await p.focus('#primary'); await p.keyboard.press('Enter'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); }
    else if (how === 'Enter held') { await p.keyboard.down('Enter'); await p.waitForTimeout(900); await p.keyboard.down('Enter'); await p.waitForTimeout(50); await p.keyboard.up('Enter'); }
    await p.waitForTimeout(1000);
    s = await appState(p);
    ok(s.phase === 'intro' && /^Round 2 of 6/.test(s.card?.lines?.[0] ?? '') && s.primary === 'Start' && s.primaryOn && !s.running,
      `H ${how} at Next round: 1 s later round 2's card is still up, Start not yet taken (${s.phase}, ${s.card?.lines?.[0]}, ${s.primary}, on ${s.primaryOn}, running ${s.running})`);
    if (how === 'double click') await shot(p, 'double-click-next-round.png');
    await press('#primary');
    s = await until(p, s => s.phase === 'play', 5000, 50);
    ok(!!s, `H ${how}: one deliberate press after that starts round 2`);
    ok(!errs.length, `H ${how}: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// I. Round 3's messages and the "N seconds left" countdown share the line under the stage: a wrong result
// before the countdown, a division by 0 during it, then a solve, leaves no old red message behind
async function staleHint() {
  const { ctx, p, errs } = await open({}, '?debug&limit=10&day=' + DAY, seedRound3);
  try {
    await toRound3Card(p); await p.waitForTimeout(1000);
    await p.click('#primary');
    let s = await until(p, s => s.phase === 'play', 5000, 50);
    if (!s) throw new Error('round 3 never started');
    // all four added up (never the target: the schedule leaves out puzzles where the sum is the target)
    await play(p, [[1, '+', 2], [1, '+', 2], [1, '+', 2]]);
    let h = await hintLook(p);
    ok(/isn.t the target/.test(h.text) && h.bad, `I: a wrong result shows in red ("${h.text}", bad ${h.bad})`);
    s = await until(p, s => /seconds? left/.test(s.hint), 8000, 100);
    ok(!!s, `I: then the countdown takes the line (${s?.hint})`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    // 0 from the two equal numbers, then a division by it, during the countdown
    const i = NUMBERS.findIndex((v, k) => NUMBERS.indexOf(v) !== k), j = NUMBERS.indexOf(NUMBERS[i]);
    await play(p, [[j + 1, '-', i + 1]]);
    s = await appState(p);
    const z = s.stageCards.indexOf('0'), other = z === 0 ? 1 : 0;
    // every look the line takes from here on (the countdown can take it back within the second)
    await p.evaluate(() => { const h = document.getElementById('hint'), log = window.__hintLog = [];
      new MutationObserver(() => log.push({ text: h.textContent.trim(), bad: h.classList.contains('bad') })).observe(h, { childList: true, characterData: true, subtree: true, attributes: true }); });
    await play(p, [[other + 1, '/', z + 1]]);
    await p.waitForTimeout(1300);
    const log = await p.evaluate(() => window.__hintLog), d0 = log.findIndex(e => /divide by 0/.test(e.text));
    ok(d0 >= 0 && log[d0].bad, `I: dividing by 0 in the last seconds shows in red (${JSON.stringify(log[d0])})`);
    const after = log.slice(d0 + 1).filter(e => /seconds? left/.test(e.text));
    ok(after.length > 0 && after.every(e => !e.bad), `I: the countdown that follows is not red (${JSON.stringify(after)})`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    await play(p, SOLUTION);
    s = await until(p, s => s.phase === 'next', 15000, 100);
    h = await hintLook(p);
    const r3 = (await saved(p))?.rounds?.[2];
    ok(!!s && r3?.score > 0, `I: the solve in the last seconds counts (${r3?.score})`);
    ok(!/isn.t the target|divide by 0/.test(h.text) && !h.bad, `I: after the solve the line under the stage has no old red message ("${h.text}", bad ${h.bad})`);
    ok(!errs.length, `I: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// J. "You vs you" compares a round with itself only: Quick Math scores from before this change (saved as round 3,
// now read as Make the Target) don't count as Make the Target's trend
async function trend() {
  const past = Array.from({ length: 13 }, (_, k) => addDays(DAY, -(k + 1)));
  const lines = await lineups([DAY, ...past]);
  const seed = {};
  for (const d of past) {
    const thisWeek = d >= addDays(DAY, -6), tasks = lines[d].map(t => t === 'target' ? 'quick' : t);
    seed['quantl:day:' + d] = JSON.stringify({ v: 1, day: d, fmt: 3, tasks, active: null,
      rounds: tasks.map(t => ({ task: t, score: t === 'quick' ? (thisWeek ? 95 : 15) : t === 'cut' ? (thisWeek ? 80 : 60) : 60, answer: null, timedOut: true, result: null })) });
  }
  seed['quantl:day:' + DAY] = JSON.stringify({ v: 1, day: DAY, fmt: 3, tasks: lines[DAY], active: null,
    rounds: lines[DAY].map((t, i) => i === 2 ? null : { task: t, score: t === 'cut' ? 80 : 60, answer: null, timedOut: true, result: null }) });
  const { ctx, p, errs } = await open({}, '?debug&limit=3&day=' + DAY, seed);
  try {
    for (let i = 0; i < 200 && (await appState(p)).phase !== 'end'; i++) {
      const s = await appState(p);
      if (s.primaryOn && !/Copy result/.test(s.primary)) await p.click('#primary').catch(() => {});
      await p.waitForTimeout(250);
    }
    for (let i = 0; i < 80 && !(await sceneTexts(p)).includes('You vs you'); i++) await p.waitForTimeout(250);
    await p.waitForTimeout(1000);
    const texts = [...await sceneTexts(p), await p.evaluate(() => document.body.innerText)];
    if (process.env.DEBUG_J) console.log(texts);
    const notes = texts.join('\n').match(/[^\n:]+: (up|down) \d+ on last week/g) ?? [];
    const you = await p.evaluate(() => document.getElementById('app').classList.contains('with-you'));
    ok(you && notes.some(n => /: up 20 on last week/.test(n)), `J: the end screen compares this week with last (${JSON.stringify(notes)}, with-you ${you})`);
    ok(!notes.some(n => /Make the Target/.test(n)), `J: and no Quick Math score counts as Make the Target's (${JSON.stringify(notes)})`);
    await shot(p, 'end-trend-1280.png');
    ok(!errs.length, `J: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// K. A long card value (2026-12-17 is 4, 9, 9, 13: 4 ÷ 9, ÷ 13, then 9 minus it is −1049/117) fits on its card
async function cardFit(vp, tag) {
  const D = '2026-12-17';
  const seed = { ['quantl:day:' + D]: JSON.stringify({ v: 1, day: D, fmt: 3, active: null,
    rounds: [{ task: 'cut', score: 72, answer: null, timedOut: true, result: null }, { task: 'ballpark', score: 64, answer: null, timedOut: true, result: null }, null, null, null, null] }) };
  const phone = vp.width < 1000;
  const { ctx, p, errs } = await open({ viewport: vp, ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) }, '?debug&day=' + D, seed);
  try {
    let s = await toRound3Card(p); await p.waitForTimeout(1000);
    await p.click('#primary');
    s = await until(p, s => s.phase === 'play', 5000, 50);
    await play(p, [[1, '/', 2], [1, '/', 3], [2, '-', 1]]);
    await p.waitForTimeout(600);
    s = await appState(p);
    const fit = await p.evaluate(() => [...document.querySelectorAll('#stage .mt-card')].map(e => ({ t: e.textContent.trim(), w: e.querySelector('.mt-num').scrollWidth, card: e.clientWidth })));
    ok(s.stageCards.join() === '−1049/117' && fit.length === 1 && fit[0].w <= fit[0].card, `K ${tag}: −1049/117 fits on its card (${JSON.stringify(fit)})`);
    await shot(p, `card-fit-${tag}.png`);
    ok(!errs.length, `K ${tag}: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// L. Practice's "Show a way" is big enough to tap on a phone
async function showWayTouch() {
  const { ctx, p, errs } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, '?practice&debug');
  try {
    await until(p, s => s.card, 8000); await p.waitForTimeout(1000);
    await p.tap('#primary');
    await until(p, s => s.target && s.stageCards.length === 4 && !s.card, 6000);
    const h = await p.evaluate(() => { const b = [...document.querySelectorAll('#controls button')].find(b => b.textContent.trim() === 'Show a way'); return b ? Math.round(b.getBoundingClientRect().height) : null; });
    ok(h >= 44, `L: practice's Show a way is at least 44 px tall at 390x844 (${h})`);
    ok(!errs.length, `L: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// M. Quick Math practice's saved settings and bests are removed from the device; nothing else is
async function oldPractice() {
  const seed = { 'quantl:practice:settings': '{"ops":["+"]}', 'quantl:practice:best:add-12': '17', 'quantl:practice:best:mul': '9', 'quantl:keep-me': '1' };
  const { ctx, p, errs } = await open({}, '?debug&day=' + DAY, seed);
  try {
    const keys = await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('quantl:')));
    ok(!keys.some(k => k.startsWith('quantl:practice:')) && keys.includes('quantl:keep-me'), `M: the old practice keys are gone, others stay (${keys})`);
    ok(!errs.length, `M: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

// N. A solve at or past the round's limit scores 0 (the score itself, through ?debug)
async function lateScore() {
  const { ctx, p, errs } = await open();
  try {
    const moves = SOLUTION.map(([a, op, b]) => ({ a: a - 1, op, b: b - 1 }));
    const pts = await p.evaluate(async ([numbers, target, moves]) => {
      const r = window.__quantl.app.tasks.find(t => t.id === 'target'), q = { numbers, target };
      const at = async (ms, o) => (await r.score(q, { ms, moves }, o)).points;
      return { s89: await at(89000), s90: await at(90000), s95: await at(95000), l3: await at(3000, { limit: 3 }), l3b: await at(2900, { limit: 3 }) };
    }, [NUMBERS, TARGET, moves]);
    ok(pts.s89 === expected(89) && pts.s90 === 0 && pts.s95 === 0 && pts.l3 === 0 && pts.l3b === 100,
      `N: a solve at 89 s scores ${expected(89)}, at 90 s or later 0, and at a shorter round's limit 0 (${JSON.stringify(pts)})`);
    ok(!errs.length, `N: no page errors (${errs.slice(0, 3)})`);
  } finally { await ctx.close(); }
}

const src = fs.readFileSync(path.join(PLAY, 'v1/index.html'), 'utf8');
ok(!/Quick Math/.test(src), 'the page has no "Quick Math" anywhere');
ok(!/Quick Math/.test(fs.readFileSync(path.join(PLAY, 'privacy.html'), 'utf8')), 'the privacy page no longer names Quick Math (its practice ranges are gone)');
// ONLY=H,I runs just the parts named (their first letters)
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const run = async (name, f) => { if (only && !only.includes(name[0])) return; try { await f(); } catch (e) { ok(false, `${name}: ${e.message.split('\n')[0]}`); } };
try {
  await Promise.all([run('A', laptopDay), run('B', slowSolve), run('C', shortDay)]);
  await Promise.all([
    run('D 390x844', () => phone({ width: 390, height: 844 }, '390x844')),
    run('D 844x390', () => phone({ width: 844, height: 390 }, '844x390')),
    run('E', practice), run('F', oldDay), run('G ahead', () => oldMidRound(true)), run('G behind', () => oldMidRound(false))]);
  await Promise.all(['double click', 'two taps', 'Enter twice', 'Enter twice on the button', 'Enter held'].map(how => run('H ' + how, () => doublePress(how))));
  await Promise.all([run('I', staleHint), run('J', trend),
    run('K 1280x800', () => cardFit({ width: 1280, height: 800 }, '1280x800')), run('K 844x390', () => cardFit({ width: 844, height: 390 }, '844x390')),
    run('L', showWayTouch), run('M', oldPractice), run('N', lateScore)]);
} finally {
  await browser.close(); server.kill();
}
console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
