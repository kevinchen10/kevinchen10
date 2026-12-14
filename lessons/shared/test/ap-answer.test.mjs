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
