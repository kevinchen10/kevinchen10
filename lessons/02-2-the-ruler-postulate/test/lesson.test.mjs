import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, dragRuler, guessAndReveal } from './util.mjs';

const GUESS = ['how-wide', 'backwards', 'mantis', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
const IDS = ['quote', 'mouth', 'lips', 'point-numbers', 'how-wide', 'slide', 'coordinate', 'difference', 'why-subtract', 'stinkbug', 'stinkbug-numbers', 'negative', 'backwards', 'one-step', 'abs-value', 'absolute', 'names', 'formula', 'any-two', 'mantis-line', 'mantis', 'mantis-sums', 'mantis-why', 'every-number', 'decimals', 'confess', 'perfect', 'postulate-def', 'postulate', 'part1', 'part2', 'part3', 'part4', 'your-turn', 'resolve', 'takeaway', 'teaser'];

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 36 designed beats');
  for (const b of beats) {
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Ruler Postulate');
  assert.equal(await page.title(), 'The Ruler Postulate');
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
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    assert.equal(await nextLocked(page), true, `${id} is open before a guess`);
    await page.evaluate(() => document.getElementById('next').click());
    assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking', `${id} moved on without a guess`);
    await ACT[id].right(page);
    assert.equal(await nextLocked(page), false, `${id} is still locked after a guess`);
  }
  await ctx.close();
});

// ---- the numbers of this lesson

test('the dog: lips at 6 and 9, and the three answers are 3, 9 and 15 inches; the brace reads 9 − 6 = 3', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'lips'));
  await settle(page);
  await page.waitForTimeout(500);
  const coords = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => getComputedStyle(e).color === 'rgb(92, 208, 179)').map((e) => e.textContent.trim()));
  assert.deepEqual(coords.sort(), ['6', '9'], 'the two lip numbers are teal');
  const names = (await stageText(page)).split(/\s+/);
  assert.ok(names.includes('A') && names.includes('B'), 'the lips are named A and B before the question');
  await guessAndReveal(page, 'how-wide', 'right');
  assert.match(await text(page, '#caption'), /3 inches/);
  assert.match(await stageText(page), /9\s*[−-]\s*6\s*=\s*3/);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.getAttribute('data-opt')));
  assert.deepEqual(boxes, ['three', 'nine', 'fifteen']);
  await ctx.close();
});

test('how wide: a learner who picks 9 inches is told that 9 only says where one lip is', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'how-wide', 'wrong');
  const t = await text(page, '#caption');
  assert.match(t, /3 inches/);
  assert.match(t, /^Not quite/);
  assert.match(t, /9 only says where one lip sits/);
  assert.match(t, /15 comes from adding 6 and 9/);
  await ctx.close();
});

test('slide: Continue unlocks after three dragged places, the coordinates follow the ruler, the width stays 3', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'slide'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
  assert.match(await stageText(page), /0 of 3 places tried/);
  assert.equal(await nextLocked(page), true);
  const plan = [[[3, -0.45], [5, -0.45], '4', '7'], [[5, -0.45], [1, -0.45], '8', '11'], [[1, -0.45], [6, -0.45], '3', '6']];
  for (let k = 0; k < 3; k++) {
    await dragRuler(page, plan[k][0], plan[k][1]);
    await page.waitForTimeout(250);
    const t = await stageText(page);
    assert.match(t, new RegExp(`${k + 1} of 3 places tried`));
    assert.ok(norm(t).includes(`${plan[k][3]}−${plan[k][2]}=3`), `the brace shows ${plan[k][3]} − ${plan[k][2]} = 3`);
    assert.equal(await nextLocked(page), k < 2, `after ${k + 1} places Continue should be ${k < 2 ? 'locked' : 'open'}`);
    if (k < 2) assert.match(await text(page, '#caption'), new RegExp(`${2 - k} more`));
  }
  assert.match(await text(page, '#caption'), /Three places/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('slide: the same place twice, or the start, does not count', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'slide'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
  await dragRuler(page, [3, -0.45], [5, -0.45]);
  await dragRuler(page, [5, -0.45], [3, -0.45]); // back to the start
  await page.waitForTimeout(200);
  assert.match(await stageText(page), /1 of 3 places tried/);
  await dragRuler(page, [3, -0.45], [5, -0.45]); // the first place again
  await page.waitForTimeout(200);
  assert.match(await stageText(page), /1 of 3 places tried/);
  await ctx.close();
});

test('coordinate, then difference: the ruler rests at 4 and 7, the word is on screen, then both sums', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'coordinate'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.match(await stageText(page), /\bcoordinate/);
  assert.match(await text(page, '#caption'), /coordinate/);
  await goTo(page, await idx(page, 'difference'));
  await settle(page);
  await page.waitForTimeout(2500);
  const t = await stageText(page);
  assert.ok(norm(t).includes('9−6=3') && norm(t).includes('7−4=3'));
  assert.match(t, /\bcoordinate/);
  await ctx.close();
});

