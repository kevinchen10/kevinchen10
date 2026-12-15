// QuantL's ad slots (docs/superpowers/specs/2026-12-13-ads-design.md). The build ships this file only when
// lessons/home/site/ads.json names a publisher, with `window.QUANTL_ADS = {client, slots, privacyEffective}`
// on its first line, and loads it on the home (data-page="home"), the teacher's guides (data-page="guide") and the
// daily game's shell (data-page="game").
//   - home: a slot under the chapter view's lesson card (the same slot under the course view's "Open Geometry"), and one under the Daily Math Game once today's puzzle
//     is done (solved or given up). They live in their own layer in the stage, outside the views (the home rebuilds its views on
//     every move, and moving an ad's frame would reload it), shown only where they fit. None in Teach mode.
//   - guide: a slot after the guide, one before the section nearest its middle, and a rail on wide screens;
//     none printed. Personalized only when the device is in Teach mode.
//   - game: the shell (play/index.html) frames the game (play/game.html). A rail each side on a laptop, a strip
//     above the game on a phone, folded away while the puzzle is played. None in Teach mode.
// Google's script is requested when the first slot appears; each slot asks for one ad per page load.
(function () {
  'use strict';
  const C = window.QUANTL_ADS;
  if (!C || !/^ca-pub-\d{16}$/.test(C.client || '')) return;
  const PAGE = (document.currentScript && document.currentScript.dataset.page) || '';
  const GOOGLE = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${C.client}`;
  const LABEL = 18 + 6, GAP = 40, BOTTOM = 8, SHORT = 460;
  const store = {
    get(k) { try { const v = localStorage.getItem(k); return typeof v === 'string' ? v : null; } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };
  const teach = () => store.get('lesson-mode') === 'teach';
  let dead = false;      // the ad script failed, or (home) Teach mode removed the slots: nothing more this page load
  let script = null;     // Google's script, once inserted

  function css(text) { const s = document.createElement('style'); s.textContent = text; document.head.appendChild(s); }
  function load(personal) {
    if (script) return;
    window.adsbygoogle = window.adsbygoogle || [];
    if (!personal) window.adsbygoogle.requestNonPersonalizedAds = 1;
    script = document.createElement('script');
    script.async = true; script.crossOrigin = 'anonymous'; script.src = GOOGLE;
    script.addEventListener('error', () => { dead = true; for (const s of document.querySelectorAll('.qa-slot')) s.remove(); });
    document.head.appendChild(script);
  }
  // fill a slot element: the label and one <ins>, then ask for its ad
  function fill(el, slotId, w, h, personal) {
    el.innerHTML = '';
    const label = document.createElement('div');
    label.className = 'qa-label'; label.textContent = 'Advertisement';
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.cssText = `display:inline-block;vertical-align:top;width:${w}px;height:${h}px`;
    ins.setAttribute('data-ad-client', C.client);
    ins.setAttribute('data-ad-slot', slotId);
    el.style.width = w + 'px';
    el.append(label, ins);
    load(personal);
    if (dead) return;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }

  /* ---------------- the guides ---------------- */
  // three slots: after the guide, before the section heading nearest the guide's middle, and a rail fixed in the
  // right margin on wide screens (160×600 from 1400 px, 300×600 from 1700). None printed.
  if (PAGE === 'guide') {
    css(`.qa-slot{margin:48px auto 24px;text-align:left}
.qa-slot .qa-label{font-size:13px;line-height:18px;letter-spacing:.04em;color:#666;margin-bottom:6px}
.qa-slot[data-slot="guideMid"]{margin:40px 0}
.qa-slot[data-slot="guideRail"]{position:fixed;top:24px;margin:0;z-index:5}
@media print{.qa-slot{display:none!important}}`);
    const personal = teach();
    const main = () => document.getElementById('guide');
    function middle() {
      const g = main();
      if (!g || !C.slots.guideMid) return;
      const secs = [...g.querySelectorAll(':scope > section')].slice(1); // between sections, never before the first
      if (!secs.length) return;
      const gr = g.getBoundingClientRect(), mid = gr.top + gr.height / 2;
      const at = secs.reduce((b, x) => (Math.abs(x.getBoundingClientRect().top - mid) < Math.abs(b.getBoundingClientRect().top - mid) ? x : b), secs[0]);
      const el = document.createElement('div');
      el.className = 'qa-slot'; el.dataset.slot = 'guideMid';
      g.insertBefore(el, at);
      const wide = g.clientWidth >= 800;
      fill(el, C.slots.guideMid, wide ? 728 : 300, wide ? 90 : 250, personal);
    }
    // the rail: made the first time the window is wide and tall enough, then shown or hidden as it resizes
    let rail = null;
    const railSize = () => (innerWidth >= 1700 ? 300 : innerWidth >= 1400 ? 160 : 0);
    function placeRail() {
      if (dead || !C.slots.guideRail) return;
      const g = main(), w = railSize();
      const fits = g && w && innerHeight >= 600 + LABEL + 48;
      if (!fits) { if (rail) rail.style.display = 'none'; return; }
      if (!rail) {
        rail = document.createElement('div');
        rail.className = 'qa-slot'; rail.dataset.slot = 'guideRail';
        rail.setAttribute('role', 'complementary'); rail.setAttribute('aria-label', 'Advertisement');
        document.body.appendChild(rail);
        fill(rail, C.slots.guideRail, w, 600, personal);
        rail.dataset.w = w;
      }
      const rw = +rail.dataset.w, gr = g.getBoundingClientRect(), gutter = innerWidth - gr.right;
      if (rw > gutter - 16) { rail.style.display = 'none'; return; } // at least 8 px clear on each side (made at 300, now too narrow for it)
      rail.style.display = '';
      rail.style.left = Math.round(gr.right + (gutter - rw) / 2) + 'px';
    }
    const start = () => {
      if (dead) return;
      const el = document.querySelector('.qa-slot[data-slot="guide"]');
      if (el && C.slots.guide) {
        const wide = (el.parentElement || document.body).clientWidth >= 800;
        el.hidden = false;
        fill(el, C.slots.guide, wide ? 728 : 300, wide ? 90 : 250, personal);
      }
      middle();
      placeRail();
      addEventListener('resize', placeRail);
    };
    const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200));
    if (document.readyState === 'complete') idle(start); else addEventListener('load', () => idle(start));
    window.QuantLAds = { route() {}, mode() {} };
    return;
  }
  /* ---------------- the game's shell ---------------- */
  // At least 1100×660: a 160×600 rail each side (300×600 from 1600 px wide), the game's frame between them, black
  // around. Under 760 px wide: a 320×50 strip above the frame on the start and results screens; while the puzzle is
  // played it folds to nothing and the game takes the screen. Each is asked for once per page load, when first
  // shown, and stays (no new ad between runs). Anywhere else, in Teach mode, or with the ad script blocked, the
  // frame fills the window as the game alone would.
  if (PAGE === 'game') {
    const frame = document.getElementById('qg-frame');
    if (!frame || teach()) return;
    const M = 24, STRIP = 8 + LABEL + 50 + GAP; // the strip: its margin, label and ad, then 40 px (a divider halfway) above the game
    css(`body.qg-rails #qg-frame{left:var(--qg-side);width:calc(100% - 2 * var(--qg-side));top:16px;height:calc(100% - 32px);outline:1px solid #262626}
body.qg-strip #qg-frame{top:calc(${STRIP}px + env(safe-area-inset-top,0px));height:calc(100% - ${STRIP}px - env(safe-area-inset-top,0px))}
#qg-frame{transition:top .25s ease,height .25s ease}
.qa-slot{text-align:left}
.qa-slot .qa-label{font-size:13px;line-height:18px;letter-spacing:.04em;color:#888;margin-bottom:6px}
.qa-slot[data-slot="gameRail"]{position:fixed;z-index:2}
.qa-strip{position:fixed;left:0;right:0;top:0;z-index:2;overflow:hidden;height:0;transition:height .25s ease;display:flex;justify-content:center;align-items:flex-start;box-sizing:border-box}
body.qg-strip .qa-strip{height:calc(${STRIP}px + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px)}
.qa-strip .qa-slot{margin-top:8px}
.qa-strip::after{content:"";position:absolute;left:50%;width:320px;margin-left:-160px;bottom:${GAP / 2}px;height:1px;background:#333}
.qa-strip .qa-slot{visibility:hidden;transition:visibility 0s .25s}
body.qg-strip .qa-strip .qa-slot{visibility:visible;transition:none}`);
    const rails = [];
    let strip = null, stripSlot = null;
    const railSize = () => (innerWidth >= 1600 ? 300 : 160);
    // the start screen and the results show the strip; the puzzle in play doesn't (the game shows one of its
    // #home, #play and #results layers; while it loads: the start screen)
    function between() {
      try {
        const p = frame.contentDocument && frame.contentDocument.getElementById('play');
        return !p || p.hidden;
      } catch (e) { return true; }
    }
    function layout() {
      const b = document.body;
      let side = false, top = false;
      if (!dead && C.slots.gameRail && innerWidth >= 1100 && innerHeight >= 660) {
        if (!rails.length) {
          const w = railSize();
          for (const at of ['left', 'right']) {
            const el = document.createElement('div');
            el.className = 'qa-slot'; el.dataset.slot = 'gameRail'; el.dataset.side = at; el.dataset.w = w;
            el.setAttribute('role', 'complementary'); el.setAttribute('aria-label', 'Advertisement');
            b.appendChild(el);
            rails.push(el);
            fill(el, C.slots.gameRail, w, 600, false);
          }
        }
        const rw = +rails[0].dataset.w;
        side = !dead && rw <= railSize(); // made at 300 and now under 1600 px: too wide to leave the game its room
        if (side) {
          const t = Math.round((innerHeight - LABEL - 600) / 2) + 'px';
          rails[0].style.left = M + 'px'; rails[1].style.left = (innerWidth - M - rw) + 'px';
          for (const r of rails) r.style.top = t;
          b.style.setProperty('--qg-side', (2 * M + rw) + 'px');
        }
      }
      for (const r of rails) r.style.display = side ? '' : 'none';
      if (!dead && !side && C.slots.gameStrip && innerWidth < 760) {
        if (!strip) {
          strip = document.createElement('div');
          strip.className = 'qa-strip'; strip.setAttribute('role', 'complementary'); strip.setAttribute('aria-label', 'Advertisement');
          stripSlot = document.createElement('div');
          stripSlot.className = 'qa-slot'; stripSlot.dataset.slot = 'gameStrip';
          strip.appendChild(stripSlot);
          b.appendChild(strip);
          fill(stripSlot, C.slots.gameStrip, 320, 50, false);
        }
        top = !dead && between();
      }
      if (strip) strip.style.display = !dead && innerWidth < 760 ? '' : 'none';
      b.classList.toggle('qg-rails', side);
      b.classList.toggle('qg-strip', top);
      if (script && !script.dataset.qg) { script.dataset.qg = '1'; script.addEventListener('error', layout); }
    }
    // the game's screens: watch its document (again after each of its own page moves inside the frame)
    let watching = null, raf = 0;
    const soon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); };
    function watch() {
      let d = null;
      try { d = frame.contentDocument; } catch (e) { return; }
      if (!d || d === watching || !d.documentElement) return;
      watching = d;
      new MutationObserver(soon).observe(d.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
      soon();
    }
    frame.addEventListener('load', watch);
    watch();
    addEventListener('resize', layout);
    addEventListener('storage', e => {
      if (e.key !== 'lesson-mode' || !teach()) return;
      dead = true; // Teach: the ads go, and come back only on the next page load
      for (const s of document.querySelectorAll('.qa-slot, .qa-strip')) s.remove();
      layout();
    });
    layout();
    return;
  }
  if (PAGE !== 'home') return;

  /* ---------------- the home ---------------- */
  css(`.qa-layer{position:absolute;left:0;top:0;width:0;height:0;z-index:5}
.qa-layer .qa-slot{position:absolute;text-align:left}
.qa-layer .qa-label{font-size:13px;line-height:18px;letter-spacing:.04em;color:#888;margin-bottom:6px}
.qa-notice{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:101;display:flex;align-items:center;gap:14px;
  background:#161616;border:1px solid #333;padding:10px 12px 10px 18px;font-size:16px;max-width:calc(100vw - 32px);pointer-events:none}
.qa-notice a{color:#58C4DD;pointer-events:auto}
.qa-notice button{pointer-events:auto;font:inherit;color:#888;background:none;border:0;min-height:36px;padding:0 6px;cursor:pointer}
.qa-notice button:hover{color:#fff}`);
  const stage = document.getElementById('stage');
  const SLOTS = { chapter: C.slots.home, game: C.slots.game };
  let layer = null, route = null, game = null;
  const made = {};       // name -> slot element, once created

  // The privacy page promises a notice for important changes: once, on the landing view, where nothing sits
  // under it. Only its link and button take clicks; it goes when closed, followed, left behind (another
  // view) or after 12 seconds, and doesn't come back.
  let noticeEl = null, noticeDone = false;
  function notice() {
    if (noticeEl || noticeDone || !route || route.view !== 'home' || !C.privacyEffective || store.get('qa-notice') === C.privacyEffective) return;
    const n = noticeEl = document.createElement('div');
    n.className = 'qa-notice'; n.setAttribute('role', 'note');
    const seen = () => { store.set('qa-notice', C.privacyEffective); };
    const text = document.createElement('span');
    text.append('QuantL now shows ads on the home page, the daily game and teacher’s guides. ');
    const a = document.createElement('a');
    a.href = 'play/privacy.html'; a.textContent = 'See the privacy policy'; a.addEventListener('click', seen);
    text.append(a);
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Close'; b.setAttribute('aria-label', 'Close the notice about ads');
    b.addEventListener('click', () => endNotice());
    n.append(text, b);
    document.body.appendChild(n);
    setTimeout(endNotice, 12000);
  }
  function endNotice() {
    if (!noticeEl) return;
    store.set('qa-notice', C.privacyEffective);
    noticeEl.remove(); noticeEl = null; noticeDone = true;
  }

  // where a slot would go: {top, left, w, h} in the stage's scroll coordinates, or null where it doesn't fit
  function spot(name) {
    if (!stage || !route) return null;
    const views = stage.querySelectorAll(':scope > .q-view');
    if (views.length !== 1 || stage.querySelector(':scope > svg[data-q-overlay]')) return null; // mid-move
    if (stage.clientHeight < SHORT) return null; // a phone held sideways
    const view = views[0];
    let anchor, bound;
    if (name === 'chapter') {
      if (route.view !== 'chapter' && route.view !== 'learn') return null; // the course view (#/learn) has the same panel
      const panel = view.querySelector('.zm-panel');
      if (!panel) return null;
      anchor = [...panel.children].reduce((b, c) => Math.max(b, c.getBoundingClientRect().bottom), panel.getBoundingClientRect().top);
      bound = (view.querySelector('.zm-pw') || panel).getBoundingClientRect();
    } else {
      if (route.view !== 'home' || !game || game.status !== 'done') return null;
      const g = view.querySelector('.zm-game');
      if (!g) return null;
      anchor = g.getBoundingClientRect().bottom;
      bound = g.getBoundingClientRect();
    }
    const sr = stage.getBoundingClientRect();
    const phone = stage.clientWidth <= 640; // the layout that scrolls
    const left = bound.left - sr.left;
    const room = stage.clientWidth - left - 16;
    const wide = room >= 800;
    const w = wide ? 728 : 320, h = wide ? 90 : 100;
    if (w > room + 16) return null;
    const top = anchor - sr.top + GAP;
    if (!phone && top + LABEL + h + BOTTOM > stage.clientHeight) return null; // no room below, and this layout doesn't scroll
    return { top: top + stage.scrollTop, left, w, h };
  }

  function place() {
    if (dead || !layer) return;
    for (const name of Object.keys(SLOTS)) {
      if (!SLOTS[name]) continue;
      const at = spot(name);
      let el = made[name];
      if (!at) { if (el) el.style.display = 'none'; continue; }
      if (!el) {
        el = made[name] = document.createElement('div');
        el.className = 'qa-slot'; el.dataset.slot = name;
        layer.appendChild(el);
        el.style.top = at.top + 'px'; el.style.left = at.left + 'px';
        fill(el, SLOTS[name], at.w, at.h, false);
        if (dead) return;
      }
      el.style.display = '';
      el.style.top = at.top + 'px'; el.style.left = at.left + 'px';
    }
  }
  // again once things settle: the panel's own swap, and the views' entrance animations (which move the
  // anchors and so decide whether a slot fits)
  let raf = 0, later = [];
  function soon() {
    cancelAnimationFrame(raf); later.forEach(clearTimeout);
    raf = requestAnimationFrame(place);
    later = [450, 1200, 2500].map(t => setTimeout(place, t));
  }
  function start() {
    if (layer || dead || !stage || teach()) return;
    layer = document.createElement('div');
    layer.className = 'qa-layer'; layer.setAttribute('aria-label', 'Advertisements'); layer.setAttribute('role', 'complementary');
    stage.appendChild(layer);
    new MutationObserver(recs => { if (recs.some(r => !layer.contains(r.target))) soon(); }).observe(stage, { childList: true, subtree: true });
    addEventListener('resize', soon);
    for (const e of ['transitionend', 'animationend']) stage.addEventListener(e, ev => { if (!layer.contains(ev.target)) soon(); }, true);
  }

  window.QuantLAds = {
    route(r, g) {
      route = r; game = g;
      if (r.view === 'home') notice(); else endNotice();
      if (!dead && !teach()) { start(); soon(); }
    },
    mode(m) {
      if (m !== 'teach' || !layer) return;
      dead = true; // Teach: the slots go, and come back only on the next page load
      layer.remove();
    },
  };
})();
