import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal, dragWorld, PAIR_DRAGS, CROSS_DRAGS } from './util.mjs';

const GUESS = ['claim', 'equal-pair', 'why', 'converse', 'algebra', 'your-turn', 'two-r'];
const EXPLORE = ['pair-sum', 'cross'];
const BOOK = /jacobs|harold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∘/g, '°').replace(/⋅/g, '·'); // KaTeX writes the degree sign as a ring
const IDS = ['quote', 'page', 'claim', 'pair-sum', 'equal-pair', 'cross', 'why', 'confess', 'converse', 'algebra', 'your-turn', 'two-r', 'resolve', 'teaser'];
const waitDone = (page) => page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
const press = (page) => page.evaluate(() => document.getElementById('next').click());

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 13 designed beats');
  for (const b of beats) {
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Linear Pairs and Vertical Angles');
  assert.equal(await page.title(), 'Linear Pairs and Vertical Angles');
  await ctx.close();
});

test('the lesson opens with the quote of Proclus', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.beats[0].id), 'quote');
  await settle(page);
  await page.waitForTimeout(500);
  const seen = await stageText(page);
  assert.match(seen, /vertical and opposite angles are equal/);
  assert.match(seen, /Proclus/);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every beat shows a one-line direction', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const cap = await page.evaluate(() => document.getElementById('caption').textContent.trim());
    assert.equal(cap, '', `beat ${i} shows subtitle text in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0, `beat ${i} has no direction`);
    assert.ok((await directionLines(page)) <= 1, `beat ${i} direction wraps at 1093 px`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after the reveal (right, wrong and other picks)', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines before: ${await text(page, '#caption')}`);
      if (m !== 'asking') continue;
      for (const kind of ['right', 'wrong', 'other']) {
        if (!ACT[id][kind]) continue;
        if (kind !== 'right') { await goTo(page, i); await settle(page); }
        await ACT[id][kind](page);
        await press(page);
        await waitDone(page);
        await page.waitForTimeout(150);
        assert.ok((await captionLines(page)) <= limit, `${id} (${kind}) at ${vp.width}: ${await captionLines(page)} lines after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the explore beats: captions fit after each of the three places, at both sizes', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, steps] of [['pair-sum', PAIR_DRAGS], ['cross', CROSS_DRAGS]]) {
      await goTo(page, await idx(page, id));
      await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 40000 });
      for (let k = 0; k < 3; k++) {
        await dragWorld(page, steps[k][0], steps[k][1]);
        assert.ok((await captionLines(page)) <= limit, `${id} place ${k + 1} at ${vp.width}: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('no visible text names the book, its author, or an exercise number', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const seen = await page.evaluate(() => document.body.innerText + ' ' + document.title + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' '));
    assert.doesNotMatch(seen, BOOK, `beat ${i} shows a name or an exercise number`);
  }
  await ctx.close();
});

test('every guess beat keeps Continue locked until the learner acts', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const id of GUESS) {
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 40000 });
    assert.equal(await nextLocked(page), true, `${id} is open before a guess`);
    await press(page);
    assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking', `${id} moved on without a guess`);
    await ACT[id].right(page);
    assert.equal(await nextLocked(page), false, `${id} is still locked after a guess`);
  }
  await ctx.close();
});

test('the explore beats keep Continue locked until the third place, counting each place', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [id, steps] of [['pair-sum', PAIR_DRAGS], ['cross', CROSS_DRAGS]]) {
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 40000 });
    assert.equal(await nextLocked(page), true, `${id} is open before any drag`);
    assert.match(await stageText(page), /places 0 of 3/);
    for (let k = 0; k < 3; k++) {
      await dragWorld(page, steps[k][0], steps[k][1]);
      assert.match(await stageText(page), new RegExp(`places ${k + 1} of 3`), `${id} counter after place ${k + 1}`);
      assert.equal(await nextLocked(page), k < 2, `${id} lock after place ${k + 1}`);
    }
  }
  await ctx.close();
});

test('learn captions stay within 135 characters and teach directions within 55', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn || '', teach: b.guide.teach })));
  const plain = (t) => t.replace(/\*/g, '');
  for (const b of g) {
    assert.ok(plain(b.learn).length <= 135, `${b.id} learn is ${plain(b.learn).length} characters`);
    assert.ok(b.teach.length <= 55, `${b.id} teach is ${b.teach.length} characters`);
  }
  await ctx.close();
});

test('the page: the figure letters and the Chinese words are on screen, the page opens the lesson', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'page'));
  await settle(page);
  await page.waitForTimeout(800);
  const seen = await stageText(page);
  for (const s of ['对顶角相等', '已知', '求证', '证明', '同理', '∠AOD']) assert.ok(seen.includes(s), `lacks ${s}`);
  await ctx.close();
});

test('pair-sum: three drags give 135 + 45, 80 + 100 and 30 + 150, each adding to 180, then the protractor shows (180 - b) + b', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'pair-sum'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 40000 });
  assert.ok(norm(await stageText(page)).includes('60+120') || norm(await stageText(page)).includes('120+60'), 'the live sum at the start');
  const want = [[135, 45], [80, 100], [30, 150]];
  for (let k = 0; k < 3; k++) {
    await dragWorld(page, PAIR_DRAGS[k][0], PAIR_DRAGS[k][1]);
    const seen = norm(await stageText(page));
    assert.ok(seen.includes(`${want[k][0]}+${want[k][1]}=180`), `the live sum after place ${k + 1}: ${seen.slice(0, 200)}`);
    if (k < 2) assert.match(await text(page, '#caption'), new RegExp(`${want[k][0]} \\+ ${want[k][1]} = 180\\. Try another place`));
  }
  await page.waitForTimeout(2500);
  assert.match(await text(page, '#caption'), /Always 180/);
  assert.ok(norm(await stageText(page)).includes('(180−b)+b=180'), 'the protractor formula');
  assert.ok(await page.evaluate(() => !!document.querySelector('[data-prot], .lbl')), 'a protractor');
  await ctx.close();
});