test('backwards: S is at 13 and B at 8; the −5 pick is told a distance is never negative', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'backwards'));
  await settle(page);
  await page.waitForTimeout(800);
  const t0 = await stageText(page);
  for (const s of ['S', 'T', 'I', 'N', 'K', 'B', 'U', 'G', '13', '8', '6']) assert.ok(t0.split(/\s+/).includes(s), `${s} is on screen`);
  await guessAndReveal(page, 'backwards', 'wrong');
  const t = await text(page, '#caption');
  assert.match(t, /^Not quite\. 8 − 13 is −5/);
  assert.match(t, /can’t be negative/);
  assert.match(t, /13 − 8 = 5/);
  assert.match(await stageText(page), /13\s*[−-]\s*8\s*=\s*5/);
  await ctx.close();
});

test('absolute value is defined (|−5| = 5) before it is used; both orders give 5; then the general form', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'backwards', 'right', 200);
  // a pause first: one step that turns −5 into 5? (absolute value is not named yet)
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'one-step' && document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await text(page, '#caption'), /one step that turns −5 into 5/);
  assert.doesNotMatch(await text(page, '#caption'), /absolute/i);
  await page.waitForTimeout(400);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'abs-value' && document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(500);
  assert.match(await text(page, '#caption'), /absolute value/);
  const t0 = norm(await stageText(page));
  assert.match(t0, /\|[−-]5\|=5/);
  assert.match(t0, /\|5\|=5/);
  assert.equal(await page.$$eval('[data-opt]', (e) => e.length), 0, 'the answer boxes of the last guess are gone');
  await goTo(page, await idx(page, 'absolute'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = norm(await stageText(page));
  assert.match(t, /\|13[−-]8\|=\|5\|=5/);
  assert.match(t, /\|8[−-]13\|=\|[−-]5\|=5/);
  await goTo(page, await idx(page, 'names'));
  await settle(page);
  await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /means the distance from/);
  await goTo(page, await idx(page, 'formula'));
  await settle(page);
  await page.waitForTimeout(300);
  assert.match(norm(await stageText(page)), /AB=\|a[−-]b\|=\|b[−-]a\|/);
  await ctx.close();
});

test('mantis: MA is 13 and AT is 14, and a learner who says "equal" is told the numbers settle it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'mantis'));
  await settle(page);
  await page.waitForTimeout(800);
  const t0 = await stageText(page);
  for (const s of ['M', 'A', 'N', 'T', 'I', 'S', '−20', '−7', '0', '7', '11', '32']) assert.ok(t0.split(/\s+/).includes(s), `${s} is on screen`);
  await guessAndReveal(page, 'mantis', 'wrong', 2500);
  const cap = await text(page, '#caption');
  assert.match(cap, /^Not quite/);
  assert.match(cap, /13/);
  assert.match(cap, /14/);
  await goTo(page, await idx(page, 'mantis-sums'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.match(await text(page, '#caption'), /subtracting a negative adds/);
  const t = norm(await stageText(page));
  // MA's row ends rewritten in place: subtracting −20 became adding 20
  assert.match(t, /MA=\|[−-]7\+20\|=13/);
  assert.match(t, /AT=\|7[−-]\([−-]7\)\|=14/);
  await ctx.close();
});

test('every number, then decimals: 0.7 and 0.07 are 0.63 apart', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'decimals'));
  await settle(page);
  await page.waitForFunction(() => /0\.63/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  const t = norm(await stageText(page));
  assert.match(t, /\|0\.7[−-]0\.07\|=0\.63/);
  assert.ok(t.includes('0.07') && t.includes('0.7'));
  await ctx.close();
});

