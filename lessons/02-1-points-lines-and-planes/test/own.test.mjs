// What is particular to this lesson: its numbers, and the explanations that follow each wrong answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, open, goTo, settle, idx, text, stageText, guessAndReveal } from './util.mjs';

const caption = (page) => text(page, '#caption');

test('ten points: 90 is the tempting answer and gets its own explanation, and 10 × 9 = 90 becomes 10 × 9 ÷ 2 = 45 on the stage', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'wrong', 2500);
  assert.match(await caption(page), /90 is tempting/);
  assert.match(await caption(page), /every line was counted from both its ends/);
  assert.match(await caption(page), /Half of 90: 45/);
  const seen = (await stageText(page)).replace(/\s/g, '');
  assert.match(seen, /10×9÷2=45/);
  assert.doesNotMatch(seen, /10×9=90/, 'the first equation turns into the second');
  await guessAndReveal(page, 'your-turn', 'right', 2500);
  assert.match(await caption(page), /^Right: 45/);
  await guessAndReveal(page, 'your-turn', 'other', 2500);
  assert.match(await caption(page), /Every line got counted from both its ends, so there are 45/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('ten points: the ring holds 10 dots and, after the reveal, all 45 lines', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right', 3000);
  const counts = await page.evaluate(() => {
    const s = window.scene;
    return { dots: s.mobs.filter((m) => m.constructor.name === 'Dot' && m.style.fill === '#ffffff').length, peri: s.mobs.filter((m) => m.constructor.name === 'PathMob' && m.style.stroke === '#8c93f5').length };
  });
  assert.equal(counts.dots, 10);
  assert.equal(counts.peri, 45, 'nine from the first point, 36 more');
  await ctx.close();
});

test('six points: the answer is 15 whatever the guess, and a wrong guess is named', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'six', 'right', 1500);
  assert.match(await caption(page), /^15\. A new point/);
  const seen = await stageText(page);
  assert.match(seen, /6\s*→\s*15|15/);
  for (const jump of ['+3', '+4', '+5']) assert.ok(seen.includes(jump), `the jump ${jump} is written`);
  await guessAndReveal(page, 'six', 'wrong', 1500);
  assert.match(await caption(page), /It’s 15\./);
  assert.match(await caption(page), /You guessed 12\./);
  await ctx.close();
});

test('the lines through 6 points are 15 in number', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'six', 'right', 2500);
  const lines = await page.evaluate(() => window.scene.mobs.filter((m) => m.constructor.name === 'PathMob' && m.style.stroke === '#8c93f5' && m.pts.length === 2 && m.space !== 'hud').length);
  assert.ok(lines >= 15, `${lines} periwinkle segments (lines and their arrowheads)`);
  await ctx.close();
});

test('A, B and C: no line holds all three, a wrong “yes” is told why, and the words follow', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'abc', 'right', 1500);
  assert.match(await caption(page), /^No\. Rule one gives just one line through/);
  await guessAndReveal(page, 'abc', 'wrong', 1500);
  assert.match(await caption(page), /^No line can\. Rule one gives just one line through .* misses/);
  // the learner's yellow pick stays beside the blue frame of the right answer
  const frames = await page.evaluate(() => window.scene.mobs.filter((m) => m.style && (m.style.stroke === '#ffff00' || m.style.stroke === '#58c4dd')).map((m) => m.style.stroke));
  assert.ok(frames.includes('#ffff00') && frames.includes('#58c4dd'), `yellow pick and blue truth: ${frames}`);
  // the names come in the next step, once the picture is there; C ends back off the line
  await goTo(page, await idx(page, 'collinear'));
  await settle(page);
  const seen = (await stageText(page)).replace(/\s/g, '');
  assert.match(seen, /noncollinear/);
  await ctx.close();
});

test('posts: each answer to “how many posts” gets its own caption', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'posts', 'right', 800);
  assert.match(await caption(page), /^Two\./);
  await guessAndReveal(page, 'posts', 'wrong', 800);
  assert.match(await caption(page), /^One post leaves the string free to swing/);
  await guessAndReveal(page, 'posts', 'three', 800);
  assert.match(await caption(page), /^Two already do it/);
  await ctx.close();
});

test('the plane settles onto the same A, B and C, and is named M', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'plane'));
  await settle(page);
  assert.match(await caption(page), /we name this one/);
  const st = await stageText(page);
  for (const id of ['A', 'B', 'C']) assert.match(st, new RegExp(`\\b${id}\\b`), `${id} is still on screen`);
  assert.match(st, /plane\s*M/);
  assert.doesNotMatch(st, /legs/);
  await ctx.close();
});

test('the confession asks which rule two straight lines through A and B would break, then names it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const learn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'bent').guide.learn);
  assert.match(learn, /I have to confess/);
  assert.match(learn, /two straight lines both passed through \$A\$ and \$B\$\. Which rule would that break\?/);
  await goTo(page, await idx(page, 'bent'));
  await settle(page);
  assert.match(await caption(page), /Which rule would that break\?/, 'the question stays up: no answer on the same step');
  await goTo(page, await idx(page, 'one-line'));
  await settle(page);
  assert.match(await caption(page), /That breaks rule one/);
  assert.match(await caption(page), /indirect proof/);
  assert.match(await caption(page), /cross at most once/);
  await ctx.close();
});

test('as m turns, it always shares exactly one point with ℓ, and that point stays on ℓ', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'once'));
  await settle(page);
  assert.match(await stageText(page), /points shared by ℓ and m: 1/);
  const x = await page.evaluate(() => window.scene.mobs.filter((m) => m.constructor.name === 'Dot' && m.r === 7).map((m) => m.p));
  assert.equal(x.length, 1, 'one crossing dot');
  const [cx, cy] = x[0];
  assert.ok(Math.abs(cy - 0.3 * (cx + 3)) < 1e-6, `the crossing (${cx}, ${cy}) lies on ℓ`);
  await ctx.close();
});

test('the teaser puts the dog’s lips at 6 and 9', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  assert.match(await caption(page), /one lip at 6, the other at 9/);
  const teal = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.style.color === 'rgb(92, 208, 179)').map((l) => l.textContent.trim()));
  assert.deepEqual(teal.sort(), ['6', '9']);
  await ctx.close();
});
