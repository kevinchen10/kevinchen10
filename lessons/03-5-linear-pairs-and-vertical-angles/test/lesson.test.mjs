import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, textC, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal, dragWorld, PAIR_DRAGS, CROSS_DRAGS } from './util.mjs';

const GUESS = ['claim', 'equal-pair', 'why', 'converse', 'your-turn', 'two-r'];
const EXPLORE = ['pair-sum', 'cross'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∘/g, '°').replace(/⋅/g, '·'); // KaTeX writes the degree sign as a ring
const IDS = ['quote', 'page', 'figure', 'angle-name', 'claim', 'opposite-rays', 'vertical', 'pair-line', 'linear', 'pair-sum', 'pair-why', 'pair-measures', 'pair-theorem',
  'equal-pair', 'equal-why', 'equal-solve', 'equal-theorem', 'lines', 'cross', 'cross-pairs', 'why-setup', 'why-idea', 'why-link', 'why-steps', 'why-step3', 'why', 'confess', 'any-size', 'vertical-theorem',
  'converse', 'your-turn', 'your-turn-why', 'two-r', 'resolve', 'takeaway', 'teaser'];
const waitDone = (page) => page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
const press = (page) => page.evaluate(() => document.getElementById('next').click());

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 34 designed beats');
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
  // what a reader sees: no italic stars, and an inline equation ($...$) counted by its symbols, not its TeX source
  const plain = (t) => t.replace(/\*/g, '').replace(/\$\{?([^$]*?)\}?\$/g, (m, x) => x.replace(/\\[a-z]+ ?/g, '#').replace(/\^/g, ''));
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

