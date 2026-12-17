// Checks the built site (dist/quantl, from build-site.mjs) in a real browser, served by python3 -m http.server.
//   node lessons/home/tools/check-site.mjs [outprefix] [laptop|winlaptop|phone ...]
// Screenshots go to <outprefix>-<screen>-<step>.png (default /tmp/site).
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
import { adsOn, stubGoogle } from './ads-stub.mjs';
import { solvePuzzle } from './daily-solve.mjs';

const [,, out = '/tmp/site', ...only] = process.argv;
const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const DIST = path.join(REPO, 'dist/quantl');
const SCREENS = {
  laptop: { width: 1280, height: 640 },
  winlaptop: { width: 1093, height: 530 },
  phone: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const screens = only.length ? only : Object.keys(SCREENS);
// the lessons the Learn panel counts: every ready lesson of the course, as built
const COURSE = JSON.parse(fs.readFileSync(path.join(DIST, 'course.js'), 'utf8').replace(/^window\.COURSE = /, '').replace(/;\s*$/, ''));
const ADS_ON = adsOn(DIST);
const READY = COURSE.chapters.flatMap(c => c.lessons).filter(l => l.status === 'ready').length;

const port = await new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', DIST], { stdio: 'ignore' });
const BASE = `http://127.0.0.1:${port}/`;
for (let i = 0; i < 50; i++) { try { await fetch(BASE); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }

const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log(`${cond ? '  ok  ' : '  FAIL'} ${msg}`); };
const browser = await chromium.launch();
try {
  for (const name of screens) {
    const vp = SCREENS[name];
    const laptop = name !== 'phone';
    console.log(`\n== ${name} ${vp.width}x${vp.height}`);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor || 1 });
    // an upright phone that chose "Keep it upright" on the turn card (check-turn.mjs tests the card): these checks are of the upright layouts
    await ctx.addInitScript(() => { try { localStorage.setItem('quantl-keep-upright', '1'); } catch (e) {} });
    if (ADS_ON) await stubGoogle(ctx);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(`pageerror ${page.url()}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console ${page.url()}: ${m.text()}`); });
    page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
    const shot = step => page.screenshot({ path: `${out}-${name}-${step}.png` });
    const settle = (ms = 3200) => page.waitForTimeout(ms);
    // the view shown. One ruler serves the course and its chapters and zooms between them in place, so its
    // element keeps the class of the route it was made for: there the selected point says which is shown
    // (a chapter point on the course, a lesson point in a chapter). Two views mid-transition read 'a+b'.
    const view = () => page.evaluate(() => {
      const vs = [...document.querySelectorAll('#stage > .q-view')].map(v => v.className.replace('q-view q-view-', ''));
      const on = document.querySelector('#stage > .q-view .zm-rv .zm-pt[aria-pressed="true"]');
      if (vs.length === 1 && (vs[0] === 'course' || vs[0] === 'chapter') && on) return on.classList.contains('chp') ? 'course' : 'chapter';
      return vs.join('+');
    });
    // where chapter 2's point sits on the screen: it moves as the ruler's range changes
    const ch2At = () => page.evaluate(() => { const r = document.querySelector('[data-zoom-key="ch-2"] .zm-tg')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
    const hash = () => page.evaluate(() => location.hash);
    const noScroll = async tag => {
      const s = await page.evaluate(() => { const st = document.getElementById('stage'); return { sh: st.scrollHeight, ch: st.clientHeight, sw: st.scrollWidth, cw: st.clientWidth, dw: document.documentElement.scrollWidth, iw: innerWidth, dh: document.documentElement.scrollHeight, ih: innerHeight }; });
      ok(s.sw <= s.cw && s.dw <= s.iw, `${tag}: no horizontal scroll (${s.sw}/${s.cw})`);
      if (laptop) ok(s.sh <= s.ch && s.dh <= s.ih, `${tag}: no vertical scroll (${s.sh}/${s.ch})`);
      else console.log(`        ${tag}: phone stage scrolls ${s.sh}/${s.ch}`);
    };

    // 1. home, with the wordmark drawing
    await page.goto(BASE);
    await settle(4000);
    await shot('1-home');
    ok(await view() === 'home', 'home view renders');
    const ink = await page.evaluate(() => { const c = document.querySelector('.zm-wm'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n; });
    ok(ink > 2000, `wordmark canvas has ink (${ink} px)`);
    ok(await page.title() === 'QuantL', 'title is QuantL');
    await noScroll('home');

    // 2. Learn -> Geometry -> chapter 1, by clicks
    await page.click('.zm-learn'); await settle();
    ok(await hash() === '#/learn' && await view() === 'learn', `Learn: ${await hash()} ${await view()}`);
    await shot('2-learn'); await noScroll('learn');
    await page.click('[data-zoom-key="geometry"] .zm-tg'); await settle();
    ok(await hash() === '#/learn/geometry' && await view() === 'course', `Geometry: ${await hash()} ${await view()}`);
    await shot('3-course'); await noScroll('course');
    await page.click('[data-zoom-key="ch-1"] .zm-tg'); await settle();
    ok(await hash() === '#/learn/geometry/1' && await view() === 'chapter', `chapter 1: ${await hash()} ${await view()}`);
    await shot('4-chapter1'); await noScroll('chapter 1');

    // 3. browser back zooms out, with chapter 1 still selected on the course line: the ruler zooms in
    //    place (one view; its range animates, so a point is between where it was and where it lands)
    const p0 = await ch2At();
    await page.goBack();
    await page.waitForTimeout(450);
    const mid = await page.evaluate(() => document.querySelectorAll('#stage > .q-view').length);
    const pMid = await ch2At();
    await shot('5a-back-mid');
    await settle();
    const p1 = await ch2At();
    {
      const ax = p0 && p1 && Math.abs(p1.x - p0.x) >= Math.abs(p1.y - p0.y) ? 'x' : 'y';
      const [a, m, b] = [p0, pMid, p1].map(q => (q ? q[ax] : NaN));
      const between = Math.abs(b - a) > 20 && Math.min(a, b) + 2 < m && m < Math.max(a, b) - 2;
      ok(mid === 1 && between, `back runs a zoom in place (${mid} view mid-frame; chapter 2's point ${ax} ${a.toFixed(0)} → ${m.toFixed(0)} → ${b.toFixed(0)})`);
    }
    ok(await hash() === '#/learn/geometry' && await view() === 'course', `back to course: ${await hash()} ${await view()}`);
    ok(await page.evaluate(() => document.querySelector('.zm-pt.on')?.dataset.zoomKey) === 'ch-1', 'course selects chapter 1 after back');
    await shot('5b-back-course');
    await page.goBack(); await settle();
    ok(await hash() === '#/learn' && await view() === 'learn', `back to learn: ${await hash()} ${await view()}`);
    await page.goBack(); await settle(3600);
    ok(await hash() === '' && await view() === 'home', `back to home: '${await hash()}' ${await view()}`);
    await page.goForward(); await settle();
    ok(await hash() === '#/learn' && await view() === 'learn', `forward to learn: ${await hash()} ${await view()}`);
    // a quick double forward: the second lands once the first zoom is over
    await page.goForward(); await page.waitForTimeout(200); await page.goForward(); await settle(5000);
    ok(await hash() === '#/learn/geometry/1' && await view() === 'chapter', `double forward ends on chapter 1: ${await hash()} ${await view()}`);

    // 2b. deep links
    for (const [h, v] of [['#/learn/geometry/1', 'chapter'], ['#/learn/geometry', 'course'], ['#/learn', 'learn'], ['#/learn/geometry/3', 'chapter'], ['#/learn/nowhere', 'learn'], ['#/learn/geometry/9', 'chapter'], ['#/learn/geometry/99', 'course']]) {
      await page.goto('about:blank'); await page.goto(BASE + h); await settle(2600);
      ok(await view() === v, `deep link ${h} opens ${v} (got ${await view()}, now ${await hash()})`);
    }
    ok(await hash() === '#/learn/geometry', `an unknown chapter's link is corrected to ${await hash()}`);
    await page.goto('about:blank'); await page.goto(BASE + '#/learn/geometry/1'); await settle();
    await shot('6-deeplink-chapter1');
    const h1 = await page.textContent('.zm-cur');
    ok(/Deductive Reasoning/.test(h1), `deep-linked chapter title: ${h1.trim()}`);

    // 4. open a lesson: the zero matrix, then the lesson plays its first beat
    const cont = page.locator('.zm-ol');
    const label = (await cont.textContent()).trim();
    await cont.click();
    await page.waitForTimeout(900); await shot('7a-wipe');
    await page.waitForURL(/\/learn\/[^/]+\/\?mode=(learn|teach)$/, { timeout: 15000 });
    await page.waitForFunction(() => window.player && window.player.started && document.body.dataset.beat === '0', null, { timeout: 15000 });
    await page.waitForTimeout(2500);
    const lesson = await page.evaluate(() => ({ title: document.title, beat: document.body.dataset.beat, mode: document.body.dataset.lessonMode, chooser: getComputedStyle(document.getElementById('chooser')).display, link: document.getElementById('quantl-home')?.getAttribute('href'), cap: document.getElementById('caption').textContent.trim().slice(0, 60), shapes: document.querySelectorAll('#world *').length + document.querySelectorAll('#labels *').length }));
    ok(lesson.beat === '0' && lesson.chooser === 'none' && lesson.shapes > 0, `lesson "${lesson.title}" (${label}) plays beat ${lesson.beat} in ${lesson.mode} mode: ${lesson.shapes} shapes, "${lesson.cap}"`);
    await shot('7b-lesson');
    const overlap = await page.evaluate(() => { const a = document.getElementById('quantl-home').getBoundingClientRect(), b = document.getElementById('mode-label').getBoundingClientRect(); return { gap: a.left - b.right, top: a.top, h: a.height, vis: getComputedStyle(document.getElementById('quantl-home')).visibility }; });
    ok(overlap.gap >= 0, `QuantL link sits right of the mode label (gap ${overlap.gap.toFixed(1)} px)`);

    // 5. its QuantL link returns home, to the lesson's chapter
    ok(lesson.link === '../../#/learn/geometry/1', `QuantL link href ${lesson.link}`);
    await page.click('#quantl-home');
    await page.waitForURL(u => u.href === BASE + '#/learn/geometry/1', { timeout: 10000 });
    await settle(2600);
    ok(await view() === 'chapter', 'QuantL link lands on the chapter view');
    await shot('8-back-home');

    // 4b. the browser's back button from a lesson (page may come back from the bfcache)
    await page.locator('.zm-ol').click();
    await page.waitForURL(/\/learn\/[^/#]+\/\?mode=/, { timeout: 15000 });
    await page.waitForTimeout(1500);
    await page.goBack(); await settle(4000);
    const back = await page.evaluate(() => ({ v: [...document.querySelectorAll('#stage > .q-view')].length, covered: !!document.querySelector('#stage > svg'), hash: location.hash }));
    ok(back.v === 1 && !back.covered && back.hash === '#/learn/geometry/1', `back from a lesson shows the chapter uncovered (${JSON.stringify(back)})`);
    await shot('8b-back-from-lesson');

    // 6. the daily game, from the home: one card, two buttons side by side, "Try version 1" (the original game,
    // play/v1/) and "Try version 2" (the Daily, play/; with the game ads on, play/ is a shell and the game is in its #qg-frame).
    // Each leaves the home through the zero-matrix wipe, which starts at the pressed button's rule.
    await page.goto(BASE); await settle(3000);
    const card = await page.evaluate(() => {
      const c = document.querySelector('.zm-game').getBoundingClientRect();
      const bs = [...document.querySelectorAll('.zm-game button')].map(b => { const r = b.getBoundingClientRect(); return { text: b.textContent.trim(), l: r.left, r: r.right, t: r.top, b: r.bottom, h: r.height }; });
      return { bs, c: { l: c.left, r: c.right }, iw: innerWidth, status: (document.querySelector('.zm-game').getAttribute('aria-label') || '').replace(/^The Daily Math Game, No\. \d+: /, ''), title: document.querySelector('.zm-gt').textContent.trim(), text: document.querySelector('.zm-game').innerText.replace(/\s+/g, ' ').trim() };
    });
    const [b1, b2] = card.bs;
    ok(card.bs.length === 2 && b1.text === 'Try version 1' && b2.text === 'Try version 2' && card.title === 'The Daily Math Game',
      `the game card: "${card.title}" with two buttons, ${card.bs.map(b => `"${b.text}"`).join(' and ')}`);
    ok(card.bs.length === 2 && Math.abs(b1.t - b2.t) < 1 && b1.r <= b2.l && b2.r <= Math.min(card.c.r, card.iw) + 0.5 && b1.l >= card.c.l - 0.5 && b1.h >= 44 && b2.h >= 44,
      `the two buttons sit side by side inside the card and the screen, each at least 44 px tall (${JSON.stringify(card.bs.map(b => [Math.round(b.l), Math.round(b.r), Math.round(b.t), Math.round(b.h)]))}, card ${Math.round(card.c.l)}-${Math.round(card.c.r)})`);
    ok(card.status === "Play today's puzzle" && /^The Daily Math Game No\. \d+ · \w+, \w+ \d+ Try version 1 Try version 2$/.test(card.text),
      `the card shows only its title, No. and date, cards and the two buttons ("${card.text}"; read aloud: ${card.status})`);
    await noScroll('home with the game card');
    // the first 400 ms after a click of the n-th button: the zero matrix covers the stage, from that button's rule
    const wipe = n => page.evaluate(n => new Promise(res => {
      const bs = document.querySelectorAll('.zm-game button'), home = document.querySelector('#stage > .q-view-home');
      let zeros = 0, ruleHidden = false, otherHidden = false, scaled = false; const t0 = performance.now();
      const look = () => {
        zeros = Math.max(zeros, document.querySelectorAll('#stage > svg[data-q-overlay]').length);
        ruleHidden = ruleHidden || getComputedStyle(bs[n].querySelector('[data-rule]')).visibility === 'hidden';
        otherHidden = otherHidden || getComputedStyle(bs[1 - n].querySelector('[data-rule]')).visibility === 'hidden';
        scaled = scaled || /scale/.test(home.style.transform);
        if (performance.now() - t0 < 400) requestAnimationFrame(look); else res({ zeros, ruleHidden, otherHidden, scaled });
      };
      bs[n].click(); requestAnimationFrame(look);
    }), n);
    const w2 = await wipe(1);
    ok(w2.zeros > 0 && w2.ruleHidden && !w2.otherHidden && !w2.scaled, `Try version 2 leaves through the zero matrix, from its own rule (${JSON.stringify(w2)})`);
    await page.waitForURL(BASE + 'play/', { timeout: 15000 });
    await settle(3500);
    await shot('9a-play');
    const game = () => page.frames().find(f => /\/play\/game\.html$/.test(f.url())) || page.mainFrame();
    const gameHome = await game().evaluate(() => ({ start: !!document.getElementById('start'), no: (document.getElementById('hudNo') || {}).textContent || '',
      learn: !!document.getElementById(innerWidth > 640 ? 'quantl-learn' : 'quantl-learn-btn') }));
    ok(gameHome.start && /^No\. \d+$/.test(gameHome.no) && gameHome.learn, `play/ (version 2) shows the daily puzzle's start screen, with its No. and the Learn link (${JSON.stringify(gameHome)})`);
    const solved = await solvePuzzle(game(), page);
    const res = await game().evaluate(() => ({ time: (document.getElementById('results').textContent.match(/\d+:\d\d\.\d/) || [''])[0],
      again: (document.getElementById('again') || {}).textContent?.trim() || null, rank: ((document.querySelector('#results .rank') || {}).textContent || '').replace(/\s+/g, ' ').trim(),
      simulated: /simulated/i.test(document.getElementById('results').innerHTML) }));
    const time = res.time;
    ok(solved && !!time, `today's puzzle solved in version 2 (${time})`);
    ok(res.again === 'Play again for practice' && /^#\d[\d,]* of \d[\d,]* ?· ?faster than \d+% of solvers$/.test(res.rank) && !res.simulated,
      `version 2's results: Play again for practice, a rank "#N of M · faster than X% of solvers", and nothing says the curve is simulated (${JSON.stringify(res)})`);
    await shot('9b-solved');
    // one ranked try a day: back at the game's start screen after today's run, Start has become Play again for practice
    await page.goto(BASE + 'play/'); await settle(3500);
    const again = await game().evaluate(() => ({ start: ((document.getElementById('start') || {}).textContent || '').trim(), seen: /You solved today's puzzle/.test(document.getElementById('home').textContent) }));
    ok(again.seen && again.start === 'Play again for practice', `version 2 after today's run: the solve, and Start reads Play again for practice (${JSON.stringify(again)})`);
    await page.goto(BASE); await settle(4000);
    const after = await page.evaluate(() => ({ text: document.querySelector('.zm-game').innerText.replace(/\s+/g, ' ').trim(), status: (document.querySelector('.zm-game').getAttribute('aria-label') || '').replace(/^The Daily Math Game, No\. \d+: /, ''), mark: document.querySelector('.zm-gr svg').getAttribute('aria-label'),
      date: document.querySelector('.zm-gd').textContent.trim(), buttons: [...document.querySelectorAll('.zm-game button')].map(b => b.textContent.trim()) }));
    ok(after.status === `Solved in ${time}` && after.text === card.text && after.mark === "Today's puzzle: solved" && after.date.startsWith(gameHome.no + ' · ') && after.buttons.join() === 'Try version 1,Try version 2',
      `the home shows the solve, as the game saved it, and both buttons stay: ${JSON.stringify(after)}`);
    await shot('9c-home-solved');
    // version 1, the original game, at play/v1/: its start screen, its Learn link back to the home's Learn view, the
    // legal pages one level up, and no Monthly Teasers (taken out: no button, and the old links open the game)
    const w1 = await wipe(0);
    ok(w1.zeros > 0 && w1.ruleHidden && !w1.otherHidden && !w1.scaled, `Try version 1 leaves through the zero matrix, from its own rule (${JSON.stringify(w1)})`);
    await page.waitForURL(BASE + 'play/v1/', { timeout: 15000 });
    await settle(3500);
    await shot('9d-play-v1');
    const v1 = await page.evaluate(async () => ({
      start: [...document.querySelectorAll('#controls button, #primary')].some(b => b.textContent.trim() === 'Start'),
      no: (document.getElementById('hud-num') || {}).textContent || '',
      learn: innerWidth > 640 ? document.getElementById('quantl-learn')?.href : document.getElementById('quantl-learn-btn') && getComputedStyle(document.getElementById('quantl-learn-btn')).display !== 'none' && 'button',
      legal: [...document.querySelectorAll('a[href$=".html"]')].map(a => new URL(a.href).pathname),
      teasers: [...document.querySelectorAll('button, a')].filter(b => /teaser/i.test(b.textContent)).length,
    }));
    ok(v1.start && /No\. \d+/.test(v1.no) && (v1.learn === BASE + '#/learn' || v1.learn === 'button') && v1.legal.length > 0 && v1.legal.every(p => /^\/play\/(terms|privacy|security)\.html$/.test(p)) && v1.teasers === 0 && !fs.existsSync(path.join(DIST, 'play/v1/music')),
      `play/v1/ (version 1) shows the original game's start screen, its Learn link, the legal pages in play/, no Monthly Teasers and no teaser music (${JSON.stringify(v1)})`);
    for (const q of ['?teasers', '?teaser=2026-11']) {
      await page.goto(BASE + 'play/v1/' + q); await settle(3500);
      const t = await page.evaluate(() => ({ start: document.getElementById('primary')?.textContent.trim(), hud: (document.getElementById('hud-num') || {}).textContent || '' }));
      ok(t.start === 'Start' && /No\. \d+/.test(t.hud), `play/v1/${q} (an old teaser link) opens the game's start screen (${JSON.stringify(t)})`);
    }
    // the site's icon as files (Google's results can't show a data: icon): at the root, and named by the home, the game and the legal pages
    {
      const got = [];
      for (const f of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png']) {
        const r = await fetch(BASE + f);
        got.push(`${f} ${r.status} ${r.headers.get('content-type')}`);
      }
      const pages = ['index.html', 'play/v1/index.html', 'play/terms.html'].map(f => [f, (fs.readFileSync(path.join(DIST, f), 'utf8').match(/<link rel="(icon|apple-touch-icon)"[^>]*>/g) || []).join(' ')]);
      ok(got.every(g => / 200 image\//.test(g)) && pages.every(([, l]) => /favicon\.ico\?v=/.test(l) && /favicon\.svg\?v=/.test(l) && /apple-touch-icon\.png\?v=/.test(l) && !/data:/.test(l)),
        `the icon is three files at the root, and the home, the game and the legal pages link them (${got.join(', ')})`);
    }
    // version 1's end screen (a finished day, seeded): its simulated rank and Play again for practice (home/site/v1-rank.js;
    // check-v1-rank.mjs plays it through)
    await page.goto(BASE + 'play/v1/?debug'); await settle(2500);
    await page.evaluate(() => {
      const app = window.__quantl.app, d = new Date(), p = n => String(n).padStart(2, '0'), day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
      const tasks = app.tasks.map(t => t.id);
      localStorage.setItem('quantl:day:' + day, JSON.stringify({ v: 1, day, fmt: 3, tasks, active: null, rounds: tasks.map((task, i) => ({ task, score: [80, 75, 60, 90, 40, 70][i], answer: null, timedOut: true })) }));
    });
    await page.goto(BASE + 'play/v1/?debug'); await settle(2500);
    if (/See your results/.test(await page.textContent('#primary'))) await page.click('#primary');
    await page.waitForFunction(() => window.__quantl?.app?.phase === 'end', null, { timeout: 20000 }).catch(() => {});
    await settle(15000);
    await shot('9e-play-v1-end');
    const v1end = await page.evaluate(() => {
      const line = document.getElementById('quantl-v1-rank'), b = document.getElementById('quantl-v1-again'), r = e => e && e.getBoundingClientRect();
      const inView = e => { const x = r(e); return !!x && x.width > 0 && x.left >= 0 && x.right <= innerWidth + 0.5 && x.bottom <= innerHeight + 0.5; };
      return { rank: line ? line.textContent.replace(/\s+/g, ' ').trim() : null, again: b ? b.textContent.trim() : null, total: document.getElementById('hud-total')?.textContent.trim(),
        seen: inView(line) && inView(b), sideways: document.documentElement.scrollWidth > innerWidth };
    });
    ok(v1end.total === '420' && /^#\d[\d,]* of \d[\d,]* · better than \d+% of players$/.test(v1end.rank || '') && v1end.again === 'Play again for practice' && v1end.seen && !v1end.sideways,
      `version 1's end screen: a simulated rank "#N of M · better than X% of players" and Play again for practice, on screen (${JSON.stringify(v1end)})`);
    await page.evaluate(() => Object.keys(localStorage).filter(k => /^quantl:(day|v1:run):/.test(k)).forEach(k => localStorage.removeItem(k)));
    if (laptop) {
      await page.click('#quantl-learn');
      await page.waitForURL(BASE + '#/learn', { timeout: 10000 }); await settle();
      ok(await view() === 'learn', 'version 1\'s Learn link lands on the home\'s Learn view');
    }
    await page.goto(BASE + 'play/terms.html'); await page.waitForTimeout(500);

    // 7. seeded progress: today's puzzle given up (the day's run, then a practice solve, which doesn't count) and two lessons show on the home
    await page.goto(BASE);
    // 1.1 on its last step (done), from the built course data so the seed follows the lesson's length
    const last11 = COURSE.chapters.flatMap(c => c.lessons).find(l => l.dir === '01-1-drawing-conclusions').beats - 1;
    await page.evaluate((last11) => {
      const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
      localStorage.setItem('quantl:daily:v1', JSON.stringify({ v: 1, attempts: [
        { id: 1, date: day, started_at: Date.now() - 9e5, finished_at: Date.now() - 8e5, time_ms: null, input_type: 'mouse', status: 'gave_up', ranked: true, introMs: 6640 },
        { id: 2, date: day, started_at: Date.now() - 6e5, finished_at: Date.now() - 5e5, time_ms: 42170, input_type: 'mouse', status: 'solved', ranked: false, introMs: 6640 }] }));
      localStorage.setItem('lesson-v1:drawing-conclusions', JSON.stringify({ i: last11, guesses: {} }));
      localStorage.setItem('lesson-v1:conditional-statements', JSON.stringify({ i: 5, guesses: {} }));
      localStorage.setItem('lesson-mode', 'learn');
    }, last11);
    await page.reload(); await settle(4000);
    await shot('10a-seeded-home');
    const g = await page.evaluate(() => ({ label: (document.querySelector('.zm-game').getAttribute('aria-label') || '').replace(/^The Daily Math Game, No\. \d+: /, ''), mark: document.querySelector('.zm-gr svg').getAttribute('aria-label'),
      cards: [...document.querySelectorAll('.q-cards rect')].map(r => r.getAttribute('stroke-opacity') || '1') }));
    ok(g.label === 'You gave up today', `the game card's status line: ${g.label}`);
    ok(g.mark === "Today's puzzle: given up" && g.cards.join() === '0.4,0.4,0.4,0.4', `the four cards, dimmed (${g.mark}: ${g.cards.join()})`);
    await page.click('.zm-learn'); await settle();
    await shot('10b-seeded-learn');
    const pp = await page.textContent('.zm-pp');
    ok(new RegExp(`1 of ${READY} lessons done`).test(pp), `learn panel: ${pp.trim()} (of ${READY} ready lessons)`);
    const nx = (await page.textContent('.zm-cont')).replace(/\s+/g, ' ').trim();
    ok(/Continue.*1\.2.*Conditional Statements/.test(nx), `continue: ${nx}`);
    await page.click('[data-zoom-key="geometry"] .zm-tg'); await settle();
    await page.click('[data-zoom-key="ch-1"] .zm-tg'); await settle();
    await shot('10c-seeded-chapter');
    // the chapter's own lessons: the ruler holds every point of the course, the rest are .off
    const dots = await page.evaluate(() => [...document.querySelectorAll('.zm-pt.lsn:not(.off) circle')].slice(0, 3).map(c => c.getAttribute('fill')));
    ok(dots[0] === '#58C4DD' && dots[1] === '#0e0e0e', `chapter dots: 1.1 done, 1.2 in progress (${dots.join()})`);

    ok(errors.length === 0, `no page errors${errors.length ? ':\n        ' + errors.join('\n        ') : ''}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(fails.length ? `\n${fails.length} FAILED:\n${fails.join('\n')}` : '\nall checks passed');
process.exitCode = fails.length ? 1 : 0;