test('postulate: four lines, in order, each part in its own step with its own picture', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [k, id] of ['part1', 'part2', 'part3'].entries()) {
    await goTo(page, await idx(page, id));
    await settle(page);
    assert.match(await text(page, '#caption'), new RegExp(`^Part ${k + 1}:`));
  }
  await goTo(page, await idx(page, 'part4'));
  await settle(page);
  await page.waitForFunction(() => /AB=.a−b./.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 30000 });
  const t = await stageText(page);
  const at = ['exactly one number', 'exactly one point', 'exactly one distance', 'absolute value of the difference'].map((s) => t.indexOf(s));
  assert.ok(at.every((x) => x >= 0), `lines on screen: ${at}`);
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'in order');
  await ctx.close();
});

test('your turn: 15 and −15 are 30 apart; the tempting 0 gets its own explanation, and so does 15', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'your-turn'));
  await settle(page);
  await page.waitForTimeout(800);
  const t0 = (await stageText(page)).split(/\s+/);
  for (const s of ['−20', '−15', '15', '20']) assert.ok(t0.includes(s), `${s} is on the line`);
  await guessAndReveal(page, 'your-turn', 'wrong');
  const wrong = await text(page, '#caption');
  assert.match(wrong, /^Not quite\. 0 comes from 15 − 15, dropping the minus on −15/);
  assert.match(wrong, /one point is at −15: fifteen gaps up to 0, fifteen more: 30/);
  assert.match(norm(await stageText(page)), /\|15[−-]\([−-]15\)\|=15\+15=30/);
  await ctx.close();
  for (const [kind, re] of [['other', /^Not quite\. 15 only gets you from −15 to 0/], ['right', /^Yes, 30\. Subtracting a negative adds/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await guessAndReveal(b.page, 'your-turn', kind);
    assert.match(await text(b.page, '#caption'), re, kind);
    await b.ctx.close();
  }
});

test('resolve: back to the dog, the ruler has moved, the card says mouth: 3 inches wide', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForFunction(() => /3\sinches/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  const t = await stageText(page);
  assert.match(t, /mouth:/);
  assert.match(t, /3\sinches\s+wide/);
  assert.match(t, /7\s*[−-]\s*4\s*=\s*3/, 'the brace follows the ruler: 7 − 4 = 3');
  await ctx.close();
});

test('the teaser draws the balloon words', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForFunction(() => /opinion/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  assert.match(await stageText(page), /I like answers that are opinions/);
  await ctx.close();
});

