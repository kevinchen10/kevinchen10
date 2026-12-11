import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal, revealWithCaptions, mobsWhere } from './util.mjs';

const GUESS = ['which', 'build', 'four-right', 'parallel-count', 'plane-cards', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
const IDS = ['quote', 'cube', 'edges', 'gaps', 'which', 'mixed', 'crate', 'build', 'real', 'letters', 'slant', 'never-meet', 'one-plane', 'parallel', 'parallel-symbol',
  'meet', 'perpendicular', 'cross-lines', 'four-right', 'four-theorem', 'equal-right', 'parallel-count', 'sheet', 'plane-cards', 'card-two', 'card-four',
  'confess', 'space', 'sorted', 'your-turn', 'no-plane', 'resolve', 'takeaway', 'teaser'];
const PERI = '#8c93f5', GOLD = '#f0ac5f', PINK = '#ee8fc6', BLUE = '#58c4dd', YELLOW = '#ffff00', GREEN = '#83c167', RED = '#fc6255';

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 33 beats');
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Parallel and Perpendicular Lines');
  assert.equal(await page.title(), 'Parallel and Perpendicular Lines');
  await ctx.close();
});

test('the lesson opens with Bolyai’s quote', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.beats[0].id), 'quote');
  await settle(page);
  await page.waitForTimeout(500);
  const seen = await stageText(page);
  assert.match(seen, /strange new universe/);
  assert.match(seen, /Bolyai/);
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after the reveal (every caption a guess beat speaks)', async () => {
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
        const caps = await revealWithCaptions(page, id, kind, 200);
        for (const c of caps) assert.ok(c.lines <= limit, `${id} (${kind}) at ${vp.width}: ${c.lines} lines: ${c.text}`);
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
  const plain = (t) => t.replace(/\*/g, '').replace(/\$/g, '').replace(/\\angle /g, '∠').replace(/\\overline\{(\w+)\}/g, '$1').replace(/\\perp ?/g, '⊥').replace(/\\parallel ?/g, '∥');
  for (const b of g) {
    assert.ok(plain(b.learn).length <= 135, `${b.id} learn is ${plain(b.learn).length} characters`);
    assert.ok(b.teach.length <= 55, `${b.id} teach is ${b.teach.length} characters`);
  }
  await ctx.close();
});

test('cube (hook): the impossible cube has two circled crossings and two hands', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'cube'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await mobsWhere(page, (m, c) => m.r === 17 && m.style.stroke === '#888888'), 2, 'two grey rings');
  assert.equal(await mobsWhere(page, (m, c) => m.cls === null && m.pts && m.style.stroke === '#ffffff' && m.style.fill === '#000000'), 10, 'two hands: 4 fingers and a thumb each');
  await ctx.close();
});

test('which: the third cube is the impossible one; a tap on the second is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const caps = await revealWithCaptions(page, 'which', 'right');
  assert.match(caps[0].text, /The third mixes the two views: impossible/);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.BLUE && m.pts && m.pts.length === 4), 1, 'a blue frame on the third cube');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.YELLOW && m.pts && m.pts.length === 4), 1, 'the pick stays yellow');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.GREEN), 1, 'a green check beside a right pick');
  assert.equal(await mobsWhere(page, (m, c) => m.style.fill === '#ffffff' && m.style.fillOpacity > 0.1), 2, 'one face of each real cube is shaded; the third settles on neither');
  const wrong = await revealWithCaptions(page, 'which', 'wrong');
  assert.match(wrong[0].text, /That one’s real: a cube seen from below/);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.GREEN || m.style.stroke === c.RED), 0, 'no mark on a wrong pick');
  const other = await revealWithCaptions(page, 'which', 'other');
  assert.match(other[0].text, /That one’s real: a cube seen from above/);
  await ctx.close();
});

