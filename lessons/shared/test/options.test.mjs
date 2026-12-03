import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, buildWidgets, BEAT, open, inside } from './widget-helpers.mjs';

let browser;
before(async () => { buildWidgets(); browser = await chromium.launch(); });
after(async () => { await browser.close(); });

test('options: look, roles, a mouse pick, the keyboard, lock and reveal (laptop)', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.opts });
  const ids = await h.ev(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.getAttribute('data-opt')));
  assert.deepEqual(ids, ['a', 'b', 'c']);
  for (const id of ids) {
    const at = await h.ev((i) => { const e = document.querySelector(`[data-opt="${i}"]`); return [e.getAttribute('role'), e.getAttribute('tabindex'), e.getAttribute('aria-label'), e.getAttribute('aria-pressed'), e.getAttribute('stroke'), e.getAttribute('stroke-width')]; }, id);
    assert.deepEqual(at.slice(0, 2), ['button', '0']); assert.ok(at[2].length > 3);
    assert.equal(at[4], '#888888'); assert.equal(at[5], '1.5');
  }
  assert.equal(await h.locked(), true, 'Continue locked before a pick');
  // row on a wide stage, all inside the viewport, none overlapping the subtitle band
  const boxes = await Promise.all(ids.map((i) => h.box(`[data-opt="${i}"]`)));
  assert.ok(boxes.every((b) => Math.abs(b.y - boxes[0].y) < 1), 'one row');
  assert.ok(boxes.every((b) => inside(b, h.vp)));
  const cap = await h.box('#caption');
  assert.ok(boxes[0].y + boxes[0].height <= cap.y + 1, 'above the subtitle band');
  await h.tap('[data-opt="b"]');
  assert.equal(await h.ev(() => __t.w.draft), 'b');
  assert.equal(await h.ev(() => document.querySelector('[data-opt="b"]').getAttribute('stroke')), '#ffff00');
  assert.equal(await h.ev(() => document.querySelector('[data-opt="b"]').getAttribute('stroke-width')), '2.5');
  assert.equal(await h.ev(() => document.querySelector('[data-opt="b"]').getAttribute('aria-pressed')), 'true');
  assert.equal(await h.ev(() => document.querySelector('[data-opt="a"]').getAttribute('aria-pressed')), 'false');
  assert.equal(await h.ev(() => document.querySelector('[data-opt="a"]').getAttribute('stroke-width')), '1.5', 'earlier pick goes back to the idle width');
  assert.equal(await h.locked(), false);
  // keyboard: focus and Enter / Space
  await h.ev(() => document.querySelector('[data-opt="c"]').focus());
  await h.page.keyboard.press('Enter');
  assert.equal(await h.ev(() => __t.w.draft), 'c');
  await h.ev(() => document.querySelector('[data-opt="a"]').focus());
  await h.page.keyboard.press(' ');
  assert.equal(await h.ev(() => __t.w.draft), 'a');
  assert.equal(await h.ev(() => __t.w.judge()), undefined, 'no verdict before the reveal');
  const events = await h.ev(() => { const got = []; __t.w.on((v) => got.push(v)); __t.w.setDraft('b'); return got; });
  assert.deepEqual(events, ['b']);
  await h.tap('[data-opt="c"]');
  await h.next();
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  assert.equal(await h.ev(() => __t.w.judge()), 'wrong');
  assert.equal(await h.ev(() => document.querySelector('[data-opt="c"]').getAttribute('tabindex')), '-1', 'lock');
  assert.equal(await h.ev(() => document.querySelector('[data-opt="c"]').style.cursor), '');
  assert.ok((await h.strokeCount('#58c4dd')) >= 1, 'the right box has a blue frame');
  assert.equal(await h.strokeCount('#fc6255'), 0, 'no cross without markWrong');
  assert.equal(await h.strokeCount('#83c167'), 0, 'no check mark for a wrong pick');
  // the revealed state survives a resize rebuild
  await h.page.setViewportSize({ width: 1280, height: 630 });
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done' && player.rebuilds > 0, null, { timeout: 8000 });
  assert.equal(await h.ev(() => document.querySelector('[data-opt="c"]').getAttribute('stroke')), '#ffff00');
  assert.ok((await h.strokeCount('#58c4dd')) >= 1);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('options: a right pick gets a check mark; wrong gets a cross only with markWrong', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.opts });
  await h.tap('[data-opt="a"]');
  await h.next();
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  assert.equal(await h.ev(() => __t.w.judge()), 'right');
  assert.ok((await h.strokeCount('#83c167')) >= 1, 'a check mark');
  await h.ctx.close();
  const g = await open(browser, 'laptop125', { beat: BEAT.optsWrong });
  const rect = await g.ev(() => __t.w.rect('x'));
  assert.ok(rect.w > 50 && rect.y < 120, 'place top: the boxes sit under the direction line');
  await g.tap('[data-opt="x"]');
  await g.next();
  await g.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  assert.equal(await g.ev(() => __t.w.judge()), 'wrong');
  assert.ok((await g.strokeCount('#fc6255')) >= 1, 'a cross with markWrong');
  assert.ok(await g.ev(() => __t.w.inset().top > 30));
  await g.ctx.close();
});

