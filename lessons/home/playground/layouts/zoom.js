/* Sequence zoom: the home is only the wordmark and two doors (Learn, the daily game). Learn is a
   number line of the six courses; each further level is a camera zoom into a point of the line:
   Geometry's point opens the chapters at 0, 1, 2, 3 on a real number line, and a chapter's point
   opens the stretch from n to n + 1, where lesson n.k sits at n + k/10.
   Every level keeps its axis at the same height (--liney), so during a zoom the old line and the
   new one lie on top of each other and read as one line under a moving camera.
   Phone: every axis is vertical, at the same x. */
(() => {
  const KEY = 'zoom';
  const BLUE = '#58C4DD';
  const EASE = 'cubic-bezier(.65,0,.35,1)';
  const CSS = `
.ly-zoom .q-view{--pad:34px;--pt:14px;--pb:18px;--fs:17px;--sb:15px;--cr:17px;--ttl:34px;--pn:38px;--gly:170px;--tap:44px;
  --liney:176px;--doty:22px;--tw:44px;--rowh:44px;--ring:26px;--lg:18px;--pgap:22px;--wmh:232px;--lt:76px;--gt:24px;--rs:30px;
  height:100%;background:#0e0e0e;color:#fff;font-family:KaTeX_Main,Georgia,serif;font-size:var(--fs);line-height:1.35}
.ly-zoom .q-view *{box-sizing:border-box}
.ly-zoom :where(.q-view button){font:inherit;color:inherit;background:none;border:0;border-radius:0;padding:0;margin:0;cursor:pointer;text-align:inherit;-webkit-tap-highlight-color:transparent}
.ly-zoom .q-view button:focus-visible{outline:1.5px solid #58C4DD;outline-offset:4px}
.ly-zoom .zm-u{display:block;height:1px;background:#8888884d;margin-top:4px;transition:background .3s}
.ly-zoom .zm-bar{display:block;position:relative;height:2px;background:#8888884d;overflow:hidden}
.ly-zoom .zm-bar i{position:absolute;left:0;top:0;bottom:0;background:#58C4DD}
.ly-zoom .zm-ck{display:inline-block;width:1em;height:1em;vertical-align:-.15em}

/* ---------- home ---------- */
.ly-zoom .zm-home{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:var(--pt) var(--pad) var(--pb);gap:calc(var(--pgap) + 8px)}
.ly-zoom .zm-wm{display:block;height:var(--wmh);width:min(calc(100% + 2 * var(--pad)), calc(var(--wmh) * 4.1));flex:none}
.ly-zoom .zm-doors{display:grid;grid-template-columns:minmax(0,1.35fr) 1px minmax(0,1fr);column-gap:calc(var(--pad) * 1.6);align-items:center;width:min(100%,1040px)}
.ly-zoom .zm-learn{display:flex;flex-direction:column;align-items:flex-start;color:#fff;min-width:0}
.ly-zoom .zm-learn .lt{font-size:var(--lt);line-height:1;letter-spacing:.01em;transition:color .3s}
.ly-zoom .zm-mini{display:block;width:100%;max-width:480px;height:auto;margin-top:calc(var(--pgap) * .9);overflow:visible}
.ly-zoom .zm-mini .ln{stroke:#888;transition:stroke .3s}
.ly-zoom .zm-ends{display:flex;justify-content:space-between;width:100%;max-width:480px;font-size:var(--sb);color:#888;margin-top:6px;padding:0 0 0 1px}
.ly-zoom .zm-ends span:last-child{padding-right:30px}
.ly-zoom .zm-learn:hover .lt{color:#58C4DD}
.ly-zoom .zm-learn:hover .zm-mini .ln{stroke:#58C4DD}
.ly-zoom .zm-vsep{align-self:stretch;background:#8888884d}
.ly-zoom .zm-game{display:flex;flex-direction:column;align-items:flex-start;color:#fff;min-width:0}
.ly-zoom .zm-gt{font-size:var(--gt);line-height:1.2}
.ly-zoom .zm-gd{font-size:var(--sb);color:#b9b9b9;margin-top:4px}
.ly-zoom .zm-gr{line-height:0;margin:14px 0 10px}
.ly-zoom .zm-gr svg{display:block;height:var(--rs);width:auto}
.ly-zoom .zm-play{display:inline-flex;flex-direction:column;min-height:var(--tap);justify-content:center}
.ly-zoom .zm-play .t{display:flex;align-items:center;gap:.55em}
.ly-zoom .zm-play .t svg{width:.7em;height:.8em;flex:none}
.ly-zoom .zm-play .zm-u{background:#58C4DD;height:1.5px}
.ly-zoom .zm-game:hover .zm-play .t{color:#58C4DD}

/* ---------- the levels (learn, course, chapter) ---------- */
.ly-zoom .zm-level{position:relative;height:100%}
.ly-zoom .zm-lv{--above:30px;--below:78px}
.ly-zoom .zm-cv{--above:46px;--below:92px}
.ly-zoom .zm-hv{--above:98px;--below:98px}
.ly-zoom .zm-hd{position:absolute;left:var(--pad);right:var(--pad);top:var(--pt);display:flex;align-items:center;gap:8px 24px}
.ly-zoom .zm-crumbs{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 .55em;min-width:0;flex:1 1 auto}
.ly-zoom .zm-cr{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tap);font-size:var(--cr);color:#b9b9b9}
.ly-zoom .zm-cr .zm-u{margin-top:2px}
.ly-zoom .zm-cr:hover{color:#fff}
.ly-zoom .zm-cr:hover .zm-u{background:#58C4DD}
.ly-zoom .zm-gt-s{color:#888;font-size:var(--cr)}
.ly-zoom .zm-cur{font-weight:400;font-size:var(--ttl);line-height:1.15;margin:0;color:#fff;min-width:0}
.ly-zoom .zm-cur b{font-weight:400;color:#58C4DD;margin-right:.35em}
.ly-zoom .zm-mode{display:flex;align-items:center;font-size:var(--fs);flex:none}
.ly-zoom .zm-mode button{min-height:var(--tap);padding:0 12px;color:#888;display:inline-flex;flex-direction:column;justify-content:center}
.ly-zoom .zm-mode button::after{content:"";display:block;height:1.5px;margin-top:4px;background:transparent;transition:background .3s}
.ly-zoom .zm-mode button[aria-pressed=true]{color:#fff}
.ly-zoom .zm-mode button[aria-pressed=true]::after{background:#58C4DD}
.ly-zoom .zm-mode button:hover{color:#fff}
.ly-zoom .zm-mode i{width:1px;height:1.1em;background:#8888884d}

/* the number line */
.ly-zoom .zm-axis{position:absolute;left:var(--pad);right:var(--pad);top:calc(var(--liney) - var(--above))}
.ly-zoom .zm-shaft{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.ly-zoom .zm-shaft .sh{fill:none;stroke:#888;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.ly-zoom .zm-shaft .mn{fill:none;stroke:#666;stroke-width:1}
.ly-zoom .zm-shaft .en{fill:none;stroke:#555;stroke-width:1.5}
.ly-zoom .zm-shaft text{fill:#666;font-family:KaTeX_Main,Georgia,serif}
.ly-zoom .zm-pt{position:absolute;pointer-events:none;color:#b9b9b9}
.ly-zoom .zm-pt > *{pointer-events:auto;cursor:pointer}
.ly-zoom .zm-tg{position:absolute;display:block;overflow:visible}
.ly-zoom .zm-ab,.ly-zoom .zm-be{position:absolute;left:var(--lx);width:var(--lw);text-align:center;display:flex;flex-direction:column;align-items:center}
.ly-zoom .zm-ab{bottom:calc(100% - var(--ly) + var(--lg));justify-content:flex-end}
.ly-zoom .zm-be{top:calc(var(--ly) + var(--lg))}
.ly-zoom .zm-tn{font-size:var(--fs);transition:color .25s;line-height:1.25}
.ly-zoom .zm-lv .zm-tn{font-size:calc(var(--fs) + 2px);white-space:nowrap}
.ly-zoom .zm-ts{font-size:var(--sb);color:#888;white-space:nowrap;margin-top:2px}
.ly-zoom .zm-pt.ready .zm-ts{color:#58C4DD}
.ly-zoom .zm-num{font-size:calc(var(--fs) + 3px);color:#b9b9b9;transition:color .25s}
.ly-zoom .zm-lab{font-size:var(--sb);line-height:1.25;transition:color .25s}
.ly-zoom .zm-lab b{font-weight:400;color:#888;margin-right:.35em}
.ly-zoom .zm-pt.soon .zm-tn,.ly-zoom .zm-pt.soon .zm-num,.ly-zoom .zm-pt.soon .zm-lab{color:#888}
.ly-zoom .zm-pt.soon .zm-lab b{color:#666}
.ly-zoom .zm-pt:hover .zm-tn,.ly-zoom .zm-pt.on .zm-tn,.ly-zoom .zm-pt:hover .zm-num,.ly-zoom .zm-pt.on .zm-num,
.ly-zoom .zm-pt:hover .zm-lab,.ly-zoom .zm-pt.on .zm-lab{color:#fff}
.ly-zoom .zm-pt.on .zm-lab b,.ly-zoom .zm-pt.on .zm-num{color:#58C4DD}
.ly-zoom .zm-pt.soon.on .zm-tn,.ly-zoom .zm-pt.soon.on .zm-lab,.ly-zoom .zm-pt.soon.on .zm-num{color:#b9b9b9}
.ly-zoom .zm-ring{position:absolute;left:0;top:0;width:var(--ring);height:var(--ring);border:1.5px solid #fff;border-radius:50%;pointer-events:none;opacity:0;
  transition:left .5s ${EASE},top .5s ${EASE},opacity .3s}
.ly-zoom .zm-ring.show{opacity:1}

/* the detail panel */
.ly-zoom .zm-pw{position:absolute;left:var(--pad);right:var(--pad);top:calc(var(--liney) + var(--below) + var(--pgap));bottom:var(--pb);display:flex;flex-direction:column}
.ly-zoom .zm-prule{height:1px;background:#8888884d;flex:none}
.ly-zoom .zm-caret{position:absolute;top:-9px;left:0;width:20px;height:10px;overflow:visible;transition:left .5s ${EASE}}
.ly-zoom .zm-caret path{fill:#0e0e0e;stroke:#888;stroke-width:1.2;stroke-linejoin:round}
.ly-zoom .zm-panel{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:var(--gly) minmax(0,1fr);column-gap:calc(var(--pad) * 1.2);align-content:start;padding-top:var(--pgap)}
.ly-zoom .zm-panel.wide{grid-template-columns:minmax(0,1fr)}
.ly-zoom .zm-panel.th{grid-template-columns:var(--thw) minmax(0,1fr);--thw:min(34%, 340px)}
.ly-zoom .zm-pg{line-height:0;padding-top:4px}
.ly-zoom .zm-pg svg{width:100%;height:auto}
.ly-zoom .zm-th{line-height:0;padding-top:4px}
.ly-zoom .zm-th img{display:block;width:100%;aspect-ratio:360/160;object-fit:cover;border:1px solid #8888884d}
.ly-zoom .zm-th .fr{display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:360/160;border:1px dashed #555;color:#888;font-size:var(--sb);line-height:1.3}
.ly-zoom .zm-pm{display:flex;flex-direction:column;align-items:flex-start;min-width:0}
.ly-zoom .zm-pk{font-size:var(--sb);color:#888;margin-bottom:2px}
.ly-zoom .zm-pn{font-weight:400;font-size:var(--pn);line-height:1.1;margin:0}
.ly-zoom .zm-pn.soon{color:#b9b9b9}
.ly-zoom .zm-pc{margin:8px 0 0;color:#b9b9b9;max-width:34em}
.ly-zoom .zm-q{margin:10px 0 0;font-style:italic;color:#ddd;max-width:40em;line-height:1.4}
.ly-zoom .zm-q cite{display:block;font-style:normal;color:#888;font-size:var(--sb);margin-top:3px}
.ly-zoom .zm-pp{margin-top:14px;display:flex;align-items:center;gap:14px;font-size:var(--sb);color:#b9b9b9;align-self:stretch}
.ly-zoom .zm-pp .zm-bar{flex:1;max-width:220px}
.ly-zoom .zm-pa{margin-top:14px;display:flex;align-items:flex-end;gap:10px 36px;flex-wrap:wrap}
.ly-zoom .zm-cont{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tap);text-align:left}
.ly-zoom .zm-cont .k{font-size:var(--sb);color:#58C4DD}
.ly-zoom .zm-cont .t{color:#fff}
.ly-zoom .zm-cont .t b{font-weight:400;color:#b9b9b9;margin-right:.45em}
.ly-zoom .zm-cont .zm-bar{margin-top:6px}
.ly-zoom .zm-cont:hover .t{color:#58C4DD}
.ly-zoom .zm-open{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tap);color:#fff}
.ly-zoom .zm-open .zm-u{background:#888}
.ly-zoom .zm-open:hover{color:#58C4DD}
.ly-zoom .zm-open:hover .zm-u{background:#58C4DD}
.ly-zoom .zm-guide{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tap);color:#58C4DD}
.ly-zoom .zm-guide:hover{color:#fff}
.ly-zoom .zm-soon{margin:12px 0 0;color:#fff}

/* ---------- Windows laptop at 125% ---------- */
@container home (max-width:1150px){
  .ly-zoom .q-view{--pad:28px;--pt:8px;--pb:12px;--fs:16px;--cr:16px;--ttl:30px;--pn:32px;--gly:132px;--liney:150px;--pgap:14px;--wmh:186px;--lt:64px;--gt:22px;--rs:28px}
  .ly-zoom .zm-lv{--below:72px}
  .ly-zoom .zm-cv{--above:42px;--below:84px}
  .ly-zoom .zm-hv{--above:88px;--below:88px}
  .ly-zoom .zm-pc,.ly-zoom .zm-q{margin-top:6px}
  .ly-zoom .zm-pp,.ly-zoom .zm-pa{margin-top:10px}
}
/* ---------- smart board ---------- */
@container home (min-width:1400px){
  .ly-zoom .q-view{--pad:52px;--pt:22px;--pb:28px;--fs:22px;--sb:18px;--cr:21px;--ttl:44px;--pn:52px;--gly:220px;--tap:56px;
    --liney:252px;--doty:30px;--tw:56px;--rowh:56px;--ring:34px;--lg:24px;--pgap:30px;--wmh:300px;--lt:96px;--gt:30px;--rs:38px}
  .ly-zoom .zm-lv{--above:40px;--below:112px}
  .ly-zoom .zm-cv{--above:62px;--below:126px}
  .ly-zoom .zm-hv{--above:132px;--below:132px}
  .ly-zoom .zm-pc,.ly-zoom .zm-q{margin-top:12px}
  .ly-zoom .zm-pp,.ly-zoom .zm-pa{margin-top:20px}
  .ly-zoom .zm-pp .zm-bar{max-width:300px}
}
/* ---------- phone: everything in flow, every axis vertical ---------- */
@container home (max-width:640px){
  .ly-zoom .q-view{--pad:16px;--pt:8px;--pb:20px;--fs:17px;--sb:15px;--cr:16px;--ttl:28px;--pn:26px;--vert:1;--rowh:44px;--tw:44px;--pgap:12px;--wmh:118px;--lt:60px;--gt:21px;--rs:24px;height:auto;min-height:100%}
  .ly-zoom .zm-home{min-height:760px;gap:22px}
  .ly-zoom .zm-wm{width:calc(100% + 2 * var(--pad));margin:0 calc(-1 * var(--pad))}
  .ly-zoom .zm-doors{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1px auto;row-gap:22px}
  .ly-zoom .zm-vsep{height:1px}
  .ly-zoom .zm-level{height:auto;padding:var(--pt) var(--pad) var(--pb)}
  .ly-zoom .zm-hd,.ly-zoom .zm-axis,.ly-zoom .zm-pw{position:relative;left:auto;right:auto;top:auto;bottom:auto}
  .ly-zoom .zm-hd{flex-wrap:wrap;align-items:flex-start}
  .ly-zoom .zm-crumbs{flex-basis:0}
  .ly-zoom .zm-mode{margin-left:auto}
  .ly-zoom .zm-mode button{padding:0 8px}
  .ly-zoom .zm-axis{margin-top:14px}
  .ly-zoom .zm-cv{--rowh:58px}
  .ly-zoom .zm-pt{display:flex;align-items:center;padding-left:calc(var(--tw) + 6px);gap:10px}
  .ly-zoom .zm-ab,.ly-zoom .zm-be{position:static;width:auto;text-align:left;align-items:flex-start}
  .ly-zoom .zm-lv .zm-be{flex-direction:row;align-items:baseline;flex:1;gap:10px}
  .ly-zoom .zm-lv .zm-ts{margin-left:auto}
  .ly-zoom .zm-be{flex:1;min-width:0}
  .ly-zoom .zm-num{width:1.2em;flex:none}
  .ly-zoom .zm-lab{font-size:var(--fs)}
  .ly-zoom .zm-hv .zm-ab,.ly-zoom .zm-hv .zm-be{flex:1}
  .ly-zoom .zm-caret{display:none}
  .ly-zoom .zm-pw{margin-top:8px}
  .ly-zoom .zm-panel{grid-template-columns:64px minmax(0,1fr);column-gap:14px}
  .ly-zoom .zm-panel.th{grid-template-columns:minmax(0,1fr);--thw:auto}
  .ly-zoom .zm-panel.th .zm-th{max-width:260px;margin-bottom:10px}
  .ly-zoom .zm-pc{font-size:var(--sb);margin-top:4px}
  .ly-zoom .zm-pp{margin-top:8px}
  .ly-zoom .zm-pa{margin-top:6px;gap:4px 24px}
}
@media (prefers-reduced-motion:reduce){
  .ly-zoom .zm-ring,.ly-zoom .zm-caret,.ly-zoom .zm-u{transition:none}
}`;

  /* ---------------- helpers ---------------- */
  // Every value that is not a literal of this file goes into markup through esc() (text and quoted
  // attributes) or n() (numbers); course data, saves and thumbnails are all treated as untrusted.
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (v, d = 0) => { const x = Number(v); return Number.isFinite(x) ? x : d; };
  const plural = (k, w) => `${esc(n(k))} ${w}${n(k) === 1 ? '' : 's'}`;
  const frac = p => (p && n(p.beats) > 0 ? Math.max(0, Math.min(1, n(p.i) / n(p.beats))) : 0);
  const bar = (f, rule) => `<span class="zm-bar"${rule ? ' data-rule' : ''}><i style="width:${(Math.max(0, Math.min(1, n(f))) * 100).toFixed(1)}%"></i></span>`;
  /** A lesson's thumbnail, only from its own entry and only an inline raster image. */
  const thumbOf = (ctx, dir) => {
    const T = ctx.api.thumbs;
    const v = T && typeof dir === 'string' && Object.prototype.hasOwnProperty.call(T, dir) ? T[dir] : null;
    return typeof v === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(v) ? v : null;
  };
  const CHECK = '<svg class="zm-ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5L6.5 12L13 4.5" fill="none" stroke="#58C4DD" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PLAY = '<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M1 1L9 6L1 11Z" fill="#58C4DD"/></svg>';
  function css() {
    if (document.querySelector(`style[data-ly=${KEY}]`)) return;
    const s = document.createElement('style'); s.dataset.ly = KEY; s.textContent = CSS; document.head.appendChild(s);
  }
  function shake(el) { el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 320, easing: 'ease-out' }); }
  /** Serialise in-place swaps of a region: the latest request wins, none overlap. */
  function swapper(region) {
    let busy = false, pending = null;
    return render => {
      pending = render;
      if (busy) return;
      busy = true;
      (async () => {
        while (pending) {
          const r = pending; pending = null;
          await new Promise(res => { QuantL.swap(region, () => { r(); res(); }).catch(() => res()); });
          await QuantL.wait(0.22);
        }
        busy = false;
      })();
    };
  }
  const lessonProg = (ctx, l) => {
    if (l.status !== 'ready') return { state: 'soon', p: null };
    const p = ctx.api.progress(l.dir);
    if (p && p.i >= p.beats) return { state: 'done', p };
    if (p && p.i > 0) return { state: 'started', p };
    return { state: 'new', p };
  };
  const noOf = (ctx, course, l) => { const no = ctx.lessonNo(course, l); return no === 'Introduction' ? '' : no; };
  const geometry = ctx => ctx.courses.find(c => c.id === 'geometry');
  /** The lesson to go on with inside one chapter: the first started, else the first unfinished, else the first. */
  function chapterNext(ctx, ch) {
    const ready = ch.lessons.filter(l => l.status === 'ready');
    if (!ready.length) return null;
    return ready.find(l => lessonProg(ctx, l).state === 'started') || ready.find(l => lessonProg(ctx, l).state === 'new') || ready[0];
  }
  const verbFor = st => (st === 'started' ? 'Continue' : st === 'done' ? 'Open' : 'Start');

  /** Header: breadcrumbs (links, then the current level as the title) and, optionally, the mode switch. */
  function header(crumbs, current, withMode) {
    return `<header class="zm-hd">
  <nav class="zm-crumbs" aria-label="Breadcrumb" data-in="fade">
    ${crumbs.map((c, i) => `<button class="zm-cr" data-crumb="${i}">${esc(c)}<span class="zm-u" data-rule></span></button><span class="zm-gt-s" aria-hidden="true">›</span>`).join('')}
    <h1 class="zm-cur">${current}</h1>
  </nav>
  ${withMode ? `<div class="zm-mode" role="group" aria-label="Mode" data-in="fade" data-at="0.1"><button data-m="learn" aria-pressed="false">Learn</button><i aria-hidden="true"></i><button data-m="teach" aria-pressed="false">Teach</button></div>` : ''}
</header>`;
  }
  function wireMode(el, ctx, onChange) {
    const btns = [...el.querySelectorAll('.zm-mode button')];
    const sync = () => btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === ctx.api.mode())));
    sync();
    btns.forEach(b => b.addEventListener('click', () => {
      if (b.dataset.m === ctx.api.mode()) return;
      ctx.api.setMode(b.dataset.m); sync(); onChange?.();
    }));
  }

  const mouse = { x: NaN, y: NaN };
  addEventListener('pointermove', e => { setTimeout(() => { mouse.x = e.clientX; mouse.y = e.clientY; }); }, true);

  /* ---------------- the number line ---------------- */
  // items: {pos, dot:'fill'|'ring'|'open'|'soon', cls, above, below, aria, zoomKey}
  function lineHTML(items, zooming) {
    // during a zoom the line starts drawing at once (outward from the selected point), so it is
    // there as the camera arrives; the points still land one after another
    return `<div class="zm-axis">
  <svg class="zm-shaft" data-in="create" ${zooming ? 'data-at="-0.4" data-dur="0.9"' : 'data-dur="1.1"'} aria-hidden="true"></svg>
  <div class="zm-pts" data-lag="0.15" data-at="${zooming ? 0.05 : 0.3}" data-run="1.2">
    ${items.map((it, i) => `<button class="zm-pt ${it.cls || ''}" data-in="create" data-i="${i}"${it.zoomKey ? ` data-zoom-key="${esc(it.zoomKey)}"` : ''} aria-pressed="false" aria-label="${esc(it.aria)}"><svg class="zm-tg" aria-hidden="true"></svg>${it.above ? `<span class="zm-ab">${it.above}</span>` : ''}${it.below ? `<span class="zm-be">${it.below}</span>` : ''}</button>`).join('')}
  </div>
  <span class="zm-ring" aria-hidden="true"></span>
</div>`;
  }
  const DOT = {
    fill: `fill="${BLUE}" stroke="${BLUE}"`, ring: `fill="#0e0e0e" stroke="${BLUE}"`,
    open: 'fill="#0e0e0e" stroke="#b9b9b9"', soon: 'fill="#0e0e0e" stroke="#777"',
  };
  /**
   * Lay out a number line in `ax` (markup from lineHTML). o.range [a, b] in line units; o.step:
   * the spacing of the points (sets the vertical spacing on the phone); o.minor: faint ticks;
   * o.ends: faint labelled ticks [{pos, label}]; o.wide: labels may span two point spacings.
   */
  function mountLine(ax, items, o) {
    const shaft = ax.querySelector('.zm-shaft');
    const pts = [...ax.querySelectorAll('.zm-pt')];
    const ring = ax.querySelector('.zm-ring');
    let g = null, sel = -1;
    function layout() {
      const cs = getComputedStyle(ax);
      const num = (n, d) => { const v = parseFloat(cs.getPropertyValue(n)); return Number.isFinite(v) ? v : d; };
      const vert = cs.getPropertyValue('--vert').trim() === '1';
      const dy = num('--doty', 22), rowH = num('--rowh', 44), tw = num('--tw', 44);
      const [a, b] = o.range;
      const W = ax.clientWidth;
      let H, map, L;
      if (vert) {
        const unit = rowH / (o.step || 1);
        H = Math.round((b - a) * unit + 16);
        L = tw / 2;
        map = p => (p - a) * unit;
      } else {
        L = num('--above', dy);
        H = L + num('--below', 70);
        map = p => (p - a) / (b - a) * (W - 30);
      }
      ax.style.height = `${H}px`;
      ax.style.setProperty('--ly', `${L}px`);
      const sig = `${vert}|${W}|${H}|${dy}|${rowH}|${tw}`;
      const same = g && g.sig === sig;
      const xs = items.map(it => map(it.pos));
      let colW = Infinity;
      for (let i = 1; i < xs.length; i++) colW = Math.min(colW, xs[i] - xs[i - 1]);
      if (!Number.isFinite(colW)) colW = Math.min(W / 3, 260);
      g = { vert, dy, rowH, tw, W, H, L, xs, colW, sig, map };
      if (!same) {
        // the axis itself, its faint ticks and labelled ends
        const fs = num('--sb', 15);
        let s = '';
        const sp = Math.max(4, Math.min((vert ? H : W) - 16, xs[o.split ?? 0] ?? 4));
        if (vert) {
          s += `<path class="sh" d="M${L} ${sp}V2"/><path class="sh" d="M${L} ${sp}V${H - 3}M${L - 7} ${H - 13}L${L} ${H - 3}L${L + 7} ${H - 13}"/>`;
          for (const p of o.minor || []) s += `<path class="mn" d="M${L} ${map(p)}h6"/>`;
          for (const e of o.ends || []) { const y = map(e.pos); s += `<path class="en" d="M${L - 9} ${y}H${L + 9}"/><text x="${L + 18}" y="${y}" font-size="${fs}" dominant-baseline="central">${esc(e.label)}</text>`; }
        } else {
          s += `<path class="sh" d="M${sp} ${L}H2"/><path class="sh" d="M${sp} ${L}H${W - 3}M${W - 13} ${L - 7}L${W - 3} ${L}L${W - 13} ${L + 7}"/>`;
          for (const p of o.minor || []) s += `<path class="mn" d="M${map(p)} ${L}v7"/>`;
          for (const e of o.ends || []) { const x = map(e.pos); s += `<path class="en" d="M${x} ${L - 12}V${L + 12}"/><text x="${x}" y="${L + 30}" font-size="${fs}" text-anchor="middle">${esc(e.label)}</text>`; }
        }
        shaft.setAttribute('viewBox', `0 0 ${W} ${H}`);
        shaft.innerHTML = s;
      }
      pts.forEach((t, i) => {
        const it = items[i], x = xs[i];
        const svg = t.querySelector('.zm-tg');
        const r = dy > 24 ? 8.5 : 7;
        if (vert) {
          Object.assign(t.style, { left: '0px', top: `${x - rowH / 2}px`, width: '100%', height: `${rowH}px` });
          Object.assign(svg.style, { left: '0px', top: '0px' });
          if (!same) {
            const cy = rowH / 2;
            svg.setAttribute('width', tw); svg.setAttribute('height', rowH); svg.setAttribute('viewBox', `0 0 ${tw} ${rowH}`);
            svg.innerHTML = `<path d="M${L - 10} ${cy}H${L + 10}" stroke="#888" stroke-width="1.5" fill="none"/><circle data-zoom-point cx="${L}" cy="${cy}" r="${r}" ${DOT[it.dot]} stroke-width="1.6"/>`;
          }
        } else {
          Object.assign(t.style, { left: `${x - colW / 2}px`, top: '0px', width: `${colW}px`, height: `${H}px` });
          Object.assign(svg.style, { left: `${(colW - tw) / 2}px`, top: `${L - dy}px` });
          if (!same) {
            svg.setAttribute('width', tw); svg.setAttribute('height', 2 * dy); svg.setAttribute('viewBox', `0 0 ${tw} ${2 * dy}`);
            svg.innerHTML = `<path d="M${tw / 2} ${dy - 11}V${dy + 11}" stroke="#888" stroke-width="1.5" fill="none"/><circle data-zoom-point cx="${tw / 2}" cy="${dy}" r="${r}" ${DOT[it.dot]} stroke-width="1.6"/>`;
          }
          // label box: centred on the point, kept inside the axis
          const lw = Math.max(80, (o.wide ? 2 * colW : colW) - 14);
          let left = x - lw / 2;
          left = Math.max(0, Math.min(W - lw, left));
          for (const lab of t.querySelectorAll('.zm-ab,.zm-be')) { lab.style.setProperty('--lx', `${left - (x - colW / 2)}px`); lab.style.setProperty('--lw', `${lw}px`); }
        }
      });
      place();
    }
    function place() {
      if (!g || sel < 0) return;
      const rr = ring.offsetWidth / 2 || 13;
      if (g.vert) { ring.style.left = `${g.L - rr}px`; ring.style.top = `${g.xs[sel] - rr}px`; }
      else { ring.style.left = `${g.xs[sel] - rr}px`; ring.style.top = `${g.L - rr}px`; }
      o.onPlace?.(g.vert ? null : g.xs[sel]);
    }
    function select(i) {
      sel = i;
      pts.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-pressed', String(k === i)); });
      ring.classList.toggle('show', i >= 0);
      place();
    }
    ring.style.transition = 'none';
    layout();
    requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.transition = ''; o.onReady?.(); }));
    const ro = new ResizeObserver(() => layout());
    ro.observe(ax);
    return { pts, select, layout, stop: () => ro.disconnect(), get sel() { return sel; } };
  }

  /**
   * A level: header, number line, and a panel for the selected point. Hover (mouse, after a short
   * pause) or a first tap selects; opts.act(i, btn) runs on a click of the selected point.
   */
  function level(el, ctx, { cls, head, items, line, initial, renderPanel, act, actOnFirstClick }) {
    const zooming = !!el.parentElement && [...el.parentElement.children].some(v => v !== el && v.classList.contains('q-view'));
    el.innerHTML = `<div class="zm-level ${cls}">
  ${head}
  ${lineHTML(items, zooming)}
  <div class="zm-pw">
    <div class="zm-prule" data-in="rule" data-at="0.5"></div>
    <svg class="zm-caret" viewBox="0 0 20 10" aria-hidden="true"><path d="M1 10L10 1L19 10"/></svg>
    <div class="zm-panel" aria-live="polite"></div>
  </div>
</div>`;
    const ax = el.querySelector('.zm-axis');
    const panel = el.querySelector('.zm-panel');
    const caret = el.querySelector('.zm-caret');
    caret.style.transition = 'none';
    const nl = mountLine(ax, items, { ...line, split: initial, onPlace: x => { if (x != null) caret.style.left = `${x - 10}px`; }, onReady: () => { caret.style.transition = ''; } });
    let shown = initial;
    renderPanel(panel, initial);
    nl.select(initial);
    const swapPanel = swapper(panel);
    const choose = i => {
      if (nl.sel === i) return;
      nl.select(i);
      swapPanel(() => { renderPanel(panel, nl.sel); shown = nl.sel; });
    };
    let hoverT = 0, hoverI = -1, lastPointer = 'mouse';
    nl.pts.forEach((t, i) => {
      t.addEventListener('pointerdown', e => { lastPointer = e.pointerType; });
      // hover selects only when the mouse really moves onto a point (not when a view lands under a
      // still cursor), after a short pause
      t.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || nl.sel === i || hoverI === i) return;
        if (e.clientX === mouse.x && e.clientY === mouse.y) return;
        clearTimeout(hoverT); hoverI = i; hoverT = setTimeout(() => { hoverI = -1; choose(i); }, 110);
      });
      t.addEventListener('pointerleave', () => { clearTimeout(hoverT); hoverI = -1; });
      t.addEventListener('focus', () => { if (t.matches(':focus-visible')) choose(i); });
      t.addEventListener('click', () => {
        clearTimeout(hoverT);
        // a point that acts at once (zooms, or says "coming soon") does so without re-selecting first,
        // so the selection ring doesn't slide across while the camera moves
        if (nl.sel !== i && !(actOnFirstClick && actOnFirstClick(i, lastPointer))) { choose(i); return; }
        act(i, t, choose);
      });
    });
    return { panel, nl, pts: nl.pts, get shown() { return shown; }, redraw: () => swapPanel(() => renderPanel(panel, nl.sel)), stop: () => { nl.stop(); clearTimeout(hoverT); } };
  }

  /* ---------------- home ---------------- */
  function home(el, ctx) {
    css();
    const C = ctx.courses, g = ctx.game;
    // a small picture of the course line: six ticks, Geometry filled
    const MW = 480, MH = 30, my = 15;
    const mx = i => 12 + i * (MW - 60) / 5;
    const mini = `<svg class="zm-mini" viewBox="0 0 ${MW} ${MH}" data-in="create" data-at="0.35" aria-hidden="true">
  <path class="ln" d="M2 ${my}H${MW - 3}M${MW - 13} ${my - 7}L${MW - 3} ${my}L${MW - 13} ${my + 7}" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  ${C.map((c, i) => `<path d="M${mx(i)} ${my - 8}V${my + 8}" stroke="#888" stroke-width="1.5"/><circle${c.id === 'geometry' ? ' data-zoom-point' : ''} cx="${mx(i)}" cy="${my}" r="5.5" ${c.status === 'ready' ? DOT.fill : DOT.soon} stroke-width="1.5"/>`).join('')}
</svg>`;
    el.innerHTML = `<div class="zm-home">
  <canvas class="zm-wm" role="img" aria-label="QuantL"></canvas>
  <div class="zm-doors">
    <button class="zm-learn" data-in="fade" data-at="0.15" aria-label="Learn: the six courses, Algebra 1 to Statistics">
      <span class="lt">Learn</span>
      ${mini}
      <span class="zm-ends" aria-hidden="true"><span>${esc(C[0].name)}</span><span>${esc(C[C.length - 1].name)}</span></span>
    </button>
    <span class="zm-vsep" data-in="fade" data-at="0.3" aria-hidden="true"></span>
    <button class="zm-game" data-in="fade" data-at="0.3" aria-label="The Daily Math Game, No. ${esc(g.no)}: ${esc(QuantL.playLabel(g))}">
      <span class="zm-gt">The Daily Math Game</span>
      <span class="zm-gd">No. ${esc(g.no)} · ${esc(g.dateLabel)}</span>
      <span class="zm-gr" data-lag="0.15" data-at="0.45">${QuantL.rings(g, { size: 30, gap: 9 })}</span>
      <span class="zm-play"><span class="t">${PLAY}<span>${esc(QuantL.playLabel(g))}</span></span><span class="zm-u" data-rule></span></span>
    </button>
  </div>
</div>`;
    const canvas = el.querySelector('.zm-wm');
    ctx.wordmark(canvas, { start: 0.9, pad: 12 });
    // playWordmark sizes its canvas from getBoundingClientRect, which includes the zoom's scale;
    // once this view has landed (unpinned), nudge the canvas so its ResizeObserver measures again
    const t0 = performance.now();
    const settle = () => {
      if (!el.isConnected) return;
      if (el.style.transform || el.style.position) { if (performance.now() - t0 < 5000) requestAnimationFrame(settle); return; }
      canvas.style.paddingRight = '0.5px';
      requestAnimationFrame(() => requestAnimationFrame(() => { canvas.style.paddingRight = ''; }));
    };
    requestAnimationFrame(settle);
    el.querySelector('.zm-learn').addEventListener('click', e => ctx.go({ view: 'learn' }, e.currentTarget, { transition: 'through' }));
    el.querySelector('.zm-game').addEventListener('click', e => ctx.play(undefined, e.currentTarget));
  }

  /* ---------------- learn: the course line ---------------- */
  function learn(el, ctx) {
    css();
    const C = ctx.courses;
    const items = C.map((c, i) => {
      const ready = c.status === 'ready';
      const sub = ready ? (p => `${n(p.done)} of ${n(p.total)} done`)(ctx.progress(c)) : 'Coming soon';
      return { pos: i, dot: ready ? 'fill' : 'soon', cls: ready ? 'ready' : 'soon', zoomKey: c.id, aria: `${c.name}${ready ? '' : ', coming soon'}`,
        below: `<span class="zm-tn">${esc(c.name)}</span><span class="zm-ts">${esc(sub)}</span>` };
    });
    const geoI = Math.max(0, C.findIndex(c => c.id === 'geometry'));
    const lv = level(el, ctx, {
      cls: 'zm-lv',
      head: header(['QuantL'], 'Learn', false),
      items, initial: geoI,
      line: { range: [-0.5, C.length - 0.5], step: 1 },
      renderPanel(panel, i) {
        const c = C[i];
        panel.className = 'zm-panel';
        if (c.status !== 'ready') {
          panel.innerHTML = `<div class="zm-pg" data-in="create">${QuantL.glyph(c.id, { ready: false, size: 160 })}</div>
<div class="zm-pm"><h2 class="zm-pn soon" data-in="fade">${esc(c.name)}</h2><p class="zm-pc" data-in="fade" data-at="0.08">${esc(c.covers)}</p><p class="zm-soon" data-in="fade" data-at="0.16">Coming soon</p></div>`;
          return;
        }
        const p = ctx.progress(c), nl = p.next, st = lessonProg(ctx, nl).state, no = noOf(ctx, c, nl);
        panel.innerHTML = `<div class="zm-pg" data-in="create">${QuantL.glyph(c.id, { ready: true, size: 160 })}</div>
<div class="zm-pm">
  <h2 class="zm-pn" data-in="fade">${esc(c.name)}</h2>
  <p class="zm-pc" data-in="fade" data-at="0.08">${esc(c.covers)}</p>
  <div class="zm-pp" data-in="fade" data-at="0.16"><span>${esc(n(p.done))} of ${esc(n(p.total))} lessons done</span>${bar(p.total ? p.done / p.total : 0)}</div>
  <div class="zm-pa" data-in="fade" data-at="0.24">
    <button class="zm-cont" data-dir="${esc(nl.dir)}"><span class="k">${verbFor(st)}</span><span class="t">${no ? `<b>${esc(no)}</b>` : ''}${esc(nl.title)}</span>${bar(frac(p.nextProgress), true)}</button>
    <button class="zm-open">Open ${esc(c.name)}<span class="zm-u" data-rule></span></button>
  </div>
</div>`;
      },
      act(i, btn, choose) {
        const c = C[i];
        if (c.status === 'ready') ctx.go({ view: 'course', course: c.id }, btn, { transition: 'zoom-in' });
        else { choose(i); ctx.api.toast(`${c.name} is coming soon`); shake(btn); }
      },
      actOnFirstClick: () => true,
    });
    lv.panel.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('zm-cont')) ctx.lesson(b.dataset.dir, b);
      else if (b.classList.contains('zm-open')) ctx.go({ view: 'course', course: C[lv.shown].id }, lv.pts[lv.shown], { transition: 'zoom-in' });
    });
    el.querySelector('[data-crumb="0"]').addEventListener('click', e => ctx.go({ view: 'home' }, e.currentTarget, { transition: 'through' }));
    return () => lv.stop();
  }

  /* ---------------- course: the chapter line, 0 1 2 3 ---------------- */
  function course(el, ctx, route) {
    css();
    const geo = geometry(ctx);
    const chs = geo.chapters;
    const p = ctx.progress(geo);
    const nextCh = chs.find(ch => ch.lessons.includes(p.next));
    let initial = chs.findIndex(ch => ch.n === (route.chapter ?? (nextCh ? nextCh.n : chs[0].n)));
    if (initial < 0) initial = 0;
    const info = ch => {
      const ready = ch.lessons.filter(l => l.status === 'ready');
      const done = ready.filter(l => lessonProg(ctx, l).state === 'done').length;
      return { ready: ready.length, done, coming: !ready.length };
    };
    const countLine = ch => { const f = info(ch); return `${plural(ch.lessons.length, 'lesson')}${f.coming ? ' · coming soon' : f.done ? ` · ${f.done} done` : ''}`; };
    const items = chs.map(ch => {
      const f = info(ch);
      return { pos: ch.n, dot: f.coming ? 'soon' : 'fill', cls: f.coming ? 'soon' : 'ready', zoomKey: `ch-${ch.n}`,
        aria: `${ch.n ? `Chapter ${ch.n}: ` : ''}${ch.title}, ${countLine(ch)}`,
        above: `<span class="zm-num">${esc(ch.n)}</span>`,
        below: `<span class="zm-tn">${esc(ch.title)}</span><span class="zm-ts">${esc(countLine(ch))}</span>` };
    });
    const minor = chs.flatMap(ch => (ch.n === 0 ? [] : ch.lessons.map(l => ch.n + l.n / 10)));
    const maxPos = Math.max(...minor, chs[chs.length - 1].n);
    const goChapter = (ch, btn) => ctx.go({ view: 'chapter', course: geo.id, chapter: ch.n }, btn, { transition: 'zoom-in' });
    const lv = level(el, ctx, {
      cls: 'zm-cv',
      head: header(['Learn'], esc(geo.name), true),
      items, initial,
      line: { range: [-0.45, maxPos + 0.3], step: 1, minor },
      renderPanel(panel, i) {
        const ch = chs[i], f = info(ch);
        const kicker = ch.n ? `Chapter ${ch.n}` : 'Introduction';
        if (f.coming) {
          panel.className = 'zm-panel wide';
          panel.innerHTML = `<div class="zm-pm"><div class="zm-pk" data-in="fade">${esc(kicker)}</div><h2 class="zm-pn soon" data-in="fade" data-at="0.05">${esc(ch.title)}</h2>
<div class="zm-pp" data-in="fade" data-at="0.12"><span>${plural(ch.lessons.length, 'lesson')}</span></div><p class="zm-soon" data-in="fade" data-at="0.18">Coming soon</p>
<div class="zm-pa" data-in="fade" data-at="0.24"><button class="zm-open" data-n="${esc(ch.n)}">Open chapter ${esc(ch.n)}<span class="zm-u" data-rule></span></button></div></div>`;
          return;
        }
        const nl = chapterNext(ctx, ch), st = lessonProg(ctx, nl), no = noOf(ctx, geo, nl);
        const th = thumbOf(ctx, nl.dir);
        panel.className = 'zm-panel th';
        panel.innerHTML = `<div class="zm-th" data-in="fade">${th ? `<img src="${esc(th)}" alt="">` : '<span class="fr"></span>'}</div>
<div class="zm-pm">
  <div class="zm-pk" data-in="fade">${esc(kicker)}</div>
  <h2 class="zm-pn" data-in="fade" data-at="0.05">${esc(ch.title)}</h2>
  <div class="zm-pp" data-in="fade" data-at="0.12"><span>${plural(ch.lessons.length, 'lesson')} · ${esc(n(f.done))} done</span>${bar(f.ready ? f.done / f.ready : 0)}</div>
  <div class="zm-pa" data-in="fade" data-at="0.2">
    <button class="zm-cont" data-dir="${esc(nl.dir)}"><span class="k">${verbFor(st.state)}</span><span class="t">${no ? `<b>${esc(no)}</b>` : ''}${esc(nl.title)}</span>${bar(st.state === 'done' ? 1 : frac(st.p), true)}</button>
    <button class="zm-open" data-n="${esc(ch.n)}">${ch.n ? `Open chapter ${esc(ch.n)}` : 'Open the Introduction'}<span class="zm-u" data-rule></span></button>
  </div>
</div>`;
      },
      act(i, btn) { goChapter(chs[i], btn); },
      actOnFirstClick: () => true,
    });
    wireMode(el, ctx);
    lv.panel.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('zm-cont')) ctx.lesson(b.dataset.dir, b);
      else if (b.classList.contains('zm-open')) { const i = chs.findIndex(ch => ch.n === +b.dataset.n); if (i >= 0) goChapter(chs[i], lv.pts[i]); }
    });
    el.querySelector('[data-crumb="0"]').addEventListener('click', e => ctx.go({ view: 'learn' }, e.currentTarget, { transition: 'zoom-out', focus: `[data-zoom-key="${geo.id}"]` }));
    return () => lv.stop();
  }

  /* ---------------- chapter: the stretch from n to n + 1 ---------------- */
  function chapter(el, ctx, route) {
    css();
    const geo = geometry(ctx);
    const ch = geo.chapters.find(c => c.n === route.chapter) || geo.chapters[0];
    const chN = n(ch.n);
    const L = ch.lessons;
    const next = chapterNext(ctx, ch);
    const initial = Math.max(0, next ? L.indexOf(next) : 0);
    const items = L.map((l, i) => {
      const st = lessonProg(ctx, l).state;
      const no = noOf(ctx, geo, l);
      const lab = `<span class="zm-lab">${no ? `<b>${esc(no)}</b>` : ''}${esc(l.title)}</span>`;
      return { pos: chN + n(l.n) / 10, dot: { done: 'fill', started: 'ring', new: 'open', soon: 'soon' }[st], cls: st === 'soon' ? 'soon' : 'ready',
        zoomKey: `l-${l.dir}`, aria: `${no || 'Introduction'} ${l.title}${st === 'soon' ? ', coming soon' : ''}`,
        [i % 2 ? 'below' : 'above']: lab };
    });
    const title = `${chN ? `<b>${esc(chN)}</b>` : ''}${esc(ch.title)}`;
    const renderPanel = (panel, i) => {
      const l = L[i], st = lessonProg(ctx, l), no = noOf(ctx, geo, l);
      const th = thumbOf(ctx, l.dir);
      const teach = ctx.api.mode() === 'teach';
      panel.className = 'zm-panel th';
      const prog = st.state === 'soon' ? '<span>Coming soon</span>' : st.state === 'done' ? `<span>${CHECK} Done</span>` : st.state === 'started' ? `<span>In progress</span>${bar(frac(st.p))}` : '<span>Not started</span>';
      const acts = st.state === 'soon' ? '' : `<div class="zm-pa" data-in="fade" data-at="0.24"><button class="zm-open zm-ol" data-dir="${esc(l.dir)}">${verbFor(st.state)} ${no ? `lesson ${esc(no)}` : 'the Introduction'}<span class="zm-u" data-rule></span></button>${teach ? `<button class="zm-guide" data-guide="${esc(l.dir)}">Guide</button>` : ''}</div>`;
      panel.innerHTML = `<div class="zm-th" data-in="fade">${th ? `<img src="${esc(th)}" alt="">` : '<span class="fr">Coming soon</span>'}</div>
<div class="zm-pm">
  <div class="zm-pk" data-in="fade">${esc(no || 'Introduction')}</div>
  <h2 class="zm-pn${st.state === 'soon' ? ' soon' : ''}" data-in="fade" data-at="0.05">${esc(l.title)}</h2>
  ${l.quote ? `<blockquote class="zm-q" data-in="fade" data-at="0.1">“${esc(l.quote.text)}”<cite>${esc(l.quote.who)}</cite></blockquote>` : ''}
  <div class="zm-pp" data-in="fade" data-at="0.16">${prog}</div>
  ${acts}
</div>`;
    };
    const open = (l, btn) => {
      if (l.status === 'ready') ctx.lesson(l.dir, btn);
      else { ctx.api.toast(`“${l.title}” is coming soon`); shake(btn); }
    };
    const lv = level(el, ctx, {
      cls: 'zm-hv',
      head: header(['Learn', geo.name], title, true),
      items, initial,
      line: { range: [chN - 0.06, chN + 1.06], step: 0.1, wide: true, ends: [{ pos: chN, label: String(chN) }, { pos: chN + 1, label: String(chN + 1) }] },
      renderPanel,
      act(i, btn, choose) { choose(i); open(L[i], btn); },
      // a coming-soon lesson says so on the first click too
      actOnFirstClick: i => L[i].status !== 'ready',
    });
    wireMode(el, ctx, () => lv.redraw());
    lv.panel.addEventListener('click', e => {
      const gb = e.target.closest('.zm-guide');
      if (gb) { ctx.api.guide(gb.dataset.guide); return; }
      const b = e.target.closest('.zm-ol'); if (!b) return;
      const l = L.find(x => x.dir === b.dataset.dir); if (l) open(l, b);
    });
    el.querySelector('[data-crumb="0"]').addEventListener('click', e => ctx.go({ view: 'learn' }, e.currentTarget, { transition: 'zoom-out', focus: `[data-zoom-key="${geo.id}"]` }));
    el.querySelector('[data-crumb="1"]').addEventListener('click', e => ctx.go({ view: 'course', course: geo.id, chapter: ch.n }, e.currentTarget, { transition: 'zoom-out', focus: `[data-zoom-key="ch-${chN}"]` }));
    return () => lv.stop();
  }

  window.LAYOUTS = window.LAYOUTS || {};
  window.LAYOUTS[KEY] = {
    name: 'Sequence zoom',
    blurb: 'Home is the wordmark, Learn and the daily game; Learn is a number line of the courses, and each point zooms into the next line down: chapters, then lessons.',
    views: { home, learn, course, chapter },
  };
})();