test('build and resolve: the answer is held, then judged against the crate at the end', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [kind, id, caption] of [['right', 'yes', /As you guessed: the photo shows a real crate/], ['wrong', 'no', /As a cube it’s impossible, but the photo shows a real crate/]]) {
    const caps = await revealWithCaptions(page, 'build', kind, 300);
    assert.match(caps[caps.length - 1].text, /Hold that thought/);
    assert.equal(await page.locator('[data-opt]').count(), 0, 'the boxes leave the stage while the answer is held');
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    await page.waitForTimeout(9000);
    assert.match(await text(page, '#caption'), caption);
    const frame = await page.evaluate((o) => window.scene.mobs.find((m) => m.attrs && m.attrs['data-opt'] === o).style.stroke, id);
    assert.equal(frame, YELLOW, 'the held guess is back, in yellow');
    assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.BLUE && m.pts && m.pts.length === 4 && m.style.fill === '#000000'), 2, 'the cut plank shows in blue: two pieces');
    const picked = await page.evaluate(() => window.scene.mobs.filter((m) => m.attrs && m.attrs['data-opt']).length);
    assert.equal(picked, 2);
  }
  await ctx.close();
});

test('slant: the left face is shaded and its corner D carries a right-angle mark; never-meet clears both', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'slant'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.match(await text(page, '#caption'), /run straight back.*squares too.*right angles/);
  assert.equal(await mobsWhere(page, (m, c) => m.style.fill === '#ffffff' && m.style.fillOpacity > 0.1), 1, 'the left face is shaded');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === '#ffffff' && m.pts && m.pts.length === 3), 1, 'one right-angle mark at D');
  await goTo(page, await idx(page, 'never-meet'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await mobsWhere(page, (m, c) => m.style.fill === '#ffffff' && m.style.fillOpacity > 0.01), 0, 'the left face lets go');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === '#ffffff' && m.pts && m.pts.length === 3), 0, 'the mark has left');
  await ctx.close();
});

test('parallel: DL and KT become whole lines, and the front face is the plane; the word comes before the sign', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'parallel'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.ok(norm(await stageText(page)).includes('parallel') && !(await stageText(page)).includes('∥'), 'the word alone');
  await goTo(page, await idx(page, 'parallel-symbol'));
  await settle(page);
  await page.waitForTimeout(500);
  const seen = norm(await stageText(page));
  assert.ok(seen.includes('parallel') && seen.includes('DL') && seen.includes('KT'));
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.PERI && m.pts && m.pts.length === 2 && m.style.width === 3), 2, 'DL and KT in periwinkle');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.PERI && m.pts && m.pts.length === 2 && m.style.width === 2.5), 2, 'two whole lines');
  assert.equal(await mobsWhere(page, (m, c) => m.style.fill === c.PERI && m.style.fillOpacity > 0.1), 1, 'the shared plane is shaded');
  await ctx.close();
});

test('perpendicular: DL and DK turn gold and a right-angle mark sits at D', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'perpendicular'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.GOLD && m.pts && m.style.width === 3), 2);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.PERI), 0, 'nothing is left in the parallel color');
  assert.ok(norm(await stageText(page)).includes('perpendicular'));
  await ctx.close();
});

test('four-right: four right angles, each with its reason; a tap on 1 is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const caps = await revealWithCaptions(page, 'four-right', 'right');
  assert.match(caps[0].text, /^Four\. .*each form a linear pair with.*are vertical angles: equal/);
  const seen = await stageText(page);
  assert.equal((seen.match(/linear pair/g) || []).length, 2);
  assert.equal((seen.match(/vertical angles/g) || []).length, 1, 'the note names vertical angles, not “vertical”');
  assert.ok(seen.includes('four right angles'));
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => /^90/.test(l.textContent.trim())).length), 4, 'all four angles read 90°');
  const other = await revealWithCaptions(page, 'four-right', 'wrong');
  assert.match(norm(other[0].text), /Allfour\.Alinearpairaddsto180°/);
  await ctx.close();
});

test('four-theorem and equal-right: each theorem is named in the caption and written on the stage', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [id, name, statement] of [['four-theorem', 'Four Right Angles Theorem', 'If two lines are perpendicular, they form four right angles.'], ['equal-right', 'Equal Right Angles Theorem', 'Any two right angles are equal.']]) {
    await goTo(page, await idx(page, id));
    await settle(page);
    await page.waitForTimeout(600);
    assert.ok((await text(page, '#caption')).includes(name), `${id} names the theorem`);
    const seen = await stageText(page);
    assert.ok(seen.includes(name) && seen.includes(statement), `${id} shows the theorem`);
    assert.equal(await page.locator('[data-opt]').count(), 0, 'the answer boxes have left');
  }
  await ctx.close();
});

