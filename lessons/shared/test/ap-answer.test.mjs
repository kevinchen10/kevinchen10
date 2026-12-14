// AP.answer (src/ap-answer.js): the expression box, its live preview and our own keypad, on the fixture in test/fixture-ap
// (beat "answer": type a formula for y = 2 − √(x + 3)). Real keys on a laptop (1093 x 530), real taps on phones held sideways
// (844 x 390, 812 x 375, which lay the lesson out 530 px tall) and upright (360 x 740). Built into a temporary folder.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';

const BEAT = 4;
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ap-answer-'));
  cpSync(join(root, 'test/fixture-ap'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });

async function open(vp, mode = 'learn') {
  if (typeof vp === 'string') vp = VIEWPORTS[vp];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player, null, { timeout: 60000 });
  await page.waitForTimeout(600);
  await page.evaluate((k) => { player.goTo(k); }, BEAT);
  await page.waitForFunction((k) => +document.body.dataset.beat === k && document.body.dataset.mode === 'exploring', BEAT, { timeout: 20000 });
  await page.waitForTimeout(200);
  return { ctx, page, errors, touch: !!vp.hasTouch };
}
const beatIdx = (page) => page.evaluate(() => +document.body.dataset.beat);
const locked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const msg = (page) => page.evaluate(() => { const m = document.querySelector('.ap-ans .ap-msg'); return m ? m.textContent.trim() : ''; });
const colorOf = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).color : null; }, sel);
const value = (page) => page.evaluate(() => document.querySelector('.ap-ans-in').value);
const rect = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
async function tapKey(o, k) {
  const r = await rect(o.page, `.ap-keys [data-key="${k}"]`);
  assert.ok(r, `key ${k}`);
  const x = r.x + r.w / 2, y = r.y + r.h / 2;
  if (o.touch) await o.page.touchscreen.tap(x, y); else await o.page.mouse.click(x, y);
  await o.page.waitForTimeout(40);
}

