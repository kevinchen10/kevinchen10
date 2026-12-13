// Walk every beat of a lesson in both modes at four viewports, the way a learner would:
// guesses by real taps, explores by real drags, Continue by real clicks.
// A last pass drives the whole lesson in teaching mode with Page Down only (a presentation clicker).
// Usage: node lessons/shared/check.mjs <lessonDir> [--vp=phone,laptop125] [--mode=learn,teach] [--no-shots] [--no-keys] [--fast]
// --fast plays every animation 5 times faster (the engine's scene.timeScale = 0.2; CSS transitions off) and shortens the waits
// below that only wait for animation by the same factor. Each beat still settles before it is checked and photographed, so the
// screenshots and problems are the same as without it. verify.mjs passes --fast.
// Everything specific to one lesson lives in <lessonDir>/check.config.mjs:
//   export default {
//     figure: [[x0, y0], [x1, y1]] | null | (beatId, index) => box | null,   // world-unit box the captions must not cover
//     act: { [beatId]: { right: async (h) => {}, wrong: async (h) => {} } }, // what a learner does on a guess or explore beat
//   }
// h = { page, touch, tapWorld([x,y]), drag([x,y],[x,y]), clickSel(selector), dragSel(fromSel, toSel), tapText(text),
//       problem(msg), check(label), shot(suffix), locked(), screenText() }
// `wrong` is required on every guess beat (the wrong-guess pass reports a problem without it); on an explore beat it is optional and falls back to `right`.
// A beat that locks Continue needs an `act` entry.
// After the walks, a separate "layout warnings" section (learning mode, never failures) lists figure labels that are partly off
// screen, that overlap each other by more than 20% of the smaller one's text, or that sit under the subtitle or the controls:
//   layout warning: <NN-beatId> <viewport>: <what, quoting the labels>
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, noHScroll } from './test/helpers.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const dirArg = argv.find((a) => !a.startsWith('--'));
if (!dirArg) { console.error('usage: node check.mjs <lessonDir> [--vp=..] [--mode=..] [--no-shots] [--no-keys] [--fast]'); process.exit(2); }
const root = resolve(dirArg);
const arg = (k, d) => { const a = argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
// the four everyday screens by default; the sideways phones (phoneSide, phoneSideMini, and with the browser bar
// phoneSideBar, phoneSideMiniBar) on request
const vps = arg('vp', 'laptop125,laptop150,phone,phone360').split(',');
const modes = arg('mode', 'learn,teach').split(',');
const shots = !argv.includes('--no-shots');
const keysPass = !argv.includes('--no-keys');
const fast = argv.includes('--fast');
const SPEED = 0.2; // with --fast: the engine's timeScale, and the factor on the waits that only wait for animation
const animWait = (ms) => (fast ? Math.max(150, Math.round(ms * SPEED)) : ms);
for (const v of vps) if (!VIEWPORTS[v]) { console.error(`unknown viewport ${v}; choose from ${Object.keys(VIEWPORTS).join(', ')}`); process.exit(2); }

const cfgFile = join(root, 'check.config.mjs');
const config = existsSync(cfgFile) ? (await import(pathToFileURL(cfgFile).href)).default || {} : {};
const act = config.act || {};
const figureFor = (id, i) => (typeof config.figure === 'function' ? config.figure(id, i) : config.figure || null);

execFileSync('node', [join(here, 'build.mjs'), root], { stdio: 'inherit' });
const browser = await chromium.launch();

const state = (page) => page.evaluate(() => document.body.dataset.mode);
const beatNo = (page) => page.evaluate(() => +document.body.dataset.beat);
const locked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const nextState = (page) => page.evaluate(() => document.getElementById('next').dataset.state);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 25000 });
const linesOf = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s), c = el && el.querySelector('.cap');
  if (!c) return 0;
  return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
}, sel);
// a line of the text that starts with punctuation (". , ; : ! ? )"), cut off from the word or formula before it: a formula is an
// inline block, so the browser may break a line between it and the period after it. Returns the stranded text, or ''.
const strandedPunct = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s), c = el && el.querySelector('.cap');
  if (!c) return '';
  const ws = [...c.querySelectorAll('.w')].filter((w) => !w.parentElement.closest('.w'));
  for (let i = 1; i < ws.length; i++) {
    const t = ws[i].textContent;
    if (!/^[.,;:!?)\]’”]/.test(t)) continue;
    const prev = [...ws[i - 1].getClientRects()].pop(), me = ws[i].getClientRects()[0];
    if (prev && me && me.top >= prev.bottom - 2) return `"${ws[i - 1].textContent.slice(-20)}" | "${t}"`;
  }
  return '';
}, sel);
// the text box must lie inside the viewport and must not cover the figure box (world units), when there is one
const misplaced = (page, sel, fig) => page.evaluate(([s, box]) => {
  const el = document.querySelector(s), c = el && el.querySelector('.cap');
  if (!c || !c.textContent.trim()) return '';
  const r = c.getBoundingClientRect();
  if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return 'outside the screen';
  if (box) {
    const pts = [box[0], [box[1][0], box[0][1]], box[1], [box[0][0], box[1][1]]].map((q) => window.scene.cam.toScreen(q));
    const x0 = Math.min(...pts.map((q) => q[0])), x1 = Math.max(...pts.map((q) => q[0]));
    const y0 = Math.min(...pts.map((q) => q[1])), y1 = Math.max(...pts.map((q) => q[1]));
    if (r.left < x1 && r.right > x0 && r.top < y1 && r.bottom > y0) return 'covers the figure';
  }
  return '';
}, [sel, fig]);
// the opening quote: every word inside the screen, nothing clipped, and the direction line not on top of it
const quoteProblems = (page) => page.evaluate(() => {
  const out = [];
  const labs = [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim());
  if (!labs.length) return ['quote is not on the stage'];
  const dir = document.querySelector('#direction .cap');
  const dr = dir && dir.textContent.trim() ? dir.getBoundingClientRect() : null;
  for (const l of labs) {
    const r = l.getBoundingClientRect();
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push('quote text outside the screen');
    if (l.scrollWidth > l.clientWidth + 1) out.push('quote text clipped');
    if (dr && r.left < dr.right && r.right > dr.left && r.top < dr.bottom && r.bottom > dr.top) out.push('direction line covers the quote');
  }
  const z = [...document.querySelectorAll('.zone')].map((e) => e.getBoundingClientRect());
  for (const l of labs) { const r = l.getBoundingClientRect(); for (const q of z) if (r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) out.push('quote under a side zone'); }
  return [...new Set(out)];
});
const textOf = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
// Layout warnings (learning mode; never failures): the visible figure labels (#labels .lbl, the engine's Label and Text) measured by
// their glyphs' own text boxes (Range rects of their text, so no padding and no KaTeX struts): a label partly outside the screen,
// two labels overlapping by more than 20% of the smaller one's text, a label under the subtitle, the direction line or the
// player's controls (the Back and Continue zones, the progress line, the mode label).
const layoutIssues = (page) => page.evaluate(() => {
  const out = [];
  const W = innerWidth, H = innerHeight;
  const opacityOf = (el) => { let o = 1; for (let e = el; e && e.id !== 'labels'; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
  const labs = [];
  for (const el of document.querySelectorAll('#labels .lbl')) {
    if (opacityOf(el) < 0.15) continue;
    const rects = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim() || opacityOf(n.parentElement) < 0.15) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 0.5 && q.height > 0.5) rects.push({ l: q.left, t: q.top, r: q.right, b: q.bottom });
    }
    if (!rects.length) continue;
    const area = rects.reduce((a, q) => a + (q.r - q.l) * (q.b - q.t), 0);
    const box = { l: Math.min(...rects.map((q) => q.l)), t: Math.min(...rects.map((q) => q.t)), r: Math.max(...rects.map((q) => q.r)), b: Math.max(...rects.map((q) => q.b)) };
    const text = el.textContent.replace(/[\u200b\u2061]/g, '').replace(/\s+/g, ' ').trim();
    labs.push({ rects, area, box, text: text.length > 40 ? text.slice(0, 39) + '…' : text });
  }
  const inter = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const q = (s) => `"${s}"`;
  // (a) partly outside the screen (a label wholly outside is parked, not shown)
  for (const L of labs) {
    const b = L.box, inside = b.r > 0 && b.l < W && b.b > 0 && b.t < H;
    if (!inside) continue;
    const sides = [b.l < -1 && 'left', b.r > W + 1 && 'right', b.t < -1 && 'top', b.b > H + 1 && 'bottom'].filter(Boolean);
    if (sides.length) out.push(`label ${q(L.text)} partly outside the screen (${sides.join(', ')})`);
  }
  // (b) two labels overlapping by more than 20% of the smaller one's text area
  for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
    const A = labs[i], B = labs[j];
    if (!inter(A.box, B.box)) continue;
    let o = 0;
    for (const a of A.rects) for (const b of B.rects) o += inter(a, b);
    const f = o / Math.min(A.area, B.area);
    if (f > 0.2) out.push(`labels ${q(A.text)} and ${q(B.text)} overlap (${Math.round(f * 100)}% of the smaller)`);
  }
  // (c) a label under the subtitle, the direction line or the controls
  const parts = [];
  const add = (sel, name, textOnly) => {
    const el = document.querySelector(sel);
    if (!el || el.hidden || !el.getClientRects().length || getComputedStyle(el).display === 'none') return;
    if (textOnly && !el.textContent.trim()) return;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) parts.push({ name, text: !!textOnly, box: { l: r.left, t: r.top, r: r.right, b: r.bottom } });
  };
  add('#caption', 'the subtitle', true); add('#direction', 'the direction line', true);
  add('#back', 'the Back zone'); add('#next', 'the Continue zone'); add('#progress', 'the progress line'); add('#mode-label', 'the mode label');
  for (const L of labs) for (const P of parts) {
    let o = 0;
    for (const a of L.rects) { const w = Math.min(a.r, P.box.r) - Math.max(a.l, P.box.l), h = Math.min(a.b, P.box.b) - Math.max(a.t, P.box.t); if (w > 2 && h > 2) o += w * h; }
    // any overlap with the subtitle or direction text band; a sliver under a mostly clear edge zone is not worth a warning
    if (o > 0 && (P.text || o / L.area >= 0.1)) out.push(`label ${q(L.text)} under ${P.name} (${Math.round(100 * o / L.area)}% of it)`);
  }
  return [...new Set(out)];
});
const layoutWarnings = new Map(); // "<beat> <viewport>: <what>" -> walk notes

