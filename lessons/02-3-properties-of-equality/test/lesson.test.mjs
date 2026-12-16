import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal } from './util.mjs';

const GUESS = ['bars', 'which-property', 'squares', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
// the caption without KaTeX's hidden MathML copy, spaces removed
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const capN = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.replace(/\u2060/g, '').replace(/\s+/g, ''); });
const IDS = ['quote', 'opinion', 'rules', 'equation', 'two-bars', 'bars', 'same-number', 'reflexive', 'symmetric', 'transitive', 'solve', 'table', 'chain', 'gather', 'subtract', 'which-property', 'divide', 'solution', 'any-number', 'multiply', 'c-equals-d', 'substitution', 'substitute', 'square', 'root-rule', 'squares', 'root-sign', 'confess', 'mtal-points', 'mtal', 'snails', 'snail-laws', 'equivalence', 'your-turn', 'resolve', 'takeaway', 'teaser'];

test('every beat has a full guide: learn, teach, ask, answer; the quote comes first, then the designed beats in order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 36 designed beats');
  for (const b of beats) {
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Properties of Equality');
  assert.equal(await page.title(), 'Properties of Equality');
  await ctx.close();
});

test('the lesson opens with a famous mathematician’s quote about equality', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await settle(page);
  await page.waitForTimeout(3500);
  const t = await stageText(page);
  assert.match(t, /no two things can be more equal/);
  assert.match(t, /Robert Recorde/);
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

test('no visible text names the book, its author, or an exercise number; no horizontal scroll on a phone', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const seen = await page.evaluate(() => document.body.innerText + ' ' + document.title + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' '));
    assert.doesNotMatch(seen, BOOK, `beat ${i} shows a name or an exercise number`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `beat ${i} scrolls sideways`);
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

test('bars: the equation has a teal left side and a gold right side, and the bars start at 10 and 4 (x = 3)', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'bars'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  const colors = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  assert.ok(colors.some(([t, c]) => c === 'rgb(92, 208, 179)' && t === '10'), 'the teal bar reads 10');
  assert.ok(colors.some(([t, c]) => c === 'rgb(240, 172, 95)' && t === '4'), 'the gold bar reads 4');
  assert.match(norm(await stageText(page)), /7\+x=4\(x−2\)/);
  await ctx.close();
});

test('bars: x = 5 makes both bars 12, and the right pick is told so', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'bars', 'right', 2500);
  assert.match(await text(page, '#caption'), /x\s*=\s*5: both bars are 12/);
  const t = await stageText(page);
  assert.equal((t.match(/\b12\b/g) || []).length >= 2, true, `two 12s on screen: ${t}`);
  assert.equal(await page.$eval('[data-marker="x"]', (e) => e.getAttribute('aria-valuenow')), '5');
  await ctx.close();
});

test('bars: a learner who picks x = 3.5 sees the bars at 10.5 and 6, and is told they match at 5, then asked if that is the only match', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'bars', 'other', 2500);
  assert.ok((await capN(page)).includes(norm('At x = 3.5 the bars are 10.5 and 6. They match at x = 5, both 12. Is that the only match?')));
  await ctx.close();
});

test('bars: dragging the marker moves both bars live', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'bars'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT.bars.other(page); // x = 3.5
  await page.waitForTimeout(200);
  const v = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((e) => e.textContent.trim()));
  assert.ok(v.includes('10.5') && v.includes('6'), `bars read 10.5 and 6: ${v}`);
  await ctx.close();
});

test('the three laws: one per step, each name written after its picture; by the transitive step all three are on screen', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'reflexive'));
  await settle(page);
  await page.waitForFunction(() => /reflexive property/.test(document.getElementById('labels').innerText), null, { timeout: 60000 });
  const t1 = norm(await stageText(page));
  assert.ok(t1.includes('a=a') && !t1.includes('symmetricproperty'), 'the reflexive step shows only its own law');
  await goTo(page, await idx(page, 'transitive'));
  await settle(page);
  await page.waitForFunction(() => /transitive property/.test(document.getElementById('labels').innerText), null, { timeout: 60000 });
  const t = norm(await stageText(page));
  assert.match(t, /a=a/);
  assert.match(t, /ifa=b,thenb=a/);
  assert.match(t, /ifa=bandb=c,thena=c/);
  for (const nm of ['reflexiveproperty', 'symmetricproperty', 'transitiveproperty']) assert.ok(t.includes(nm), nm);
  await ctx.close();
});