test('equal-pair: 90 is right, a drag to 60 gets its own explanation', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'equal-pair', 'right');
  assert.ok(norm(await stageText(page)).includes('x+x=180'));
  assert.ok(norm(await stageText(page)).includes('x=90'));
  assert.match(await text(page, '#caption'), /Straight up: x \+ x = 180, so each is 90°/);
  await guessAndReveal(page, 'equal-pair', 'wrong');
  assert.match(await text(page, '#caption'), /At 60° the angles are 60° and 120°\. Equal means x \+ x = 180, so x = 90/);
  await ctx.close();
});

test('cross: three drags show 140 and 40, 80 and 100, 40 and 140; the confession keeps those three crossings', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'cross'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 40000 });
  const want = [[140, 40], [80, 100], [40, 140]];
  for (let k = 0; k < 3; k++) {
    await dragWorld(page, CROSS_DRAGS[k][0], CROSS_DRAGS[k][1]);
    const seen = norm(await stageText(page));
    assert.ok(seen.includes(`${want[k][0]}°`) && seen.includes(`${want[k][1]}°`), `the four angles after place ${k + 1}`);
    if (k < 2) assert.match(await text(page, '#caption'), new RegExp(`Across from each other: ${want[k][0]} and ${want[k][0]}, ${want[k][1]} and ${want[k][1]}`));
  }
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(1500);
  const seen = norm(await stageText(page));
  for (const s of ['140°·40°', '80°·100°', '40°·140°', '∠2:anysize']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /covers every crossing at once/);
  await ctx.close();
});

test('why: the right reason fills the blank; picking complements gets its own explanation', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'why', 'right');
  const seen = await stageText(page);
  assert.ok(seen.includes('Supplements of the same angle are equal'));
  assert.ok(seen.includes('If two angles are vertical angles, then they are equal.'));
  assert.match(await text(page, '#caption'), /both supplements of ∠2, so they’re equal/);
  await guessAndReveal(page, 'why', 'wrong');
  assert.match(await text(page, '#caption'), /these pairs add to 180°, not 90°: supplements/);
  await ctx.close();
});

test('converse: false; the ramp shows 23 + 157 = 180 and no common side', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'converse', 'right');
  const seen = norm(await stageText(page));
  for (const s of ['23°', '157°', '23°+157°=180°', 'nocommonside']) assert.ok(seen.includes(s), `lacks ${s}`);
  await ctx.close();
});

test('algebra: x = -16 and 104 degrees; the sign slip (136) is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'algebra', 'right');
  const seen = norm(await stageText(page));
  for (const s of ['x+120=24−5x', '6x=−96', 'x=−16', '104°', '76°']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /x = −16\. Then −16 \+ 120 = 104 and 24 \+ 80 = 104/);
  await guessAndReveal(page, 'algebra', 'wrong');
  assert.match(await text(page, '#caption'), /That uses x = 16\. But x \+ 120 = 24 − 5x gives 6x = −96, so x = −16/);
  await ctx.close();
});

test('your turn: 45 and 135; the tempting 90 is explained and marked wrong', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right');
  const seen = norm(await stageText(page));
  for (const s of ['equal:', 'complementary:', 'x+x=90,x=45', '45°', '135°']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /45°: vertical angles are equal, and complementary ones add to 90, so x \+ x = 90/);
  await guessAndReveal(page, 'your-turn', 'wrong');
  assert.match(await text(page, '#caption'), /“Vertical” here doesn’t mean upright: it means across from each other\. They’re equal and add to 90°: 45° each/);
  assert.ok(await page.evaluate(() => !!document.querySelector('[data-opt="d90"]')), 'the picked box is still on screen next to the truth');
  await ctx.close();
});

test('two-r: R is a right angle, so 2R = 180', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'two-r', 'right');
  assert.ok(norm(await stageText(page)).includes('2∠R=2×90°=180°'));
  assert.match(await text(page, '#caption'), /R stands for a right angle, so 2∠R is two right angles, 180°/);
  await ctx.close();
});

test('resolve: the page is decoded line by line, with all seven glosses on a laptop', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(1500);
  const seen = await stageText(page);
  for (const s of ['Theorem: vertical angles are equal.', 'Given: lines AB and CD meet at O.', '∠AOD and ∠AOC: a linear pair, 180°.', 'So ∠AOD = ∠BOC: take ∠AOC from both.', 'Likewise ∠AOC = ∠BOD.']) assert.ok(seen.includes(s), `lacks ${s}`);
  await ctx.close();
});

test('resolve on a phone: one gloss at a time under the page', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(1500);
  const seen = await stageText(page);
  assert.ok(seen.includes('Likewise ∠AOC = ∠BOD.'));
  assert.ok(!seen.includes('Theorem: vertical angles are equal.'), 'the first gloss is gone');
  await ctx.close();
});