test('options: stack in a column on a phone and take real taps; teaching mode is larger', async () => {
  for (const name of ['phone', 'phone360']) {
    const h = await open(browser, name, { beat: BEAT.opts });
    const boxes = await Promise.all(['a', 'b', 'c'].map((i) => h.box(`[data-opt="${i}"]`)));
    assert.ok(boxes[1].y > boxes[0].y + boxes[0].height - 1, 'a column');
    assert.ok(boxes.every((b) => inside(b, h.vp)), 'inside the screen');
    assert.ok(boxes.every((b) => b.x >= 48 && b.x + b.width <= h.vp.width - 48), 'clear of the edge zones');
    const cap = await h.box('#caption');
    assert.ok(boxes[2].y + boxes[2].height <= cap.y + 1);
    await h.tap('[data-opt="c"]');
    assert.equal(await h.ev(() => __t.w.draft), 'c');
    assert.equal(await h.locked(), false);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  }
  const l = await open(browser, 'laptop125', { beat: BEAT.opts });
  const t = await open(browser, 'laptop125', { beat: BEAT.opts, mode: 'teach' });
  const hl = (await l.box('[data-opt="a"]')).height, ht = (await t.box('[data-opt="a"]')).height;
  assert.ok(ht > hl * 1.15, `teaching mode scales the boxes (${hl} -> ${ht})`);
  await l.ctx.close(); await t.ctx.close();
});

const KEY = { c1: 'true', c2: 'true', c3: 'false', c4: 'unsure' };

test('sorter: deal, tap a bin, drag onto a bin, take back, complete, reveal (laptop, mouse)', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.sort });
  const dealt = () => h.ev(() => document.querySelector('[data-card]').getAttribute('data-card'));
  assert.equal(await dealt(), 'c1');
  const bins = await h.ev(() => [...document.querySelectorAll('[data-bin]')].map((e) => e.getAttribute('data-bin')));
  assert.deepEqual(bins, ['true', 'false', 'unsure']);
  for (const b of bins) assert.equal(await h.ev((i) => document.querySelector(`[data-bin="${i}"]`).getAttribute('role'), b), 'button');
  const cardB = await h.box('[data-card]'), binB = await h.box('[data-bin="true"]'), cap = await h.box('#caption');
  assert.ok(cardB.y + cardB.height <= binB.y, 'the card is dealt above the bins');
  assert.ok(binB.y + binB.height <= cap.y + 1, 'the bins sit above the subtitle band');
  const events = await h.ev(() => { window.__ev = []; __t.w.on((m) => __ev.push(JSON.stringify(m))); });
  assert.equal(await h.locked(), true);
  // 1: a tap on a bin
  await h.tap('[data-bin="true"]');
  assert.equal(await dealt(), 'c2');
  assert.equal(await h.ev(() => __t.w.placed()), 1);
  assert.equal(await h.ev(() => document.querySelector('[data-tag="c1"]').getAttribute('role')), 'button');
  // 2: a real drag of the dealt card onto a bin
  await h.dragSel('[data-card]', '[data-bin="false"]');
  assert.equal(await dealt(), 'c3');
  assert.equal(await h.ev(() => __t.w.draft), undefined);
  // a drag released over nothing leaves the card where it was
  await h.drag(await h.center('[data-card]'), [h.vp.width / 2, 40]);
  assert.equal(await dealt(), 'c3');
  assert.equal(await h.ev(() => __t.w.placed()), 2);
  // take back c1: dealt again next
  await h.tap('[data-tag="c1"]');
  assert.equal(await dealt(), 'c1');
  assert.equal(await h.ev(() => __t.w.placed()), 1);
  await h.tap('[data-bin="true"]');
  assert.equal(await dealt(), 'c3');
  await h.tap('[data-bin="false"]');
  assert.equal(await h.locked(), true, 'one card left');
  await h.tap('[data-bin="unsure"]');
  assert.deepEqual(await h.ev(() => __t.w.draft), { c1: 'true', c2: 'false', c3: 'false', c4: 'unsure' });
  assert.equal(await h.locked(), false);
  assert.equal(await h.ev(() => document.querySelector('[data-card]').getAttribute('opacity')), '0', 'no card left to deal');
  const partials = await h.ev(() => __ev.map((s) => Object.keys(JSON.parse(s)).length));
  assert.ok(partials.includes(1) && partials.includes(4));
  assert.deepEqual(await h.ev((k) => __t.w.score(k), KEY), { right: 3, total: 4, wrong: ['c2'] });
  await h.next();
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 12000 });
  assert.ok((await h.page.evaluate(() => document.body.innerText)).includes('3 of 4 match'));
  assert.ok((await h.strokeCount('#83c167')) >= 3, 'check marks on the right tags');
  assert.ok((await h.strokeCount('#fc6255')) >= 1, 'a cross on the wrong tag (markWrong)');
  // a blue copy of the wrong card is written into the right bin
  const blue = await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.style.color === 'rgb(88, 196, 221)').map((l) => l.textContent));
  assert.deepEqual(blue, ['bit forty people']);
  assert.equal(await h.ev(() => document.querySelector('[data-tag="c1"]').getAttribute('tabindex')), '-1');
  // rebuild keeps everything
  await h.page.setViewportSize({ width: 1280, height: 630 });
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done' && player.rebuilds > 0, null, { timeout: 8000 });
  assert.equal(await h.ev(() => document.querySelectorAll('[data-tag]').length), 4);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('sorter: real taps on phones; every placed tag inside its bin', async () => {
  for (const name of ['phone', 'phone360']) {
    const h = await open(browser, name, { beat: BEAT.sort });
    const place = { c1: 'true', c2: 'true', c3: 'false', c4: 'unsure' };
    for (const id of ['c1', 'c2', 'c3', 'c4']) {
      assert.equal(await h.ev(() => document.querySelector('[data-card]').getAttribute('data-card')), id);
      const card = await h.box('[data-card]');
      assert.ok(card.x >= 48 - 1 && card.x + card.width <= h.vp.width - 48 + 1, 'card clear of the zones');
      await h.tap(`[data-bin="${place[id]}"]`);
    }
    assert.deepEqual(await h.ev(() => __t.w.draft), place);
    for (const id of Object.keys(place)) {
      const t = await h.box(`[data-tag="${id}"]`), b = await h.box(`[data-bin="${place[id]}"]`);
      assert.ok(t.x >= b.x - 1 && t.x + t.width <= b.x + b.width + 1 && t.y >= b.y - 1 && t.y + t.height <= b.y + b.height + 1, `${id} tag inside its bin on ${name}`);
    }
    const cap = await h.box('#caption');
    const b0 = await h.box('[data-bin="true"]');
    assert.ok(b0.y + b0.height <= cap.y + 1 && b0.y > 0, 'bins fit between the top and the subtitle');
    await h.tap('[data-tag="c4"]');
    assert.equal(await h.ev(() => __t.w.draft), undefined);
    assert.equal(await h.locked(), true);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  }
});