test('which property: the table has four lines under the equation; the blank reason fills in blue with addition; a "subtraction" pick is told why it tempts', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'which-property', 'wrong', 2500);
  assert.match(await text(page, '#caption'), /Addition: 8 was added to each side\. The “− 8” tempts you toward subtraction/);
  const reason = await page.evaluate(() => [...document.querySelectorAll('[data-row="add"][data-cell="r"]')].map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  assert.deepEqual(reason[0], ['addition property (8 added to each side)', 'rgb(88, 196, 221)']);
  assert.equal(await page.$$eval('[data-opt]', (e) => e.length), 3);
  assert.equal(await page.$$eval('[data-row][data-cell="s"]', (e) => e.length), 4, 'four lines are written so far; the last two come in the next step');
  assert.ok(norm(await stageText(page)).includes('equation:7+x=4(x−2)'), 'the equation being solved stays on screen');
  await ctx.close();
});

test('which property: a "symmetric" pick is told symmetric only turns a line around, with the arithmetic of adding 8', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'which-property', 'other', 1500);
  assert.ok((await capN(page)).includes(norm('Symmetric only turns a line around. Here 8 was added to each side: 7 + 8 = 15, and 3x − 8 + 8 = 3x.')));
  await ctx.close();
});

test('solution: the finished table reads 5 = x by division and x = 5 by the symmetric property', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'which-property', 'right', 200);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'divide' && document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'solution' && document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(800);
  const rows = await page.$$eval('[data-cell="r"]', (e) => e.map((x) => x.textContent.trim()));
  assert.deepEqual(rows, ['distributive property', 'transitive property', 'subtraction property (x taken from each side)', 'addition property (8 added to each side)', 'division property (each side divided by 3)', 'symmetric property']);
  // x and 5 trade places in line 6, each keeping its line-5 color (x gold, 5 teal), as a and b do in the symmetric picture
  const colorOf = (row, ch) => page.evaluate(([r, c]) => {
    const cell = document.querySelector(`[data-row="${r}"][data-cell="s"]`);
    const leaf = [...cell.querySelectorAll('.katex-html *')].find((e) => !e.children.length && e.textContent.trim() === c);
    return leaf ? getComputedStyle(leaf).color : null;
  }, [row, ch]);
  const teal = 'rgb(92, 208, 179)', gold = 'rgb(240, 172, 95)';
  assert.deepEqual([await colorOf('div', '5'), await colorOf('div', 'x')], [teal, gold]);
  assert.deepEqual([await colorOf('sym', 'x'), await colorOf('sym', '5')], [gold, teal]);
  assert.equal(await page.$$eval('[data-opt]', (e) => e.length), 0, 'the answer boxes of the last guess are gone');
  await ctx.close();
});

test('squares: x² = 9; a learner who says "yes" is told a negative times a negative is positive, so (−3) × (−3) = 9 too; the number line shows 3 and −3', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'squares', 'wrong', 2500);
  assert.ok((await capN(page)).includes(norm('Not necessarily: a negative times a negative is positive, so (−3) × (−3) = 9 too. x could be 3 or −3')));
  const t = norm(await stageText(page));
  assert.ok(t.includes('x2=9'));
  assert.ok(t.includes('−3') && t.includes('(−3)2') && t.includes('32'));
  await ctx.close();
});

test('confess: the square roots property uses √ and has "≥ 0" in its fine print; then M, T, A, L give MT² = AL² and MT = AL', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForFunction(() => /has\s+no\s+square\s+root/.test(document.getElementById('labels').innerText), null, { timeout: 60000 });
  assert.match(await text(page, '#caption'), /^I have to confess: my rule was loose\./);
  assert.ok(norm(await stageText(page)).includes('≥0'), 'the fine print');
  assert.match(await stageText(page), /square roots property/);
  await goTo(page, await idx(page, 'mtal'));
  await settle(page);
  await page.waitForFunction(() => /force/.test(document.getElementById('labels').innerText), null, { timeout: 60000 });
  const t = norm(await stageText(page));
  assert.ok(t.includes('≥0'), 'the fine print');
  assert.ok(t.includes('given:MT2=AL2') && t.includes('MT=AL'));
  assert.ok(t.includes('xcouldbe−3') && t.includes('x2=9'), 'the line that closes the loop with x² = 9');
  for (const s of ['M', 'T', 'A', 'L']) assert.ok((await stageText(page)).split(/\s+/).includes(s), `${s} is on screen`);
  await ctx.close();
});