test('the pictures stay on the stage, and no page scrolls sideways, at the laptop and phone sizes', async () => {
  for (const vp of [LAPTOP, PHONE, { width: 1280, height: 630 }, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(100);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${id}: sideways scroll at ${vp.width}`);
      if (id === 'perfect' || id === 'postulate-def' || id === 'every-number' || id === 'decimals') continue; // the endless ruler's marks, and the zoomed-out ticks, run off the edges on purpose
      // every piece of text on the stage lies inside the screen
      const off = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => e.textContent.trim() && +getComputedStyle(e).opacity > 0.5).map((e) => { const r = e.getBoundingClientRect(); return { s: e.textContent.trim().slice(0, 20), l: r.left, r: r.right, t: r.top, b: r.bottom }; }).filter((r) => r.l < -1 || r.r > innerWidth + 1 || r.t < -1 || r.b > innerHeight + 1));
      assert.deepEqual(off, [], `${id} at ${vp.width}: text outside the screen`);
    }
    await ctx.close();
  }
});

const RED = /#fc6255|rgb\(252, 98, 85\)/i;
const reds = (page) => page.evaluate((src) => [...document.querySelectorAll('#stage path')].filter((e) => new RegExp(src, 'i').test(e.getAttribute('stroke') || '')).length, RED.source);

test('a wrong pick draws a red cross, and its feedback starts with "Not quite", on every guess beat', async () => {
  for (const [id, expect] of [['how-wide', 1], ['backwards', 1], ['mantis', 1], ['your-turn', 1]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await guessAndReveal(page, id, 'wrong');
    assert.equal(await reds(page), expect, `${id}: red crosses after a wrong pick`);
    assert.match(await text(page, '#caption'), /^Not quite/, `${id}: wrong-pick feedback says so`);
    await ctx.close();
  }
});

test('resolve on a phone in teaching mode: her card and the brace label do not overlap', async () => {
  for (const vp of [PHONE, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
    const { ctx, page } = await open(vp, '?mode=teach');
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    await page.waitForFunction(() => /wide/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
    await page.waitForTimeout(1200);
    const boxes = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => +getComputedStyle(e).opacity > 0.5).map((e) => { const r = e.getBoundingClientRect(); return { s: e.textContent.replace(/\s+/g, ''), l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
    const brace = boxes.find((b) => /7[−-]4=3/.test(b.s));
    const card = boxes.filter((b) => /mouth:|3inches|wide/.test(b.s));
    assert.ok(brace && card.length, `brace label and card text found at ${vp.width}: ${JSON.stringify(boxes.map((b) => b.s))}`);
    for (const c of card) assert.ok(c.r <= brace.l || c.l >= brace.r || c.b <= brace.t || c.t >= brace.b, `${c.s} overlaps the brace label at ${vp.width}`);
    await ctx.close();
  }
});

test('on a phone the hook ruler labels every third inch, and the your-turn line only -15, 0 and 15', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'mouth')); await settle(page); await page.waitForTimeout(600);
  const nums = async () => (await stageText(page)).split(/\s+/).filter((x) => /^[−-]?\d+$/.test(x));
  const hook = await nums();
  for (const n of ['0', '3', '12']) assert.ok(hook.includes(n), `${n} labelled`);
  for (const n of ['1', '2', '4', '5', '7', '8', '10', '11']) assert.ok(!hook.includes(n), `${n} is not labelled on a phone`);
  await goTo(page, await idx(page, 'your-turn')); await settle(page); await page.waitForTimeout(800);
  const yt = await nums();
  for (const n of ['−15', '0', '15']) assert.ok(yt.includes(n), `${n} labelled`);
  for (const n of ['−20', '−10', '−5', '5', '10', '20']) assert.ok(!yt.includes(n), `${n} is not labelled`);
  await ctx.close();
});

test('postulate uses points A at 4 and B at 7 and ends with AB = |4 - 7| = 3', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'part4'));
  await settle(page);
  await page.waitForFunction(() => /AB=.4/.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 30000 });
  const t = norm(await stageText(page));
  assert.match(t, /AB=\|4[−-]7\|=3/);
  const toks = (await stageText(page)).split(/\s+/);
  assert.ok(toks.includes('A') && toks.includes('B'));
  await ctx.close();
});

test('a takeaway step comes after the dog and before the teaser, and lists what to keep on screen', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'takeaway right before the teaser');
  assert.ok(ids.indexOf('resolve') < ids.indexOf('takeaway'), 'takeaway after the hook is resolved');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForFunction(() => /Ruler Postulate/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  const t = await stageText(page);
  for (const s of ['Coordinate', 'never negative', 'Ruler Postulate']) assert.ok(t.includes(s), `takeaway shows ${s}`);
  assert.ok(norm(t).includes('AB=|a−b|'), 'takeaway shows the rule AB = |a − b|');
  // the rule is typeset like every other formula in the lesson, not typed as plain text
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => e.querySelector('.katex') && /AB/.test(e.textContent)).length), 1);
  await ctx.close();
});

test('first-timer directions: every guess names its choices, the explore names the ruler band, and no beat says only "tap your answer"', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  for (const [id, b] of Object.entries(g)) for (const k of ['learn', 'teach']) assert.doesNotMatch(b[k] || '', /tap your answer|drag the marker\.?$/i, `${id} guide.${k}`);
  assert.match(g['how-wide'].teach, /3, 9 or 15 inches/);
  assert.match(g.backwards.teach, /−5, 5 or 21/);
  assert.match(g.mantis.teach, /yes or no/);
  assert.match(g['your-turn'].teach, /0, 15 or 30/);
  assert.match(g.slide.teach, /outlined ruler/);
  // each new word is defined in the step that first uses it
  assert.match(g.coordinate.learn, /\*coordinate\*/);
  assert.match(g['abs-value'].learn, /\*absolute value\*.*distance from 0/);
  assert.match(g.negative.learn, /\*negative\*/);
  assert.match(g['postulate-def'].learn, /without proof, is a \*postulate\*/);
  await ctx.close();
});

// ---- review fixes: what a first-time reader sees

test('first-timer wording: the hook ruler, the doubled numbers, the new B, small letters, the postulate link, the confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g.mouth.learn, /long marks are 1 inch apart/);
  assert.match(g['point-numbers'].learn, /^The 6 and the 9 now show twice/);
  assert.doesNotMatch(g['point-numbers'].learn, /own number/);
  assert.match(g.names.learn, /^Written alone, \$AB\$ means the distance/);
  assert.match(g.names.learn, /segment .*AB.* was the piece of line/);
  assert.match(g.coordinate.learn, /started at 6 and 9/);
  assert.match(g.stinkbug.learn, /Eight new points spell STINKBUG; this \$B\$ is not the dog’s lip/);
  assert.match(g['stinkbug-numbers'].learn, /points’ coordinates/);
  assert.match(g.negative.learn, /Going from \$S\$ to \$B\$, end minus start gives 8 − 13 = −5/);
  assert.match(g['abs-value'].learn, /^A line through 0: numbers left of 0 are negative/);
  assert.match(g.absolute.learn, /no need to pick the bigger number/i);
  assert.match(g['postulate-def'].learn, /^Like the rules last lesson/);
  assert.match(g.confess.learn, /^I have to confess: I let a ruler number points/);
  assert.match(g['every-number'].learn, /room for more points/);
  assert.match(g.formula.ask, /1 and 100/);
  assert.match(g.part2.ask, /0\.07/);
  for (const [id, b] of Object.entries(g)) for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b[k] || '', /degree/i, `${id} guide.${k}`);
  await ctx.close();
});

const tealish = 'rgb(92, 208, 179)';
const boxes = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => e.textContent.trim() && +getComputedStyle(e).opacity > 0.5).map((e) => { const r = e.getBoundingClientRect(); return { s: e.textContent.trim(), c: getComputedStyle(e).color, l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
const apart = (a, b) => a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t;

test('on a phone: STINKBUG points sit about 30 px apart; MANTIS has no unit-tick comb, and its 7 and 11 do not touch', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'stinkbug')); await settle(page); await page.waitForTimeout(400);
  const xs = await page.evaluate(() => ['S', 'T', 'I', 'N', 'K', 'B', 'U', 'G'].map((l) => [...document.querySelectorAll('#labels .lbl')].find((e) => e.textContent.trim() === l)).map((e) => { const r = e.getBoundingClientRect(); return (r.left + r.right) / 2; }));
  for (let k = 1; k < xs.length; k++) assert.ok(xs[k] - xs[k - 1] >= 28, `STINKBUG points ${k - 1} and ${k} are ${Math.round(xs[k] - xs[k - 1])} px apart`);
  const ins = await page.evaluate(() => window.scene.baseInsets);
  assert.ok(xs[0] > ins.left && xs[7] < 360 - ins.right, 'S and G sit inside the nav arrows');
  await goTo(page, await idx(page, 'mantis-line')); await settle(page); await page.waitForTimeout(400);
  const b = await boxes(page);
  for (const n of ['−20', '−7', '0', '7', '11', '32']) assert.ok(b.some((x) => x.s === n && x.c === tealish), `${n} shows in teal`);
  const seven = b.find((x) => x.s === '7'), eleven = b.find((x) => x.s === '11');
  assert.ok(eleven.l - seven.r >= 3, `7 and 11 are ${Math.round(eleven.l - seven.r)} px apart`);
  // ticks only every 5 (and the line's ends): no solid comb
  const ticks = await page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /^M\s*[\d.-]+[ ,][\d.-]+\s*L\s*[\d.-]+[ ,][\d.-]+\s*$/.test(e.getAttribute('d') || '') && e.getAttribute('stroke') === '#ffffff').length);
  assert.ok(ticks < 20, `${ticks} short white strokes on the MANTIS line`);
  await ctx.close();
});

test('on a phone the slid hook ruler keeps its 12 inside the nav arrows (coordinate, resolve, after the explore)', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  const twelve = async () => { const ins = await page.evaluate(() => window.scene.baseInsets); const t = (await boxes(page)).filter((x) => x.s === '12'); return { t, ins }; };
  for (const id of ['coordinate', 'resolve']) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(3500);
    const { t, ins } = await twelve();
    assert.ok(t.length === 1 && t[0].r <= 360 - ins.right && t[0].l >= ins.left, `${id}: the ruler's 12 at ${JSON.stringify(t)}`);
  }
  await goTo(page, await idx(page, 'slide'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
  await dragRuler(page, [5, -0.6], [11, -0.6]); // as far right as a phone lets it go (the phone frame starts at x = 2.6)
  await page.waitForTimeout(300);
  const { t, ins } = await twelve();
  assert.ok(t.length === 1 && t[0].r <= 360 - ins.right, `after a long drag the 12 at ${JSON.stringify(t)}`);
  await ctx.close();
});

test('on a phone the two absolute-value braces read apart: |−5| = 5 above the line, |5| = 5 below it', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'abs-value')); await settle(page); await page.waitForTimeout(800);
  const b = (await boxes(page)).filter((x) => /\|.*5.*\|=5|∣.*5.*∣=5/.test(x.s.replace(/\s+/g, '')));
  assert.equal(b.length, 2, JSON.stringify(b));
  assert.ok(b[0].b <= b[1].t || b[1].b <= b[0].t, 'one label sits above the line and the other below');
  await ctx.close();
});

