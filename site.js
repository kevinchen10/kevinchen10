/* QuantL: the real site. Mounts the "Sequence zoom" layout (layouts/zoom.js) on the core
   (core/quantl.js) over the whole viewport, with the api a layout expects backed by real data:
     - lesson progress from the lesson player's own save, localStorage 'lesson-v1:<slug of title>' = {i, guesses};
     - today's game from the game's save, localStorage 'quantl:daily:v1' = {v:1, attempts} (New York dates);
     - lessons live at learn/<dir>/; the game at play/ (version 2, the Daily) and play/v1/ (version 1, the original game).
   Views have real URLs: #/learn, #/learn/geometry, #/learn/geometry/<chapter>. A deep link opens
   straight at its view; the browser's back and forward run the matching camera zoom. */
(() => {
  const stage = document.getElementById('stage');
  const toastEl = document.getElementById('toast');
  const COURSE = window.COURSE && Array.isArray(window.COURSE.chapters) ? window.COURSE : { chapters: [] };

  /* ---------------- small helpers ---------------- */
  // Everything read from localStorage is untrusted: any script on this origin, an extension or the
  // user can write anything there. Reads are size-capped, parsed defensively and type-checked by
  // their callers; nothing read from storage is ever written into the page as markup.
  const MAX_STORED = 256 * 1024;
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const own = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
  const store = {
    get(k) { try { const v = localStorage.getItem(k); return typeof v === 'string' ? v : null; } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
    json(k) {
      const raw = store.get(k);
      if (!raw || raw.length > MAX_STORED) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    },
  };
  let toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 2600);
  }
  // lesson folders by name; a null-prototype map, so '__proto__', 'constructor' and the like are
  // never lessons. A folder name must be a plain slug before it can become part of a URL.
  const SAFE_DIR = /^[a-z0-9][a-z0-9-]{0,80}$/i;
  const lessons = Object.create(null);
  COURSE.chapters.forEach(c => (Array.isArray(c && c.lessons) ? c.lessons : []).forEach(l => {
    if (l && typeof l.dir === 'string' && SAFE_DIR.test(l.dir)) lessons[l.dir] = l;
  }));
  const lessonOf = dir => (typeof dir === 'string' && own(lessons, dir) ? lessons[dir] : null);

  /* ---------------- lessons ---------------- */
  // the player's key: 'lesson-v1:' + the title, lower-cased, each run of other characters a '-'
  // (lessons/shared/src/player.js, lessonKey)
  const lessonKey = title => 'lesson-v1:' + String(title || 'lesson').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  /** {i, beats}: i is how many beats have been reached (the player saves the 0-based beat it is on),
      so a lesson is done once its last beat has been reached. null when not started. */
  function progress(dir) {
    const l = lessonOf(dir);
    if (!l || l.status !== 'ready' || !Number.isInteger(l.beats) || l.beats < 1) return null;
    const saved = store.json(lessonKey(l.title));
    if (!isObj(saved) || typeof saved.i !== 'number' || !Number.isFinite(saved.i) || !(saved.i > 0)) return null;
    return { i: Math.min(l.beats, Math.floor(saved.i) + 1), beats: l.beats };
  }
  // the ad slots (ads.js), when the site carries ads; nothing otherwise
  const ads = f => { try { if (window.QuantLAds) f(window.QuantLAds); } catch (e) { console.error(e); } };
  const mode = () => { const m = store.get('lesson-mode'); return m === 'teach' ? 'teach' : 'learn'; };
  const setMode = m => { if (m === 'learn' || m === 'teach') { store.set('lesson-mode', m); ads(a => a.mode(m)); } };

  /* ---------------- leaving the site ---------------- */
  // The core covers the stage with zeros, then calls api.open / api.playGame and uncovers once
  // that resolves. We navigate away instead, so resolve only if this page comes back from the
  // back/forward cache (or, as a fallback, if the navigation never happened).
  function leaveFor(url) {
    // only ever a relative path this file built itself (learn/<slug>/, play/, play/v1/): never a URL from input
    if (typeof url !== 'string' || !/^(learn|play)\//.test(url)) return Promise.resolve();
    try { location.assign(url); } catch (e) { return Promise.resolve(); }
    return new Promise(res => {
      let settled = false;
      const done = () => { if (settled) return; settled = true; removeEventListener('pageshow', onShow); res(); };
      const onShow = e => { if (e.persisted) done(); };
      addEventListener('pageshow', onShow);
      setTimeout(done, 8000);
    });
  }

  /* ---------------- the daily game ---------------- */
  // The game's day is the New York date (daily/src/daily.src.html, etDate), whatever the device's clock zone,
  // and puzzle No. 1 is that date on 2026-12-15 (the schedule's launch).
  const NY = (() => { try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }); } catch (e) { return null; } })();
  function nyDate(t) {
    const p = {};
    if (NY) for (const x of NY.formatToParts(t)) p[x.type] = x.value;
    // without time zone data, the device's own date
    if (!p.year) { const d = new Date(t); return [d.getFullYear(), d.getMonth() + 1, d.getDate()]; }
    return [Number(p.year), Number(p.month), Number(p.day)];
  }
  const LAUNCH = Date.UTC(2026, 11, 15); // puzzle No. 1
  const pad2 = n => String(n).padStart(2, '0');
  const STATUS = { solved: 'done', gave_up: 'done', abandoned: 'abandoned' };
  /** Today's puzzle, from the game's save, localStorage 'quantl:daily:v1' = {v:1, attempts:[{id, date, status, time_ms, ranked, ..}]}.
      status: 'new' (no run today), 'done' (today's run solved or given up) or 'abandoned' (started and left);
      timeMs: today's time when it was solved, else null. Only the day's first run counts (ranked: true);
      later runs are practice. */
  function game() {
    const [y, m, d] = nyDate(Date.now());
    const day = `${y}-${pad2(m)}-${pad2(d)}`, at = Date.UTC(y, m - 1, d);
    const saved = store.json('quantl:daily:v1');
    // the game's own rules (daily/src/solo.js, load): version 1 and an array of runs; anything else is no run
    const runs = isObj(saved) && saved.v === 1 && Array.isArray(saved.attempts) ? saved.attempts : [];
    let run = null;
    for (const a of runs) {
      if (!isObj(a) || !(Number.isInteger(a.id) && a.id > 0) || a.date !== day || a.ranked !== true || typeof a.status !== 'string' || !own(STATUS, a.status)) continue;
      // a solve needs a real time (positive, finite, under a day)
      if (a.status === 'solved' && !(typeof a.time_ms === 'number' && a.time_ms > 0 && a.time_ms < 864e5)) continue;
      run = a; break;
    }
    return {
      no: Math.round((at - LAUNCH) / 864e5) + 1,
      dateLabel: new Date(at + 12 * 36e5).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }),
      status: run ? STATUS[run.status] : 'new',
      timeMs: run && run.status === 'solved' ? Math.round(run.time_ms) : null,
      url: 'play/',
    };
  }

  /* ---------------- the api ---------------- */
  // thumbnails: only a lesson's own entry, and only an inline raster image (course-data.mjs writes
  // JPEG data URLs), so a stray entry can never point an <img> at another URL or scheme
  function thumbs() {
    const out = Object.create(null), T = window.THUMBS;
    if (!isObj(T)) return out;
    for (const dir of Object.keys(lessons)) {
      const v = own(T, dir) ? T[dir] : null;
      if (typeof v === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(v)) out[dir] = v;
    }
    return out;
  }
  const api = {
    course: COURSE,
    thumbs: thumbs(),
    get game() { return game(); }, // read afresh each time a view renders
    progress,
    mode,
    setMode,
    open(dir) {
      const l = lessonOf(dir);
      if (!l) return;
      if (l.status !== 'ready') { toast(`“${l.title}” is coming soon`); return; }
      const m = mode();
      setMode(m);
      // the home has already asked Learn or Teach, so the lesson skips its own chooser
      return leaveFor(`learn/${encodeURIComponent(dir)}/?mode=${m}`);
    },
    guide(dir) {
      const l = lessonOf(dir);
      if (!l || l.status !== 'ready') return;
      if (l.guide === false) { toast(`“${l.title}” has no teacher’s guide yet`); return; }
      // in this same page, like a lesson: a viewer that hosts the site in a sandboxed frame blocks new tabs
      return leaveFor(`learn/${encodeURIComponent(dir)}/guide.html`);
    },
    // version 1: the original game (play/v1/); anything else: the Daily, version 2 (play/)
    playGame(version) {
      return leaveFor(version === 1 ? 'play/v1/' : 'play/');
    },
    toast,
  };

  /* ---------------- routes and URLs ---------------- */
  const DEPTH = { home: 0, learn: 1, course: 2, chapter: 3 };
  const hasChapter = n => COURSE.chapters.some(c => c && c.n === n);
  /** The route for a URL hash. The hash is untrusted input: it is only ever compared with fixed
      words and a short run of digits, and the result holds nothing copied from it. */
  function parse(hash) {
    // a real route is short: look at the first few segments of the first 200 characters only
    const parts = String(hash || '').slice(0, 200).replace(/^#\/?/, '').split('/').filter(Boolean).slice(0, 4)
      .map(s => { try { return decodeURIComponent(s); } catch (e) { return s; } });
    if (parts[0] !== 'learn') return { view: 'home' };
    // only Geometry has lessons; any other course is shown on the Learn line
    if (parts[1] !== 'geometry') return { view: 'learn' };
    // plain decimal digits only (not '0x1', '1e0', ' 1' or '-0'), and a chapter that exists
    const n = /^\d{1,3}$/.test(parts[2] || '') ? Number(parts[2]) : NaN;
    if (Number.isInteger(n) && hasChapter(n)) return { view: 'chapter', course: 'geometry', chapter: n };
    return { view: 'course', course: 'geometry' };
  }
  // only routes that went through parse() or clean() get here, so every part is a fixed word or an integer
  function urlFor(r) {
    const base = location.pathname + location.search;
    if (r.view === 'learn') return base + '#/learn';
    if (r.view === 'course') return `${base}#/learn/geometry`;
    if (r.view === 'chapter' && Number.isInteger(r.chapter)) return `${base}#/learn/geometry/${r.chapter}`;
    return base;
  }
  const same = (a, b) => isObj(a) && isObj(b) && a.view === b.view && (a.view !== 'chapter' || a.chapter === b.chapter);
  const clean = r => {
    const out = { view: isObj(r) && own(DEPTH, r.view) ? r.view : 'home' };
    if (out.view === 'course' || out.view === 'chapter') out.course = 'geometry';
    if ((out.view === 'course' || out.view === 'chapter') && Number.isInteger(r.chapter) && hasChapter(r.chapter)) out.chapter = r.chapter;
    else if (out.view === 'chapter') out.view = 'course'; // a chapter view needs a real chapter
    return out;
  };
  /** The route for the current URL; the history entry's own route (which may remember the
      chapter a course view had selected) when it agrees with the URL. */
  function routeHere(state) {
    const r = parse(location.hash);
    const s = isObj(state) ? state.route : null;
    return s && same(s, r) ? clean(s) : r;
  }

  /** How to move between two views: the zoom the layout itself uses for that step. */
  function plan(from, to) {
    const cur = [...stage.querySelectorAll(':scope > .q-view')].pop();
    const q = sel => (cur ? cur.querySelector(sel) : null);
    const df = DEPTH[from.view], dt = DEPTH[to.view];
    if (from.view === 'home') return { from: q('.zm-learn'), opts: { transition: 'through' } };
    if (to.view === 'home') return { from: from.view === 'learn' ? q('[data-crumb="0"]') : null, opts: { transition: 'through' } };
    if (dt > df) {
      // in: from the learn line through Geometry's point, or from the chapter line through n's
      const key = from.view === 'learn' ? 'geometry' : `ch-${to.chapter}`;
      return { from: q(`[data-zoom-key="${key}"]`), opts: { transition: 'zoom-in' } };
    }
    if (dt < df) {
      // out: the place we were, inside the view we go back to
      const focus = to.view === 'learn' ? '[data-zoom-key="geometry"]' : `[data-zoom-key="ch-${from.chapter}"]`;
      return { from: null, opts: { transition: 'zoom-out', focus } };
    }
    return { from: null, opts: { transition: 'through' } }; // one chapter to another
  }

  /* ---------------- mount ---------------- */
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  let shown = routeHere(history.state);
  // on a phone held upright, Learn and its timeline ask to be turned sideways (turn.js); home never does
  const turnCard = r => { try { window.QuantLTurn?.setActive(r.view !== 'home'); } catch (e) { console.error(e); } };
  turnCard(shown);
  try { history.replaceState({ route: shown }, '', urlFor(shown)); } catch (e) {}
  let target = null;   // a route from history (back/forward) still to be shown
  let ours = false;    // the app is moving because we asked it to (not a click in the layout)
  let moves = 0;       // onRoute calls, to tell whether a go() really ran

  function onRoute(route) {
    moves++;
    const r = clean(route);
    shown = r;
    turnCard(r);
    ads(a => a.route(r, api.game));
    if (ours) return; // back/forward: the URL is already there
    if (target) return; // a click landed while back/forward waited: history wins, sync() follows
    try { history.pushState({ route: r }, '', urlFor(r)); } catch (e) {}
  }

  const app = QuantL.mountApp(stage, { views: LAYOUTS.zoom.views }, api, { initial: shown, onRoute, layoutClass: 'ly-zoom' });
  ads(a => a.route(shown, api.game));

  let syncing = false;
  async function sync() {
    if (syncing) return;
    syncing = true;
    try {
      for (let tries = 0; target && tries < 400; tries++) {
        if (same(target, shown)) { target = null; break; }
        let to = target;
        // back from a chapter: the course view opens with that chapter selected
        if (to.view === 'course' && shown.view === 'chapter' && to.chapter === undefined) to = { ...to, chapter: shown.chapter };
        const p = plan(shown, to);
        const before = moves;
        ours = true;
        try { await app.go(to, p.from, p.opts); } finally { ours = false; }
        // the app was busy with another move: wait for it, then try again
        if (moves === before) await QuantL.wait(0.15);
      }
    } finally { syncing = false; target = null; }
  }
  addEventListener('popstate', e => {
    target = routeHere(e.state);
    turnCard(target); // the card goes (or comes) with the address, before the views finish moving
    // a hand-typed or unknown address: show its nearest view under that view's own URL
    if (urlFor(target) !== location.pathname + location.search + location.hash) {
      try { history.replaceState({ route: target }, '', urlFor(target)); } catch (err) {}
    }
    sync();
  });

  // a hook for the tests (tools/test-site-input.mjs), only on ?debug: nothing ships it by default
  if (/^\?(?:.*&)?debug(?:[=&]|$)/.test(location.search)) window.__site = { api, app, get route() { return shown; } };
})();