test('pair-sum: three drags give 135 + 45, 80 + 100 and 30 + 150, each adding to 180; pair-why shows the protractor, pair-measures (180 - b) + b', async () => {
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
  assert.match(await text(page, '#caption'), /Always 180, wherever ray OB points/);
  await goTo(page, await idx(page, 'pair-why'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.ok(await page.evaluate(() => !!document.querySelector('[data-prot], .lbl')), 'a protractor');
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-ray]').length), 0, 'the locked gray ring on OB is gone');
  assert.match(await text(page, '#caption'), /^Why 180\? We need numbers to add\. Center a protractor on O: OC reads 0, OA reads 180, and OB reads some number b/);
  await goTo(page, await idx(page, 'pair-measures'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.ok(norm(await stageText(page)).includes('∡AOB+∡BOC=(180−b)+b'), 'the protractor formula');
  assert.ok(norm(await stageText(page)).includes('∡AOB+∡BOC=180'), 'the b’s cancel: the formula collapses to 180');
  assert.match(await text(page, '#caption'), /^By the Protractor Postulate, a measure is the larger reading minus the smaller/);
  await goTo(page, await idx(page, 'pair-theorem'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.ok((await stageText(page)).includes('Linear Pair Theorem: if two angles are a linear pair, then they are supplementary.'), 'the theorem, named');
  await ctx.close();
});

test('equal-pair: 90 is right, a drag to 60 gets its own explanation; equal-why and equal-theorem give the reason and the name', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'equal-pair', 'right');
  assert.match(await text(page, '#caption'), /Straight up, at 90°: the two angles are equal, and each one is a right angle/);
  await guessAndReveal(page, 'equal-pair', 'wrong');
  assert.match(await text(page, '#caption'), /At 60° the angles are 60° and 120°, not equal\. They are equal only straight up, at 90°/);
  await goTo(page, await idx(page, 'equal-why'));
  await settle(page);
  await page.waitForTimeout(800);
  // ∡AOB has taken the place of ∡BOC in the sum; the line it came from stays
  let seen = norm(await stageText(page));
  assert.ok(seen.includes('∡AOB=∡BOC'), seen);
  assert.ok(seen.includes('∡AOB+∡AOB=180°'), seen);
  assert.ok(!seen.includes('∡AOB+∡BOC=180°'), 'the sum before the substitution is gone');
  await goTo(page, await idx(page, 'equal-solve'));
  await settle(page);
  await page.waitForTimeout(800);
  seen = norm(await stageText(page));
  assert.ok(seen.includes('2∡AOB=180°') && seen.includes('∡AOB=∡BOC=90°'), seen);
  assert.ok(!seen.includes('∡AOB+∡AOB'), 'the two ∡AOB have combined');
  await goTo(page, await idx(page, 'equal-theorem'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.ok((await stageText(page)).includes('Equal Pair Theorem: if the two angles of a linear pair are equal, then each is a right angle.'));
  await ctx.close();
});

test('cross: three drags show 140 and 40, 80 and 100, 40 and 140; the confession keeps those three crossings, then any-size', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'cross'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 40000 });
  const want = [[140, 40], [80, 100], [40, 140]];
  for (let k = 0; k < 3; k++) {
    await dragWorld(page, CROSS_DRAGS[k][0], CROSS_DRAGS[k][1]);
    const seen = norm(await stageText(page));
    assert.ok(seen.includes(`${want[k][0]}°`) && seen.includes(`${want[k][1]}°`), `the four angles after place ${k + 1}`);
    if (k < 2) assert.match(await text(page, '#caption'), new RegExp(`The angles across from each other match: ${want[k][0]} twice, ${want[k][1]} twice`));
  }
  assert.match(await text(page, '#caption'), /Every time/);
  await goTo(page, await idx(page, 'cross-pairs'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-ray]').length), 0, 'the locked gray ring at T is gone');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(1500);
  const seen = norm(await stageText(page));
  for (const s of ['140°,40°', '80°,100°', '40°,140°']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /^I have to confess: after three crossings I said “every time”/);
  await goTo(page, await idx(page, 'any-size'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.ok(norm(await stageText(page)).includes('∠2:anysize'));
  assert.match(await text(page, '#caption'), /covers every crossing at once/);
  await ctx.close();
});

test('why: steps 1 to 3 come first, the right reason fills the blank as the Supplement Theorem; picking complements gets its own explanation', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'why-steps'));
  await settle(page);
  await page.waitForTimeout(800);
  const steps = await stageText(page);
  assert.ok(steps.includes('Two lines cross at O') && steps.includes('Definition of linear pair'), 'rows 1 and 2 with their reasons');
  assert.match(await text(page, '#caption'), /^Step 1: lines AB and CD give opposite rays OA, OB and OC, OD\. Step 2: so ∠1 and ∠3 each form a linear pair with ∠2\./);
  await goTo(page, await idx(page, 'why-step3'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.ok((await stageText(page)).includes('Linear Pair Theorem'), 'row 3 with its reason');
  await guessAndReveal(page, 'why', 'right');
  assert.ok((await stageText(page)).includes('Supplement Theorem'));
  assert.match(await text(page, '#caption'), /the Supplement Theorem from last lesson\. ∠1 and ∠3 are supplements of the same angle, ∠2/);
  await guessAndReveal(page, 'why', 'wrong');
  assert.match(await text(page, '#caption'), /these pairs add to 180°, not 90°: supplements/);
  await goTo(page, await idx(page, 'vertical-theorem'));
  await settle(page);
  await page.waitForTimeout(1200);
  assert.ok((await stageText(page)).includes('Vertical Angle Theorem: if two angles are vertical angles, then they are equal.'));
  await ctx.close();
});

test('converse: false; the ramp shows 23 + 157 = 180 and no common side', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'converse', 'right');
  const seen = norm(await stageText(page));
  for (const s of ['23°', '157°', '23°+157°=180°', 'nocommonside']) assert.ok(seen.includes(s), `lacks ${s}`);
  await ctx.close();
});

test('your turn: 45, then 135 for the other two; the tempting 90 is explained and marked wrong', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right');
  const seen = norm(await stageText(page));
  for (const s of ['vertical:∡1=∡2', 'complementary:∡1+∡2=90°', '∡1+∡1=90°', '∡1=∡2=45°', '45°']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.ok((await textC(page, '#caption')).includes('45°:verticalanglesareequal,so∡1maytaketheplaceof∡2.Then∡1+∡1=90'), await text(page, '#caption'));
  await guessAndReveal(page, 'your-turn', 'wrong');
  assert.match(await text(page, '#caption'), /“Vertical” here doesn’t mean upright: it means across from each other\. They’re equal and add to 90°: 45° each/);
  assert.ok(await page.evaluate(() => !!document.querySelector('[data-opt="d90"]')), 'the picked box is still on screen next to the truth');
  await goTo(page, await idx(page, 'your-turn-why'));
  await settle(page);
  await page.waitForTimeout(1200);
  assert.ok(norm(await stageText(page)).includes('135°'));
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
  for (const s of ['Theorem: vertical angles are equal.', 'Given: lines AB and CD meet at O.', 'Prove: ∡AOD = ∡BOC, ∡AOC = ∡BOD.', '∠AOD and ∠AOC: a linear pair, 180°.', '∴ means so: ∡AOD = ∡BOC, taking ∡AOC from both.', 'Likewise ∡AOC = ∡BOD.']) assert.ok(seen.includes(s), `lacks ${s}`);
  await ctx.close();
});

test('resolve on a phone: one gloss at a time under the page', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(1500);
  const seen = await stageText(page);
  assert.ok(seen.includes('Likewise ∡AOC = ∡BOD.'));
  assert.ok(!seen.includes('Theorem: vertical angles are equal.'), 'the first gloss is gone');
  await ctx.close();
});

test('the page is read before the question: the figure, an angle name, opposite rays and vertical angles each get a step', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('figure', 'claim'); before('angle-name', 'claim'); before('claim', 'opposite-rays'); before('opposite-rays', 'vertical');
  before('pair-line', 'pair-sum'); before('linear', 'pair-sum'); before('pair-sum', 'pair-why'); before('pair-why', 'pair-measures'); before('pair-measures', 'pair-theorem');
  before('lines', 'cross'); before('why-setup', 'why'); before('why-steps', 'why-step3'); before('why-step3', 'why'); before('confess', 'any-size'); before('any-size', 'vertical-theorem');
  before('equal-why', 'equal-solve'); before('why-setup', 'why-idea'); before('why-idea', 'why-link'); before('why-link', 'why-steps');
  // directions name the control: no bare "tap your answer" or "tap it"
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g['pair-sum'].learn, /gray ring at the tip of ray OB/); assert.match(g['pair-sum'].teach, /gray ring on OB/);
  assert.match(g.cross.learn, /gray ring at T/); assert.match(g['equal-pair'].learn, /gray dot/); assert.match(g['equal-pair'].learn, /the gray ray OB point so ∠AOB and ∠BOC are equal/);
  assert.match(g['pair-line'].learn, /the same letters now name new points/); assert.match(g['pair-measures'].learn, /Protractor Postulate/);
  // a line of the page's text is named by its look, never by a number that clashes with line AB or line CD
  assert.doesNotMatch(all, /Line [0-9]/);
  assert.match(g.vertical.learn, /\*vertical angles\*/); assert.match(g.linear.learn, /\*linear pair\*/); assert.match(g['opposite-rays'].learn, /\*opposite rays\*/);
  await ctx.close();
});

