import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal } from './util.mjs';

const GUESS = ['miss', 'off-ray', 'ba', 'tub', 'urn', 'cat', 'your-turn'];
const BOOK = /jacobs|harold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
const IDS = ['quote', 'earth-moon', 'miss', 'off-ray', 'definition', 'ba', 'angle', 'tub', 'urn', 'cat', 'ear', 'your-turn', 'resolve', 'teaser'];
const asked = async (page, id) => { await goTo(page, await idx(page, id)); await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 }); };
const reveal = async (page) => { await page.evaluate(() => document.getElementById('next').click()); await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 }); await page.waitForTimeout(300); };

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 13 designed beats');
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Rays and Angles');
  assert.equal(await page.title(), 'Rays and Angles');
  await ctx.close();
});

test('the lesson opens with the quote of a mathematician', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.beats[0].id), 'quote');
  await settle(page);
  await page.waitForTimeout(500);
  const seen = await stageText(page);
  assert.match(seen, /plane angle/);
  assert.match(seen, /Euclid/);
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
      for (const kind of ['right', 'wrong', 'other', 'second']) {
        if (!ACT[id][kind]) continue;
        if (kind !== 'right') { await goTo(page, i); await settle(page); }
        await ACT[id][kind](page);
        await page.evaluate(() => document.getElementById('next').click());
        await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
        await page.waitForTimeout(150);
        assert.ok((await captionLines(page)) <= limit, `${id} (${kind}) at ${vp.width}: ${await captionLines(page)} lines after: ${await text(page, '#caption')}`);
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
    await asked(page, id);
    assert.equal(await nextLocked(page), true, `${id} is open before a guess`);
    await page.evaluate(() => document.getElementById('next').click());
    assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking', `${id} moved on without a guess`);
    await ACT[id].right(page);
    assert.equal(await nextLocked(page), false, `${id} is still locked after a guess`);
  }
  await ctx.close();
});

test('learn captions stay within 135 characters and teach directions within 55', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn || '', teach: b.guide.teach })));
  for (const b of g) {
    assert.ok(b.learn.replace(/\*/g, '').length <= 135, `${b.id} learn is ${b.learn.length} characters`);
    assert.ok(b.teach.length <= 55, `${b.id} teach is ${b.teach.length} characters`);
  }
  await ctx.close();
});

test('miss: the right pick and the other picks each get their own caption, and the word "ray" writes on', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'miss', 'right', 2500);
  assert.match(await text(page, '#caption'), /Right: in our picture it starts at the laser/);
  assert.ok((await stageText(page)).includes('ray'));
  await asked(page, 'miss');
  await ACT.miss.wrong(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /Nothing stops it/);
  await ctx.close();
});

test('off-ray: P is behind the laser; Q and R are on the ray; a tap on R is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'off-ray', 'right');
  assert.match(await text(page, '#caption'), /P is behind the laser/);
  await asked(page, 'off-ray');
  await ACT['off-ray'].wrong(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /R is on it: the ray runs past B forever/);
  await ctx.close();
});

test('definition: the three betweenness notes and the ray symbol are written', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'definition'));
  await settle(page);
  await page.waitForTimeout(5000);
  const seen = await stageText(page);
  for (const s of ['A-Q-B', 'A-B-R', 'P-A-B', 'every point X with A-X-B or A-B-X']) assert.ok(seen.includes(s), `lacks ${s}`);
  await ctx.close();
});

test('urn: opposite rays form an angle, and the confession follows the reveal', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'urn', 'right', 2000);
  assert.match(await text(page, '#caption'), /I have to confess/);
  assert.ok((await stageText(page)).includes('opposite rays'));
  await ctx.close();
});

test('cat: a tap on the vertical angle EAR is explained as not sharing a side; the right picks name the common side', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'cat', 'right', 3000);
  assert.match(await text(page, '#caption'), /share side AT/);
  assert.ok((await stageText(page)).includes('linear pair'));
  await asked(page, 'cat');
  await ACT.cat.second(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /share side AC/);
  await asked(page, 'cat');
  await ACT.cat.wrong(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /EAR is across from ∠CAT and shares no side/);
  await ctx.close();
});

test('your turn: six angles, the four corners and the two straight ones; the tempting four is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right', 4000);
  const seen = norm(await stageText(page));
  for (const s of ['∠CAT', '∠TAE', '∠EAR', '∠RAC', '∠CAE', '∠TAR']) assert.ok(seen.includes(norm(s)), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /Six\. Every pair of the four rays is an angle/);
  await asked(page, 'your-turn');
  await ACT['your-turn'].wrong(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /Four is what you see as corners\. But opposite rays make angles too/);
  await ctx.close();
});
