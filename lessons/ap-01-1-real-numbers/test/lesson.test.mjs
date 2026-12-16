// "Real Numbers" in the browser, on a laptop (1093 x 530, mouse) and a phone held sideways (844 x 390, touch): the beats and
// their guides, the held guess and its judging, the explore, the typed your turn, and the reveals' geometry.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS } from '../../shared/test/helpers.mjs';
import { textClear } from './text-clear.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ap011l-')), 'ap-01-1-real-numbers'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const BEATS = 32;
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q = '?mode=learn') {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const caption = (page) => page.evaluate(() => document.getElementById('caption').textContent.replace(/[\s​⁠]+/g, ' ').trim());
async function at(vp, id, q) {
  const o = await open(vp, q);
  await goTo(o.page, await idx(o.page, id));
  await settle(o.page);
  return o;
}
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
// the screen center of the first visible element matching sel
const centerOf = (page, sel) => page.evaluate((s) => {
  const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length && +(x.getAttribute('opacity') ?? 1) > 0);
  if (!e) return null;
  const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2];
}, sel);
const marks = (page) => page.evaluate(() => {
  const on = (c) => [...document.querySelectorAll('svg *')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && getComputedStyle(e).opacity !== '0' && +(e.getAttribute('opacity') ?? 1) > 0).length;
  return { right: on('#83c167'), wrong: on('#fc6255') };
});

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP);
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats[0].id, 'quote');
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `two beats are called ${b.id}`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d|colour|centre|grey/i);
  }
  assert.deepEqual(beats.map((b) => b.id), ['quote', 'highs', 'diffs', 'close-guess', 'counting', 'rationals', 'decimals', 'repeat-guess',
    'line-up', 'subtract', 'diagonal', 'which-irr', 'real-numbers', 'garden', 'garden-guess', 'distribute', 'stretch', 'negatives',
    'order-guess', 'intervals', 'smallest-guess', 'zoom', 'both-guess', 'union', 'abs', 'abs-inside', 'distance', 'your-turn',
    'your-turn-why', 'resolve', 'takeaway', 'teaser']);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Real Numbers');
  assert.equal(await page.title(), 'Real Numbers');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['thu', true], ['wed', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'close-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked Thursday: right/ : /^You picked Wednesday/);
    assert.equal(await page.evaluate(() => document.querySelectorAll('[data-gap]').length), 7, 'seven gaps');
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('[data-gap]')].map((e) => e.textContent.replace(/\s+/g, ''))), ['4', '7', '8', '1', '5', '7', '9']);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "stretch" keeps Continue locked until three different lengths; both areas always agree`, async () => {
    const { ctx, page, errors } = await at(vp, 'stretch');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    assert.match(await text(), /lengths: 0 of 3/);
    const rows = async () => page.evaluate(() => [...document.querySelectorAll('[data-readout-row], .lbl')].map((e) => e.textContent.replace(/[\s,]+/g, '')).join(' '));
    for (const [k, [a, b]] of [[[33, 6], [29, 6]], [[29, 6], [29, 6]], [[29, 6], [40, 6]], [[40, 6], [35, 6]]].entries()) {
      await dragWorld(page, a, b);
      const x = b[0] - 25, A = String(12 * (25 + x));
      const r = await rows();
      assert.ok(r.split(A).length - 1 >= 2, `x = ${x}: both rows read ${A} (${r.slice(0, 300)})`);
      assert.equal(await nextLocked(page), k < 3, `after drag ${k + 1}`);
    }
    assert.match(await text(), /lengths: 3 of 3/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; √5 − 3 gets a cross and its hint; 3 − √5 opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  assert.equal(await nextLocked(page), true);
  await page.click('.ap-ans-in');
  await page.keyboard.type('sqrt(5)-3');
  await page.keyboard.press('Enter');
  assert.equal(await nextLocked(page), true);
  assert.match(await page.evaluate(() => document.querySelector('.ap-msg').textContent), /✗[\s\S]*negative/);
  await page.fill('.ap-ans-in', '');
  await page.keyboard.type('3-sqrt(5)');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await page.evaluate(() => document.querySelector('.ap-msg').textContent), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: 3 − √ 5 ) and Check', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['3', '−', '√', '5', ')', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  for (const k of ['x', 'π', '±', '^']) assert.equal(await page.evaluate((s) => !!document.querySelector(`.ap-keys [data-key="${s}"]`), k), false, `no ${k} key`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after the two-line hint keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(VIEWPORTS.phone360, 'your-turn');
  for (const k of ['√', '5', ')', '−', '3', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
  await o.page.waitForTimeout(150);
  const r = await o.page.evaluate(() => {
    const b = document.querySelector('#caption .cap').getBoundingClientRect();
    return { vh: innerHeight, band: { top: b.top, bottom: b.bottom }, keys: [...document.querySelectorAll('.ap-keys .k')].map((k) => { const q = k.getBoundingClientRect(); return { key: k.dataset.key, top: q.top, bottom: q.bottom }; }) };
  });
  for (const k of r.keys) {
    assert.ok(k.top >= 0 && k.bottom <= r.vh + 0.5, `key ${k.key} off screen`);
    assert.ok(k.bottom <= r.band.top + 0.5 || k.top >= r.band.bottom, `key ${k.key} under the subtitle`);
  }
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "diagonal" lands the blue point on √2, within half a pixel; "subtract" ends at x = 47/22 in blue`, async () => {
    const { ctx, page, errors } = await at(vp, 'diagonal');
    const p = await centerOf(page, '[data-ap="pt"][data-id="s2"]');
    const want = await page.evaluate(() => window.scene.cam.toScreen([Math.SQRT2, 0]));
    assert.ok(p && Math.hypot(p[0] - want[0], p[1] - want[1]) <= 0.5, `√2 at ${p}, want ${want}`);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-ap="pt"][data-id="s2"]')).fill), 'rgb(88, 196, 221)');
    await goTo(page, await idx(page, 'subtract')); await settle(page);
    const blue = await page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && /47/.test(e.textContent) && /22/.test(e.textContent))
      .some((e) => [...e.querySelectorAll('*')].some((c) => /rgb\(88, 196, 221\)/.test(getComputedStyle(c).color))));
    assert.ok(blue, 'x = 47/22 in blue');
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`${name}: "zoom" keeps 0 hollow at the deepest zoom and numbers the line in thousandths`, async () => {
    const { ctx, page, errors } = await at(vp, 'zoom');
    const r = await page.evaluate(() => {
      const end = document.querySelector('[data-ap="iv-end"][data-end="0"]');
      const nums = [...document.querySelectorAll('[data-ap="line-num"]')].filter((t) => t.style.display !== 'none').map((t) => t.textContent);
      return { fill: end.getAttribute('fill') || getComputedStyle(end).fill, nums, op: +(end.getAttribute('opacity') ?? 1) };
    });
    assert.match(r.fill, /#000000|rgb\(0, 0, 0\)/);
    assert.ok(r.op > 0);
    assert.ok(r.nums.includes('0.001'), r.nums.join(' '));
    const z = await centerOf(page, '[data-ap="iv-end"][data-end="0"]');
    const want = await page.evaluate(() => window.scene.cam.toScreen([0, 0]));
    assert.ok(Math.abs(z[0] - want[0]) <= 0.5, `0's hollow dot at x ${z[0]}, want ${want[0]}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`${name}: "union" ends as one blue bar (−1, 6]: hollow at −1, solid at 6`, async () => {
    const { ctx, page, errors } = await at(vp, 'union');
    const r = await page.evaluate(() => ['0', '1'].map((k) => {
      const e = document.querySelector(`[data-ap="iv-end"][data-iv="U"][data-end="${k}"]`), b = e.getBoundingClientRect();
      return { x: b.x + b.width / 2, fill: (e.getAttribute('fill') || '').toLowerCase() };
    }));
    const want = await page.evaluate(() => [window.scene.cam.toScreen([-1, 0])[0], window.scene.cam.toScreen([6, 0])[0]]);
    assert.ok(Math.abs(r[0].x - want[0]) <= 0.5 && Math.abs(r[1].x - want[1]) <= 0.5, JSON.stringify(r));
    assert.equal(r[0].fill, '#000000');
    assert.equal(r[1].fill, '#58c4dd');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// ---------------------------------------------------------------- after the review
// every visible label's text, spaces dropped (KaTeX writes |a| as ∣a∣, √ as a drawing with no text)
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// visible marks of a kind ([data-ap="arrow"], [data-ap="cancel"], …)
const visible = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && +(e.getAttribute('opacity') ?? 1) > 0 && getComputedStyle(e).opacity !== '0').length, sel);
const PHONE = VIEWPORTS.phone360;

test('laptop: the garden\'s new strip has no label until the guess is in, then reads 12x', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'garden');
  const strip = () => page.evaluate(() => { const e = document.querySelector('[data-ap="area-label"][data-tile="1,0"]'); return e && getComputedStyle(e).opacity !== '0' ? e.textContent.replace(/[\s​⁠]+/g, '') : ''; });
  assert.equal(await strip(), '', 'garden: the strip is unlabeled');
  assert.ok(!(await labels(page)).includes('12x'), 'garden: no 12x anywhere');
  await goTo(page, await idx(page, 'garden-guess')); await settle(page);
  assert.equal(await strip(), '', 'garden-guess: unlabeled while the boxes wait');
  await page.locator('[data-opt="w1"]').first().click();
  await finishGuess(page);
  assert.equal(await strip(), '12x', 'garden-guess: 12x after the pick');
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const [name, vp] of [['laptop', LAPTOP], ['phone upright', PHONE], ['phone sideways', SIDE]]) {
  test(`${name}: worked chains stay whole on screen, with their arcs, arrows and braces`, async () => {
    const o = await open(vp);
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); return labels(o.page); };
    const has = (L, t, what) => assert.ok(L.includes(t), `${what}: no "${t}" in ${L.join(' | ')}`);
    let L = await end('decimals');
    // (KaTeX writes a fraction's denominator first)
    has(L, '32=0.666666…=0.6', 'decimals'); has(L, '79=1.285714285714…=1.285714', 'decimals');
    L = await end('subtract');
    assert.ok(L.some((t) => /^990x=2115,x=(2115990|9902115)=(4722|2247)$/.test(t)), `subtract: ${L.join(' | ')}`);
    assert.equal(await visible(o.page, '[data-ap="cancel"]'), 2, 'subtract: both tails stay crossed out');
    L = await end('distribute');
    has(L, '12(25+x)', 'distribute'); has(L, '=12⋅25+12x', 'distribute'); has(L, '=300+12x', 'distribute');
    assert.equal(await visible(o.page, '[data-ap="arrow"]'), 2, 'distribute: the two pink arcs stay');
    L = await end('negatives');
    has(L, '−(x−y+4)=−x+y−4', 'negatives'); has(L, '−(a−b)=−a+b=b−a', 'negatives');
    assert.equal(await visible(o.page, '[data-ap="arrow"]'), 3, 'negatives: the three pink arcs stay');
    L = await end('abs-inside');
    has(L, '∣π−4∣=−(π−4)=4−π', 'abs-inside'); has(L, 'π−4<0', 'abs-inside (the gray arrow\'s note)'); has(L, '4−π', 'abs-inside (the gold brace)');
    assert.equal(await visible(o.page, '[data-ap="brace"][data-id="g"]'), 1, 'abs-inside: the gold brace');
    L = await end('distance');
    has(L, '∣3−(−6)∣=∣9∣=9', 'distance'); has(L, '∣−6−3∣=∣−9∣=9', 'distance');
    L = await end('your-turn-why');
    has(L, '∣5−3∣=−(5−3)=3−5', 'your-turn-why'); has(L, '5−3<0', 'your-turn-why (the gray arrow\'s note)'); has(L, '3−5', 'your-turn-why (the gold brace)');
    assert.equal(await visible(o.page, '[data-ap="brace"][data-id="g"]'), 1, 'your-turn-why: the gold brace');
    // the gray arrow named in the teach line: a gray path in the world, drawn
    assert.ok(await o.page.evaluate(() => [...document.querySelectorAll('svg path')].some((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#888888' && +(p.getAttribute('opacity') ?? 1) > 0 && getComputedStyle(p).opacity !== '0' && p.getBoundingClientRect().width > 10)), 'your-turn-why: the gray arrow stays');
    // every equation line reads at a fair size (none shrunk to fit far below its column's size)
    const small = await o.page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && /=/.test(e.textContent)).map((e) => [e.textContent.replace(/\s+/g, ''), parseFloat(getComputedStyle(e).fontSize)]).filter(([, f]) => f < 15));
    assert.deepEqual(small, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`${name}: (0, 1) is named; the deepest zoom numbers its line with room between, none cut by the edges`, async () => {
    const o = await at(vp, 'smallest-guess');
    assert.ok((await labels(o.page)).includes('(0,1)'), 'smallest-guess: (0, 1)');
    await goTo(o.page, await idx(o.page, 'zoom')); await settle(o.page);
    assert.ok((await labels(o.page)).includes('(0,1)'), 'zoom: (0, 1)');
    const nums = await o.page.evaluate(() => [...document.querySelectorAll('[data-ap="line-num"]')].filter((t) => t.style.display !== 'none' && t.getClientRects().length && +(t.getAttribute('opacity') ?? 1) > 0 && t.textContent.trim())
      .map((t) => { const r = t.getBoundingClientRect(); return { t: t.textContent, l: r.left, r: r.right }; }).sort((a, b) => a.l - b.l));
    const W = await o.page.evaluate(() => innerWidth);
    assert.ok(nums.length >= 3, JSON.stringify(nums));
    assert.ok(nums.some((n) => n.t === '0.001') && nums.some((n) => n.t === '0'), JSON.stringify(nums.map((n) => n.t)));
    for (const n of nums) assert.ok(n.l >= 0 && n.r <= W, `${n.t} runs off the stage (${n.l.toFixed(0)}–${n.r.toFixed(0)} of ${W})`);
    for (let k = 1; k < nums.length; k++) assert.ok(nums[k].l - nums[k - 1].r >= 20, `${nums[k - 1].t} and ${nums[k].t} are ${(nums[k].l - nums[k - 1].r).toFixed(0)} px apart`);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('phone upright: boxes that hold only a formula are drawn large', async () => {
  const { ctx, page, errors } = await at(PHONE, 'garden-guess');
  const size = await page.evaluate(() => { const e = [...document.querySelectorAll('.lbl')].find((x) => x.textContent.replace(/\s+/g, '') === '300+12x'); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; });
  assert.ok(size >= 19, `the box 300 + 12x is ${size} px`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// an upright phone, both modes (teaching mode's type is a quarter larger): after every beat settles, no text of a label or box
// sits under the Back or Continue zone (measured by the glyphs' own text boxes, as the layout survey does). A card's name and
// text (CH10.card, z 45) are left out: the card's frame sits between the zones, and its text running past the frame is the
// kit's to fix
const underZones = (page) => page.evaluate(() => {
  const out = [];
  const op = (el) => { let o = 1; for (let e = el; e && e.id !== 'labels'; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
  const zones = ['back', 'next'].map((s) => document.getElementById(s)).filter((e) => e && e.getClientRects().length).map((e) => [e.id, e.getBoundingClientRect()]);
  const card = new Set(window.scene.mobs.filter((m) => m.z === 45 && m.el).map((m) => m.el));
  for (const el of document.querySelectorAll('#labels .lbl')) {
    if (op(el) < 0.15 || card.has(el)) continue;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) for (const [z, b] of zones) {
        const w = Math.min(q.right, b.right) - Math.max(q.left, b.left), h = Math.min(q.bottom, b.bottom) - Math.max(q.top, b.top);
        if (w > 0.5 && h > 0.5) out.push(`"${el.textContent.replace(/[​⁡\s]+/g, '')}" under #${z}`);
      }
    }
  }
  return [...new Set(out)];
});
for (const [vpName, mode] of [['phone', 'learn'], ['phone', 'teach'], ['phone360', 'learn'], ['phone360', 'teach']]) {
  test(`${vpName} upright (${mode}): no text under the Back or Continue zone at the end of any beat`, async () => {
    const o = await open(VIEWPORTS[vpName], `?mode=${mode}`);
    const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    const all = [];
    for (let i = 1; i < ids.length; i++) {
      await goTo(o.page, i);
      await settle(o.page);
      await o.page.waitForTimeout(300);
      all.push(...(await underZones(o.page)).map((x) => `${ids[i]}: ${x}`));
    }
    assert.deepEqual(all, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// an upright phone, both modes: after every beat settles, no text overlaps other text or sits under 2 px from it, no line or
// curve runs through text, and no box crowds text (the text-clearance probe). Allowed: the cancel and strike marks, which
// cross their terms on purpose, and a card's text running past the card's frame, which is the kit's to fix
const CLEAR_ALLOW = [/ x ap=cancel$/, / x ap=strike$/];
const cardNames = (page) => page.evaluate(() => window.scene.mobs.filter((m) => m.z === 45 && m.el).map((m) => {
  const t = m.el.textContent.replace(/[\u200b\u2061\s]+/g, ''); return t.length > 28 ? t.slice(0, 27) + '\u2026' : t;
}));
const clearOf = async (page) => {
  const cards = await cardNames(page);
  return (await textClear(page, { allow: CLEAR_ALLOW })).filter((h) => !cards.some((c) => h.startsWith(`"${c}" past [box]`)));
};
for (const [vpName, mode] of [['phone', 'learn'], ['phone', 'teach'], ['phone360', 'learn'], ['phone360', 'teach']]) {
  test(`${vpName} upright (${mode}): no text crowded by other text, a line or a box at the end of any beat`, async () => {
    const o = await open(VIEWPORTS[vpName], `?mode=${mode}`);
    const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    const all = [];
    for (let i = 1; i < ids.length; i++) {
      await goTo(o.page, i);
      await settle(o.page);
      await o.page.waitForTimeout(300);
      all.push(...(await clearOf(o.page)).map((x) => `${ids[i]}: ${x}`));
    }
    assert.deepEqual(all, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}
