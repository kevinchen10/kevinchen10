import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal } from './util.mjs';

const GUESS = ['how-high', 'aob', 'longer', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/[\s\u200b]+/g, '').replace(/∣/g, '|').replace(/∘/g, '°').replace(/−/g, '-').replace(/'/g, '′');
const IDS = ['quote', 'landing', 'three-degrees', 'how-high', 'full-turn', 'degree', 'ten', 'ring', 'rays-ab', 'aob', 'coordinates', 'measure', 'symbol', 'half', 'center', 'turn', 'zero-side', 'other-end', 'cod', 'cod-bars', 'part-one', 'part-two', 'part-three', 'part-four', 'ruler-again', 'xy', 'longer', 'stretch', 'kinds', 'right-angle', 'obtuse', 'straight-angle', 'minutes', 'seconds', 'decimal', 'convert', 'your-turn', 'confess', 'scale', 'shrink', 'ruler', 'draw3', 'four-inches', 'height', 'resolve', 'takeaway', 'teaser'];
const afterReveal = async (page, id, kind) => {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT[id][kind](page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(800);
};

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and 46 designed beats, in order');
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Protractor Postulate');
  assert.equal(await page.title(), 'The Protractor Postulate');
  await ctx.close();
});

test('the lesson opens with the quote of a mathematician', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.beats[0].id), 'quote');
  await settle(page);
  await page.waitForTimeout(500);
  const seen = await stageText(page);
  assert.match(seen, /half-lines/);
  assert.match(seen, /Birkhoff/);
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

test('turn: Continue opens only after three different places, and every place shows its own coordinates', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  assert.equal(await nextLocked(page), true);
  assert.match(await stageText(page), /places 0 of 3/);
  const { tapWorld } = await import('./util.mjs');
  void tapWorld;
  const drags = [[[-0.625, 3.545], ['150', '40']], [[1.231, 3.383], ['170', '60']], [[-1.521, 3.263], ['145', '35']]];
  for (let k = 0; k < 3; k++) {
    const [to, seen] = drags[k];
    const [fx, fy] = await page.evaluate((p) => window.scene.cam.toScreen(p), [0, 3.6]);
    const [tx, ty] = await page.evaluate((p) => window.scene.cam.toScreen(p), to);
    await page.mouse.move(fx, fy); await page.mouse.down();
    await page.mouse.move((fx + tx) / 2, (fy + ty) / 2, { steps: 4 }); await page.mouse.move(tx, ty, { steps: 4 }); await page.mouse.up();
    await page.waitForTimeout(300);
    const t = norm(await stageText(page));
    for (const s of seen) assert.ok(t.includes(s), `turn ${k + 1} lacks ${s}`);
    assert.ok(t.includes(`${seen[0]}-${seen[1]}=110`), `turn ${k + 1} shows ${seen[0]} - ${seen[1]} = 110`);
    assert.match(t, new RegExp(`places${k + 1}of3`));
    assert.equal(await nextLocked(page), k < 2, `lock after turn ${k + 1}`);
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

test('aob: the rays sit on 50 and 160; the answer is 110 = 160 - 50, and a tap on 160 gets its own explanation', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'aob', 'right', 3500);
  assert.match(await text(page, '#caption'), /eleven 10° steps.*160 − 50 = 110/);
  // the words come only after the reveal, one step each: coordinates, then measure, then the sign for the measure
  const named = await page.evaluate(() => ['aob', 'coordinates', 'measure', 'symbol'].map((id) => window.LESSON.beats.findIndex((b) => b.id === id)));
  assert.deepEqual(named, [...named].sort((a, b) => a - b), 'coordinates, measure and the symbol follow the guess in that order');
  assert.doesNotMatch(await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'aob').guide.learn), /coordinate|measure/, 'the question does not use the words before they are named');
  await goTo(page, await idx(page, 'symbol'));
  await settle(page);
  await page.waitForTimeout(800);
  const seen = norm(await stageText(page));
  for (const s of ['50', '160', '160-50', '110', 'coordinates', 'measure']) assert.ok(seen.includes(s), `lacks ${s}`);
  await afterReveal(page, 'aob', 'wrong');
  assert.match(await text(page, '#caption'), /160 only says where ray OA is/);
  await afterReveal(page, 'aob', 'other');
  assert.match(await text(page, '#caption'), /250° is the long way around.*360 − 110 = 250/);
  await ctx.close();
});