test('snails: three tracks A, B, C, then three sentences in order, then "equivalence relation" (over three steps)', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'equivalence'));
  await settle(page);
  await page.waitForFunction(() => /equivalence relation/.test(document.getElementById('labels').innerText), null, { timeout: 60000 });
  const t = await stageText(page);
  const at = ['A is as slow as A.', 'When A is as slow as B, B is just as slow as A.', 'A is as slow as C too.', 'equivalence relation'].map((s) => t.indexOf(s));
  assert.ok(at.every((x) => x >= 0), `on screen: ${at}`);
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'in order');
  for (const s of ['A', 'B', 'C']) assert.ok(t.split(/\s+/).includes(s), `${s} is on screen`);
  await ctx.close();
});

test('your turn: all three right gets the green summary; no red cross anywhere else in the lesson', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right', 2500);
  assert.match(await text(page, '#caption'), /Right\. Same color has all three\. No one is older than themselves, and a friend’s friend can be a stranger\./);
  assert.match(await stageText(page), /3 of 3 right/);
  for (const s of ['matches itself', 'matching goes both ways', 'a match of a match matches', 'not transitive', 'not reflexive']) assert.ok((await stageText(page)).replace(/\s+/g, ' ').includes(s), `lacks ${s}`);
  assert.equal(await page.$$eval('[stroke="#fc6255"]', (e) => e.length), 0, 'nothing is wrong');
  await ctx.close();
  for (const id of ['which-property', 'squares']) {
    const o = await open(LAPTOP, '?mode=learn');
    await guessAndReveal(o.page, id, 'wrong', 2500);
    assert.equal(await o.page.$$eval('[stroke="#fc6255"], [fill="#fc6255"]', (e) => e.length), 0, `${id}: a wrong pick gets no red cross (only the your-turn beat marks wrong)`);
    await o.ctx.close();
  }
});

test('your turn: the tempting wrong answer "a friend of" in the equals bin gets its own explanation, a red cross and the three friends', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'wrong', 3000);
  assert.match(await text(page, '#caption'), /Friendship goes both ways, so it looks like equals\. But your friend’s friend can be a stranger: not transitive\./);
  assert.match(await stageText(page), /2 of 3 right/);
  assert.ok((await page.$$eval('[stroke="#fc6255"], [fill="#fc6255"]', (e) => e.length)) > 0, 'a red cross marks the wrong card');
  const t = await stageText(page);
  assert.ok(['A', 'B', 'C'].every((s) => t.split(/\s+/).includes(s)), 'the three friends A, B, C');
  assert.match(t, /older than myself\?/);
  await ctx.close();
});

test('your turn: "older than" in the equals bin is told it fails reflexive and symmetric', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'other', 2500);
  assert.match(await text(page, '#caption'), /Older than fails: no one is older than themselves, and it only goes one way\. Same color has all three\./);
  await ctx.close();
});

test('resolve and teaser: the students and the sheet with x = 5; then the upside-down map and its three cities', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(500);
  await page.waitForFunction(() => /x\s*=\s*5/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForFunction(() => /Santa Fe/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  const t = await stageText(page);
  for (const c of ['San Francisco', 'Las Vegas', 'Santa Fe']) assert.ok(t.includes(c), c);
  await ctx.close();
});

test('teaching mode has every direction in 55 characters or fewer, and learn captions in 135 or fewer', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  const plain = (s) => s.replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+/g, '').replace(/[{}]/g, '');
  for (const b of beats) {
    assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    if (b.g.learn) assert.ok(plain(b.g.learn).length <= 135, `${b.id} learn is ${plain(b.g.learn).length} characters`);
  }
  await ctx.close();
});

test('a takeaway step lists the properties of equality on screen, just before the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes right before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForFunction(() => /square roots/.test(document.getElementById('labels').innerText), null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  const t = await stageText(page);
  for (const nm of ['reflexive', 'symmetric', 'transitive', 'substitution', 'addition, subtraction, multiplication, division', 'square roots']) assert.ok(t.includes(nm), `lacks ${nm}`);
  const n = norm(t);
  for (const law of ['a=a', 'ifa=b,thenb=a', 'ifa=bandb=c,thena=c', 'dothesametobothsides(neverdivideby0)', 'andifc=d:a+c=b+dandac=bd', 'ifa=b≥0']) assert.ok(n.includes(law), `lacks ${law}`);
  assert.match(await text(page, '#caption'), /^Keep these properties of equality/);
  await ctx.close();
});