// One full walk. `keys` drives Continue with Page Down only (and checks it never skips a locked beat).
async function walk({ mode, name, keys, wrong }) {
  const vp = VIEWPORTS[name], phone = !!vp.isMobile;
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, ...(vp.screen ? { screen: vp.screen } : {}) });
  const page = await ctx.newPage();
  const problems = [], errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  // --fast: the moment the page creates its scene (before the first beat runs), speed up its animations and turn off CSS transitions
  if (fast) await page.addInitScript((s) => {
    let sc;
    Object.defineProperty(window, 'scene', { configurable: true, get: () => sc, set: (v) => {
      sc = v;
      if (v) v.timeScale = s;
      const st = document.createElement('style');
      st.textContent = '*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important; animation-duration: 0s !important; animation-delay: 0s !important; }';
      (document.head || document.documentElement).appendChild(st);
    } });
  }, SPEED);
  await page.goto(pathToFileURL(join(root, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player && window.LESSON);
  const touch = !!vp.hasTouch;
  let shotOn = !wrong; // a wrong-guess walk only photographs the guess beats
  const dir = join(root, 'shots', mode, name);
  const taking = shots && !keys;
  if (taking && !wrong) { rmSync(dir, { recursive: true, force: true }); }
  if (taking) mkdirSync(dir, { recursive: true });
  const shot = (tag) => (taking && shotOn ? page.screenshot({ path: join(dir, `${tag}${wrong ? '-wrong' : ''}.png`) }) : null);
  const n = await page.evaluate(() => window.LESSON.beats.length);

  // Two clicks (or taps) on one spot inside the browser's double-click time count as a double click, and the player ignores
  // a double click's second click (event.detail 2). A person reading the lesson never clicks Continue that fast; with --fast
  // the check could, and its click was dropped. So a click near the last one waits until 600 ms have passed since it.
  let lastClick = null;
  const click = async (x, y) => {
    if (lastClick && Math.hypot(x - lastClick.x, y - lastClick.y) < 30) {
      const wait = 600 - (Date.now() - lastClick.t);
      if (wait > 0) await page.waitForTimeout(wait);
    }
    if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
    lastClick = { x, y, t: Date.now() };
  };
  const toScreen = (p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
  const clickNext = async () => { // a real click (or finger tap) in the middle of the Continue zone
    const r = await page.evaluate(() => { const b = document.getElementById('next').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await click(r[0], r[1]);
  };
  const advance = async (i) => {
    if (keys) await page.keyboard.press('PageDown'); else await clickNext();
    if (i + 1 < n) await page.waitForFunction((b) => +document.body.dataset.beat === b, i + 1, { timeout: 5000 });
  };
  let tag = '';
  const checkText = async (what) => {
    const id = await page.evaluate(() => document.body.dataset.beatId), i = await beatNo(page);
    const fig = figureFor(id, i);
    const sub = await linesOf(page, '#caption'), dirn = await linesOf(page, '#direction');
    if (mode === 'learn') {
      if (sub > (phone ? 3 : 2)) problems.push(`${tag} ${what}: subtitle is ${sub} lines`);
      if (dirn) problems.push(`${tag} ${what}: direction line shown in learning mode`);
      const bad = await misplaced(page, '#caption', fig);
      if (bad) problems.push(`${tag} ${what}: subtitle ${bad}`);
      const lone = await strandedPunct(page, '#caption');
      if (lone) problems.push(`${tag} ${what}: subtitle line starts with punctuation: ${lone}`);
    } else {
      if (dirn > (phone ? 2 : 1)) problems.push(`${tag} ${what}: direction is ${dirn} lines`);
      if (sub || (await textOf(page, '#caption'))) problems.push(`${tag} ${what}: subtitle shown in teaching mode`);
      const bad = await misplaced(page, '#direction', fig);
      if (bad) problems.push(`${tag} ${what}: direction ${bad}`);
      const lone = await strandedPunct(page, '#direction');
      if (lone) problems.push(`${tag} ${what}: direction line starts with punctuation: ${lone}`);
    }
    if (mode === 'learn' && id !== 'quote') {
      try {
        for (const w of await layoutIssues(page)) {
          const k = `${tag} ${name}: ${w}`;
          if (!layoutWarnings.has(k)) layoutWarnings.set(k, new Set());
          layoutWarnings.get(k).add(wrong ? 'wrong' : 'right');
        }
      } catch (e) { /* a measurement that fails is not a lesson problem */ }
    }
    if (id === 'quote') for (const p of await quoteProblems(page)) problems.push(`${tag} ${what}: ${p}`);
    if (!(await noHScroll(page))) problems.push(`${tag} ${what}: horizontal scroll`);
  };
  const h = {
    page, touch,
    tapWorld: async (p) => { const [x, y] = await toScreen(p); await click(x, y); },
    drag: async (from, to) => {
      const [fx, fy] = await toScreen(from), [tx, ty] = await toScreen(to);
      await page.mouse.move(fx, fy);
      await page.mouse.down();
      await page.mouse.move((fx + tx) / 2, (fy + ty) / 2, { steps: 4 });
      await page.mouse.move(tx, ty, { steps: 4 });
      await page.mouse.up();
    },
    clickSel: async (sel) => { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error(`no element ${sel}`); await click(b.x + b.width / 2, b.y + b.height / 2); },
    dragSel: async (fromSel, toSel) => { // press at the center of the first match of fromSel, move in 8 steps to the center of toSel, release
      const a = await page.locator(fromSel).first().boundingBox(), b = await page.locator(toSel).first().boundingBox();
      if (!a) throw new Error(`no element ${fromSel}`);
      if (!b) throw new Error(`no element ${toSel}`);
      const [fx, fy, tx, ty] = [a.x + a.width / 2, a.y + a.height / 2, b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(fx, fy);
      await page.mouse.down();
      await page.mouse.move(tx, ty, { steps: 8 });
      await page.mouse.up();
    },
    tapText: async (t) => { const b = await page.getByText(t, { exact: false }).first().boundingBox(); if (!b) throw new Error(`no text ${t}`); await click(b.x + b.width / 2, b.y + b.height / 2); },
    problem: (msg) => problems.push(`${tag}: ${msg}`),
    check: (what) => checkText(what),
    shot: (suffix) => shot(`${tag}-${suffix}`),
    locked: () => locked(page),
    screenText: () => page.evaluate(() => document.body.innerText),
  };
  const doAct = async (id) => {
    const a = act[id];
    if (wrong && a && !a.wrong && (await state(page)) === 'asking') { problems.push(`${tag}: this guess beat has no act.${id}.wrong`); return false; }
    const fn = a && (wrong ? a.wrong || a.right : a.right);
    if (!fn) { problems.push(`${tag}: this beat locks Continue and check.config.mjs has no act.${id}.${wrong ? 'wrong' : 'right'}`); return false; }
    await fn(h);
    return true;
  };

  for (let i = 0; i < n; i++) {
    shotOn = !wrong;
    await page.waitForFunction((b) => +document.body.dataset.beat === b, i, { timeout: 5000 });
    const id = await page.evaluate(() => document.body.dataset.beatId);
    tag = `${String(i + 1).padStart(2, '0')}-${id}`; // numbered like the teacher's guide
    await settle(page);
    const m = await state(page);
    if (m === 'asking') {
      shotOn = true;
      if (!(await locked(page))) problems.push(`${tag}: Continue not locked before a guess`);
      await page.waitForTimeout(animWait(700));
      await checkText('question');
      await shot(`${tag}-ask`);
      if (keys) { await page.keyboard.press('PageDown'); await page.waitForTimeout(150); if ((await beatNo(page)) !== i) problems.push(`${tag}: Page Down skipped an unanswered guess`); }
      if (!(await doAct(id))) break;
      await page.waitForTimeout(150);
      if (await locked(page)) problems.push(`${tag}: Continue still locked after the guess`);
      if ((await nextState(page)) !== 'check') problems.push(`${tag}: next zone does not read "check" after a guess`);
      await shot(`${tag}-guess`);
      if (keys) await page.keyboard.press('PageDown'); else await clickNext();
      await page.waitForFunction(() => document.body.dataset.mode !== 'asking', null, { timeout: 5000 });
      await settle(page);
    } else if (m === 'exploring') {
      if (!(await locked(page))) problems.push(`${tag}: Continue not locked while exploring`);
      await page.waitForTimeout(animWait(500));
      await checkText('explore');
      await shot(`${tag}-explore`);
      if (keys) { await page.keyboard.press('PageDown'); await page.waitForTimeout(150); if ((await beatNo(page)) !== i) problems.push(`${tag}: Page Down skipped the explore`); }
      if (!(await doAct(id))) break;
      await page.waitForTimeout(animWait(950));
      if (await locked(page)) problems.push(`${tag}: Continue still locked after the exploring`);
      await shot(`${tag}-ready`);
      if (i === n - 1) break;
      await advance(i); // leaving an explore moves straight on to the next beat
      continue;
    }
    await page.waitForTimeout(animWait(900));
    await checkText('done');
    await shot(tag);
    if (i < n - 1) await advance(i);
  }
  for (const e of errors) problems.push(`page error: ${e}`);
  await ctx.close();
  return { problems, n };
}

let failures = 0;
const report = (label, r) => {
  console.log(`${label}: ${r.problems.length ? 'FAIL' : 'ok'} (${r.n} beats)`);
  for (const p of r.problems) console.log('  - ' + p);
  failures += r.problems.length;
};
const attempt = async (label, opts) => {
  try { report(label, await walk(opts)); }
  catch (e) { failures++; console.log(`${label}: FAIL\n  - ${e.message.split('\n')[0]}`); }
};
for (const mode of modes) for (const name of vps) await attempt(`${mode} ${name}`, { mode, name, keys: false });
if (modes.includes('learn')) for (const name of vps) await attempt(`learn ${name} (wrong guesses)`, { mode: 'learn', name, keys: false, wrong: true });
if (keysPass) for (const name of vps) await attempt(`teach mode by Page Down ${name}`, { mode: 'teach', name, keys: true });
if (layoutWarnings.size) {
  console.log(`layout warnings (${layoutWarnings.size}; learning mode, not failures):`);
  for (const [k, walks] of layoutWarnings) console.log(`layout warning: ${k}${walks.has('right') ? '' : ' (after a wrong guess)'}`);
}
await browser.close();
process.exit(failures ? 1 : 0);