test('colors: after MANTIS no stray teal 0; the 0.7 and 0.07 points are white with teal coordinates; the postulate shows A’s 4 once', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'decimals')); await settle(page);
    await page.waitForFunction(() => /0\.63/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
    const teal = (await boxes(page)).filter((x) => x.c === tealish).map((x) => x.s).sort();
    assert.deepEqual(teal.filter((s) => !/\|/.test(s) && !/∣/.test(s)), ['0.07', '0.7'], `teal labels at ${vp.width}: ${teal}`);
    const dots = await page.evaluate(() => [...document.querySelectorAll('#stage circle')].map((e) => (e.getAttribute('fill') || '').toLowerCase()).filter((f) => f && f !== 'none'));
    assert.ok(dots.length >= 2 && dots.every((f) => f === '#ffffff' || f === '#fff'), `dots ${dots}`);
    await goTo(page, await idx(page, 'part2')); await settle(page); await page.waitForTimeout(800);
    const b = await boxes(page);
    for (const n of ['4', '7']) {
      const hits = b.filter((x) => x.s === n);
      assert.equal(hits.length, 1, `${n} shows once at ${vp.width}`);
      assert.equal(hits[0].c, tealish, `${n} is teal at ${vp.width}`);
    }
    await ctx.close();
  }
});

