// Writes src/schedule.json: the daily puzzles, one per New York day from launch.
// Every sorted set of four numbers from 1 to 13, against every target from 10 to 50, goes
// through the puzzle rule (accept: 3 to 9 distinct solutions, an easy one, not just the sum).
// Each day takes the target with the largest share of its pool still unused (ties broken by a
// seeded draw), then a seeded unused set for it, so no target runs dry decades before the others
// and no (numbers, target) pair is used twice. The real server will take over this same list.
//   node tools/schedule.mjs            (about a minute)
import fs from 'node:fs';
import { accept } from './load-solver.mjs';

const LAUNCH = '2026-12-15', DAYS = 1827; // five years
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const r = rng(20261215);
const pools = new Map();
for (let t = 10; t <= 50; t++) pools.set(t, []);
for (let a = 1; a <= 13; a++) for (let b = a; b <= 13; b++) for (let c = b; c <= 13; c++) for (let d = c; d <= 13; d++)
  for (let t = 10; t <= 50; t++) { const x = accept([a, b, c, d], t); if (x.ok) pools.get(t).push([a, b, c, d, t, x.S]); }
const total = new Map([...pools].map(([t, p]) => [t, p.length]));
console.log('accepted', [...total.values()].reduce((s, n) => s + n, 0));
const days = [];
for (let i = 0; i < DAYS; i++) {
  let best = -1, pick = [];
  for (const [t, p] of pools) { const share = p.length / total.get(t); if (share > best + 1e-12) { best = share; pick = [t]; } else if (Math.abs(share - best) <= 1e-12) pick.push(t); }
  const t = pick[Math.floor(r() * pick.length)], p = pools.get(t);
  days.push(p.splice(Math.floor(r() * p.length), 1)[0]);
}
fs.writeFileSync(new URL('../src/schedule.json', import.meta.url), JSON.stringify({ launch: LAUNCH, days }).replace(/\],\[/g, '],\n['));
console.log('wrote', days.length, 'days; first', JSON.stringify(days.slice(0, 3)));
