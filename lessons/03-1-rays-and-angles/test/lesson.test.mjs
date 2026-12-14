import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal, toScreen } from './util.mjs';

const GUESS = ['miss', 'off-ray', 'ba', 'urn', 'cat', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
const IDS = ['quote', 'earth-moon', 'segment', 'swing', 'miss', 'ray', 'flat', 'test-points', 'off-ray', 'between', 'any-x', 'definition', 'symbol', 'ba', 'two-beams', 'extend', 'angle', 'parts', 'names', 'short-names', 'urn-line', 'urn', 'straight', 'opposite', 'crossing', 'crossing-rays', 'cat', 'linear', 'ear', 'vertical', 'vertical-two', 'your-turn', 'resolve', 'takeaway', 'teaser'];
const asked = async (page, id) => { await goTo(page, await idx(page, id)); await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 }); };
const reveal = async (page) => { await page.evaluate(() => document.getElementById('next').click()); await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 }); await page.waitForTimeout(300); };

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 34 designed beats');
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

test('miss: the right pick and the other picks each get their own caption, and the word "ray" writes on in the next step', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'miss', 'right', 2500);
  assert.match(await text(page, '#caption'), /Right: in our picture it starts at the laser/);
  assert.ok(!(await stageText(page)).includes('ray'), 'the name waits for the next step');
  await goTo(page, await idx(page, 'ray'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.ok((await stageText(page)).includes('ray'));
  assert.match(await text(page, '#caption'), /one endpoint, here A/);
  await asked(page, 'miss');
  await ACT.miss.wrong(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /Not quite\. In our picture nothing stops it/);
  await ctx.close();
});

test('off-ray: P is on the far side of A; Q and R are on the ray; a tap on Q and a tap on R are each explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'off-ray', 'right');
  assert.match(await text(page, '#caption'), /P is on the far side of A/);
  await asked(page, 'off-ray');
  await ACT['off-ray'].wrong(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /R is past B, so it is on the ray/);
  await asked(page, 'off-ray');
  await ACT['off-ray'].other(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /Q is between A and B, so it is on the ray/);
  await ctx.close();
});

test('definition: the three betweenness notes come first, then the definition, then the ray symbol in its own step', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'between'));
  await settle(page);
  await page.waitForTimeout(1500);
  let seen = await stageText(page);
  for (const s of ['A‑Q‑B', 'A‑B‑R', 'P‑A‑B']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.ok(!seen.includes('every point X'), 'the definition waits for its own step');
  await goTo(page, await idx(page, 'definition'));
  await settle(page);
  await page.waitForTimeout(1500);
  seen = await stageText(page);
  assert.ok(seen.includes('every point X with A‑X‑B or A‑B‑X'), 'lacks the definition');
  assert.match(await text(page, '#caption'), /The definition of a ray/);
  await goTo(page, await idx(page, 'symbol'));
  await settle(page);
  assert.match(await text(page, '#caption'), /endpoint first\. The arrow only says/);
  await ctx.close();
});

test('urn: the two rays are drawn before the question; they form an angle, the straight angle is named in its own step, and "opposite rays" is named after it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await idx(page, 'urn-line'), (await idx(page, 'urn')) - 1, 'the rays are shown in the step before the question');
  await guessAndReveal(page, 'urn', 'right', 2000);
  assert.match(await text(page, '#caption'), /different rays|two rays with the same endpoint/i);
  await asked(page, 'urn');
  await ACT.urn.wrong(page);
  await reveal(page);
  await page.waitForTimeout(5000);
  assert.match(await text(page, '#caption'), /^They do\./, 'the correction stays after a wrong No');
  await goTo(page, await idx(page, 'straight'));
  await settle(page);
  assert.match(await text(page, '#caption'), /straight angle/);
  assert.doesNotMatch(await text(page, '#caption'), /I have to confess/);
  await goTo(page, await idx(page, 'opposite'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.ok((await stageText(page)).includes('opposite rays'));
  await ctx.close();
});

test('cat: a tap on the vertical angle EAR is explained as not sharing a side; the right picks name the common side', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'cat', 'right', 3000);
  assert.match(await text(page, '#caption'), /share side AT/);
  await goTo(page, await idx(page, 'linear'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.ok((await stageText(page)).includes('linear pair'), 'the name comes in the step after the reveal');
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
  assert.match(await text(page, '#caption'), /Six\. Every pair of rays is one angle/);
  await asked(page, 'your-turn');
  await ACT['your-turn'].wrong(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /Four is what you see as corners\. But opposite rays make angles too/);
  await ctx.close();
});

test('your turn: each name in the answer list carries the number of its arc', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right', 4000);
  const seen = norm(await stageText(page));
  for (const [k, s] of [[1, 'CAT'], [2, 'TAE'], [3, 'EAR'], [4, 'RAC'], [5, 'CAE'], [6, 'TAR']]) assert.ok(seen.includes(norm(`${k}:∠${s}`)), `lacks ${k}: ∠${s} in ${seen}`);
  await ctx.close();
});

test('the vertical-angles wording is our own, the moon scene has no backdrop, and the ba feedback explains ≠ on both branches', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => JSON.stringify(b.guide)).join(' '));
  assert.doesNotMatch(g, /sides of one (angle )?are opposite rays to the sides of the other/);
  assert.equal(await page.evaluate(() => 'stars' in window.FIG.moonArt()), false, 'no star backdrop');
  await asked(page, 'ba');
  await ACT.ba.wrong(page);
  await reveal(page);
  assert.match(await text(page, '#caption'), /we write ≠ \(“is not the same as”\)/);
  await ctx.close();
});

