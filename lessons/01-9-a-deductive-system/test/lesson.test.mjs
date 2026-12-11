import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal } from './util.mjs';

const GUESS = ['italian', 'card-terms', 'sufficient', 'consistent', 'your-turn'];
const VAGUE = /tap your answer|tap\.$|drag the card\b|sort them\.$/i;
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;

test('every beat has a full guide: learn, teach, ask, answer', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 42, 'the quote and 41 designed beats');
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), 'duplicate id ' + b.id); ids.add(b.id);
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
    for (const k of ['learn', 'teach']) assert.doesNotMatch(b.g[k] || '', VAGUE, `${b.id} guide.${k} gives a direction that does not name what to tap or drag`);
  }
  assert.equal(beats[0].id, 'quote', 'the quote is the first beat');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'A Deductive System');
  assert.equal(await page.title(), 'A Deductive System');
  await ctx.close();
});

test('the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ['quote', 'dictionary', 'loop', 'circular', 'italian-dict', 'italian', 'card', 'words-tree', 'supercheck', 'undefined', 'proofs', 'postulates',
    'base', 'build', 'theorems', 'system', 'card-kinds', 'card-terms', 'card-theorem', 'game', 'game-map', 'dice', 'sufficient', 'sufficient-name',
    'rules2', 'grid', 'grid-cover', 'consistent', 'consistent-name', 'confess', 'swap-dice', 'swap', 'boddy', 'boddy-hint', 'your-turn', 'boddy-marks',
    'boddy-system', 'resolve', 'quote-again', 'takeaway', 'teaser', 'teaser-words']);
  assert.equal(ids.length, 42, 'quote + 41 designed beats');
  await ctx.close();
});

test('each new word is named only after its picture, in a beat of its own', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn || '' })));
  const at = (id) => beats.findIndex((b) => b.id === id);
  const named = (word) => beats.findIndex((b) => b.learn.includes(`*${word}*`));
  // [the word, the beat that shows its picture or asks about it first]
  for (const [word, after] of [['circular', 'loop'], ['undefined terms', 'words-tree'], ['postulates', 'proofs'], ['deductive system', 'theorems'],
    ['sufficient', 'sufficient'], ['double', 'dice'], ['consistent', 'consistent']]) {
    assert.ok(named(word) > at(after), `“${word}” is named in ${beats[named(word)] && beats[named(word)].id}, not after ${after}`);
  }
  // the guess beats never name the idea they ask about
  for (const id of ['sufficient', 'consistent']) assert.doesNotMatch(beats[at(id)].learn, /\*(sufficient|consistent)\*/);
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after the reveal', async () => {
  const problems = [];
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      if ((await captionLines(page)) > limit) problems.push(`${id} at ${vp.width}: ${await captionLines(page)} lines before: ${await text(page, '#caption')}`);
      if (m !== 'asking') continue;
      for (const kind of ['right', 'wrong']) {
        if (kind === 'wrong' && !ACT[id].wrong) continue;
        if (kind === 'wrong') { await goTo(page, i); await settle(page); }
        await ACT[id][kind](page);
        await page.evaluate(() => document.getElementById('next').click());
        await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
        await page.waitForTimeout(150);
        if ((await captionLines(page)) > limit) problems.push(`${id} (${kind}) at ${vp.width}: ${await captionLines(page)} lines after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  assert.deepEqual(problems, []);
});

test('no visible text names the book, its author, or an exercise number', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const seen = (await page.evaluate(() => document.body.innerText + ' ' + document.title + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ')));
    assert.doesNotMatch(seen, BOOK, `beat ${i} shows a name or an exercise number`);
  }
  await ctx.close();
});

test('every guess beat keeps Continue locked until the learner acts', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const id of GUESS) {
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    assert.equal(await nextLocked(page), true, `${id} is open before a guess`);
    await page.evaluate(() => document.getElementById('next').click());
    assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking', `${id} moved on without a guess`);
    if (id !== 'card-terms') {
      await ACT[id].right(page);
      assert.equal(await nextLocked(page), false, `${id} is still locked after a guess`);
    }
  }
  await ctx.close();
});

test('the card sort stays locked until all four cards are placed', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'card-terms'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  const dragTo = async (card, bin) => {
    const c = (s) => page.evaluate((q) => { const e = document.querySelector(q); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, s);
    const a = await c(`[data-card="${card}"]`), t = await c(`[data-bin="${bin}"]`);
    await page.mouse.move(...a); await page.mouse.down();
    for (let s = 1; s <= 8; s++) await page.mouse.move(a[0] + (t[0] - a[0]) * s / 8, a[1] + (t[1] - a[1]) * s / 8);
    await page.mouse.up(); await page.waitForTimeout(450);
  };
  const plan = [['c1', 'def'], ['c2', 'post'], ['c3', 'def'], ['c4', 'post']];
  for (let k = 0; k < 4; k++) {
    await dragTo(...plan[k]);
    assert.equal(await nextLocked(page), k < 3, `after ${k + 1} cards Continue should be ${k < 3 ? 'locked' : 'open'}`);
  }
  await ctx.close();
});
