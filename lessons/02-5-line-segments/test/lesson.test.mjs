import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal, tapWorld, toScreen } from './util.mjs';

const GUESS = ['symbols', 'amy', 'bisectors', 'midpoints', 'ina', 'proof-idea', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
// the caption as a reader sees it: KaTeX's hidden MathML copy left out, all spaces removed
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const capText = async (page) => norm(await page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.replace(/\u2060/g, ''); }));
const IDS = ['quote', 'net', 'stroke', 'endpoints', 'seg-line', 'symbols', 'notation', 'length', 'equal', 'midpoint', 'amy-line', 'amy', 'bisect', 'bisectors', 'midpoints', 'one-midpoint', 'halving', 'ina', 'confess', 'midpoint-def', 'stretch', 'theorem2', 'given-prove', 'proof-1', 'proof-2', 'proof-idea', 'proof-3', 'proof-4', 'proof-double', 'proof-5', 'proof-6', 'lisa-line', 'trisect', 'your-turn', 'resolve', 'takeaway', 'teaser'];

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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Line Segments');
  assert.equal(await page.title(), 'Line Segments');
  await ctx.close();
});

test('the lesson opens with the quote of a mathematician', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.beats[0].id), 'quote');
  await settle(page);
  await page.waitForTimeout(500);
  const seen = await stageText(page);
  assert.match(seen, /divisible ad infinitum/);
  assert.match(seen, /Pascal/);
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
      for (const kind of ['right', 'wrong', 'other', 'third']) {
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

test('learn captions stay within 135 characters and teach directions within 55', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn || '', teach: b.guide.teach })));
  // what a reader sees: no emphasis stars, and TeX reduced to its letters (\overline{AB} reads as AB)
  const plain = (t) => t.replace(/\*/g, '').replace(/\$([^$]+)\$/g, (_, x) => x.replace(/\\tfrac12/g, '½').replace(/\\[a-z]+/gi, '').replace(/[{}]/g, ''));
  for (const b of g) {
    assert.ok(plain(b.learn).length <= 135, `${b.id} learn is ${plain(b.learn).length} characters`);
    assert.ok(plain(b.teach).length <= 55, `${b.id} teach is ${plain(b.teach).length} characters`);
  }
  await ctx.close();
});

test('amy: M is at 11, AY = 8 and AM = MY = 4; a tap on 4 gets its own explanation', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'amy', 'right');
  const seen = await stageText(page);
  for (const s of ['M=11', 'AM=4', 'MY=4', 'AY=8']) assert.ok(norm(seen).includes(s), `lacks ${s}`);
  assert.match(await capText(page), /^Misat11\.AY=15−7=8.*7\+4=11/);
  await goTo(page, await idx(page, 'amy'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT.amy.wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await capText(page), /4isthelengthofeachhalf,notwhereMsits/);
  // the learner's yellow 4 stays on screen between the stage insets after the zoom
  await page.waitForTimeout(1500);
  const [sx] = await toScreen(page, [4, 0]);
  const ins = await page.evaluate(() => window.scene.baseInsets), vw = await page.evaluate(() => window.scene.size.w);
  assert.ok(sx >= ins.left && sx <= vw - ins.right, `the guess is off screen at x = ${sx}`);
  await ctx.close();
});

test('your turn: I is at 22, S at 14, LA = 24; the tempting 8 and 14 are explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right');
  const seen = norm(await stageText(page));
  for (const s of ['LI=8', 'IS=8', 'SA=8', 'LA=24', '14']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(await capText(page), /^Iisat22\.LA=30−6=24/);
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT['your-turn'].wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await capText(page), /8ishowlongeachthirdis,notwhereIsits/);
  // 14 is S, reached by counting 8 from A: it gets its own explanation
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT['your-turn'].third(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await capText(page), /^14isS,thepointnexttoA/);
  await ctx.close();
});

test('resolve: the net writes its own count of segments and midpoints', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.NET.pieces(window.NET.rows({ tooth: 0.3 })).length);
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.ok((await stageText(page)).includes(`${n} segments, ${n} midpoints`));
  await ctx.close();
});

