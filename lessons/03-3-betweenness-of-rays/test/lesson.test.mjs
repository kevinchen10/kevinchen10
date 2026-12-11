import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, textC, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal, drag } from './util.mjs';

const GUESS = ['hard', 'inside', 'proof', 'bisect', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/−/g, '-');
const IDS = ['quote', 'zones', 'time-zones', 'date-line', 'easy', 'hard', 'er-ed', 'ex-ray', 'inside', 'x-coord', 'three-rays', 'abc', 'definition', 'flip', 'angles', 'measures', 'sum', 'theorem', 'proof-intro', 'proof', 'proof-add', 'proof-end', 'proof-subst', 'confess', 'bisect', 'bisects', 'halves', 'bisector-theorem', 'your-turn', 'resolve', 'sweep', 'six-pm', 'six-pm-coords', 'takeaway', 'teaser'];
const waitMode = (page, m) => page.waitForFunction((x) => document.body.dataset.mode === x, m, { timeout: 60000 });

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 34 designed beats, in order');
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Betweenness of Rays');
  assert.equal(await page.title(), 'Betweenness of Rays');
  await ctx.close();
});

test('the lesson opens with the quote', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.beats[0].id), 'quote');
  await settle(page);
  await page.waitForTimeout(500);
  const seen = await stageText(page);
  assert.match(seen, /between/);
  assert.match(seen, /Gauss/);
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
        await waitMode(page, 'done');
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
    await waitMode(page, 'asking');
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
  const plain = (t) => t.replace(/\*/g, '');
  for (const b of g) {
    assert.ok(plain(b.learn).length <= 135, `${b.id} learn is ${plain(b.learn).length} characters`);
    assert.ok(b.teach.length <= 55, `${b.id} teach is ${b.teach.length} characters`);
  }
  await ctx.close();
});

test('inside: 50 is between 20 and 90 and writes 20<x<90; 120 is outside and the order names ED as the middle ray', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'inside', 'right');
  assert.ok(norm(await stageText(page)).includes('20<50<90'));
  assert.match(await text(page, '#caption'), /Yes: its coordinate, 50, is between 20 and 90/);
  await goTo(page, await idx(page, 'inside'));
  await waitMode(page, 'asking');
  await ACT.inside.wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await waitMode(page, 'done');
  assert.match(await text(page, '#caption'), /At 120 it’s outside: .*ED is in the middle, not EX/);
  assert.ok(norm(await stageText(page)).includes('20<90<120'));
  await ctx.close();
});

test('x-coord: the small letter x names EX’s coordinate and the row reads 20 < x < 90', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'x-coord'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.ok(norm(await stageText(page)).includes('20<x<90'));
  assert.match(await text(page, '#caption'), /small letter x/);
  await ctx.close();
});

test('definition, then flip: the half-turn flips and the same middle ray reads 180 > 135 > 75', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'definition'));
  await settle(page);
  await page.waitForTimeout(1500);
  for (const s of ['0<45<105', 'a<b<c', 'a>b>c']) assert.ok(norm(await stageText(page)).includes(s), `definition lacks ${s}`);
  await goTo(page, await idx(page, 'flip'));
  await settle(page);
  await page.waitForTimeout(1500);
  const seen = norm(await stageText(page));
  for (const s of ['180>135>75', 'a<b<c', 'a>b>c']) assert.ok(seen.includes(s), `lacks ${s}`);
  await ctx.close();
});