test('a takeaway beat states the three theorems and the false converse on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /Linear Pair Theorem: if two angles are a linear pair, then they are supplementary\./);
  assert.match(t, /Equal Pair Theorem: if the two angles of a linear pair are equal, then each is a right angle\./);
  assert.match(t, /Vertical Angle Theorem: if two angles are vertical angles, then they are equal\./);
  assert.match(t, /converse of the first is false/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions are color-linked, never a rainbow: at most three tinted words, in the figure\'s colors', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const seen = {};
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const t = await page.evaluate(() => ({ id: document.body.dataset.beatId, tints: [...document.querySelectorAll('#caption .tint')].map((e) => ({ text: e.textContent, color: getComputedStyle(e).color })) }));
    assert.ok(t.tints.length <= 3, `${t.id} has ${t.tints.length} tinted words: ${t.tints.map((x) => x.text).join(', ')}`);
    for (const x of t.tints) assert.ok(!['rgb(131, 193, 103)', 'rgb(252, 98, 85)'].includes(x.color), `${t.id}: ${x.text} is tinted green or red`);
    seen[t.id] = t.tints;
  }
  const GOLD = 'rgb(240, 172, 95)', PINK = 'rgb(238, 143, 198)';
  // ∠1 and ∠3 gold and ∠2 pink, in the words as in the figure; the vertical pair on the page gold
  assert.deepEqual(seen['why-idea'].map((x) => [x.text, x.color]), [['∠1', GOLD], ['∠3', GOLD]]);
  assert.deepEqual(seen['why-link'].map((x) => [x.text, x.color]), [['∠2', PINK], ['∠1', GOLD], ['∠3', GOLD]]);
  // tinted only once drawn: on the page only ∠AOD has an arc when the claim is asked; the 2∠R page has none
  assert.deepEqual(seen.claim.map((x) => x.text), ['∠AOD']);
  assert.deepEqual(seen.vertical.map((x) => x.color), [GOLD, GOLD]);
  assert.deepEqual(seen.linear.map((x) => [x.text, x.color]), [['∠AOB', PINK], ['∠BOC', GOLD]]);
  // the opening page is not colored before it shows a colored angle
  assert.deepEqual(seen.page, []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('why-idea ends on its question: ∠2 is neither drawn nor named until why-link', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'why-setup')); await settle(page);
  // the beat before the question never names the answer
  assert.doesNotMatch(await text(page, '#caption'), /∠2/);
  // played as a learner sees it (animated), to its end: the question is still the caption, and no ∠2 is on the stage
  const k = await idx(page, 'why-idea');
  await page.evaluate((i) => { window.player.goTo(i); }, k);
  await page.waitForFunction(() => document.body.dataset.mode === 'running', null, { timeout: 40000 });
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 40000 });
  await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^∠1 and ∠3 share no side, so the Linear Pair Theorem can’t join them\. Is there an angle that shares a side with each\?$/);
  await goTo(page, k + 1); await settle(page);
  await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^∠2: it shares side OD with ∠1 and side OB with ∠3/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