test('laptop: type 2-sqrt(x+3), Enter: a green check, right: true, and the beat stays until Continue', async () => {
  const o = await open('laptop125');
  assert.equal(await locked(o.page), true);
  await o.page.click('.ap-ans-in');
  await o.page.keyboard.type('2-sqrt(x+3)');
  await o.page.keyboard.press('Enter');
  await o.page.waitForFunction(() => window.__t.result);
  assert.deepEqual(await o.page.evaluate(() => window.__t.result), { right: true, tries: 1 });
  assert.match(await msg(o.page), /✓/);
  assert.equal(await colorOf(o.page, '.ap-ans .ap-mark'), 'rgb(131, 193, 103)', 'a green check');
  assert.equal(await o.page.evaluate(() => document.querySelector('.ap-ans-in').readOnly), true, 'the box locks');
  assert.equal(await beatIdx(o.page), BEAT, 'Enter judged; it did not move on');
  assert.equal(await locked(o.page), false, 'Continue opens');
  // the first Continue ends the beat, the next one moves on
  await o.page.evaluate(() => document.getElementById('next').click());
  await o.page.waitForFunction(() => document.body.dataset.mode === 'done');
  await o.page.evaluate(() => document.getElementById('next').click());
  await o.page.waitForFunction((k) => +document.body.dataset.beat === k + 1, BEAT);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('laptop: ←/→ move the caret and Space types a space; the beat stays (Review Focus 1)', async () => {
  const o = await open('laptop125');
  await o.page.click('.ap-ans-in');
  await o.page.keyboard.type('2x');
  const caret = () => o.page.evaluate(() => document.querySelector('.ap-ans-in').selectionStart);
  await o.page.keyboard.press('ArrowLeft');
  assert.equal(await caret(), 1);
  await o.page.keyboard.press('ArrowRight');
  assert.equal(await caret(), 2);
  await o.page.keyboard.press('ArrowLeft');
  await o.page.keyboard.press('Space');
  assert.equal(await value(o.page), '2 x');
  await o.page.keyboard.press('t');
  assert.equal(await o.page.evaluate(() => document.body.dataset.lessonMode), 'learn', 't is typed, not a mode switch');
  assert.equal(await beatIdx(o.page), BEAT);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

for (const vpName of ['phoneSide', 'phoneSideMini', 'phone360']) {
  test(`phone (${vpName}): the keys 2 − √ x + 3 ) and Check give a check; no system keyboard`, async () => {
    const o = await open(vpName);
    assert.equal(await o.page.evaluate(() => document.querySelector('.ap-ans-in').getAttribute('inputmode')), 'none');
    for (const k of ['2', '−', '√', 'x', '+', '3', ')']) await tapKey(o, k);
    assert.equal(await value(o.page), '2−√(x+3)');
    assert.equal(await o.page.evaluate(() => document.activeElement && document.activeElement.getAttribute('inputmode')), await o.page.evaluate(() => (document.activeElement && document.activeElement.classList.contains('ap-ans-in') ? 'none' : null)), 'if the box has the focus, it asks for no keyboard');
    await tapKey(o, 'check');
    await o.page.waitForFunction(() => window.__t.result);
    assert.equal(await o.page.evaluate(() => window.__t.result.right), true);
    assert.match(await msg(o.page), /✓/);
    assert.equal(await beatIdx(o.page), BEAT);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// I1: a laptop student types at once, the mouse on the keypad leaves the keyboard working, and a right answer lets go of the keys
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a ? (a.className || a.tagName) : null; });
test('laptop: when the answer goes live the box has the focus: typing goes in, and t and ← stay in it', async () => {
  const o = await open('laptop125');
  assert.equal(await active(o.page), 'ap-ans-in', 'the box has the focus without a click');
  await o.page.keyboard.type('2-sqr');
  assert.equal(await value(o.page), '2-sqr');
  await o.page.keyboard.press('t');
  assert.equal(await o.page.evaluate(() => document.body.dataset.lessonMode), 'learn', 't is typed, not a mode switch');
  await o.page.keyboard.press('ArrowLeft');
  assert.equal(await beatIdx(o.page), BEAT, '← moved the caret, not the beat');
  assert.equal(await o.page.evaluate(() => window.scrollY), 0, 'no scroll');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('laptop: a mouse click on a keypad key puts the focus in the box, so Enter then judges', async () => {
  const o = await open('laptop125');
  await o.page.evaluate(() => document.activeElement && document.activeElement.blur());
  assert.equal(await active(o.page), 'BODY');
  await tapKey(o, '2');
  assert.equal(await active(o.page), 'ap-ans-in', 'a keypad click gives the box the focus');
  await o.page.keyboard.type('-sqrt(x+3)');
  assert.equal(await value(o.page), '2-sqrt(x+3)', 'typed after the key, at the caret');
  await o.page.keyboard.press('Enter');
  await o.page.waitForFunction(() => window.__t.result);
  assert.equal(await beatIdx(o.page), BEAT, 'Enter judged; it did not move on');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('laptop: after a right answer the keys reach the player again: Enter ends the beat, → moves on', async () => {
  const o = await open('laptop125');
  await o.page.click('.ap-ans-in');
  await o.page.keyboard.type('2-sqrt(x+3)');
  await o.page.keyboard.press('Enter');
  await o.page.waitForFunction(() => window.__t.result);
  assert.notEqual(await active(o.page), 'ap-ans-in', 'the locked box lets go of the focus');
  await o.page.keyboard.press('Enter');
  await o.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 5000 });
  await o.page.keyboard.press('ArrowRight');
  await o.page.waitForFunction((k) => +document.body.dataset.beat === k + 1, BEAT, { timeout: 5000 });
  // the same by the keypad: Check with the mouse, then the keyboard continues
  await o.page.evaluate((k) => { player.goTo(k); }, BEAT);
  await o.page.waitForFunction((k) => +document.body.dataset.beat === k && document.body.dataset.mode === 'exploring', BEAT);
  for (const k of ['2', '−', '√', 'x', '+', '3', ')', 'check']) await tapKey(o, k);
  await o.page.waitForFunction(() => window.__t.result);
  assert.notEqual(await active(o.page), 'ap-ans-in');
  await o.page.keyboard.press('Space');
  await o.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 5000 });
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

for (const vpName of ['phone360', 'phoneSide']) {
  test(`phone (${vpName}): the box never takes the focus by itself, not even from a key (no system keyboard)`, async () => {
    const o = await open(vpName);
    assert.notEqual(await active(o.page), 'ap-ans-in', 'not on arrival');
    await tapKey(o, '2');
    assert.equal(await value(o.page), '2');
    assert.notEqual(await active(o.page), 'ap-ans-in', 'not from a key');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('the keypad edits: ⌫ deletes, π and ^ insert, ± negates the whole answer', async () => {
  const o = await open('phoneSide');
  for (const k of ['x', '^', '2', '⌫', '3']) await tapKey(o, k);
  assert.equal(await value(o.page), 'x^3');
  await tapKey(o, '±');
  assert.equal(await value(o.page), '−(x^3)');
  await tapKey(o, '±');
  assert.equal(await value(o.page), 'x^3');
  await tapKey(o, 'π');
  assert.equal(await value(o.page), 'x^3π');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('a known wrong answer gets its hint with a red cross; anything else the fallback', async () => {
  const o = await open('laptop125');
  await o.page.click('.ap-ans-in');
  await o.page.keyboard.type('2-√(x-3)');
  await o.page.keyboard.press('Enter');
  assert.match(await msg(o.page), /It starts at x = −3\. What number inside makes √\( \) zero there\?/);
  assert.equal(await colorOf(o.page, '.ap-ans .ap-mark'), 'rgb(252, 98, 85)', 'a red cross');
  assert.equal(await colorOf(o.page, '.ap-ans .ap-say'), 'rgb(255, 255, 255)', 'the hint is white');
  await o.page.fill('.ap-ans-in', 'x');
  await o.page.keyboard.press('Enter');
  assert.match(await msg(o.page), /Find where it starts, \(−3, 2\), then ask which way it goes\./);
  assert.equal(await o.page.evaluate(() => window.__t.result), null);
  assert.equal(await locked(o.page), true);
  // the right answer, in another form, after two wrong tries
  await o.page.fill('.ap-ans-in', '-√(3+x)+2');
  await o.page.keyboard.press('Enter');
  await o.page.waitForFunction(() => window.__t.result);
  assert.deepEqual(await o.page.evaluate(() => window.__t.result), { right: true, tries: 3 });
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('a parse problem shows in gray without judging; Check waits until the answer parses', async () => {
  const o = await open('laptop125');
  const check = () => o.page.evaluate(() => document.querySelector('.ap-keys [data-key="check"]').disabled);
  assert.equal(await check(), true, 'nothing typed yet');
  await o.page.click('.ap-ans-in');
  await o.page.keyboard.type('2x+');
  assert.match(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').textContent), /missing after “\+”/);
  assert.equal(await colorOf(o.page, '.ap-ans .ap-prev'), 'rgb(136, 136, 136)');
  assert.equal(await check(), true);
  await o.page.keyboard.press('Enter');
  assert.equal(await msg(o.page), '', 'not judged');
  await o.page.keyboard.type('1');
  assert.equal(await check(), false);
  assert.ok(await o.page.evaluate(() => !!document.querySelector('.ap-ans .ap-prev .katex')), 'a KaTeX preview');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('a typed "y =" (or "f(x) =") in front of the formula is read as part of the answer, not as a parse problem', async () => {
  const o = await open('laptop125');
  await o.page.click('.ap-ans-in');
  await o.page.keyboard.type('f(x) = 2-√(x-3)');
  assert.equal(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').classList.contains('bad')), false, 'f(x) = parses');
  await o.page.keyboard.press('Enter');
  assert.match(await msg(o.page), /What number inside makes √\( \) zero there\?/, 'judged: the hint');
  // ± negates the formula after "y =", not the "y =" itself, and a second press takes it off again
  await o.page.fill('.ap-ans-in', 'y = x');
  await tapKey(o, '±');
  assert.equal(await value(o.page), 'y = −(x)');
  await tapKey(o, '±');
  assert.equal(await value(o.page), 'y = x');
  await o.page.fill('.ap-ans-in', 'y = 2 − √(x + 3)');
  assert.equal(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').classList.contains('bad')), false, 'y = parses');
  await o.page.keyboard.press('Enter');
  await o.page.waitForFunction(() => window.__t.result);
  assert.deepEqual(await o.page.evaluate(() => window.__t.result), { right: true, tries: 2 });
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('teaching mode: Show answer fills the box and judges it', async () => {
  const o = await open('laptop125', 'teach');
  await o.page.click('.ap-keys [data-key="show"]');
  await o.page.waitForFunction(() => window.__t.result);
  assert.equal(await o.page.evaluate(() => window.__t.result.right), true);
  assert.equal(await value(o.page), '2−√(x+3)');
  await o.ctx.close();
  const l = await open('laptop125', 'learn');
  assert.equal(await l.page.evaluate(() => !!document.querySelector('.ap-keys [data-key="show"]')), false, 'no Show answer in learning mode');
  await l.ctx.close();
});

// I2: on an upright phone a wrong answer's hint wraps to two lines; the docked block must keep its keys on screen, clear of the
// subtitle (learning) or the direction line (teaching), and still clear of the framed figure
for (const vpName of ['phone', 'phone360']) for (const mode of ['learn', 'teach']) {
  test(`layout (${vpName}, ${mode}): after a two-line hint the keypad stays on screen, clear of the subtitle and the figure`, async () => {
    const o = await open(vpName, mode);
    for (const k of ['2', '−', '√', 'x', '−', '3', ')', 'check']) await tapKey(o, k);
    assert.match(await msg(o.page), /✗ It starts at x = −3/);
    const lines = await o.page.evaluate(() => { const m = document.querySelector('.ap-ans .ap-say'); return m.getClientRects().length; });
    assert.ok(lines >= 2, `the hint wraps (${lines} line)`);
    const W = await o.page.evaluate(() => { const r = scene.svg.getBoundingClientRect(), a = scene.cam.toScreen([-4, 3]), b = scene.cam.toScreen([3, -1]); return { x: r.x + a[0], y: r.y + a[1], w: b[0] - a[0], h: b[1] - a[1] }; });
    const vh = await o.page.evaluate(() => innerHeight);
    const band = await o.page.evaluate((m) => {
      const e = m === 'teach' ? document.getElementById('direction') : document.querySelector('#caption .cap') || document.getElementById('caption');
      if (!e || !e.textContent.trim()) return null;
      const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height };
    }, mode);
    const keys = await o.page.evaluate(() => [...document.querySelectorAll('.ap-keys .k')].map((k) => { const r = k.getBoundingClientRect(); return { key: k.dataset.key, x: r.x, y: r.y, w: r.width, h: r.height }; }));
    for (const r of keys) {
      assert.ok(r.y >= 0 && r.y + r.h <= vh + 0.5, `key ${r.key} off screen: ${JSON.stringify(r)} (screen ${vh} px tall)`);
      if (band) assert.ok(!overlap(r, band), `key ${r.key} ${JSON.stringify(r)} under the ${mode === 'teach' ? 'direction line' : 'subtitle'} ${JSON.stringify(band)}`);
    }
    const box = await rect(o.page, '.ap-ans');
    assert.ok(!overlap(box, W), `the block ${JSON.stringify(box)} covers the figure ${JSON.stringify(W)}`);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// I4: the side panel (a laptop, a phone held sideways) stacks its keys right under the message, and its black ground runs to
// the screen's right edge, so the curve does not come out again between the panel and the Continue arrow
for (const vpName of ['laptop125', 'laptop100', 'phoneSide']) {
  test(`layout (${vpName}): the side panel's keys sit under the message, and nothing of the curve shows right of the panel`, async () => {
    const o = await open(vpName === 'laptop100' ? { width: 1366, height: 768 } : vpName);
    const msgR = await rect(o.page, '.ap-ans .ap-msg');
    const keysR = await rect(o.page, '.ap-keys');
    assert.ok(keysR.y - (msgR.y + msgR.h) <= 16, `a ${Math.round(keysR.y - (msgR.y + msgR.h))} px gap between the message and the keys`);
    const box = await rect(o.page, '.ap-ans');
    const vw = await o.page.evaluate(() => innerWidth);
    assert.ok(box.x + box.w >= vw - 0.5, `the panel ends at ${box.x + box.w}, short of the screen's edge ${vw}`);
    const next = await rect(o.page, '#next');
    for (const sel of ['.ap-keys', '.ap-ans-in', '.ap-prompt', '.ap-msg']) assert.ok(!overlap(await rect(o.page, sel), next), `${sel} under the Continue zone`);
    // the strip right of the panel's keys, down to the subtitle: no periwinkle (the curve) and no gray number in it
    const keysRight = keysR.x + keysR.w, top = box.y, bottom = box.y + box.h;
    // (a phone held sideways lays the page out wider than its screen: the screenshot is scaled by width / innerWidth)
    const png = await o.page.screenshot();
    const seen = await o.page.evaluate(async ([b64, x0, y0, y1]) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const k = img.width / innerWidth, sx = Math.ceil((x0 + 1) * k), sy = Math.floor(y0 * k), sh = Math.floor((y1 - y0) * k);
      const c = document.createElement('canvas'); c.width = img.width - sx; c.height = sh;
      const g = c.getContext('2d'); g.drawImage(img, -sx, -sy);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let peri = 0;
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 140) < 40 && Math.abs(d[i + 1] - 147) < 40 && Math.abs(d[i + 2] - 245) < 30 && d[i + 2] - d[i] > 60) peri++;
      return peri;
    }, [png.toString('base64'), keysRight, top, bottom]);
    assert.equal(seen, 0, `${seen} periwinkle pixels right of the panel`);
    const nums = await o.page.evaluate((x0) => [...document.querySelectorAll('[data-ap="num"]')].filter((n) => { const r = n.getBoundingClientRect(); return n.style.display !== 'none' && r.width > 0 && r.left >= x0; }).map((n) => { const r = n.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e === n ? n.textContent : null; }).filter(Boolean), keysRight);
    assert.deepEqual(nums, [], 'numbers showing right of the panel');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

for (const vpName of ['phoneSide', 'phoneSideMini', 'phone360', 'laptop125']) {
  test(`layout (${vpName}): the keypad and box clear the zones and the framed world box [−4, −1, 3, 3] (Review Focus 4)`, async () => {
    const o = await open(vpName);
    const W = await o.page.evaluate(() => { const r = scene.svg.getBoundingClientRect(), a = scene.cam.toScreen([-4, 3]), b = scene.cam.toScreen([3, -1]); return { x: r.x + a[0], y: r.y + a[1], w: b[0] - a[0], h: b[1] - a[1] }; });
    const box = await rect(o.page, '.ap-ans');
    const keys = await rect(o.page, '.ap-keys');
    const inp = await rect(o.page, '.ap-ans-in');
    const vw = await o.page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
    for (const [name, r] of [['block', box], ['keypad', keys], ['box', inp]]) {
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= vw.w + 0.5 && r.y + r.h <= vw.h + 0.5, `${name} on screen: ${JSON.stringify(r)}`);
      assert.ok(!overlap(r, W), `${name} ${JSON.stringify(r)} covers the figure ${JSON.stringify(W)}`);
      for (const z of ['#next', '#back', '#caption']) {
        // a side panel's black ground runs on under the Continue zone (the zone sits above it); its content may not
        if (name === 'block' && z === '#next' && !vpName.startsWith('phone360')) continue;
        const zr = await rect(o.page, z);
        if (zr && zr.w && zr.h && (z !== '#caption' || (await o.page.evaluate(() => document.getElementById('caption').textContent.trim().length > 0)))) {
          const capInk = z === '#caption' ? await rect(o.page, '#caption .cap') : zr;
          assert.ok(!overlap(r, capInk || zr), `${name} ${JSON.stringify(r)} overlaps ${z} ${JSON.stringify(capInk || zr)}`);
        }
      }
    }
    // the curve's starting point (−3, 2) is on screen, and the figure keeps a usable size
    assert.ok(W.w >= 120 && W.h >= 80, `figure ${JSON.stringify(W)}`);
    // sideways and on a laptop the block is a side panel; upright it docks at the bottom
    if (vpName === 'phone360') assert.ok(box.y > W.y + W.h - 1, 'docked under the figure');
    else assert.ok(box.x >= W.x + W.w - 1, 'a panel right of the figure');
    if (vpName.startsWith('phoneSide')) assert.ok(Math.abs(box.w / (await o.page.evaluate(() => scene.size.w)) - 0.46) < 0.08, `panel ${box.w} px wide`);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// ---------------------------------------------------------------- answer forms, numbers only, keys and the ledger (Chapter 1)
// beats "ans-abs" (|√5 − 3| without bars), "ans-root" (√12 + √75 in simplest radical form) and "ans-fac" (factor 6x² + x − 12)
async function openTyped(vp, id, mode = 'learn') {
  if (typeof vp === 'string') vp = VIEWPORTS[vp];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player, null, { timeout: 60000 });
  await page.waitForTimeout(600);
  const i = await page.evaluate((k) => LESSON.beats.findIndex((b) => b.id === k), id);
  assert.ok(i >= 0, id);
  await page.evaluate((k) => { player.goTo(k); }, i);
  await page.waitForFunction((k) => +document.body.dataset.beat === k && document.body.dataset.mode === 'exploring', i, { timeout: 20000 });
  await page.waitForTimeout(200);
  return { ctx, page, errors, touch: !!vp.hasTouch, i };
}
// type an answer (replacing what is there) and judge it with Check; returns { text, mark, markColor, sayColor }
async function tryAnswer(o, text) {
  await o.page.fill('.ap-ans-in', text);
  await o.page.evaluate(() => document.querySelector('.ap-keys [data-key="check"]').click());
  await o.page.waitForTimeout(60);
  return o.page.evaluate(() => {
    const m = document.querySelector('.ap-ans .ap-msg'), mark = m.querySelector('.ap-mark'), say = m.querySelector('.ap-say');
    return { text: m.textContent.trim(), mark: mark ? mark.textContent : null, sayColor: say ? getComputedStyle(say).color : null };
  });
}
const WHITE = 'rgb(255, 255, 255)';
const formMsg = async (o, text, msgRe) => {
  const r = await tryAnswer(o, text);
  assert.equal(r.mark, null, `${text}: no mark`);
  assert.match(r.text, msgRe, `${text}: the form message`);
  assert.equal(r.sayColor, WHITE, `${text}: in white`);
  assert.equal(await locked(o.page), true, `${text}: Continue stays locked`);
  assert.equal(await o.page.evaluate(() => document.querySelector('.ap-ans-in').readOnly), false, `${text}: the box stays open`);
};
const hinted = async (o, text, hintRe) => {
  const r = await tryAnswer(o, text);
  assert.equal(r.mark, '✗', `${text}: a cross`);
  assert.match(r.text, hintRe);
  assert.equal(await locked(o.page), true);
};
const rightNow = async (o, text) => {
  const r = await tryAnswer(o, text);
  assert.equal(r.mark, '✓', `${text}: a check`);
  await o.page.waitForFunction(() => window.__t.result);
  assert.equal(await locked(o.page), false, 'Continue opens');
};

for (const vp of ['laptop125', 'phoneSide']) {
  test(`forms (${vp}): |√5 − 3| with vars [] and forms exact, noAbs`, async () => {
    const o = await openTyped(vp, 'ans-abs');
    await hinted(o, '√5-3', /That’s negative/);
    await formMsg(o, '|√5-3|', /^Right value; now write it without the absolute value bars\.$/);
    await formMsg(o, '0.7639320225', /^Right value; now give it exactly, without decimals\.$/);
    // x is not a letter of this answer: the parser's own message, in gray, and nothing judged
    await o.page.fill('.ap-ans-in', 'x');
    assert.match(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').textContent), /This answer has no “x” in it/);
    assert.equal(await colorOf(o.page, '.ap-ans .ap-prev'), 'rgb(136, 136, 136)');
    assert.equal(await o.page.evaluate(() => document.querySelector('.ap-keys [data-key="check"]').disabled), true);
    await o.page.focus('.ap-ans-in');
    await o.page.keyboard.press('Enter');
    assert.equal(await msg(o.page), '', 'not judged');
    // a numbers-only answer's preview has no "y ="
    await o.page.fill('.ap-ans-in', '3-√5');
    assert.doesNotMatch(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').textContent), /y/);
    await rightNow(o, '3-√5');
    assert.deepEqual(await o.page.evaluate(() => window.__t.result), { right: true, tries: 4 });
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`forms (${vp}): √12 + √75 with forms exact, simplestRadical`, async () => {
    const o = await openTyped(vp, 'ans-root');
    await formMsg(o, '√147', /^Right value; now take every square out of the roots and combine like roots\.$/);
    await formMsg(o, '2√3+5√3', /^Right value; now take every square out of the roots and combine like roots\.$/);
    await hinted(o, '√87', /Roots don’t add like that/);
    await rightNow(o, '7√3');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`forms (${vp}): factor 6x² + x − 12 with forms exact, factored (and a lesson's own form message)`, async () => {
    const o = await openTyped(vp, 'ans-fac');
    await formMsg(o, '6x^2+x-12', /^Right value; now write it as a product\.$/);
    await hinted(o, '(3x+4)(2x-3)', /Swap the signs/);
    await formMsg(o, '(6x-8)(x+1.5)', /^Right value; now give it exactly, without decimals\.$/);
    // preview: '' writes no "y =" in front of an expression in x
    await o.page.fill('.ap-ans-in', '(2x+3)(3x-4)');
    assert.doesNotMatch(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').textContent), /y/);
    await rightNow(o, '(2x+3)(3x-4)');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('keys: drop takes keys off the keypad, add puts new ones on it (before ⌫ and Check)', async () => {
  const o = await openTyped('phoneSide', 'ans-abs');
  const keys = () => o.page.evaluate(() => [...document.querySelectorAll('.ap-keys [data-key]')].map((k) => k.dataset.key));
  const k1 = await keys();
  for (const k of ['x', 'π', '±', '^']) assert.ok(!k1.includes(k), `no ${k}`);
  assert.deepEqual(k1.slice(-2), ['⌫', 'check']);
  await o.ctx.close();
  const p = await openTyped('phoneSide', 'ans-root');
  const k2 = await p.page.evaluate(() => [...document.querySelectorAll('.ap-keys [data-key]')].map((k) => k.dataset.key));
  assert.ok(!k2.includes('x'));
  assert.deepEqual(k2.slice(-3), ['|', '⌫', 'check']);
  for (const k of ['|', '7', '√', '3', ')', '|']) await tapKey(p, k);
  assert.equal(await p.page.evaluate(() => document.querySelector('.ap-ans-in').value), '|7√(3)|');
  assert.deepEqual(p.errors, []);
  await p.ctx.close();
});

test('ledger: the first judged try is recorded as the beat\'s guess: right, or tried (a parse problem is not a try)', async () => {
  const o = await openTyped('laptop125', 'ans-abs');
  await o.page.fill('.ap-ans-in', '3-');
  await o.page.focus('.ap-ans-in');
  await o.page.keyboard.press('Enter');
  await rightNow(o, '3-√5');
  assert.equal(await o.page.evaluate(() => player.guesses()['ans-abs']), 'right');
  await o.ctx.close();
  const p = await openTyped('laptop125', 'ans-abs');
  await hinted(p, '3+√5', /distance/);
  await rightNow(p, '3-√5');
  assert.equal(await p.page.evaluate(() => player.guesses()['ans-abs']), 'tried');
  await p.ctx.close();
  // a right value in the wrong form is a try, and `id` names the record
  const q = await openTyped('laptop125', 'ans-fac');
  await formMsg(q, '6x^2+x-12', /product/);
  await rightNow(q, '(3x-4)(2x+3)');
  assert.equal(await q.page.evaluate(() => player.guesses()['fac-ledger']), 'tried');
  assert.equal(await q.page.evaluate(() => player.guesses()['ans-fac']), undefined);
  await q.ctx.close();
});

test('ledger: a resize after a wrong try keeps Continue locked until the answer is right', async () => {
  const o = await openTyped('laptop125', 'ans-abs');
  await hinted(o, '3+√5', /distance/);
  await o.page.setViewportSize({ width: 1280, height: 630 });
  await o.page.waitForTimeout(800);
  assert.equal(await o.page.evaluate(() => document.body.dataset.mode), 'exploring', 'still the your turn');
  assert.equal(await locked(o.page), true);
  await rightNow(o, '3-√5');
  assert.equal(await o.page.evaluate(() => player.guesses()['ans-abs']), 'tried');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

for (const vpName of ['phoneSide', 'phoneSideMini', 'phone360']) {
  test(`layout (${vpName}), no world figure: the prompt and the lesson's line in the free area show in full; the keypad clears Back and Continue`, async () => {
    const o = await openTyped(vpName, 'ans-root');
    const vw = await o.page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
    const on = (r) => r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= vw.w + 0.5 && r.y + r.h <= vw.h + 0.5;
    const box = await rect(o.page, '.ap-ans');
    const prompt = await rect(o.page, '.ap-prompt');
    const line = await rect(o.page, '[data-fx="expr"]');
    assert.ok(on(prompt) && on(line), `on screen: prompt ${JSON.stringify(prompt)}, line ${JSON.stringify(line)}`);
    assert.ok(prompt.x >= box.x - 0.5 && prompt.y >= box.y - 0.5 && prompt.x + prompt.w <= box.x + box.w + 0.5 && prompt.y + prompt.h <= box.y + box.h + 0.5, 'the prompt is inside its block');
    assert.ok(!overlap(line, box), `the line ${JSON.stringify(line)} is clear of the block ${JSON.stringify(box)}`);
    for (const z of ['#back', '#next']) {
      const zr = await rect(o.page, z);
      for (const sel of ['.ap-keys', '.ap-ans-in', '.ap-prompt', '.ap-msg']) assert.ok(!overlap(await rect(o.page, sel), zr), `${sel} under ${z}`);
      assert.ok(!overlap(line, zr), `the line under ${z}`);
    }
    const cap = await rect(o.page, '#caption .cap');
    if (cap && cap.w) assert.ok(!overlap(line, cap), 'the line clear of the subtitle');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// ---------------------------------------------------------------- one fraction (1.4): beat "ans-frac", 2/(x + 1) + 1/(x − 3)
for (const vp of ['laptop125', 'phoneSide']) {
  test(`forms (${vp}): 2/(x + 1) + 1/(x − 3) as one fraction, with forms exact, oneFraction`, async () => {
    const o = await openTyped(vp, 'ans-frac');
    await formMsg(o, '2/(x+1)+1/(x-3)', /^Right value; now write it as one fraction, a single top over a single bottom\.$/);
    await formMsg(o, '(3x^2-14x+15)/((x+1)(x-3)^2)', /^Right value; now cancel the common factor x − 3 from the top and the bottom\.$/);
    await hinted(o, '3/(2x-2)', /adds the tops and adds the bottoms/);
    assert.equal(await colorOf(o.page, '.ap-ans .ap-mark'), 'rgb(252, 98, 85)', 'a red cross');
    await rightNow(o, '(3x-5)/(x^2-2x-3)');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// ---------------------------------------------------------------- complex answers (1.6): beat "ans-cx", (7 + i)/(1 − i) as a + bi
for (const vp of ['laptop125', 'phoneSide']) {
  test(`complex (${vp}): (7 + i)/(1 − i) as a + bi, with forms exact, aPlusBi`, async () => {
    const o = await openTyped(vp, 'ans-cx');
    await hinted(o, '7-i', /divides part by part/);
    assert.equal(await colorOf(o.page, '.ap-ans .ap-mark'), 'rgb(252, 98, 85)', 'a red cross');
    await hinted(o, '4+4i', /Check i²/);
    await hinted(o, '3-4i', /conjugate of the bottom/);
    await formMsg(o, '(6+8i)/2', /^Right value; now write it as one real part plus one imaginary part: a \+ bi\.$/);
    await formMsg(o, '3.0+4i', /^Right value; now give it exactly, without decimals\.$/);
    // x is not a letter of a complex answer; the preview has no "y =" and shows the i
    await o.page.fill('.ap-ans-in', 'x');
    assert.match(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').textContent), /This answer has no “x” in it/);
    await o.page.fill('.ap-ans-in', '3+4i');
    const prev = await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev .katex-mathml').textContent);
    assert.match(prev, /^3\+4i/);
    await rightNow(o, '3+4i');
    assert.equal(await o.page.evaluate(() => player.guesses()['ans-cx']), 'tried');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('complex: the parts in either order are right at the first try', async () => {
  const o = await openTyped('laptop125', 'ans-cx');
  await rightNow(o, '4i+3');
  assert.deepEqual(await o.page.evaluate(() => window.__t.result), { right: true, tries: 1 });
  assert.equal(await o.page.evaluate(() => player.guesses()['ans-cx']), 'right');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

for (const vpName of ['phoneSide', 'phone360']) {
  test(`complex (${vpName}): keys add i (one key, before ⌫ and Check); 3 + 4 i Check gives a check`, async () => {
    const o = await openTyped(vpName, 'ans-cx');
    const keys = await o.page.evaluate(() => [...document.querySelectorAll('.ap-keys [data-key]')].map((k) => k.dataset.key));
    assert.equal(keys.filter((k) => k === 'i').length, 1);
    assert.deepEqual(keys.slice(-3), ['i', '⌫', 'check']);
    for (const k of ['x', 'π', '√', '^']) assert.ok(!keys.includes(k), `no ${k}`);
    for (const k of ['3', '+', '4', 'i']) await tapKey(o, k);
    assert.equal(await value(o.page), '3+4i');
    await tapKey(o, 'check');
    await o.page.waitForFunction(() => window.__t.result);
    assert.match(await msg(o.page), /✓/);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('complex: on a laptop i is typed into the box; teaching mode\'s Show answer fills and judges it', async () => {
  const o = await openTyped('laptop125', 'ans-cx');
  await o.page.focus('.ap-ans-in');
  await o.page.keyboard.type('3+4i');
  assert.equal(await value(o.page), '3+4i');
  await o.page.keyboard.press('Enter');
  await o.page.waitForFunction(() => window.__t.result);
  await o.ctx.close();
  const t = await openTyped('laptop125', 'ans-cx', 'teach');
  await t.page.click('.ap-keys [data-key="show"]');
  await t.page.waitForFunction(() => window.__t.result);
  assert.equal(await value(t.page), '3+4i');
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
});

// ---------------------------------------------------------------- equations (1.10): beat "ans-eq", the line through (3, 1)
// perpendicular to 3x − 2y = 8
for (const vp of ['laptop125', 'phoneSide']) {
  test(`equation (${vp}): 2x + 3y = 9 is right; hints, the fallback, the exact message and a parse problem`, async () => {
    const o = await openTyped(vp, 'ans-eq');
    await hinted(o, 'y=2/3x-1', /opposite signs/);
    assert.equal(await colorOf(o.page, '.ap-ans .ap-mark'), 'rgb(252, 98, 85)', 'a red cross');
    await hinted(o, 'y=x', /negative reciprocal, then use the point/);
    await formMsg(o, '2x+3y=9.0', /^Right value; now give it exactly, without decimals\.$/);
    // no = sign with a y in it: the parse message in gray, not judged
    await o.page.fill('.ap-ans-in', '2x+3y');
    assert.match(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').textContent), /Type a whole equation, with an = sign/);
    assert.equal(await colorOf(o.page, '.ap-ans .ap-prev'), 'rgb(136, 136, 136)');
    assert.equal(await o.page.evaluate(() => document.querySelector('.ap-keys [data-key="check"]').disabled), true);
    await o.page.focus('.ap-ans-in');
    await o.page.keyboard.press('Enter');
    assert.equal(await msg(o.page), '', 'not judged');
    // the preview shows the whole equation, with no "y =" in front of it
    await o.page.fill('.ap-ans-in', '2x+3y=9');
    assert.match(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev .katex-mathml').textContent), /^2x\+3y=9/);
    await rightNow(o, '2x+3y=9');
    assert.equal(await o.page.evaluate(() => player.guesses()['ans-eq']), 'tried');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('equation: right at the first try in another arrangement; the ledger says right', async () => {
  const o = await openTyped('laptop125', 'ans-eq');
  await rightNow(o, 'y-1=-2/3(x-3)');
  assert.equal(await o.page.evaluate(() => player.guesses()['ans-eq']), 'right');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
  // a bare expression is read as y = it
  const p = await openTyped('laptop125', 'ans-eq');
  await rightNow(p, '-2/3x+3');
  await p.ctx.close();
});

test('equation: ± negates the right side, after the = sign', async () => {
  const o = await openTyped('phoneSide', 'ans-eq');
  await o.page.fill('.ap-ans-in', 'y=2/3x');
  await tapKey(o, '±');
  assert.equal(await value(o.page), 'y=−(2/3x)');
  await tapKey(o, '±');
  assert.equal(await value(o.page), 'y=2/3x');
  await o.ctx.close();
});

for (const vpName of ['phoneSide', 'phoneSideMini', 'phone360']) {
  test(`equation (${vpName}): keys add y and = before ⌫ and Check; y = −2/3x + 3 by the keys; the keypad on screen, clear of the zones`, async () => {
    const o = await openTyped(vpName, 'ans-eq');
    const keys = await o.page.evaluate(() => [...document.querySelectorAll('.ap-keys [data-key]')].map((k) => k.dataset.key));
    assert.deepEqual(keys.slice(-4), ['y', '=', '⌫', 'check']);
    const vw = await o.page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
    for (const sel of ['.ap-keys', '.ap-ans-in', '.ap-prompt', '.ap-msg']) {
      const r = await rect(o.page, sel);
      assert.ok(r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= vw.w + 0.5 && r.y + r.h <= vw.h + 0.5, `${sel} on screen: ${JSON.stringify(r)}`);
      for (const z of ['#back', '#next']) assert.ok(!overlap(r, await rect(o.page, z)), `${sel} under ${z}`);
    }
    const cap = await rect(o.page, '#caption .cap');
    if (cap && cap.w) assert.ok(!overlap(await rect(o.page, '.ap-keys'), cap), 'the keys clear of the subtitle');
    for (const k of ['y', '=', '−', '2', '/', '3', 'x', '+', '3']) await tapKey(o, k);
    assert.equal(await value(o.page), 'y=−2/3x+3');
    await tapKey(o, 'check');
    await o.page.waitForFunction(() => window.__t.result);
    assert.match(await msg(o.page), /✓/);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('equation: teaching mode\'s Show answer fills the box and judges it', async () => {
  const t = await openTyped('laptop125', 'ans-eq', 'teach');
  await t.page.click('.ap-keys [data-key="show"]');
  await t.page.waitForFunction(() => window.__t.result);
  assert.equal(await value(t.page), 'y=−2/3x+3');
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
});

test('AP.answer refuses a kind it does not know, and an equation answer that does not parse', async () => {
  const o = await openTyped('laptop125', 'ans-abs');
  const err = (spec) => o.page.evaluate((sp) => { try { AP.answer({ scene: scene, id: 'x' }, sp); return null; } catch (e) { return e.message; } }, spec);
  assert.match(await err({ answer: '1', kind: 'table' }), /unknown kind "table"/);
  assert.match(await err({ answer: '2x+3y', kind: 'equation' }), /does not parse/);
  assert.match(await err({ answer: '3+4i', kind: 'equation', complex: true }), /complex/);
  await o.ctx.close();
});

// ---------------------------------------------------------------- intervals (1.8, 1.11): beats "ans-iv" (x² ≥ x + 12) and
// "ans-iv3" (x³ − 2x² − x ≤ −2)
const ENDS = /^✗ Right ends; now check which ends belong: \[ or \] includes an end, \( or \) leaves it out\.$/;
for (const vp of ['laptop125', 'phoneSide', 'phone360']) {
  test(`interval (${vp}): a hint, the ends message, a parse problem, then the pieces swapped are right`, async () => {
    const o = await openTyped(vp, 'ans-iv');
    await hinted(o, '[4,∞)', /x = −5 works too/);
    assert.equal(await colorOf(o.page, '.ap-ans .ap-say'), WHITE, 'the hint is white');
    assert.equal(await colorOf(o.page, '.ap-ans .ap-mark'), 'rgb(252, 98, 85)', 'a red cross');
    const r = await tryAnswer(o, '(−∞,−3)∪(4,∞)');
    assert.equal(r.mark, '✗');
    assert.match(r.text, ENDS);
    // ∞ with a bracket: the message in gray, no mark, nothing judged
    const p = await tryAnswer(o, '[4,∞]');
    assert.equal(p.mark, null);
    assert.equal(p.text, '');
    assert.equal(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').textContent), '∞ always takes a parenthesis: write ∞) or (−∞.');
    assert.equal(await colorOf(o.page, '.ap-ans .ap-prev'), 'rgb(136, 136, 136)');
    assert.equal(await locked(o.page), true);
    // while it does not parse the preview shows what is typed; once it does, x ∈ and the set
    await o.page.fill('.ap-ans-in', '[4,');
    assert.equal(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev').textContent), '[4,');
    await o.page.fill('.ap-ans-in', '[4,∞)∪(−∞,−3]');
    assert.match(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev .katex-mathml').textContent), /^x∈\[4,\s*∞\)∪\(−∞,\s*−3\]/);
    await rightNow(o, '[4,∞)∪(−∞,−3]');
    assert.equal(await o.page.evaluate(() => player.guesses()['ans-iv']), 'tried');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('interval: right at the first try records right; teaching mode\'s Show answer fills and judges', async () => {
  const o = await openTyped('laptop125', 'ans-iv');
  await rightNow(o, '(-∞,-3]∪[4,∞)');
  assert.equal(await o.page.evaluate(() => player.guesses()['ans-iv']), 'right');
  await o.ctx.close();
  const t = await openTyped('laptop125', 'ans-iv', 'teach');
  await t.page.click('.ap-keys [data-key="show"]');
  await t.page.waitForFunction(() => window.__t.result);
  assert.equal(await value(t.page), '(−∞,−3]∪[4,∞)');
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
});

test('interval (laptop): - types −, i types ∞ (inf and infinity too), u and U type ∪; Enter judges', async () => {
  const o = await openTyped('laptop125', 'ans-iv');
  await o.page.focus('.ap-ans-in');
  await o.page.keyboard.type('(-i,-3]u[4,inf');
  assert.equal(await value(o.page), '(−∞,−3]∪[4,∞');
  await o.page.keyboard.type(')');
  await o.page.keyboard.press('Enter');
  await o.page.waitForFunction(() => window.__t.result);
  await o.ctx.close();
  const p = await openTyped('laptop125', 'ans-iv');
  await p.page.focus('.ap-ans-in');
  await p.page.keyboard.type('(-infinity,-3]U[4,infinity)');
  assert.equal(await value(p.page), '(−∞,−3]∪[4,∞)');
  assert.deepEqual(p.errors, []);
  await p.ctx.close();
});

for (const vpName of ['phoneSide', 'phoneSideMini', 'phone360']) {
  test(`interval (${vpName}): the keypad's keys, in order; the answer by the keys; every key on screen, clear of the zones and the subtitle`, async () => {
    const o = await openTyped(vpName, 'ans-iv');
    const keys = await o.page.evaluate(() => [...document.querySelectorAll('.ap-keys [data-key]')].map((k) => k.dataset.key));
    assert.deepEqual(keys, ['(', '[', ')', ']', ',', '∞', '∪', '−', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '/', '√', '⌫', 'check']);
    const vw = await o.page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
    const cap = await rect(o.page, '#caption .cap');
    const zones = [await rect(o.page, '#back'), await rect(o.page, '#next')];
    const all = await o.page.evaluate(() => [...document.querySelectorAll('.ap-keys .k')].map((k) => { const r = k.getBoundingClientRect(); return { key: k.dataset.key, x: r.x, y: r.y, w: r.width, h: r.height }; }));
    for (const r of all) {
      assert.ok(r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= vw.w + 0.5 && r.y + r.h <= vw.h + 0.5, `key ${r.key} on screen: ${JSON.stringify(r)}`);
      for (const z of zones) assert.ok(!overlap(r, z), `key ${r.key} under a zone`);
      if (cap && cap.w) assert.ok(!overlap(r, cap), `key ${r.key} under the subtitle`);
    }
    for (const k of ['(', '−', '∞', ',', '−', '3', ']', '∪', '[', '4', ',', '∞', ')']) await tapKey(o, k);
    assert.equal(await value(o.page), '(−∞,−3]∪[4,∞)');
    await tapKey(o, 'check');
    await o.page.waitForFunction(() => window.__t.result);
    assert.match(await msg(o.page), /✓/);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('interval: the √ key types √( inside an end', async () => {
  const o = await openTyped('phoneSide', 'ans-iv');
  for (const k of ['[', '√', '2', ')', ',', '3', ')']) await tapKey(o, k);
  assert.equal(await value(o.page), '[√(2),3)');
  assert.match(await o.page.evaluate(() => document.querySelector('.ap-ans .ap-prev annotation').textContent), /^x \\in \[\\sqrt\{2\},\\ 3\)$/);
  await o.ctx.close();
});

test('interval (1.11): (−∞, −1] ∪ [1, 2]; [−1, 2] gets its hint and a red cross', async () => {
  const o = await openTyped('laptop125', 'ans-iv3');
  await hinted(o, '[−1,2]', /Test x = 0/);
  assert.equal(await colorOf(o.page, '.ap-ans .ap-mark'), 'rgb(252, 98, 85)');
  const r = await tryAnswer(o, '(−∞,−1)∪(1,2)');
  assert.match(r.text, ENDS);
  await rightNow(o, '(−∞,−1]∪[1,2]');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('interval: AP.answer throws on forms, and on an answer or a hint that does not parse', async () => {
  const o = await openTyped('laptop125', 'ans-abs');
  const err = (spec) => o.page.evaluate((sp) => { try { AP.answer({ scene: scene, id: 'x' }, sp); return null; } catch (e) { return e.message; } }, spec);
  assert.match(await err({ kind: 'interval', answer: '[1,2]', form: ['exact'] }), /form/);
  assert.match(await err({ kind: 'interval', answer: '[1,∞]' }), /does not parse/);
  assert.match(await err({ kind: 'interval', answer: '[1,2]', hints: [['(1,', 'x']] }), /does not parse/);
  await o.ctx.close();
});