test('longer: a tap on the longer-sided angle is explained, and the measures are 40° and 55°', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'longer', 'right', 5000);
  const seen = norm(await stageText(page));
  for (const s of ['40°', '55°']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /∠Y: 55° against 40°/);
  await afterReveal(page, 'longer', 'wrong');
  assert.match(await text(page, '#caption'), /sides are rays with no end.*∡X\s*=\s*40° and ∡Y\s*=\s*55°/);
  await afterReveal(page, 'longer', 'other');
  assert.match(await text(page, '#caption'), /Not the same.*∠Y opens wider/);
  await ctx.close();
});

test('your turn: half of 19 is 9.5 = 9°30′; the tempting 9°5′ is explained', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right', 4500);
  const seen = norm(await stageText(page));
  assert.ok(seen.includes('9.5°=9°30′'), 'lacks 9.5° = 9°30′');
  assert.match(await text(page, '#caption'), /half a degree is half of 60 minutes, 30 minutes/);
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT['your-turn'].wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await text(page, '#caption'), /The \.5 means half a degree, not 5 minutes/);
  await ctx.close();
});

test('resolve: the held guess comes back beside the measured 1,100 feet, and a far guess gets its own caption', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'how-high', 'wrong', 300);
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(3500);
  const seen = norm(await stageText(page));
  assert.ok(seen.includes('1,100'), 'the blue 1,100 is on screen');
  assert.match(await text(page, '#caption'), /You guessed 4,000 feet; it’s about 1,100/);
  assert.ok(seen.includes('0.21×5,280≈1,100'));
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
  const seen = await stageText(page);
  for (const s of ['degrees', 'Protractor Postulate', '|a − b|', 'not how long its sides', 'Acute', 'Right', 'Obtuse', 'Straight', '60 minutes', '60 seconds']) assert.ok(seen.includes(s), `the takeaway lacks ${s}`);
  for (const k of ['1', '2', '3', '4', '5']) assert.ok(seen.includes(k), `the takeaway lacks row ${k}`);
  await ctx.close();
});

test('first-timer order: each word is shown before it is used, and directions name the control', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn || '', teach: b.guide.teach || '' })));
  const first = (re) => g.findIndex((b) => b.id !== 'quote' && re.test(b.learn));
  const at = (id) => g.findIndex((b) => b.id === id);
  // where each word is defined, and the first caption that uses it
  // (angle, side, vertex and the word postulate come from earlier lessons; the Protractor Postulate is new here)
  for (const [word, id] of [[/\bdegrees?\b/i, 'three-degrees'], [/protractor/i, 'ring'], [/coordinate/i, 'coordinates'], [/\bmeasure\b/i, 'measure'], [/Protractor Postulate/, 'part-one'], [/absolute value/i, 'cod-bars'], [/counter-clockwise/i, 'ring'], [/\bminutes?\b/i, 'minutes'], [/to scale/i, 'shrink']]) {
    assert.ok(first(word) >= at(id), `${word} is used at ${g[first(word)].id}, before ${id} explains it`);
  }
  for (const b of g) {
    assert.doesNotMatch(b.learn, /tap your answer|drag the marker\.|drag the marker to/i, `${b.id} gives a direction without naming the control`);
    assert.doesNotMatch(b.teach, /tap your answer|drag the marker\.|drag the marker to/i, `${b.id} gives a direction without naming the control`);
  }
  await ctx.close();
});