test('first-timer order: every object is shown before it is asked about, and directions name the control', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  const at = (id) => beats.findIndex((b) => b.id === id);
  // the equation and its bars before the drag; the three laws and the subtraction step before the "which property" guess;
  // the question before each construction step (what to take from both sides; what the equation becomes); squares before x² = 9;
  // relations before the sort
  for (const [before, guess] of [['equation', 'bars'], ['two-bars', 'bars'], ['symmetric', 'which-property'], ['subtract', 'which-property'],
    ['gather', 'subtract'], ['substitution', 'substitute'], ['solve', 'table'], ['mtal-points', 'mtal'], ['square', 'squares'], ['root-rule', 'squares'], ['root-sign', 'confess'], ['equivalence', 'your-turn']]) {
    assert.ok(at(before) >= 0 && at(before) < at(guess), `${before} comes before ${guess}`);
  }
  const teach = Object.fromEntries(beats.map((b) => [b.id, b.g.teach]));
  assert.match(teach.bars, /gray dot/);
  assert.match(teach['which-property'], /Tap the box with line 4’s reason/);
  assert.match(teach.squares, /Yes or No/);
  assert.match(teach['your-turn'], /Drag each card into one of the two boxes/);
  // the learning-mode captions name each control in full
  assert.match(beats.find((b) => b.id === 'which-property').g.learn, /Addition, Subtraction or Symmetric/);
  assert.match(beats.find((b) => b.id === 'your-turn').g.learn, /Drag each card onto “acts like equals” or “doesn’t”/);
  for (const b of beats) assert.doesNotMatch(b.g.teach + ' ' + (b.g.learn || ''), /tap your answer|sort each card/i, `${b.id} has a vague direction`);
  // "I have to confess" only where the lesson takes back the loose square-root rule
  assert.deepEqual(beats.filter((b) => /I have to confess/.test(b.g.learn || '')).map((b) => b.id), ['confess']);
  await ctx.close();
});

// ---- the 3Blue1Brown pass: questions before steps, moving equations, live bars, color-linked captions

test('the solution: each line is built from the one above, and the finished table reads every line in order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-number'));
  await settle(page);
  const rows = await page.$$eval('[data-cell="s"]', (e) => e.map((x) => x.textContent.replace(/\s+/g, '')));
  assert.deepEqual(rows.map((r) => r.replace(/−/g, '-')), ['4(x-2)=4x-8', '7+x=4x-8', '7=3x-8', '15=3x', '5=x', 'x=5']);
  await ctx.close();
});

test('gather: before line 3 the learner is asked what to take from both sides, and no property is named yet', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'gather'));
  await settle(page);
  const cap = await text(page, '#caption');
  assert.match(cap, /What could we take away from both sides\?/);
  assert.doesNotMatch(cap, /subtract/i);
  assert.equal(await page.$$eval('[data-row="sub"][data-cell="s"]', (e) => e.length), 0, 'line 3 is not written yet');
  await ctx.close();
});

test('any number: a piece c glides on both bars and their lengths stay equal; then a + c = b + c, and ac = bc after stretching', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ends = () => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  await goTo(page, await idx(page, 'any-number'));
  await settle(page);
  // mid-glide both readouts agree
  for (let k = 0; k < 4; k++) {
    await page.waitForTimeout(700);
    const v = await ends();
    const teal = v.filter(([t, c]) => c === 'rgb(92, 208, 179)' && /^[\d.]+$/.test(t)).map(([t]) => t), gold = v.filter(([t, c]) => c === 'rgb(240, 172, 95)' && /^[\d.]+$/.test(t)).map(([t]) => t);
    if (teal.length && gold.length) assert.deepEqual(teal, gold, 'both bars read the same length');
  }
  await page.waitForFunction(() => /then/.test(document.getElementById('labels').innerText), null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  let t = norm(await stageText(page));
  assert.ok(t.includes('ifa=b,thena+c=b+c'), t);
  const v1 = (await ends()).map(([s]) => s);
  assert.equal(v1.filter((s) => s === '7.5').length, 2, `both bars end at 7.5: ${v1}`);
  await goTo(page, await idx(page, 'multiply'));
  await settle(page);
  await page.waitForFunction(() => /ac/.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  t = norm(await stageText(page));
  assert.ok(t.includes('ifa=b,thenac=bc') && !t.includes('+c'), t);
  const v2 = (await ends()).map(([s]) => s);
  assert.equal(v2.filter((s) => s === '10').length, 2, `both bars end at 10: ${v2}`);
  assert.match(await text(page, '#caption'), /multiplication property/);
  // the two-equation form: "and c = d" comes in and the right-hand c becomes d
  await goTo(page, await idx(page, 'c-equals-d'));
  await settle(page);
  await page.waitForFunction(() => /bd/.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 60000 });
  await page.waitForTimeout(1200);
  t = norm(await stageText(page));
  assert.ok(t.includes('ifa=bandc=d,thenac=bd') && !t.includes('ac=bc'), t);
  assert.match(await capN(page), /a\+c=b\+d/);
  await ctx.close();
});