test('ask before tell: the line with arrowheads is drawn before the cards are sorted, and the symbols are explained only after', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  for (const id of ['stroke', 'endpoints', 'seg-line']) assert.ok(ids.indexOf(id) < ids.indexOf('symbols'), `${id} comes before symbols`);
  for (const id of ['notation', 'length']) assert.ok(ids.indexOf(id) > ids.indexOf('symbols'), `${id} comes after symbols`);
  const learn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'seg-line').guide.learn);
  assert.doesNotMatch(learn, /overline|no mark|bar/, 'the beat before the sort gives no symbol away');
  for (const id of ['equal', 'midpoint', 'amy-line']) assert.ok(ids.indexOf(id) < ids.indexOf('amy'), `${id} comes before amy`);
  assert.ok(ids.indexOf('bisect') < ids.indexOf('bisectors') && ids.indexOf('trisect') < ids.indexOf('your-turn'));
  assert.ok(ids.indexOf('midpoint-def') < ids.indexOf('proof-2'), 'the full definition of midpoint comes before the proof uses it');
  await goTo(page, await idx(page, 'length'));
  await settle(page);
  await page.waitForTimeout(1500);
  const t = await stageText(page);
  for (const s of ['A', 'B', 'length']) assert.ok(t.includes(s), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /length/);
  await ctx.close();
});

test('midpoints: a tap on Infinitely many is answered, and a point sliding off 11 makes the parts unequal', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'midpoints', 'wrong', 200);
  assert.match(await text(page, '#caption'), /^Only one, unlike the bisectors\./);
  await page.waitForTimeout(5000);
  const seen = norm(await stageText(page));
  assert.ok((seen.match(/4/g) || []).length >= 2, `the two parts read 4 and 4 at the end: ${seen}`);
  await ctx.close();
});

test('a takeaway step lists the definitions, the postulate and the theorem on screen, just before the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes right before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForFunction(() => /Midpoint Theorem/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  await page.waitForTimeout(1500);
  const t = await stageText(page);
  for (const s of ['line segment', 'Definition of midpoint', 'Midpoint Postulate', 'one midpoint, and only one', 'Midpoint Theorem']) assert.ok(t.includes(s), `lacks ${s}`);
  assert.match(norm(t), /betweenAandB,andAM=MB/);
  assert.match(await text(page, '#caption'), /^Four things to keep/);
  await ctx.close();
});

test('stretch: dragging C to three new lengths keeps each gold part half the pink whole, and only then opens Continue', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'stretch'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  assert.match(await stageText(page), /0 of 3 lengths tried/);
  assert.equal(await nextLocked(page), true, 'Continue is open before any drag');
  // the white dot at C, moved with the arrow keys: AC = 7, 6, then 5
  await page.focus('[role="slider"][aria-label^="The white dot at C"]');
  for (let k = 0; k < 3; k++) { await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(250); }
  const seen = norm(await stageText(page));
  assert.match(seen, /3of3lengthstried/);
  assert.ok(seen.includes('2.5'), `the halves of 5 read 2.5: ${seen}`);
  assert.equal(await nextLocked(page), false, 'Continue is still locked after three lengths');
  assert.match(await text(page, '#caption'), /^Every time, each gold part is half the pink whole/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: a tap on the Midpoint Postulate is answered, and the finished table ends with BC = ½ AC', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'proof-idea', 'wrong', 200);
  assert.match(await text(page, '#caption'), /^The Midpoint Postulate only says there is one midpoint/);
  await goTo(page, await idx(page, 'proof-6'));
  await settle(page);
  await page.waitForTimeout(1500);
  const seen = norm(await stageText(page));
  for (const s of ['AB+BC=AC', 'AB+AB=AC,so2AB=AC', 'Substitutionproperty(steps2and5)', 'BC=']) assert.ok(seen.includes(s), `lacks ${s}: ${seen}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