test('on a phone the sums 8 − 13 (negative, teaching mode) and |15 − (−15)| (your turn, right pick) never break across lines', async () => {
  const oneLine = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} .katex`)].map((e) => e.getClientRects().length), sel);
  const t = await open(PHONE, '?mode=teach');
  await goTo(t.page, await idx(t.page, 'negative')); await settle(t.page);
  await t.page.waitForFunction(() => document.querySelector('#direction .katex'), null, { timeout: 30000 });
  const d = await oneLine(t.page, '#direction');
  assert.ok(d.length === 1 && d[0] === 1, `direction sums: ${d}`);
  await t.ctx.close();
  const l = await open(PHONE, '?mode=learn');
  await guessAndReveal(l.page, 'your-turn', 'right', 300);
  await l.page.waitForFunction(() => document.querySelector('#caption .katex'), null, { timeout: 30000 });
  const c = await oneLine(l.page, '#caption');
  assert.ok(c.length === 1 && c[0] === 1, `caption sums: ${c}`);
  assert.match(await text(l.page, '#caption'), /three steps of 5 up to 0, then three more/);
  await l.ctx.close();
});

test('any two points: the points glide through the cases and both orders of the rule update live and agree', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-two'));
  await settle(page);
  await page.waitForFunction(() => /AB=.9.6.=.6.9.=3/.test(document.getElementById('labels').innerText.replace(/\s+/g, '').replace(/∣/g, '|')), null, { timeout: 60000 });
  const t = norm(await stageText(page));
  assert.match(t, /AB=\|9[−-]6\|=\|6[−-]9\|=3/, 'A ends at 9 and B at 6');
  assert.match(t, /AB=\|a[−-]b\|=\|b[−-]a\|/, 'the rule stays on screen');
  await ctx.close();
});

test('captions are color-linked: coordinates teal and distances gold, at most three tinted names, never before a guess', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // tinted names in the caption: plain-text spans, and runs of same-colored sibling glyphs in KaTeX (AB is drawn as two glyphs)
  const tinted = () => page.evaluate(() => {
    const out = [];
    for (const e of document.querySelectorAll('#caption .tint, #caption .katex [style*="color"]')) {
      if (e.parentElement.closest('[style*="color"]')) continue;
      const prev = e.previousElementSibling, col = getComputedStyle(e).color;
      if (prev && prev.matches('[style*="color"]') && getComputedStyle(prev).color === col && out.length) out[out.length - 1][0] += e.textContent.trim();
      else out.push([e.textContent.trim(), col]);
    }
    return out;
  });
  await goTo(page, await idx(page, 'coordinate')); await settle(page);
  const c = await tinted();
  for (const w of ['coordinate', '4', '7']) assert.ok(c.some(([s, col]) => s === w && col === tealish), `${w} is teal in the caption: ${JSON.stringify(c)}`);
  for (const id of ['how-wide', 'your-turn']) {
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    assert.deepEqual(await tinted(), [], `${id}: nothing is tinted before the guess`);
  }
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const names = new Set((await tinted()).map(([s]) => s));
    assert.ok(names.size <= 3, `beat ${i}: ${[...names]}`);
  }
  await ctx.close();
});

// ---- second review: the fixes a first-time reader asked for

const goldish = 'rgb(240, 172, 95)';
test('mantis-why: braces of 20 and 7 sit under the copies, and MA’s row turns into MA = 20 − 7 = 13', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'mantis-why')); await settle(page);
    await page.waitForFunction(() => /MA=20[−-]7=13/.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 60000 });
    await page.waitForTimeout(300);
    const b = await boxes(page);
    assert.ok(!b.some((x) => /\+20/.test(x.s.replace(/\s+/g, ''))), `the |−7 + 20| row is gone at ${vp.width}`);
    const l20 = b.find((x) => x.s === '20' && x.c === goldish), l7 = b.find((x) => x.s === '7' && x.c === goldish);
    const c13 = b.filter((x) => x.s === '13' && x.c === goldish), c14 = b.filter((x) => x.s === '14' && x.c === goldish);
    assert.ok(l20 && l7, `gold 20 and 7 brace labels at ${vp.width}: ${JSON.stringify(b.map((x) => x.s))}`);
    for (const c of [...c13, ...c14]) for (const l of [l20, l7]) assert.ok(apart(c, l), `${l.s} overlaps ${c.s} at ${vp.width}`);
    for (const x of b) assert.ok(x.b <= vp.height && x.t >= 0, `${x.s} is on screen at ${vp.width}`);
    await ctx.close();
  }
});

test('your turn: |15 − (−15)| = 30 is written first, then rewritten in place as 15 + 15 = 30', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right', 300);
  await page.waitForFunction(() => /=15\+15=30/.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 60000 });
  await page.waitForTimeout(300);
  const rows = (await boxes(page)).filter((x) => /15.*\(.*15\)/.test(x.s));
  assert.equal(rows.length, 1, `one row with |15 − (−15)|: ${JSON.stringify(rows.map((r) => r.s))}`);
  await ctx.close();
});

test('phones: the slide direction says to drag right; the endless ruler prints no number under the arrows', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    if (vp === PHONE) {
      await goTo(page, await idx(page, 'slide'));
      await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
      assert.match(await text(page, '#caption'), /Drag the outlined ruler strip to the right/);
    }
    await goTo(page, await idx(page, 'postulate-def')); await settle(page); await page.waitForTimeout(400);
    const ins = await page.evaluate(() => window.scene.baseInsets);
    for (const x of (await boxes(page)).filter((x) => /^[−-]?\d+$/.test(x.s))) assert.ok(x.l >= ins.left && x.r <= vp.width - ins.right, `${x.s} at ${Math.round(x.l)}–${Math.round(x.r)} sits under an arrow at ${vp.width}`);
    await ctx.close();
  }
});

test('abs-value: the caption’s −5 is teal like the point’s number and its 5 gold like the brace', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'abs-value')); await settle(page);
  const cols = await page.evaluate(() => [...document.querySelectorAll('#caption .katex [style*="color"]')].filter((e) => !e.parentElement.closest('[style*="color"]')).map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  // KaTeX draws −5 as two teal glyphs, − and 5; the 5 after the equals sign is gold
  const i = cols.findIndex(([s, c]) => /^[−-]$/.test(s) && c === tealish);
  assert.ok(i >= 0 && cols[i + 1][0] === '5' && cols[i + 1][1] === tealish, JSON.stringify(cols));
  assert.ok(cols.some(([s, c], k) => k !== i + 1 && s === '5' && c === goldish), JSON.stringify(cols));
  await ctx.close();
});
