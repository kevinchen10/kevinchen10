/* Sequence zoom: the home is only the wordmark and two doors (Learn, the daily game). Learn is a
   number line of the six courses; Geometry's point opens one ruler (a camera zoom takes you
   there). On the ruler the chapters sit at 0, 1, 2, 3 and lesson n.k at n + k/10. A chapter's
   point zooms the ruler, as the original game's number line does: the axis stays put and only
   its range moves, from the whole course to [n, n + 1], while the tenths fade in and become the
   chapter's lessons. The routes stay as they were (#/learn/geometry, #/learn/geometry/3): the
   ruler view serves both and moves between them in place.
   Phone: every axis is vertical. */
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
/* the two versions of the game, side by side: version 1 (the original game, play/v1/) and version 2 (the Daily, play/) */
.ly-zoom .zm-vers{display:flex;flex-wrap:nowrap;align-items:center;gap:0 clamp(18px,8%,36px);max-width:100%}
.ly-zoom .zm-play{display:inline-flex;flex-direction:column;min-height:var(--tap);justify-content:center;white-space:nowrap;flex:none}
.ly-zoom .zm-play .t{display:flex;align-items:center;gap:.55em;transition:color .3s}
.ly-zoom .zm-play .t svg{width:.7em;height:.8em;flex:none}
.ly-zoom .zm-play .zm-u{background:#58C4DD;height:1.5px}
.ly-zoom .zm-play:hover .t{color:#58C4DD}

/* ---------- the levels (learn, course, chapter) ---------- */
.ly-zoom .zm-level{position:relative;height:100%}
.ly-zoom .zm-lv{--above:30px;--below:78px}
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
.ly-zoom .zm-lab{font-size:var(--sb);line-height:1.25;transition:color .25s}
.ly-zoom .zm-lab b{font-weight:400;color:#888;margin-right:.35em}
.ly-zoom .zm-pt.soon .zm-tn,.ly-zoom .zm-pt.soon .zm-lab{color:#888}
.ly-zoom .zm-pt.soon .zm-lab b{color:#666}
.ly-zoom .zm-pt:hover .zm-tn,.ly-zoom .zm-pt.on .zm-tn,
.ly-zoom .zm-pt:hover .zm-lab,.ly-zoom .zm-pt.on .zm-lab{color:#fff}
.ly-zoom .zm-pt.on .zm-lab b{color:#58C4DD}
.ly-zoom .zm-pt.soon.on .zm-tn,.ly-zoom .zm-pt.soon.on .zm-lab{color:#b9b9b9}
.ly-zoom .zm-ring{position:absolute;left:0;top:0;width:var(--ring);height:var(--ring);border:1.5px solid #fff;border-radius:50%;pointer-events:none;opacity:0;
  transition:left .5s ${EASE},top .5s ${EASE},opacity .3s}
.ly-zoom .zm-ring.show{opacity:1}

/* the ruler (Geometry: chapters and lessons on one line) */
.ly-zoom .zm-rv{--above:98px;--below:118px}
/* the ruler is as long as its labels need: wider than the screen, it scrolls sideways */
.ly-zoom .zm-rv .zm-axis{overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:#555 transparent}
.ly-zoom .zm-rv .zm-axis::-webkit-scrollbar{height:8px}
.ly-zoom .zm-rv .zm-axis::-webkit-scrollbar-thumb{background:#555;border-radius:4px}
.ly-zoom .zm-rv .zm-axis::-webkit-scrollbar-track{background:transparent}
/* the points of other chapters wait, hidden, far along the line: the track clips them, so they make no scroll room */
.ly-zoom .zm-track{position:relative;overflow:clip}
.ly-zoom .zm-ticks{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.ly-zoom .zm-ticks text{font-family:KaTeX_Main,Georgia,serif}
.ly-zoom .zm-rv .zm-be{top:calc(var(--ly) + var(--sb) + 24px)}
.ly-zoom .zm-rv .zm-pt.off{pointer-events:none}
.ly-zoom .zm-rv .zm-pt.off > *{pointer-events:none}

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

/* a long chapter title stays on one line (cut short with an ellipsis; the panel below has it whole), so it never runs into the labels above the ruler */
@container home (min-width:641px){
  .ly-zoom .zm-rv .zm-crumbs{flex-wrap:nowrap}
  .ly-zoom .zm-rv .zm-cr,.ly-zoom .zm-rv .zm-gt-s{flex:none}
  .ly-zoom .zm-rv .zm-cur{flex:1 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
}
/* ---------- Windows laptop at 125% ---------- */
@container home (max-width:1150px){
  .ly-zoom .q-view{--pad:28px;--pt:8px;--pb:12px;--fs:16px;--cr:16px;--ttl:30px;--pn:32px;--gly:132px;--liney:150px;--pgap:14px;--wmh:186px;--lt:64px;--gt:22px;--rs:28px}
  .ly-zoom .zm-lv{--below:72px}
  .ly-zoom .zm-rv{--above:86px;--below:106px}
  .ly-zoom .zm-pc,.ly-zoom .zm-q{margin-top:6px}
  .ly-zoom .zm-pp,.ly-zoom .zm-pa{margin-top:10px}
}
/* ---------- smart board ---------- */
@container home (min-width:1400px){
  .ly-zoom .q-view{--pad:52px;--pt:22px;--pb:28px;--fs:22px;--sb:18px;--cr:21px;--ttl:44px;--pn:52px;--gly:220px;--tap:56px;
    --liney:252px;--doty:30px;--tw:56px;--rowh:56px;--ring:34px;--lg:24px;--pgap:30px;--wmh:300px;--lt:96px;--gt:30px;--rs:38px}
  .ly-zoom .zm-lv{--above:40px;--below:112px}
  .ly-zoom .zm-rv{--above:130px;--below:150px}
  .ly-zoom .zm-pc,.ly-zoom .zm-q{margin-top:12px}
  .ly-zoom .zm-pp,.ly-zoom .zm-pa{margin-top:20px}
  .ly-zoom .zm-pp .zm-bar{max-width:300px}
}
/* ---------- a short screen (a phone held sideways, 375-460px tall): the header, line and panel close up ---------- */
@container home (min-width:641px){
  .ly-zoom .q-view.zm-short{--pt:4px;--pb:10px;--pn:28px;--gly:96px;--pgap:8px}
  .ly-zoom .zm-short .zm-lv{--liney:88px;--below:64px}
  .ly-zoom .zm-short .zm-lv .zm-pc{line-height:1.35}
  /* the course's progress is already under its name on the line */
  .ly-zoom .zm-short .zm-lv .zm-pp{display:none}
  .ly-zoom .zm-short .zm-rv{--liney:128px;--above:80px;--below:104px}
  .ly-zoom .zm-short .zm-panel.th{--thw:min(26%, 210px)}
  .ly-zoom .zm-short .zm-pc,.ly-zoom .zm-short .zm-q{margin-top:4px}
  .ly-zoom .zm-short .zm-pp,.ly-zoom .zm-short .zm-pa{margin-top:6px}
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
  .ly-zoom .zm-pt{display:flex;align-items:center;padding-left:calc(var(--tw) + 6px);gap:10px}
  .ly-zoom .zm-ab,.ly-zoom .zm-be{position:static;width:auto;text-align:left;align-items:flex-start}
  .ly-zoom .zm-lv .zm-be{flex-direction:row;align-items:baseline;flex:1;gap:10px}
  .ly-zoom .zm-lv .zm-ts{margin-left:auto}
  .ly-zoom .zm-be{flex:1;min-width:0}
  .ly-zoom .zm-lab{font-size:var(--fs)}
  .ly-zoom .zm-rv .zm-ab,.ly-zoom .zm-rv .zm-be{flex:1;min-width:0}
  .ly-zoom .zm-caret{display:none}
  .ly-zoom .zm-pw{margin-top:8px}
  .ly-zoom .zm-panel{grid-template-columns:64px minmax(0,1fr);column-gap:14px}
  .ly-zoom .zm-panel.th{grid-template-columns:minmax(0,1fr);--thw:auto}
  .ly-zoom .zm-panel.th .zm-th{max-width:260px;margin-bottom:10px}
  .ly-zoom .zm-pc{font-size:var(--sb);margin-top:4px}
  .ly-zoom .zm-pp{margin-top:8px}
  .ly-zoom .zm-pa{margin-top:6px;gap:4px 24px}
  .ly-zoom .zm-rv .zm-axis{--alen:500px;--axx:52px;overflow:clip;overflow-clip-margin:6px}
  .ly-zoom .zm-rv .zm-track{width:100%}
  /* the header keeps one height for every chapter's title, so the axis below it never moves */
  .ly-zoom .zm-rv .zm-hd{position:relative;display:block}
  .ly-zoom .zm-rv .zm-mode{position:absolute;right:0;top:0}
  .ly-zoom .zm-rv .zm-crumbs{padding-right:150px}
  .ly-zoom .zm-rv .zm-cur{flex:0 0 calc(100% + 150px);margin-right:-150px;font-size:24px;line-height:1.2;height:2.4em;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
  .ly-zoom .zm-rv .zm-pt{padding-left:calc(var(--axx) + 22px)}
  .ly-zoom .zm-rv .zm-be{top:auto}
  .ly-zoom .zm-rv .zm-lab{line-height:1.2}
}
@media (prefers-reduced-motion:reduce){
  .ly-zoom .zm-ring,.ly-zoom .zm-caret,.ly-zoom .zm-u{transition:none}
}`;

  /* ---------------- helpers ---------------- */
  // Every value that is not a literal of this file goes into markup through esc() (text and quoted
  // attributes) or n() (numbers); course data, saves and thumbnails are all treated as untrusted.
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  const crumbsHTML = (crumbs, current) => `${crumbs.map((c, i) => `<button class="zm-cr" data-crumb="${i}">${esc(c)}<span class="zm-u" data-rule></span></button><span class="zm-gt-s" aria-hidden="true">›</span>`).join('')}
    <h1 class="zm-cur">${current}</h1>`;
  function header(crumbs, current, withMode, inner = null) {
    return `<header class="zm-hd">
  <nav class="zm-crumbs" aria-label="Breadcrumb" data-in="fade">
    ${inner ?? crumbsHTML(crumbs, current)}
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
    <div class="zm-game" role="group" data-in="fade" data-at="0.3" aria-label="The Daily Math Game, No. ${esc(g.no)}: ${esc(QuantL.playLabel(g))}">
      <span class="zm-gt">The Daily Math Game</span>
      <span class="zm-gd">No. ${esc(g.no)} · ${esc(g.dateLabel)}</span>
      <span class="zm-gr" data-lag="0.15" data-at="0.45">${QuantL.cards(g, { size: 30 })}</span>
      <span class="zm-vers">${[1, 2].map(v => `<button class="zm-play" type="button" data-version="${v}"><span class="t">${PLAY}<span>Try version ${v}</span></span><span class="zm-u" data-rule></span></button>`).join('')}</span>
    </div>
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
    // Learn. On a phone held upright (turn.js, on the site), the turn scene plays first: the phone turns, then Learn
    // is simply there, sideways, and a protractor at Geometry finishes the reading
    let turning = false;   // one scene per tap, however many taps land while it plays
    el.querySelector('.zm-learn').addEventListener('click', e => {
      const btn = e.currentTarget, T = window.QuantLTurn;
      if (turning) return;
      if (T && T.applies() && T.upright()) {
        turning = true;
        T.enter().finally(() => { turning = false; }).then(how => {
          if (how === 'turned') ctx.go({ view: 'learn' }, btn, { transition: 'cut' }).then(() => T.land(document.querySelector('.q-view-learn [data-zoom-key="geometry"] .zm-tg')));
          else if (how === 'upright') ctx.go({ view: 'learn' }, btn, { transition: 'through' });
        });
        return;
      }
      ctx.go({ view: 'learn' }, btn, { transition: 'through' });
    });
    // the game: version 1 (the original game) or version 2 (the Daily), each leaving through the zero matrix
    el.querySelectorAll('.zm-play').forEach(b => b.addEventListener('click', e => ctx.play(e.currentTarget, Number(e.currentTarget.dataset.version))));
  }

  /* ---------------- learn: the course line ---------------- */
  /** Marks a view short (under 460px tall: a phone held sideways) so its CSS closes the levels up; returns a stop function. */
  function watchShort(el) {
    const set = () => { const h = el.clientHeight; el.classList.toggle('zm-short', h > 0 && h < 460); };
    set();
    const ro = new ResizeObserver(set); ro.observe(el);
    return () => ro.disconnect();
  }
  function learn(el, ctx) {
    css();
    const stopShort = watchShort(el);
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
    return () => { lv.stop(); stopShort(); };
  }

  /* ---------------- Geometry: one ruler for the chapters and their lessons ---------------- */
  // The original game's number line zoom (its LogRuler), made linear: the axis stays where it is
  // and only the range [lo, hi] changes. Every frame the ticks are made again from the range:
  // a level of ticks (1, then 0.1) appears once its spacing passes TICK_MIN and fades in over the
  // next TICK_MIN (here a share of the axis length, as the game's is of its axis); labels go
  // coarse level first, then the 5s, then the 1s, each only if it has room (its own size plus LABEL_PAD), stays inside the axis, overlaps no label already placed
  // and keeps off the chapter names; a label fades in as its spare room grows, and when a zoom
  // ends, half-faded labels snap fully in or out. The chapters (whole numbers) and a chapter's
  // lessons (n + k/10) are points riding on the ruler.
  const TICK_MIN = 0.02;   // of the axis length (at least 14 px)
  const LABEL_PAD = 1.5;   // em of the tick labels' font, along the axis (horizontal)
  const LABEL_PAD_V = 0.9; // the same, for the vertical axis on a phone
  const ZOOM_DUR = 1.8;
  const seg = (a, t0, t1) => Math.min(1, Math.max(0, (a - t0) / (t1 - t0)));
  const textW = (() => {
    let cx = null;
    const cache = new Map();
    try { document.fonts?.ready.then(() => cache.clear()); } catch (e) {}
    return (s, fs) => {
      const k = `${fs}|${s}`;
      let w = cache.get(k);
      if (w == null) {
        cx = cx || document.createElement('canvas').getContext('2d');
        cx.font = `${fs}px KaTeX_Main, Georgia, serif`;
        w = cx.measureText(s).width;
        cache.set(k, w);
      }
      return w;
    };
  })();
  /**
   * The ticks and tick labels of a linear ruler as SVG markup. g: { vert, L (the axis line's
   * cross coordinate), a0, a1 (where lo and hi sit along the axis), end (the last usable
   * coordinate along the axis), fs, hot (a value whose label is blue), avoid ([[a, b, key]]:
   * stretches along the axis that labels keep off, except the label whose key is `key`) }.
   */
  function rulerSVG(lo, hi, g, settle) {
    const span = hi - lo, len = g.a1 - g.a0;
    const tmin = Math.max(14, TICK_MIN * len);
    const sp = step => len * step / span;
    const pos = v => g.a0 + (v - lo) / span * len;
    const key = v => Math.round(v * 10);
    const mTop = Math.max(0, Math.floor(Math.log10(span) + 1e-9));
    const FINEST = -1; // tenths: the lessons
    const marks = [];
    for (let m = mTop; m >= FINEST && marks.length < 600; m--) {
      const step = 10 ** m, s = sp(step);
      if (s < tmin) break;
      const k0 = Math.max(0, Math.ceil(lo / step - 1e-9)), k1 = Math.floor(hi / step + 1e-9);
      for (let k = k0; k <= k1 && marks.length < 600; k++) {
        if (m < mTop && k % 10 === 0) continue; // a coarser level's tick
        marks.push({ v: k * step, m, s });
      }
    }
    const finest = marks.length ? Math.min(...marks.map(t => t.m)) : mTop;
    const taken = [], shown = new Map();
    const pad = (g.vert ? LABEL_PAD_V : LABEL_PAD) * g.fs;
    for (let m = mTop; m >= finest; m--) {
      for (const f of m === mTop ? [1] : [5, 1]) {
        const step = f * 10 ** m, s = sp(step);
        const k0 = Math.max(0, Math.ceil(lo / step - 1e-9)), k1 = Math.floor(hi / step + 1e-9);
        for (let k = k0; k <= k1 && k - k0 < 400; k++) {
          const v = k * step, kv = key(v);
          if (shown.has(kv)) continue;
          const text = m >= 0 ? String(Math.round(v)) : (kv / 10).toFixed(1);
          const ext = g.vert ? g.fs : textW(text, g.fs);
          const need = ext + pad;
          if (s < need) break; // linear: every label of this step has the same room
          const c = pos(v), a = c - ext / 2 - 3, b = c + ext / 2 + 3;
          if (a < g.a0 - 8 || b > g.end) continue;
          if (taken.some(([p, q]) => a < q && b > p)) continue;
          if (g.avoid.some(([p, q, own]) => own !== kv && a < q && b > p)) continue;
          taken.push([a, b]);
          shown.set(kv, { v, text, c, alpha: Math.min(1, (s - need) / (0.25 * need)) });
        }
      }
    }
    let out = '';
    const lab = new Map();
    for (const [kv, t] of shown) {
      const a = settle ? (t.alpha >= 0.3 ? 1 : 0) : t.alpha;
      if (a <= 0) continue;
      lab.set(kv, a);
      const fill = g.hot != null && key(g.hot) === kv ? BLUE : '#888';
      out += g.vert
        ? `<text x="${g.L - 16}" y="${t.c.toFixed(1)}" font-size="${g.fs}" text-anchor="end" dominant-baseline="central" fill="${fill}" fill-opacity="${a.toFixed(3)}">${t.text}</text>`
        : `<text x="${t.c.toFixed(1)}" y="${(g.L + 14 + g.fs * 0.78).toFixed(1)}" font-size="${g.fs}" text-anchor="middle" fill="${fill}" fill-opacity="${a.toFixed(3)}">${t.text}</text>`;
    }
    let ticks = '';
    for (const t of marks) {
      const la = lab.get(key(t.v)) || 0;
      const hs = 3 + 4 * Math.min(1, (t.s - tmin) / 60); // half length grows with spacing
      const h = hs + (8 - hs) * la;                         // labelled ticks are taller
      const op = Math.min(1, (t.s - tmin) / tmin) * (0.8 + 0.2 * la);
      const p = pos(t.v).toFixed(1);
      ticks += `<path d="${g.vert ? `M${g.L - h} ${p}H${g.L + h}` : `M${p} ${g.L - h}V${g.L + h}`}" stroke-opacity="${op.toFixed(3)}" stroke-width="${la > 0.5 ? 1.5 : 1.2}"/>`;
    }
    return `<g stroke="#888" fill="none">${ticks}</g>${out}`;
  }

  function ruler(el, ctx, route) {
    css();
    const stopShort = watchShort(el);
    const geo = geometry(ctx);
    const chs = geo.chapters;
    const lastN = Math.max(...chs.map(c => n(c.n)));
    const COURSE_R = [-0.45, lastN + 0.95];
    const chapterR = k => [k - 0.05, k + 1.05];
    const SPAN_C = COURSE_R[1] - COURSE_R[0], SPAN_H = 1.1;
    const chOf = k => chs.find(c => n(c.n) === k);
    const info = ch => {
      const ready = ch.lessons.filter(l => l.status === 'ready');
      const done = ready.filter(l => lessonProg(ctx, l).state === 'done').length;
      return { ready: ready.length, done, coming: !ready.length };
    };
    const countLine = ch => { const f = info(ch); return `${plural(ch.lessons.length, 'lesson')}${f.coming ? ' · coming soon' : f.done ? ` · ${f.done} done` : ''}`; };

    // the points: the chapters, then every chapter's lessons (only the chapter in view shows its own)
    const P = [];
    for (const ch of chs) {
      const f = info(ch);
      P.push({ kind: 'ch', ch, v: n(ch.n), key: `ch-${ch.n}`, dot: f.coming ? 'soon' : 'fill', cls: f.coming ? 'soon' : 'ready',
        aria: `${ch.n ? `Chapter ${ch.n}: ` : ''}${ch.title}, ${countLine(ch)}`,
        text: `<span class="zm-be"><span class="zm-tn">${esc(ch.title)}</span><span class="zm-ts">${esc(countLine(ch))}</span></span>` });
    }
    for (const ch of chs) {
      ch.lessons.forEach((l, i) => {
        const st = lessonProg(ctx, l).state;
        const no = noOf(ctx, geo, l);
        P.push({ kind: 'l', ch, l, v: n(ch.n) + n(l.n) / 10, key: `l-${l.dir}`, dot: { done: 'fill', started: 'ring', new: 'open', soon: 'soon' }[st], cls: st === 'soon' ? 'soon' : 'ready',
          aria: `${no || 'Introduction'} ${l.title}${st === 'soon' ? ', coming soon' : ''}`,
          text: `<span class="${i % 2 ? 'zm-be' : 'zm-ab'}"><span class="zm-lab">${esc(l.title)}</span></span>` });
      });
    }
    const chIndex = k => P.findIndex(p => p.kind === 'ch' && p.v === k);
    const lessonIndex = l => P.findIndex(p => p.kind === 'l' && p.l === l);

    // where we start
    const p0 = ctx.progress(geo);
    const nextCh = chs.find(ch => ch.lessons.includes(p0.next));
    let mode = route.view === 'chapter' && chOf(route.chapter) ? 'chapter' : 'course';
    let chN = mode === 'chapter' ? route.chapter : (chOf(route.chapter) ? route.chapter : nextCh ? n(nextCh.n) : n(chs[0].n));
    let focusN = chN; // the chapter whose lessons are on the ruler
    let [lo, hi] = mode === 'chapter' ? chapterR(chN) : COURSE_R;
    const lessonSel = k => { const ch = chOf(k); const l = chapterNext(ctx, ch) || ch.lessons[0]; return lessonIndex(l); };
    let sel = mode === 'chapter' ? lessonSel(chN) : chIndex(chN);
    let moving = false;
    const zOf = (a, b) => seg(Math.log(SPAN_C / (b - a)) / Math.log(SPAN_C / SPAN_H), 0, 1);
    const visOf = (p, z) => (p.kind === 'ch'
      ? { dot: 1 - seg(z, 0.55, 0.9), text: 1 - seg(z, 0, 0.3) }
      : p.ch.n !== focusN ? { dot: 0, text: 0 } : { dot: seg(z, 0.3, 0.7), text: seg(z, 0.7, 1) });

    const headFor = () => (mode === 'course'
      ? crumbsHTML(['Learn'], esc(geo.name))
      : crumbsHTML(['Learn', geo.name], `${chN ? `<b>${esc(chN)}</b>` : ''}${esc(chOf(chN).title)}`));
    const z0 = zOf(lo, hi);
    el.innerHTML = `<div class="zm-level zm-rv">
  ${header(null, null, true, headFor())}
  <div class="zm-axis"><div class="zm-track">
    <svg class="zm-shaft" data-in="create" data-dur="1.1" aria-hidden="true"></svg>
    <svg class="zm-ticks" data-in="fade" data-at="0.45" aria-hidden="true"></svg>
    <div class="zm-pts" data-lag="0.15" data-at="0.3" data-run="1.2">
      ${P.map((p, i) => { const v = visOf(p, z0); return `<button class="zm-pt ${p.cls} ${p.kind === 'ch' ? 'chp' : 'lsn'}"${v.dot > 0 ? ' data-in="create"' : ''} data-i="${i}" data-zoom-key="${esc(p.key)}" aria-pressed="false" aria-label="${esc(p.aria)}"><svg class="zm-tg" aria-hidden="true"></svg>${p.text}</button>`; }).join('')}
    </div>
    <span class="zm-ring" aria-hidden="true"></span>
  </div></div>
  <div class="zm-pw">
    <div class="zm-prule" data-in="rule" data-at="0.5"></div>
    <svg class="zm-caret" viewBox="0 0 20 10" aria-hidden="true"><path d="M1 10L10 1L19 10"/></svg>
    <div class="zm-panel" aria-live="polite"></div>
  </div>
</div>`;
    const ax = el.querySelector('.zm-axis');
    const track = ax.querySelector('.zm-track');
    const shaft = ax.querySelector('.zm-shaft');
    const tsvg = ax.querySelector('.zm-ticks');
    const ring = ax.querySelector('.zm-ring');
    const pts = [...ax.querySelectorAll('.zm-pt')];
    const nav = el.querySelector('.zm-crumbs');
    const panel = el.querySelector('.zm-panel');
    const caret = el.querySelector('.zm-caret');
    pts.forEach(t => { t.tg = t.querySelector('.zm-tg'); t.lab = t.querySelector('.zm-ab,.zm-be'); });

    /* ----- geometry of the axis (changes only on resize) ----- */
    // The ruler is never squeezed below what its labels need: every chapter gets at least the
    // width (or, on a phone, the height) its name and count line need, and in a chapter every
    // lesson the room its title needs. When that is more than the screen, the ruler is longer than
    // the screen and scrolls: sideways on a laptop, with the page on a phone. The spacing stays one
    // per unit for the whole course (it is a number line), so the widest name sets it.
    let G = null;
    /** The narrowest width at which `s` wraps (word by word) onto at most `lines` lines. */
    function wrapW(s, fs, lines) {
      const words = String(s).split(/\s+/).filter(Boolean);
      if (!words.length) return 0;
      const ws = words.map(w => textW(w, fs)), sp = textW(' ', fs);
      const fits = width => {
        let k = 1, cur = 0;
        for (const w of ws) {
          if (!cur) cur = w;
          else if (cur + sp + w <= width) cur += sp + w;
          else { k++; cur = w; }
        }
        return k <= lines;
      };
      let a = Math.max(...ws), b = textW(words.join(' '), fs);
      if (fits(a)) return a;
      for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (fits(m)) b = m; else a = m; }
      return b;
    }
    const fontPx = (sel, d) => { const e = ax.querySelector(sel); const v = e ? parseFloat(getComputedStyle(e).fontSize) : NaN; return Number.isFinite(v) ? v : d; };
    function needs(vert, fs) {
      const needL = new Map();
      let needC = 0;
      if (vert) {
        // labels sit in flow beside the axis: their own heights, plus a gap
        P.forEach((p, i) => {
          const h = pts[i].lab ? pts[i].lab.offsetHeight : 0;
          if (p.kind === 'ch') needC = Math.max(needC, h + 14);
          else needL.set(p.ch.n, Math.max(needL.get(p.ch.n) || 0, h + 10));
        });
      } else {
        // a chapter's name on at most two lines over its count line, in a column one unit wide
        // (its label is the column less 14px), with a gap; a lesson's title on at most two lines,
        // in a label two tenths wide (less 14px), the lessons alternating above and below the line
        const tn = fontPx('.zm-tn', fs + 2), lb = fontPx('.zm-lab', fs);
        P.forEach((p, i) => {
          if (p.kind === 'ch') needC = Math.max(needC, Math.max(wrapW(p.ch.title, tn, 2), textW(countLine(p.ch), fs)) + 6 + 14 + 22);
          else needL.set(p.ch.n, Math.max(needL.get(p.ch.n) || 0, (wrapW(p.l.title, lb, 2) + 6 + 14 + 16) / 2));
        });
        needC = Math.min(needC, 320); // a chapter's column is at most 320px wide
      }
      return { needC, needL };
    }
    function measure() {
      const cs = getComputedStyle(ax);
      const num = (k, d) => { const v = parseFloat(cs.getPropertyValue(k)); return Number.isFinite(v) ? v : d; };
      const vert = cs.getPropertyValue('--vert').trim() === '1';
      const fs = num('--sb', 15), dy = num('--doty', 22), tw = num('--tw', 44), lg = num('--lg', 18);
      const W = ax.clientWidth;
      let L, len0;
      if (vert) { len0 = num('--alen', 500); L = num('--axx', 56); }
      else { len0 = W - 30; L = num('--above', 98); }
      const below = vert ? 0 : num('--below', 116);
      ax.style.setProperty('--ly', `${L}px`);
      const r = dy > 24 ? 8.5 : 7;
      if (!G || G.r !== r || G.dy !== dy || G.tw !== tw) {
        pts.forEach((t, i) => {
          const svg = t.tg;
          svg.setAttribute('width', tw); svg.setAttribute('height', 2 * dy); svg.setAttribute('viewBox', `0 0 ${tw} ${2 * dy}`);
          svg.innerHTML = `<circle data-zoom-point cx="${tw / 2}" cy="${dy}" r="${r}" ${DOT[P[i].dot]} stroke-width="1.6"/>`;
        });
      }
      G = { vert, fs, dy, tw, lg, W, L, len0, below, r, ...needs(vert, fs), box: '' };
    }
    /** The ruler's length along the axis at the range [lo, hi] (the chapters' room eased into the lessons' as it zooms). */
    function lengthAt(l, h, fN = focusN) {
      const pc = Math.max(G.len0 / SPAN_C, G.needC), ph = Math.max(G.len0 / SPAN_H, 10 * (G.needL.get(fN) || 0));
      const z = zOf(l, h);
      return Math.max(G.len0, (h - l) * Math.exp(Math.log(pc) + (Math.log(ph) - Math.log(pc)) * z));
    }
    /** Where the value v sits along the track at the range [l, h]. */
    const posAt = (v, l, h, fN = focusN) => (G.vert ? 18 : 0) + (v - l) / (h - l) * lengthAt(l, h, fN);
    /** Size the track, the shaft and the tick layer for a ruler of length len. */
    function sizeTrack(len) {
      let W, H, a0, a1, end;
      const L = G.L;
      if (G.vert) { W = ax.clientWidth; a0 = 18; a1 = a0 + len; end = a1 + 6; H = a1 + 34; }
      else { W = Math.ceil(len + 30); H = L + G.below; a0 = 0; a1 = len; end = len + 12; }
      const box = `${G.vert}|${W}|${H}|${L}`;
      if (G.box !== box) {
        G.box = box;
        if (G.vert) { track.style.width = ''; track.style.height = `${H}px`; ax.style.height = `${H}px`; }
        else {
          track.style.width = `${W}px`; track.style.height = `${H}px`;
          // room for a scrollbar that takes space (Windows), so it doesn't cover the labels
          ax.style.height = `${H}px`;
          const bar = W > ax.clientWidth + 0.5 ? ax.offsetHeight - ax.clientHeight : 0;
          if (bar > 0) ax.style.height = `${H + bar}px`;
        }
        shaft.setAttribute('viewBox', `0 0 ${W} ${H}`);
        shaft.innerHTML = G.vert
          ? `<path class="sh" d="M${L} 2V${H - 3}M${L - 7} ${H - 13}L${L} ${H - 3}L${L + 7} ${H - 13}"/>`
          : `<path class="sh" d="M2 ${L}H${W - 3}M${W - 13} ${L - 7}L${W - 3} ${L}L${W - 13} ${L + 7}"/>`;
        tsvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      }
      Object.assign(G, { W, H, a0, a1, end });
    }

    /* ----- one frame: the ruler and its points at the range [lo, hi] ----- */
    let lastX = [];
    function draw(settle = false) {
      if (!G) return;
      const span = hi - lo;
      sizeTrack(lengthAt(lo, hi));
      const len = G.a1 - G.a0;
      const pos = v => G.a0 + (v - lo) / span * len;
      const z = zOf(lo, hi);
      const unit = len / span, tenth = unit / 10;
      const avoid = [];
      const X = [];
      P.forEach((p, i) => {
        const t = pts[i], x = pos(p.v), v = { ...visOf(p, z) };
        X[i] = x;
        // a chapter's row or column is a unit wide; a lesson's a tenth (its label may span two)
        const colW = p.kind === 'ch' ? Math.min(unit, 320) : tenth;
        if (G.vert) {
          const rowH = Math.max(40, Math.min(colW, p.kind === 'ch' ? 96 : 64));
          t.style.left = '0px'; t.style.top = `${x - rowH / 2}px`; t.style.width = '100%'; t.style.height = `${rowH}px`;
          t.tg.style.left = `${G.L - G.tw / 2}px`; t.tg.style.top = `${rowH / 2 - G.dy}px`;
          if (p.kind === 'ch' && v.text > 0.5) avoid.push([x - rowH / 2, x + rowH / 2, Math.round(p.v * 10)]);
        } else {
          t.style.left = `${x - colW / 2}px`; t.style.top = '0px'; t.style.width = `${colW}px`; t.style.height = `${G.H}px`;
          t.tg.style.left = `${(colW - G.tw) / 2}px`; t.tg.style.top = `${G.L - G.dy}px`;
          const lw = Math.max(80, (p.kind === 'ch' ? colW : 2 * colW) - 14);
          const left = Math.max(0, Math.min(G.W - lw, x - lw / 2));
          // a label kept inside the axis by pushing it off its point would sit on its neighbour's: it fades instead
          v.text *= 1 - seg(Math.abs(left - (x - lw / 2)), 0.08 * lw, 0.3 * lw);
          if (t.lab) { t.lab.style.setProperty('--lx', `${left - (x - colW / 2)}px`); t.lab.style.setProperty('--lw', `${lw}px`); }
          if (p.kind === 'ch' && v.text > 0.5) avoid.push([left, left + lw, Math.round(p.v * 10)]);
        }
        t.tg.style.opacity = v.dot.toFixed(3);
        if (t.lab) t.lab.style.opacity = v.text.toFixed(3);
        const live = v.dot >= 0.5 && x >= G.a0 - 12 && x <= G.end;
        if (t.classList.contains('off') === live) {
          t.classList.toggle('off', !live);
          t.tabIndex = live ? 0 : -1;
          // only points on the ruler take part in entry and exit animations
          if (live) t.dataset.in = 'create'; else delete t.dataset.in;
          if (live) t.removeAttribute('aria-hidden'); else t.setAttribute('aria-hidden', 'true');
        }
        t.style.visibility = v.dot <= 0 && v.text <= 0 ? 'hidden' : '';
      });
      lastX = X;
      tsvg.innerHTML = rulerSVG(lo, hi, { ...G, hot: sel >= 0 ? P[sel].v : null, avoid }, settle);
      placeRing();
    }
    function placeRing() {
      if (!G || sel < 0) return;
      const x = lastX[sel];
      if (x == null) return;
      const rr = ring.offsetWidth / 2 || 13;
      if (G.vert) { ring.style.left = `${G.L - rr}px`; ring.style.top = `${x - rr}px`; }
      else { ring.style.left = `${x - rr}px`; ring.style.top = `${G.L - rr}px`; placeCaret(); }
      const v = visOf(P[sel], zOf(lo, hi)).dot;
      ring.style.opacity = moving ? v.toFixed(3) : '';
      ring.classList.toggle('show', v > 0.5);
    }
    /** The panel's caret points at the selected point where the ruler has scrolled it to; it hides while that point is scrolled out of sight. */
    function placeCaret() {
      if (!G || G.vert || sel < 0 || lastX[sel] == null) return;
      const x = lastX[sel] - ax.scrollLeft;
      caret.style.left = `${x - 10}px`;
      caret.style.visibility = x < 4 || x > ax.clientWidth - 4 ? 'hidden' : '';
    }
    /** Scroll the ruler so the selected point is in sight: left alone if it already is, else to the start if that shows it, else centred. */
    function scrollFor(x, now, total = G.W) {
      const W = ax.clientWidth, max = Math.max(0, total - W), m = 90;
      if (now != null && x - now >= m && x - now <= W - m) return Math.min(max, now);
      return x <= W - m ? 0 : Math.max(0, Math.min(max, x - W / 2));
    }
    function reveal() {
      if (!G || G.vert || sel < 0 || lastX[sel] == null) return;
      ax.scrollLeft = scrollFor(lastX[sel], ax.scrollLeft);
      placeCaret();
    }
    function layout() { measure(); draw(true); reveal(); }
    ax.addEventListener('scroll', placeCaret, { passive: true });
    // a mouse wheel (which scrolls up and down) moves a ruler that is wider than the screen sideways
    ax.addEventListener('wheel', e => {
      if (!G || G.vert || e.ctrlKey || ax.scrollWidth <= ax.clientWidth + 1) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      ax.scrollLeft += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * ax.clientWidth : e.deltaY;
    }, { passive: false });

    /* ----- selection and the panel ----- */
    function select(i) {
      sel = i;
      pts.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-pressed', String(k === i)); });
      draw(!moving);
    }
    function renderChapter(ch) {
      const f = info(ch);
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
    }
    function renderLesson(l) {
      const st = lessonProg(ctx, l), no = noOf(ctx, geo, l);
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
    }
    const renderPanel = () => { const p = P[sel]; if (p.kind === 'ch') renderChapter(p.ch); else renderLesson(p.l); };
    const swapPanel = swapper(panel);
    const choose = i => {
      if (sel === i) return;
      select(i);
      swapPanel(renderPanel);
    };

    /* ----- moving the range: the zoom ----- */
    const goChapter = (k, btn) => ctx.go({ view: 'chapter', course: geo.id, chapter: k }, btn, { transition: 'zoom-in' });
    function swapHead() {
      const html = headFor();
      if (reduced()) { nav.innerHTML = html; return; }
      nav.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}).then(() => {
        nav.innerHTML = html;
        nav.animate([{ opacity: 0, transform: 'translateY(0.3em)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE, fill: 'forwards' });
      });
    }
    /** Animate the range to [l1, h1]: a zoom about the point that keeps its place on screen. */
    function zoomTo(l1, h1, dur) {
      const l0 = lo, h0 = hi, s0 = h0 - l0, s1 = h1 - l1;
      const fixed = Math.abs(s1 - s0) > 1e-9 ? (l0 * s1 - l1 * s0) / (s1 - s0) : null;
      // a ruler longer than the screen also scrolls as it zooms: the zoom's still point glides from
      // where it is on screen now to where it will be once the ruler is scrolled for the new view
      const side = G && !G.vert;
      let f = 0, sx0 = 0, sx1 = 0;
      if (side) {
        f = fixed ?? P[sel].v;
        sx0 = posAt(f, l0, h0) - ax.scrollLeft;
        const end = scrollFor(posAt(P[sel].v, l1, h1), null, Math.ceil(lengthAt(l1, h1) + 30));
        sx1 = posAt(f, l1, h1) - end;
      }
      return QuantL.tween(dur, a => {
        if (fixed == null) { lo = l0 + (l1 - l0) * a; hi = h0 + (h1 - h0) * a; }
        else { const k = Math.pow(s1 / s0, a); lo = fixed - (fixed - l0) * k; hi = fixed + (h0 - fixed) * k; }
        draw(false);
        if (side) { ax.scrollLeft = posAt(f, lo, hi) - (sx0 + (sx1 - sx0) * a); placeCaret(); }
      });
    }
    async function moveTo(toMode, k) {
      const hadFocus = el.contains(document.activeElement);
      moving = true;
      ring.style.transition = 'none'; caret.style.transition = 'none';
      try {
        const steps = [];
        if (toMode === 'chapter' && mode === 'chapter' && k !== chN) steps.push(['course', chN], ['chapter', k]); // one chapter to another: out, then in
        else steps.push([toMode, k]);
        mode = toMode; chN = k;
        swapHead();
        select(toMode === 'chapter' ? lessonSel(k) : chIndex(k));
        swapPanel(renderPanel);
        for (const [m, kk] of steps) {
          if (m === 'chapter') focusN = kk;
          const [l1, h1] = m === 'chapter' ? chapterR(kk) : COURSE_R;
          if (!reduced()) await zoomTo(l1, h1, steps.length > 1 ? ZOOM_DUR * 0.7 : ZOOM_DUR);
          lo = l1; hi = h1;
        }
      } finally {
        moving = false;
        draw(true);
        reveal();
        requestAnimationFrame(() => { ring.style.transition = ''; caret.style.transition = ''; });
      }
      const a = document.activeElement;
      if (hadFocus && (!el.contains(a) || a.classList.contains('off'))) pts[sel]?.focus({ preventScroll: true });
      return true;
    }
    function move(r) {
      if (r.view === 'course' && (r.course ?? geo.id) === geo.id) {
        const k = chOf(r.chapter) ? r.chapter : chN;
        if (mode === 'course') { choose(chIndex(k)); return Promise.resolve(true); }
        return moveTo('course', k);
      }
      if (r.view === 'chapter' && chOf(r.chapter)) {
        if (mode === 'chapter' && r.chapter === chN) return Promise.resolve(true);
        return moveTo('chapter', r.chapter);
      }
      return false;
    }

    /* ----- input ----- */
    let hoverT = 0, hoverI = -1;
    pts.forEach((t, i) => {
      const p = P[i];
      t.addEventListener('pointermove', e => {
        if (moving || e.pointerType !== 'mouse' || sel === i || hoverI === i || t.classList.contains('off')) return;
        if (e.clientX === mouse.x && e.clientY === mouse.y) return;
        clearTimeout(hoverT); hoverI = i; hoverT = setTimeout(() => { hoverI = -1; if (!moving) choose(i); }, 110);
      });
      t.addEventListener('pointerleave', () => { clearTimeout(hoverT); hoverI = -1; });
      t.addEventListener('focus', () => { if (!moving && t.matches(':focus-visible') && !t.classList.contains('off')) choose(i); });
      t.addEventListener('click', () => {
        clearTimeout(hoverT);
        if (moving || t.classList.contains('off')) return;
        if (p.kind === 'ch') { goChapter(p.v, t); return; } // a chapter zooms in at once
        if (sel !== i && p.l.status === 'ready') { choose(i); return; }
        choose(i);
        if (p.l.status === 'ready') ctx.lesson(p.l.dir, t);
        else { ctx.api.toast(`“${p.l.title}” is coming soon`); shake(t); }
      });
    });
    panel.addEventListener('click', e => {
      const gb = e.target.closest('.zm-guide');
      if (gb) { ctx.api.guide(gb.dataset.guide); return; }
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('zm-cont')) ctx.lesson(b.dataset.dir, b);
      else if (b.classList.contains('zm-ol')) {
        const l = geo.lessons.find(x => x.dir === b.dataset.dir); if (!l) return;
        if (l.status === 'ready') ctx.lesson(l.dir, b); else { ctx.api.toast(`“${l.title}” is coming soon`); shake(b); }
      } else if (b.classList.contains('zm-open') && b.dataset.n != null) {
        const k = Number(b.dataset.n); if (chOf(k)) goChapter(k, pts[chIndex(k)]);
      }
    });
    nav.addEventListener('click', e => {
      const b = e.target.closest('[data-crumb]'); if (!b || moving) return;
      if (b.dataset.crumb === '0') ctx.go({ view: 'learn' }, b, { transition: 'zoom-out', focus: `[data-zoom-key="${geo.id}"]` });
      else if (b.dataset.crumb === '1') ctx.go({ view: 'course', course: geo.id, chapter: chN }, b, { transition: 'zoom-out' });
    });
    wireMode(el, ctx, () => swapPanel(renderPanel));

    ring.style.transition = 'none'; caret.style.transition = 'none';
    measure();
    select(sel);
    reveal();
    renderPanel();
    // the label widths are measured in the course's font: measure again once it has loaded
    try { document.fonts?.ready.then(() => { if (el.isConnected && !moving) layout(); }); } catch (e) {}
    requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.transition = ''; caret.style.transition = ''; }));
    const ro = new ResizeObserver(() => { if (!moving) layout(); else measure(); });
    ro.observe(ax);
    return { cleanup: () => { ro.disconnect(); stopShort(); clearTimeout(hoverT); }, move };
  }

  window.LAYOUTS = window.LAYOUTS || {};
  window.LAYOUTS[KEY] = {
    name: 'Sequence zoom',
    blurb: 'Home is the wordmark, Learn and the daily game; Learn is a number line of the courses, and Geometry is one ruler: its chapters at 0, 1, 2, 3, and a chapter\u2019s point zooms the ruler in until its tenths are the lessons.',
    views: { home, learn, course: ruler, chapter: ruler },
  };
})();