test('captions are tinted like the figure: at most three tinted symbols, never green or red', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const seen = {};
  for (let i = 1; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const r = await page.evaluate(() => {
      const cap = document.getElementById('caption');
      const plain = [...cap.querySelectorAll('.tint')];
      // in a formula, KaTeX colors glyph by glyph: count each run of tinted glyphs as one symbol
      const base = getComputedStyle(cap).color;
      let tex = 0;
      const colors = plain.map((e) => getComputedStyle(e).color);
      for (const k of cap.querySelectorAll('.katex-html')) {
        let prev = null;
        for (const e of k.querySelectorAll('*')) {
          if (![...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim())) continue;
          const c = getComputedStyle(e).color, on = c !== base;
          if (on && c !== prev) { tex++; colors.push(c); }
          prev = on ? c : null;
        }
      }
      return { id: document.body.dataset.beatId, count: plain.length + tex, colors };
    });
    seen[r.id] = r.count;
    assert.ok(r.count <= 3, `${r.id} tints ${r.count} symbols`);
    for (const c of r.colors) assert.ok(!['rgb(131, 193, 103)', 'rgb(252, 98, 85)'].includes(c), `${r.id} tints in ${c}`);
  }
  // the coordinates teal and the measure gold where the subtraction is first written; the bars and part four in their formulas
  assert.equal(seen.measure, 3);
  assert.ok(seen['cod-bars'] >= 2 && seen['part-four'] === 3, JSON.stringify(seen));
  assert.equal(seen.landing, 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('moving rows: the coordinates stay above the subtraction, and the answers keep their left edge', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'measure'));
    await settle(page);
    await page.waitForTimeout(600);
    let t = norm(await stageText(page));
    assert.ok(t.includes('50and160:coordinates') && t.includes('160-50'), `measure at ${vp.width}: ${t}`);
    await goTo(page, await idx(page, 'convert'));
    await settle(page);
    await page.waitForTimeout(600);
    t = norm(await stageText(page));
    assert.ok(t.includes('20.7°=20°42′') && t.includes('0.7×60=') && t.includes('42′'), `convert at ${vp.width}: ${t}`);
    // the rewritten row starts where 20.7° started in the step before
    const left = () => page.evaluate(() => Math.min(...[...document.querySelectorAll('.katex')].filter((e) => /20\.7/.test(e.textContent)).map((e) => Math.round(e.getBoundingClientRect().left))));
    const after = await left();
    await goTo(page, await idx(page, 'decimal'));
    await settle(page);
    await page.waitForTimeout(600);
    assert.ok(Math.abs((await left()) - after) <= 2, `20.7° moved from ${await left()} to ${after} at ${vp.width}`);
    await ctx.close();
  }
});

test('half: ray OA swings on around and comes back; the measure is back to 110° and never shown above 180°', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, (await idx(page, 'half')) - 1);
  await settle(page);
  await page.evaluate((k) => { window.player.goTo(k); }, await idx(page, 'half')); // animated, so the swing can be watched
  await page.waitForFunction(() => document.body.dataset.mode === 'running', null, { timeout: 30000 }).catch(() => {});
  let top = 0;
  for (let k = 0; k < 90 && (await page.evaluate(() => document.body.dataset.mode)) !== 'done'; k++) {
    const nums = (norm(await stageText(page)).match(/(\d+)°/g) || []).map((x) => parseInt(x, 10));
    top = Math.max(top, ...nums.filter((x) => x !== 360));
    await page.waitForTimeout(150);
  }
  await settle(page);
  assert.ok(top <= 180, `a measure of ${top}° was shown`);
  assert.ok(top >= 150, `the swing did not open the angle wide (largest ${top}°)`);
  assert.ok(norm(await stageText(page)).includes('110°'), 'back to 110°');
  await ctx.close();
});

test('other-end reads the angle against the 180 end; the guess beats name the › arrow, and the practice beat says it is your turn', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'other-end'));
  await settle(page);
  await page.waitForTimeout(800);
  const t = norm(await stageText(page));
  assert.ok(t.includes('180-70=110°'), `other-end: ${t}`);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide.learn || ''])));
  for (const id of GUESS) assert.match(g[id], /then tap the › arrow\.$/, `${id} names the › arrow`);
  assert.match(g['your-turn'], /^Your turn:/);
  await ctx.close();
});