for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
  test(`sum: three places give 15+55=70, 50+20=70, 70+40=110, the counter reads 3 of 3, captions fit (${vp.width})`, async () => {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'sum'));
    await waitMode(page, 'exploring');
    assert.equal(await nextLocked(page), true);
    assert.ok(norm(await stageText(page)).includes('30+40=70'), 'starts at 50: 30 + 40 = 70');
    assert.ok((await stageText(page)).includes('places 0 of 3'));
    const want = [['15+55=70', '1'], ['50+20=70', '2'], ['70+40=110', '3']];
    const pts = [[[1.928, 2.298], [2.457, 1.721]], [[2.457, 1.721], [1.026, 2.819]], [[1.026, 2.819], [-1.928, 2.298]]];
    for (let k = 0; k < 3; k++) {
      await drag(page, ...pts[k]);
      await page.waitForTimeout(500);
      const seen = await stageText(page);
      assert.ok(norm(seen).includes(want[k][0]), `lacks ${want[k][0]}`);
      assert.ok(seen.includes(`places ${want[k][1]} of 3`));
      assert.equal(await nextLocked(page), k < 2, `lock after ${k + 1} places`);
      assert.ok((await captionLines(page)) <= limit, `caption ${await text(page, '#caption')}`);
    }
    assert.ok(norm(await stageText(page)).includes('ED'), 'outside: the line names ED as the ray between');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('sum: EX dragged right onto ER (20) is not between: no sum, no 0 degree label, not counted', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sum'));
  await waitMode(page, 'exploring');
  await drag(page, [1.928, 2.298], [2.819, 1.026]);
  await page.waitForTimeout(600);
  const seen = await stageText(page);
  assert.ok(norm(seen).includes('EXliesalongER'), 'the row says EX lies along ER');
  assert.ok(!norm(seen).includes('isbetween:'), 'no betweenness sum is stated');
  assert.ok(!norm(seen).includes('0°'), 'no 0 degree label');
  assert.ok(seen.includes('places 0 of 3'), 'the place is not counted');
  assert.match(await text(page, '#caption'), /EX is on top of ER\. Try a new place\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('proof: the blank fills in blue with the Protractor Postulate; the ruler pick is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'proof', 'right');
  assert.ok(/Protractor Postulate/.test(await stageText(page)));
  assert.match(await text(page, '#caption'), /each measure is the difference of the rays’ coordinates, the larger minus the smaller/);
  await goTo(page, await idx(page, 'proof'));
  await waitMode(page, 'asking');
  await ACT.proof.wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await waitMode(page, 'done');
  assert.match(await text(page, '#caption'), /Close, but these are angles, not distances/);
  await ctx.close();
});

test('bisect: 55 gives 35 and 35, then the word and the theorem; 45 is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'bisect', 'right', 3500);
  assert.ok(norm(await stageText(page)).includes('55-20=35=90-55'), 'lacks 55-20=35=90-55');
  await goTo(page, await idx(page, 'bisector-theorem'));
  await waitMode(page, 'done');
  await page.waitForTimeout(800);
  const seen = norm(await stageText(page));
  for (const s of ['55-20=35=90-55', '35=', 'bisects', 'AngleBisectorTheorem']) assert.ok(seen.includes(s), `lacks ${s}`);
  await goTo(page, await idx(page, 'bisect'));
  await waitMode(page, 'asking');
  await ACT.bisect.wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await waitMode(page, 'done');
  assert.match(await text(page, '#caption'), /45 is half of 90, but ∠RED starts at 20, not 0/);
  await ctx.close();
});

test('your turn: EX at 160 makes 70 on each side of ED; the tempting 55 is explained, with a cross', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right', 3000);
  const seen = norm(await stageText(page));
  for (const s of ['90-20=70', 'x=70+90', 'x=160']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /ED bisects ∠REX, so/);
  assert.ok((await textC(page, '#caption')).includes('∡RED=90-20=70'));
  await goTo(page, await idx(page, 'your-turn'));
  await waitMode(page, 'asking');
  await ACT['your-turn'].wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await waitMode(page, 'done');
  assert.match(await text(page, '#caption'), /That bisects ∠RED\. Here ED must do the bisecting/);
  await page.waitForTimeout(1500);
  const cross = await page.evaluate(() => window.scene.mobs.some((m) => m.style && String(m.style.stroke).toLowerCase() === '#fc6255'));
  assert.ok(cross, 'the wrong pick gets a red cross');
  await ctx.close();
});

test('resolve: the learner’s held answer returns; the date line at 6 p.m. has coordinates 0, 45, 105 between the 3 p.m. and 10 p.m. rays', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'hard', 'wrong', 200);
  await goTo(page, await idx(page, 'resolve'));
  await waitMode(page, 'done');
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt]').length), 2);
  assert.match(await text(page, '#caption'), /half-turn/);
  await goTo(page, await idx(page, 'six-pm'));
  await waitMode(page, 'done');
  await page.waitForTimeout(800);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt]').length), 0, 'the held Yes/No leaves once the date line has moved');
  assert.match(await text(page, '#caption'), /6 p\.m\./);
  await goTo(page, await idx(page, 'six-pm-coords'));
  await waitMode(page, 'done');
  await page.waitForTimeout(800);
  const seen = await stageText(page);
  for (const s of ['0', '45', '105']) assert.ok(seen.split(/\s+/).includes(s), `lacks coordinate ${s}`);
  assert.match(await text(page, '#caption'), /15° an hour/);
  await ctx.close();
});