test('directions name the control on every guess step', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate((ids) => window.LESSON.beats.filter((b) => ids.includes(b.id)).map((b) => ({ id: b.id, learn: b.guide.learn, teach: b.guide.teach })), GUESS);
  for (const b of g) {
    assert.doesNotMatch(b.learn, /Tap your answer|Tap it\./, `${b.id} learn says only "tap your answer"`);
    assert.match(b.learn, /[Tt]ap (one of|its gray arc|P, Q or R|Yes or No|2, 4, 6 or 8)/, `${b.id} learn names what to tap`);
    assert.match(b.teach, /^Tap /, `${b.id} teach starts with the action`);
  }
  await ctx.close();
});

test('takeaway: before the teaser, one step lists what to keep on screen', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.ok(ids.includes('takeaway'), 'there is a takeaway step');
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes just before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(4000);
  const seen = await stageText(page);
  for (const s of ['ray', 'endpoint', 'angle', 'vertex', 'Opposite rays', 'linear pair', 'Vertical angles']) assert.ok(seen.includes(s), `the takeaway lacks ${s}`);
  for (const k of ['1', '2', '3', '4', '5']) assert.ok(seen.includes(k), `the takeaway lacks row ${k}`);
  await ctx.close();
});

test('every new word is shown in the picture before its name: the names come in steps after the pictures', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('swing', 'miss'); before('miss', 'ray'); before('flat', 'test-points'); before('test-points', 'off-ray'); before('off-ray', 'definition');
  before('any-x', 'definition'); before('two-beams', 'extend'); before('extend', 'angle'); before('two-beams', 'angle'); before('angle', 'parts'); before('parts', 'names'); before('urn', 'opposite');
  before('crossing', 'cat'); before('cat', 'linear'); before('ear', 'vertical'); before('vertical', 'vertical-two');
  await ctx.close();
});

// a real drag of the handle from one world point to another, in small steps
async function dragWorld(page, from, to) {
  const [x0, y0] = await toScreen(page, from), [x1, y1] = await toScreen(page, to);
  await page.mouse.move(x0, y0);
  await page.mouse.down();
  await page.mouse.move(x1, y1, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(250);
}

test('any-x: the readout follows X live; Continue opens only once X has been past A, between A and B, and past B', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-x'));
  assert.equal(await settle(page), 'exploring');
  await page.waitForTimeout(1500);
  let seen = norm(await stageText(page));
  assert.ok(seen.includes(norm('A‑X‑B: X is on ray AB')), 'X starts between A and B');
  assert.ok(seen.includes(norm('places tried: 0 of 3')));
  assert.equal(await nextLocked(page), true, 'Continue is locked before any drag');
  await dragWorld(page, [-2.5, 0], [4, 0]);
  seen = norm(await stageText(page));
  assert.ok(seen.includes(norm('A‑B‑X: X is on ray AB')), 'beyond B: A-B-X');
  assert.ok(seen.includes(norm('1 of 3')));
  await dragWorld(page, [4, 0], [-6, 0]);
  seen = norm(await stageText(page));
  assert.ok(seen.includes(norm('X‑A‑B: X is not on ray AB')), 'past A: off the ray');
  assert.equal(await nextLocked(page), true, 'still locked after two places');
  await dragWorld(page, [-6, 0], [-1.6, 0]);
  assert.ok(norm(await stageText(page)).includes(norm('3 of 3')));
  assert.equal(await nextLocked(page), false, 'Continue opens after the three places');
  assert.match(await text(page, '#caption'), /On the far side of A it is not/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('names and ba: rewritten names keep their letters (BAC to CAB to A; the question mark gives way to ≠), and AB, BA are tinted like their rays', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'short-names'));
  await settle(page);
  await page.waitForTimeout(4000);
  const seen = norm(await stageText(page));
  for (const s of ['∠BAC', '∠CAB', '∠A', '∠1']) assert.ok(seen.includes(norm(s)), `lacks ${s}`);
  await guessAndReveal(page, 'ba', 'right', 2500);
  assert.ok(!(await stageText(page)).includes('?'), 'the question mark over the equals sign is gone (it is struck through)');
  const tints = await page.evaluate(() => [...document.querySelectorAll('#caption .tint')].map((e) => [e.textContent, getComputedStyle(e).color]));
  assert.ok(tints.some(([t, c]) => t === 'BA' && c === 'rgb(238, 143, 198)'), `BA is pink in the caption: ${JSON.stringify(tints)}`);
  await goTo(page, await idx(page, 'ba'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  const before = await page.evaluate(() => [...document.querySelectorAll('#caption .tint')].map((e) => [e.textContent, getComputedStyle(e).color]));
  assert.ok(before.some(([t, c]) => t === 'AB' && c === 'rgb(240, 172, 95)'), `AB is gold in the question: ${JSON.stringify(before)}`);
  assert.ok(before.length <= 3, `at most three tinted words: ${JSON.stringify(before)}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the vertex quiz on a bare name is gone (one practice beat only); ∠TUB lives on in the guide as a told example', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, ask: b.guide.ask, answer: b.guide.answer })));
  assert.ok(!g.some((b) => b.id === 'tub'));
  const names = g.find((b) => b.id === 'names');
  assert.doesNotMatch(names.ask, /TUB/, 'no question about ∠TUB');
  assert.match(names.answer, /∠TUB has its vertex at U.*rays UT and UB/, 'told as an example');
  assert.equal(g.filter((b) => /^your-turn/.test(b.id)).length, 1);
  await ctx.close();
});