test('parallel-count: three edges, KT, EB and RS, with their planes', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'parallel-count', 'right', 1200);
  assert.ok((await stageText(page)).includes('parallel to DL: 3'));
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.PERI && m.pts && m.style.width === 3.5), 3, 'three periwinkle edges');
  assert.equal(await mobsWhere(page, (m, c) => m.style.fill === c.PERI && m.style.fillOpacity > 0.1), 1, 'the slice through the cube stays shaded');
  const other = await revealWithCaptions(page, 'parallel-count', 'other');
  assert.match(other[0].text, /Three: KT, EB, and RS too/);
  await ctx.close();
});

test('plane-cards: cards 1 and 3 are true, 2 and 4 false; every wrong sort shows the score', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'plane-cards', 'right', 4000);
  const seen = await stageText(page);
  assert.ok(seen.includes('4 of 4 right'));
  assert.match(await text(page, '#caption'), /two lines perpendicular to a third come out parallel, not perpendicular/);
  await guessAndReveal(page, 'plane-cards', 'wrong', 1500);
  assert.ok((await stageText(page)).includes('2 of 4 right'));
  await ctx.close();
});

test('sheet: two lines named a and b are drawn on the sheet before the cards, and the cards are numbered', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sheet'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.match(await text(page, '#caption'), /small letter, like a/);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === '#ffffff' && m.pts && m.pts.length === 2 && m.style.width === 2.5), 2, 'lines a and b');
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.trim()).filter((t) => t === 'a' || t === 'b').sort()), ['a', 'b']);
  await goTo(page, await idx(page, 'plane-cards'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await page.waitForTimeout(600);
  assert.match(await page.evaluate(() => document.body.innerText), /1\. Two lines parallel to a third line/, 'the first card dealt carries its number');
  await ctx.close();
});

test('card-two and card-four: the two false cards are drawn on the sheet, one per beat, each caption restating the card’s claim', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'card-two'));
  await settle(page);
  await page.waitForTimeout(600);
  let seen = norm(await stageText(page));
  assert.ok(seen.includes('a∥b') && !seen.includes('r⊥q'), 'card 2 alone');
  assert.equal(await page.locator('[data-card], [data-bin]').count(), 0, 'the cards and bins have left');
  assert.match(await text(page, '#caption'), /^Card 2 claimed: if a and b are both ⊥ c, then a ⊥ b/);
  await goTo(page, await idx(page, 'card-four'));
  await settle(page);
  await page.waitForTimeout(600);
  seen = norm(await stageText(page));
  assert.ok(seen.includes('a∥b') && seen.includes('r⊥q'), 'both drawings on the sheet');
  assert.match(await text(page, '#caption'), /^Card 4 claimed: if r ∥ p and q ⊥ p, then r ∥ q/);
  await ctx.close();
});

test('confess and space: DK and DB are both perpendicular to DL; the card’s word "parallel" is struck out', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.match(await text(page, '#caption'), /^I have to confess: “they point the same way” only works on one flat sheet/);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.GOLD && m.pts && m.pts.length === 3), 2, 'two gold marks at D');
  await goTo(page, await idx(page, 'space'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.ok((await stageText(page)).includes('Two lines perpendicular to a third line are parallel to each other.'));
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.GOLD && m.pts && m.style.width === 3), 2, 'DK and DB');
  assert.equal(await mobsWhere(page, (m, c) => m.space === 'hud' && m.style.stroke === '#888888' && m.style.width === 2.5 && m.pts && m.pts.length === 2), 1, 'one grey strike');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === '#ffffff' && m.pts && m.pts.length === 3 && m.style.width === 2), 1, 'one large right-angle mark left, between DK and DB');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.GOLD && m.pts && m.pts.length === 3), 0, 'the gold marks have stepped aside, so the white one reads alone');
  assert.match(await text(page, '#caption'), /So in space, among solid things off the sheet, two lines ⊥ a third needn’t be parallel/);
  await ctx.close();
});