test('substitution: the learner is asked first, then 3 takes y’s place and x − y = 10 becomes x − 3 = 10', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'substitution'));
  await settle(page);
  await page.waitForFunction(() => /if/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  let t = norm(await stageText(page));
  assert.ok(t.includes('x−y=10') && t.includes('ify=3'), t);
  assert.ok(!t.includes('x−3=10'), 'the answer waits for the next step');
  assert.match(await text(page, '#caption'), /what does the equation become\?/);
  await goTo(page, await idx(page, 'substitute'));
  await settle(page);
  await page.waitForFunction(() => /then/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  await page.waitForTimeout(800);
  t = norm(await stageText(page));
  assert.ok(t.includes('thenx−3=10') && t.includes('x−y=10') && t.includes('ify=3'), t);
  assert.match(await text(page, '#caption'), /substitution property/);
  await ctx.close();
});

test('captions are color-linked: sides teal and gold, c pink in the transitive law, at most three tinted names, never before a guess', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const teal = 'rgb(92, 208, 179)', gold = 'rgb(240, 172, 95)', pink = 'rgb(238, 143, 198)';
  // tinted names in the caption: runs of visible text of one tint color (KaTeX colors each glyph of a tinted name on its own,
  // so a run continues until uncolored ink or another color breaks it)
  const tinted = () => page.evaluate(() => {
    const cap = document.getElementById('caption'), out = [];
    let cur = null;
    const walk = document.createTreeWalker(cap, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (n.parentElement.closest('.katex-mathml')) continue;
      const t = n.textContent.replace(/\s+/g, '');
      if (!t) continue;
      const host = n.parentElement.closest('.tint, [style*="color"]');
      const col = host && cap.contains(host) ? getComputedStyle(host).color : null;
      if (!col) { cur = null; continue; }
      if (cur && cur[1] === col) cur[0] += t;
      else { cur = [t, col]; out.push(cur); }
    }
    return out;
  });
  await goTo(page, await idx(page, 'equation')); await settle(page);
  let c = await tinted();
  assert.ok(c.some(([s, col]) => s === '7+x' && col === teal), `7 + x is teal: ${JSON.stringify(c)}`);
  assert.ok(c.some(([s, col]) => s === '4(x−2)' && col === gold), `4(x − 2) is gold: ${JSON.stringify(c)}`);
  await goTo(page, await idx(page, 'transitive')); await settle(page);
  c = await tinted();
  for (const [w, col] of [['a', teal], ['b', gold], ['c', pink]]) assert.ok(c.some(([s, k]) => s === w && k === col), `${w}: ${JSON.stringify(c)}`);
  await goTo(page, await idx(page, 'substitute')); await settle(page);
  c = await tinted();
  assert.ok(c.some(([s, col]) => s === 'y' && col === teal) && c.some(([s, col]) => s === '3' && col === gold), JSON.stringify(c));
  for (const id of ['bars', 'which-property', 'squares', 'your-turn']) {
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    // which-property tints only line 4's two sides, 15 teal and 3x gold, as the table draws them (no hint of the reason)
    const want = id === 'which-property' ? [['15', teal], ['3x', gold]] : [];
    assert.deepEqual(await tinted(), want, `${id}: nothing but the line asked about is tinted before the guess`);
  }
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const names = new Set((await tinted()).map(([s]) => s));
    assert.ok(names.size <= 3, `beat ${i}: ${[...names]}`);
  }
  await ctx.close();
});