test('proof steps: step 3 appears only after the guess; step 4 adds, then b and −b drop out; step 5 substitutes ∡AOC', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'proof'));
  await waitMode(page, 'asking');
  assert.ok(!norm(await stageText(page)).includes('=b-a'), 'step 3 waits for the guess');
  await goTo(page, await idx(page, 'proof-add'));
  await waitMode(page, 'done');
  await page.waitForTimeout(800);
  assert.ok(norm(await stageText(page)).includes('∡AOB+∡BOC=(b-a)+(c-b)'), 'step 4 adds the two lines');
  assert.ok(norm(await stageText(page)).includes('Prove:∡AOB+∡BOC=∡AOC'), 'the goal stays on screen under the table');
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt]').length), 0, 'the answered rule boxes have left');
  await goTo(page, await idx(page, 'proof-end'));
  await waitMode(page, 'done');
  await page.waitForTimeout(800);
  let seen = norm(await stageText(page));
  assert.ok(seen.includes('∡AOB+∡BOC=c-a') && !seen.includes('(c-b)'), 'step 4 rewritten to c − a');
  await goTo(page, await idx(page, 'proof-subst'));
  await waitMode(page, 'done');
  await page.waitForTimeout(800);
  seen = norm(await stageText(page));
  assert.ok(seen.includes('∡AOB+∡BOC=∡AOC'), 'step 5 reads the theorem');
  assert.ok(await page.evaluate(() => [...document.querySelectorAll('[data-row="s4"][data-cell="r"]')].some((e) => /Substitution/.test(e.textContent))), 'step 5 has its reason');
  await ctx.close();
});

test('halves: as ED turns and comes back, EX stays halfway and the rows end at 35 = ½ · 70', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'halves'));
  await waitMode(page, 'done');
  await page.waitForTimeout(800);
  const seen = norm(await stageText(page));
  for (const s of ['55-20=35=90-55', '35=35']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(seen, /35=\S{0,3}(12|21)\S{0,3}70/, 'the half against the whole: 35 = ½ · 70 (KaTeX puts the 2 of ½ first in the page text)');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('confess: the second table runs the proof for a > b > c and the theorem is named', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await waitMode(page, 'done');
  await page.waitForTimeout(800);
  const seen = norm(await stageText(page));
  for (const s of ['a>b>c', 'a-b', 'b-c', 'a-c', 'BetweennessofRaysTheorem']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.ok((await textC(page, '#caption')).includes('Ihavetoconfess:thatproofcoveredonlya<b<c'));
  await ctx.close();
});

test('teaser: 1902 and the 23 degree ramp are on screen', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'teaser'));
  await waitMode(page, 'done');
  const seen = await stageText(page);
  assert.ok(seen.includes('1902') && seen.includes('23'));
  await ctx.close();
});

test('takeaway: before the teaser, one step lists what to keep on screen', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.ok(ids.includes('takeaway'), 'there is a takeaway step');
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes just before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(500);
  const seen = (await stageText(page)).replace(/\u00a0/g, ' ');
  for (const s of ['half-turn', 'a < b < c or a > b > c', 'Betweenness of Rays Theorem', '∡AOB + ∡BOC = ∡AOC', 'bisect an angle', 'Angle Bisector Theorem']) assert.ok(seen.includes(s), `the takeaway lacks ${s}`);
  for (const k of ['1', '2', '3', '4']) assert.ok(seen.includes(k), `the takeaway lacks row ${k}`);
  await ctx.close();
});

test('first-timer order: each word is shown before it is used, and directions name the control', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn || '', teach: b.guide.teach || '' })));
  const first = (re) => g.findIndex((b) => b.id !== 'quote' && re.test(b.learn));
  const at = (id) => g.findIndex((b) => b.id === id);
  // where each word is defined, and the first caption that uses it
  for (const [word, id] of [[/time zones?/i, 'time-zones'], [/date line/i, 'date-line'], [/half-turn/i, 'three-rays'], [/\bx\b/, 'x-coord'], [/\bb\b/, 'abc'],
    [/OA‑OB‑OC/, 'definition'], [/Betweenness of Rays Theorem/, 'theorem'], [/bisect/i, 'bisects'], [/Angle Bisector Theorem/, 'bisector-theorem']]) {
    assert.ok(first(word) >= at(id), `${word} is used at ${g[first(word)].id}, before ${id} explains it`);
  }
  for (const b of g) {
    assert.doesNotMatch(b.learn, /tap your answer|tap it\.|drag it there|drag the marker\.|drag the marker to/i, `${b.id} gives a direction without naming the control`);
    assert.doesNotMatch(b.teach, /tap your answer|drag the marker\.|drag the marker to/i, `${b.id} gives a direction without naming the control`);
  }
  await ctx.close();
});