test('sorter: Euler bins are the diagram regions; tags sit at the anchors and stack downward', async () => {
  const h = await open(browser, 'laptop125', { beat: BEAT.sortEuler });
  const regions = await h.ev(() => [...document.querySelectorAll('[data-region]')].map((e) => e.getAttribute('data-region')).sort());
  assert.deepEqual(regions, ['out', 'oz', 'us']);
  assert.equal(await h.ev(() => document.querySelectorAll('[data-bin]').length), 0, 'no box bins');
  const dealt = () => h.ev(() => document.querySelector('[data-card]').getAttribute('data-card'));
  assert.equal(await dealt(), 'p1');
  await h.tap('[data-region-anchor="oz"]');      // a tap on the inner circle's anchor
  await h.tap('[data-region-anchor="us"]');      // the ring
  const a = await h.box('[data-region-anchor="oz"]');
  const t1 = await h.box('[data-tag="p1"]'), t2 = await h.box('[data-tag="p2"]');
  const rowH = 16 * 1.25 * 1.5;
  assert.ok(Math.abs(t1.x + t1.width / 2 - (a.x + a.width / 2)) < 3 && Math.abs(t1.y + t1.height / 2 - (a.y + a.height / 2) - rowH) < 12, 'the first tag sits one row below the anchor');
  assert.equal(await h.ev(() => __t.w.draft), undefined);
  // drag the last card onto the "outside" region
  await h.dragSel('[data-card]', '[data-region-anchor="out"]');
  assert.deepEqual(await h.ev(() => __t.w.draft), { p1: 'oz', p2: 'us', p3: 'out' });
  assert.ok(t2.y > 0);
  // a second tag in one region stacks below the first
  await h.tap('[data-tag="p2"]');
  await h.dragSel('[data-card]', '[data-region-anchor="oz"]'); // dropped on top of the first tag: still the region
  const s1 = await h.box('[data-tag="p1"]'), s2 = await h.box('[data-tag="p2"]');
  assert.ok(s2.y > s1.y + 8 && Math.abs(s2.x - s1.x) < s1.width, 'stacked downward');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