test('your turn: four edges are neither; the tempting 0 is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sorted'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === '#888888' && m.pts && m.pts.length === 2 && m.style.width === 2), 4, 'four gray edges are left before the question');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === '#ffffff' && m.pts && m.pts.length === 3), 4, 'a right-angle mark for each of the four gold edges');
  const caps = await revealWithCaptions(page, 'your-turn', 'right', 1500);
  assert.match(caps[0].text, /Four: BR, SE, KR and TS\. They never meet DL/);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.PINK && m.pts && m.style.width === 3.5), 4, 'four pink edges');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.GOLD && m.pts && m.style.width === 3), 4, 'four gold edges');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.PERI && m.pts && m.style.width === 3), 3, 'three periwinkle edges');
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.GREEN), 1);
  const wrong = await revealWithCaptions(page, 'your-turn', 'wrong', 1500);
  assert.match(wrong[0].text, /They look square to DL, but they never meet it, so they make no right angle with it\. Nor do they share a plane: four\./);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.RED), 1, 'a red cross only on the your-turn beat');
  const other = await revealWithCaptions(page, 'your-turn', 'other', 300);
  assert.match(other[0].text, /never meet DL \(so not perpendicular\) and share no plane with it \(so not parallel\): four/);
  await ctx.close();
});

test('no-plane: lines DL and KR pass each other, the front face is shaded, and the note says no plane holds both', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'no-plane'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.ok((await stageText(page)).includes('no plane holds both'));
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === c.PINK && m.pts && m.pts.length === 2 && m.style.width === 2.5), 1, 'the whole line through KR');
  assert.equal(await mobsWhere(page, (m, c) => m.style.fill === '#ffffff' && m.style.fillOpacity > 0.1), 1, 'the front face is shaded');
  assert.equal(await page.locator('[data-opt]').count(), 0);
  await ctx.close();
  // the drawn stretch of line KR never crosses line DL, at either size
  for (const vp of [LAPTOP, PHONE]) {
    const o = await open(vp, '?mode=learn');
    await goTo(o.page, await idx(o.page, 'no-plane'));
    await settle(o.page);
    await o.page.waitForTimeout(600);
    const crossed = await o.page.evaluate(([w, p]) => {
      const ls = window.scene.mobs.filter((m) => m.pts && m.pts.length === 2 && m.style.width === 2 && m.style.stroke === w && m.z === 6);
      const kr = window.scene.mobs.find((m) => m.pts && m.pts.length === 2 && m.style.width === 2.5 && m.style.stroke === p);
      return ls.length === 1 && kr ? window.G.segmentsCross(ls[0].pts[0], ls[0].pts[1], kr.pts[0], kr.pts[1]) : null;
    }, ['#ffffff', PINK]);
    assert.equal(crossed, false, `at ${vp.width} px the KR line must stay clear of the DL line`);
    await o.ctx.close();
  }
});

test('takeaway: the last beat before the teaser lists what to keep, the two definitions and both theorems by name', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1);
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(600);
  const seen = await stageText(page);
  for (const s of ['Parallel lines lie in one plane and never meet', 'Perpendicular lines form a right angle', 'Four Right Angles Theorem', 'Equal Right Angles Theorem', 'neither parallel nor perpendicular']) assert.ok(seen.includes(s), `takeaway lacks ${s}`);
  await ctx.close();
});

test('teaser: a star-shaped solid of 30 edges and 20 triangles', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.deepEqual(await page.evaluate(() => [FIG.STAR_EDGES.length, FIG.STAR_FACES.length]), [30, 20]);
  assert.equal(await mobsWhere(page, (m, c) => m.style.stroke === '#ffffff' && m.pts && m.pts.length === 2), 30);
  assert.match(await text(page, '#caption'), /1809/);
  assert.match(await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'teaser').guide.teach), /Chapter 4/);
  await ctx.close();
});
