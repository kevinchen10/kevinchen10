/* QuantL home layout "Course wall" (key: chalkboard).
   A slim band (the Fourier wordmark, today's game as one compact strip) over a rule; the rest of
   the screen is Learn: the six courses as a 3 x 2 blackboard divided into panels by hairlines.
   The course view is a header row with the main rule, chapter tabs with tick-mark underlines,
   the chapter's lessons as a two-column list with leader lines, and a Continue line. */
(() => {
  const K = 'chalkboard';
  const CSS = `
.ly-chalkboard .q-view{--ink:#fff;--muted:#b9b9b9;--grey:#888;--hair:#8888884d;--blue:#58C4DD;--dim:#6f6f6f;
  --fs:17px;--small:15px;--name:26px;--h1:30px;--padx:32px;--wm-h:116px;--gut:26px;--tgt:40px;--glyph:104px;--row:54px;--cgap:56px}
@container home (max-width:1200px){.ly-chalkboard .q-view{--fs:16px;--name:22px;--h1:26px;--padx:28px;--wm-h:92px;--gut:22px;--glyph:66px;--row:46px;--cgap:40px}}
@container home (min-width:1500px){.ly-chalkboard .q-view{--fs:23px;--small:20px;--name:36px;--h1:42px;--padx:44px;--wm-h:136px;--gut:36px;--tgt:56px;--glyph:150px;--row:76px;--ring:40px;--cgap:80px}}
@container home (max-width:640px){.ly-chalkboard .q-view{--fs:16px;--small:15px;--name:19px;--h1:24px;--padx:16px;--wm-h:84px;--gut:12px;--glyph:52px;--row:44px}}

.ly-chalkboard .q-view{box-sizing:border-box;height:100%;color:var(--ink);font:400 var(--fs)/1.35 KaTeX_Main,Georgia,serif;background:#0e0e0e}
.ly-chalkboard .q-view *{box-sizing:border-box}
.ly-chalkboard button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:left}
.ly-chalkboard :focus-visible{outline:1px solid var(--blue);outline-offset:3px}
.ly-chalkboard .cb-hair{display:block;height:1px;background:var(--grey)}

/* ---------- home ---------- */
.ly-chalkboard .v-home{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto auto minmax(0,1fr);
  grid-template-areas:"brand game game" "rule rule rule" "learn learn learn";padding:10px var(--padx) 18px}
.ly-chalkboard .cb-brand{grid-area:brand;align-self:center;height:var(--wm-h);margin-left:-8px}
.ly-chalkboard .cb-brand canvas{display:block;height:100%;width:calc(var(--wm-h) * 3.55)}
.ly-chalkboard .cb-mainrule{grid-area:rule;margin:6px 0 0}

.ly-chalkboard .cb-game{grid-area:game;align-self:center;padding-left:var(--gut);display:flex;flex-direction:column;gap:8px}
.ly-chalkboard .cb-game-label{color:var(--muted);font-size:var(--small);white-space:nowrap}
.ly-chalkboard .cb-game-label b{font-weight:400;color:var(--ink)}
.ly-chalkboard .cb-game-label .nw{white-space:nowrap}
.ly-chalkboard .cb-game-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px 22px}
.ly-chalkboard .cb-rings{display:flex;align-items:center;line-height:0}
.ly-chalkboard .cb-rings svg{height:var(--ring,28px);width:auto}
.ly-chalkboard .cb-play{position:relative;display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tgt);padding:4px 16px;color:var(--ink);white-space:nowrap}
.ly-chalkboard .cb-play::before,.ly-chalkboard .cb-play::after{content:"";position:absolute;top:0;bottom:0;width:6px;border:1.5px solid var(--ink)}
.ly-chalkboard .cb-play::before{left:0;border-right:0}
.ly-chalkboard .cb-play::after{right:0;border-left:0}
.ly-chalkboard .cb-play .cb-r{margin-top:3px;height:1px;background:var(--blue);opacity:.7}
.ly-chalkboard .cb-play:hover .cb-r{opacity:1}
.ly-chalkboard .cb-links{display:flex;gap:20px;margin-left:auto}
.ly-chalkboard .cb-link{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tgt);color:var(--muted);font-size:var(--small);white-space:nowrap}
.ly-chalkboard .cb-link .cb-r{margin-top:2px;height:1px;background:var(--hair)}
.ly-chalkboard .cb-link:hover{color:var(--ink)}
.ly-chalkboard .cb-link:hover .cb-r{background:var(--blue)}

.ly-chalkboard .cb-learn{grid-area:learn;display:flex;flex-direction:column;min-height:0}
.ly-chalkboard .cb-learn h2{font-weight:400;font-size:var(--h1);margin:10px 0 4px;line-height:1.2}
.ly-chalkboard .cb-wall{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}
.ly-chalkboard .cb-line{position:absolute;background:var(--hair);pointer-events:none}
.ly-chalkboard .cb-line.v{top:10px;bottom:4px;width:1px}
.ly-chalkboard .cb-line.h{left:0;right:0;height:1px}
.ly-chalkboard .cb-wall .p{display:none}
.ly-chalkboard .cb-tick{position:absolute;width:9px;height:9px;margin:-4px 0 0 -4px;pointer-events:none}
.ly-chalkboard .cb-tick::before,.ly-chalkboard .cb-tick::after{content:"";position:absolute;background:var(--grey)}
.ly-chalkboard .cb-tick::before{left:4px;top:0;bottom:0;width:1px}
.ly-chalkboard .cb-tick::after{top:4px;left:0;right:0;height:1px}

.ly-chalkboard .cb-pn{display:flex;flex-direction:column;min-height:0;padding:14px var(--gut) 14px;cursor:pointer;outline-offset:-6px}
.ly-chalkboard .cb-pn:nth-child(3n+1){padding-left:0}
.ly-chalkboard .cb-pn:nth-child(3n){padding-right:0}
.ly-chalkboard .cb-pn>*{flex-shrink:0}
.ly-chalkboard .cb-pn-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.ly-chalkboard .cb-pn-name{font-size:var(--name);line-height:1.15;display:inline-flex;flex-direction:column;gap:6px;padding-bottom:2px}
.ly-chalkboard .cb-pn-name .cb-r{height:1px;background:var(--grey);transition:background .3s}
.ly-chalkboard .cb-pn:hover .cb-pn-name .cb-r{background:var(--blue)}
.ly-chalkboard .cb-pn-glyph{flex:none;line-height:0;margin-top:-4px}
.ly-chalkboard .cb-pn-glyph svg{width:var(--glyph);height:calc(var(--glyph) * 2 / 3)}
.ly-chalkboard .cb-pn-covers{margin:8px 0 0;color:var(--muted);font-size:var(--small);line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ly-chalkboard .cb-pn-foot{margin-top:auto;padding-top:8px}
.ly-chalkboard .cb-soon .cb-pn-name{color:#9a9a9a}
.ly-chalkboard .cb-soon .cb-pn-name .cb-r{background:#8888884d}
.ly-chalkboard .cb-soon .cb-pn-covers{color:#7a7a7a}
.ly-chalkboard .cb-soon .cb-pn-foot{color:var(--grey);font-size:var(--small);font-style:italic}
.ly-chalkboard .cb-soon:hover .cb-pn-name{color:#b0b0b0}
.ly-chalkboard .cb-prog{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:var(--small);color:var(--muted)}
.ly-chalkboard .cb-bar{position:relative;height:1px;background:var(--hair);margin:6px 0 2px}
.ly-chalkboard .cb-bar i{position:absolute;left:0;top:-1px;height:3px;background:var(--blue)}
.ly-chalkboard .cb-cont{display:inline-flex;align-items:baseline;gap:.45em;padding:6px 0 4px;position:relative;max-width:100%;white-space:nowrap;overflow:hidden}
.ly-chalkboard .cb-cont .k{color:var(--blue)}
.ly-chalkboard .cb-cont .t{overflow:hidden;text-overflow:ellipsis}
.ly-chalkboard .cb-cont .cb-r{position:absolute;left:0;right:0;bottom:3px;height:1px;background:#58C4DD55}
.ly-chalkboard .cb-cont:hover .cb-r{background:var(--blue)}

/* phone: wordmark, then courses 2 x 3, then the game */
@container home (max-width:640px){
  .ly-chalkboard .v-home{height:auto;min-height:100%;grid-template-columns:minmax(0,1fr);grid-template-rows:auto;
    grid-template-areas:"brand" "rule" "learn" "game";padding:8px var(--padx) 22px}
  .ly-chalkboard .cb-brand{justify-self:center;margin:0}
  .ly-chalkboard .cb-brand canvas{width:calc(100cqw - 2 * var(--padx));height:100%}
  .ly-chalkboard .cb-mainrule{margin-top:4px}
  .ly-chalkboard .cb-learn h2{margin:10px 0 2px}
  .ly-chalkboard .cb-wall{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(3,1fr)}
  .ly-chalkboard .cb-wall .d{display:none}
  .ly-chalkboard .cb-wall .p{display:block}
  .ly-chalkboard .cb-pn{padding:12px 12px 12px}
  .ly-chalkboard .cb-pn:nth-child(3n+1),.ly-chalkboard .cb-pn:nth-child(3n){padding-left:12px;padding-right:12px}
  .ly-chalkboard .cb-pn:nth-child(odd){padding-left:0}
  .ly-chalkboard .cb-pn:nth-child(even){padding-right:0}
  .ly-chalkboard .cb-pn-head{gap:6px}
  .ly-chalkboard .cb-pn-name{gap:4px}
  .ly-chalkboard .cb-pn-covers{margin-top:6px}
  .ly-chalkboard .cb-live .cb-pn-covers{display:none}
  .ly-chalkboard .cb-pn-foot{padding-top:6px}
  .ly-chalkboard .cb-bar{margin:4px 0 0}
  .ly-chalkboard .cb-line.v{top:8px;bottom:8px}
  .ly-chalkboard .cb-cont{display:block;width:100%;white-space:normal;padding:6px 0 4px;font-size:var(--small)}
  .ly-chalkboard .cb-cont .t{display:block;white-space:nowrap}
  .ly-chalkboard .cb-game{padding:14px 0 0;margin-top:4px;border-top:1px solid var(--hair);gap:6px}
  .ly-chalkboard .cb-game-label{white-space:normal}
  .ly-chalkboard .cb-game-row{gap:6px 18px}
  .ly-chalkboard .cb-links{margin-left:0}
}

/* ---------- course ---------- */
.ly-chalkboard .v-course{display:flex;flex-direction:column;padding:14px var(--padx) 16px}
.ly-chalkboard .cb-head{display:flex;align-items:center;gap:8px 22px}
.ly-chalkboard .cb-head .cb-mainrule{order:3;flex:1;min-width:40px;margin:0;align-self:center}
.ly-chalkboard .cb-back{order:1;display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tgt);color:var(--muted);white-space:nowrap}
.ly-chalkboard .cb-back .cb-r{height:1px;background:var(--hair);margin-top:2px}
.ly-chalkboard .cb-back:hover{color:var(--ink)}
.ly-chalkboard .cb-back:hover .cb-r{background:var(--blue)}
.ly-chalkboard .cb-br{display:none}
.ly-chalkboard .cb-head h1{order:2;margin:0;font-weight:400;font-size:var(--h1);line-height:1.1;white-space:nowrap}
.ly-chalkboard .cb-mode{order:4;display:flex;border:1px solid var(--hair)}
.ly-chalkboard .cb-mode button{min-height:var(--tgt);padding:0 16px;color:var(--grey);font-size:var(--small);position:relative}
.ly-chalkboard .cb-mode button+button{border-left:1px solid var(--hair)}
.ly-chalkboard .cb-mode button[aria-pressed=true]{color:var(--ink)}
.ly-chalkboard .cb-mode button[aria-pressed=true]::after{content:"";position:absolute;left:10px;right:10px;bottom:5px;height:2px;background:var(--blue)}
.ly-chalkboard .cb-mode button:hover{color:var(--ink)}

.ly-chalkboard .cb-tabs{display:flex;flex-wrap:wrap;gap:4px 30px;margin-top:10px}
.ly-chalkboard .cb-tab{display:inline-flex;flex-direction:column;justify-content:flex-end;min-height:var(--tgt);color:var(--grey);white-space:nowrap;padding-top:4px}
.ly-chalkboard .cb-tab .n{color:inherit;margin-right:.4em}
.ly-chalkboard .cb-tab .tk{display:block;height:6px;margin-top:5px;border:1px solid var(--hair);border-top:0;transition:border-color .35s}
.ly-chalkboard .cb-tab:hover{color:var(--muted)}
.ly-chalkboard .cb-tab:hover .tk{border-color:var(--grey)}
.ly-chalkboard .cb-tab[aria-selected=true]{color:var(--ink)}
.ly-chalkboard .cb-tab[aria-selected=true] .n{color:var(--blue)}
.ly-chalkboard .cb-tab[aria-selected=true] .tk{border-color:var(--blue);border-width:0 1.5px 1.5px}

.ly-chalkboard .cb-list{flex:1;min-height:0;margin-top:14px}
.ly-chalkboard .cb-rows{display:grid;grid-auto-flow:column;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--cgap);align-content:start;align-items:start}
.ly-chalkboard .cb-row{display:flex;align-items:baseline;gap:12px;padding:calc((var(--row) - 1.35em) / 2) 0;cursor:pointer}
.ly-chalkboard .cb-row .no{flex:none;min-width:2.1em;color:var(--grey);font-variant-numeric:tabular-nums}
.ly-chalkboard .cb-row .ti{flex:0 1 auto}
.ly-chalkboard .cb-row .ld{flex:1 1 20px;min-width:20px;height:1px;background:var(--hair);align-self:flex-end;margin-bottom:.45em;transition:background .3s}
.ly-chalkboard .cb-row:hover .ld{background:var(--grey)}
.ly-chalkboard .cb-row:hover .ti{color:#fff}
.ly-chalkboard .cb-row .st{flex:none;min-width:44px;display:flex;justify-content:flex-end;align-items:baseline;color:var(--blue)}
.ly-chalkboard .cb-row .pb{display:block;width:44px;height:1px;background:var(--grey);position:relative;align-self:center}
.ly-chalkboard .cb-row .pb i{position:absolute;left:0;top:-1px;height:3px;background:var(--blue)}
.ly-chalkboard .cb-row.next .no{color:var(--blue)}
.ly-chalkboard .cb-row.coming{cursor:default}
.ly-chalkboard .cb-row.coming .ti{color:var(--dim)}
.ly-chalkboard .cb-row.coming .no{color:#555}
.ly-chalkboard .cb-row.coming .st{color:var(--grey);font-size:var(--small);font-style:italic;white-space:nowrap}
.ly-chalkboard .cb-row .gd{flex:none;color:var(--muted);font-size:var(--small);border-bottom:1px solid var(--hair);line-height:1.2}
.ly-chalkboard .cb-row .gd:hover{color:var(--ink);border-color:var(--blue)}

.ly-chalkboard .cb-foot{margin-top:auto;padding-top:10px;border-top:1px solid var(--hair);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--cgap)}
.ly-chalkboard .cb-next{display:flex;align-items:center;gap:14px;min-height:var(--tgt);cursor:pointer;white-space:nowrap}
.ly-chalkboard .cb-next .k{color:var(--blue)}
.ly-chalkboard .cb-next .t{overflow:hidden;text-overflow:ellipsis}
.ly-chalkboard .cb-next .ld{flex:1 1 24px;min-width:24px;height:1px;background:#58C4DD55;transition:background .3s}
.ly-chalkboard .cb-next:hover .ld{background:var(--blue)}
.ly-chalkboard .cb-next .pb{flex:none;width:72px;height:1px;background:var(--grey);position:relative}
.ly-chalkboard .cb-next .pb i{position:absolute;left:0;top:-1px;height:3px;background:var(--blue)}
.ly-chalkboard .cb-sum{align-self:center;justify-self:end;color:var(--muted);font-size:var(--small)}

@container home (max-width:640px){
  .ly-chalkboard .v-course{height:auto;min-height:100%;padding:8px var(--padx) 24px}
  .ly-chalkboard .cb-head{flex-wrap:wrap}
  .ly-chalkboard .cb-head{row-gap:4px;column-gap:16px}
  .ly-chalkboard .cb-br{display:block;order:3;flex:0 0 100%;height:0}
  .ly-chalkboard .cb-head h1{order:4}
  .ly-chalkboard .cb-head .cb-mainrule{order:5}
  .ly-chalkboard .cb-mode{order:2;margin-left:auto}
  .ly-chalkboard .cb-foot{order:-1;grid-template-columns:minmax(0,1fr);margin:8px 0 0;padding:0;border:0}
  .ly-chalkboard .cb-sum{display:none}
  .ly-chalkboard .v-course .cb-head{order:-2}
  .ly-chalkboard .cb-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 16px}
  .ly-chalkboard .cb-tab{white-space:normal;font-size:var(--small)}
  .ly-chalkboard .cb-rows{grid-auto-flow:row;grid-template-columns:minmax(0,1fr)}
  .ly-chalkboard .cb-row{gap:10px}
  .ly-chalkboard .cb-row .st{min-width:36px}
  .ly-chalkboard .cb-row .pb{width:36px}
  .ly-chalkboard .cb-next .pb{width:48px}
}
@container home (min-width:1500px){
  .ly-chalkboard .cb-row .pb,.ly-chalkboard .cb-row .st{width:64px;min-width:64px}
  .ly-chalkboard .cb-tabs{margin-top:14px;column-gap:40px}
}
@container home (min-width:1500px){.ly-chalkboard .cb-cont{min-height:var(--tgt);align-items:center}}
@media (prefers-reduced-motion:reduce){.ly-chalkboard *{transition:none!important}}
`;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function css() {
    if (document.querySelector(`style[data-ly=${K}]`)) return;
    const s = document.createElement('style'); s.dataset.ly = K; s.textContent = CSS; document.head.appendChild(s);
  }
  const keyed = (el, fn) => {
    el.addEventListener('click', fn);
    if (!/^(BUTTON|A)$/.test(el.tagName)) el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  };
  const shake = el => { if (!reduced()) el.animate([{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], { duration: 360, easing: 'ease-in-out' }); };
  const pct = (a, b) => b > 0 ? Math.max(0, Math.min(100, 100 * a / b)) : 0;

  /* the word, left-aligned in its canvas (the default centres it) */
  const placeLeft = (padY, padX) => (w, h) => {
    const b = window.QUANTL_WORDMARK.box, bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    const k = Math.min((w - 2 * padX) / bw, (h - 2 * padY) / bh);
    return { ox: padX - b.x0 * k, oy: h / 2 + (b.y0 + b.y1) / 2 * k, k };
  };

  /* ---------------- home ---------------- */
  function home(el, ctx) {
    css();
    el.classList.add('v-home');
    const g = ctx.game;
    const geo = ctx.courses.find(c => c.status === 'ready');
    const pr = geo ? ctx.progress(geo) : null;
    const panel = c => {
      const ready = c.status === 'ready';
      let foot;
      if (ready && pr) {
        foot = `<div class="cb-prog"><span>${pr.done} of ${pr.total} lessons done</span></div>
          <div class="cb-bar"><i style="width:${pct(pr.done, pr.total)}%"></i></div>
          <button class="cb-cont" type="button" data-next="${esc(pr.next.dir)}"><span class="k">Continue</span> <span class="no">${esc(ctx.lessonNo(c, pr.next))}</span> <span class="t">${esc(pr.next.title)}</span><span class="cb-r" data-rule></span></button>`;
      } else foot = 'Coming soon';
      return `<div class="cb-pn ${ready ? 'cb-live' : 'cb-soon'}" data-id="${esc(c.id)}" role="${ready ? 'link' : 'button'}" tabindex="0" aria-label="${esc(c.name)}${ready ? '' : ', coming soon'}" data-in="fade">
        <div class="cb-pn-head"><div class="cb-pn-name">${esc(c.name)}<span class="cb-r" data-rule></span></div><div class="cb-pn-glyph" data-in="create">${QuantL.glyph(c.id, { ready })}</div></div>
        <p class="cb-pn-covers">${esc(c.covers)}</p>
        <div class="cb-pn-foot">${foot}</div>
      </div>`;
    };
    el.innerHTML = `
      <div class="cb-brand" data-in="fade" data-dur="0.6"><canvas aria-label="QuantL" role="img"></canvas></div>
      <span class="cb-hair cb-mainrule" data-rule="main" data-in="rule"></span>
      <section class="cb-learn" aria-label="Learn">
        <h2 data-in="fade" data-at="0.15">Learn</h2>
        <div class="cb-wall" data-lag="0.15" data-run="1.8" data-at="0.3">
          ${ctx.courses.map(panel).join('')}
          <span class="cb-line v d" style="left:33.333%"></span><span class="cb-line v d" style="left:66.667%"></span>
          <span class="cb-line h d" style="top:50%"></span>
          <span class="cb-tick d" style="left:33.333%;top:50%"></span><span class="cb-tick d" style="left:66.667%;top:50%"></span>
          <span class="cb-line v p" style="left:50%"></span>
          <span class="cb-line h p" style="top:33.333%"></span><span class="cb-line h p" style="top:66.667%"></span>
          <span class="cb-tick p" style="left:50%;top:33.333%"></span><span class="cb-tick p" style="left:50%;top:66.667%"></span>
        </div>
      </section>
      <section class="cb-game" aria-label="The Daily Math Game">
        <div class="cb-game-label" data-in="fade" data-at="0.2"><b>The Daily Math Game</b> · <span class="nw">No. ${esc(g.no)} · ${esc(g.dateLabel)}</span></div>
        <div class="cb-game-row">
          <span class="cb-rings" data-lag="0.15" data-run="1.2" data-at="0.45">${QuantL.rings(g, { size: 28, gap: 8 })}</span>
          <button class="cb-play" type="button" data-in="fade" data-at="0.6">${esc(QuantL.playLabel(g))}<span class="cb-r" data-rule></span></button>
          <span class="cb-links" data-in="fade" data-at="0.75">
            <button class="cb-link" type="button" data-play="teasers">Monthly Teasers<span class="cb-r" data-rule></span></button>
            <button class="cb-link" type="button" data-play="more">More<span class="cb-r" data-rule></span></button>
          </span>
        </div>
      </section>`;

    const canvas = el.querySelector('canvas');
    const phone = () => el.clientWidth <= 640;
    const pY = () => phone() ? 6 : 10;
    ctx.wordmark(canvas, { start: 0.9, place: (w, h) => phone() ? placeCentre(w, h, pY()) : placeLeft(pY(), 8)(w, h) });

    // the wall's hairlines draw on: across, then down
    if (!reduced()) {
      el.querySelectorAll('.cb-line.h').forEach(l => l.animate([{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left' }], { duration: 800, delay: 250, easing: QuantL.EASE, fill: 'backwards' }));
      el.querySelectorAll('.cb-line.v').forEach((l, i) => l.animate([{ transform: 'scaleY(0)', transformOrigin: 'top' }, { transform: 'scaleY(1)', transformOrigin: 'top' }], { duration: 800, delay: 350 + 120 * i, easing: QuantL.EASE, fill: 'backwards' }));
      el.querySelectorAll('.cb-tick').forEach((t, i) => t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 900 + 120 * i, fill: 'backwards' }));
    }

    el.querySelectorAll('.cb-pn').forEach(p => keyed(p, e => {
      const c = ctx.courses.find(x => x.id === p.dataset.id);
      if (!c) return;
      if (c.status === 'ready') ctx.go({ view: 'course', course: c.id }, p);
      else { ctx.api.toast(`${c.name} is coming soon`); shake(p.querySelector('.cb-pn-glyph')); }
    }));
    el.querySelectorAll('.cb-cont').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); ctx.lesson(b.dataset.next, b); }));
    el.querySelectorAll('.cb-cont').forEach(b => b.addEventListener('keydown', e => e.stopPropagation()));
    el.querySelector('.cb-play').addEventListener('click', e => ctx.play(undefined, e.currentTarget));
    el.querySelectorAll('.cb-link').forEach(b => b.addEventListener('click', e => ctx.play(b.dataset.play, b)));
  }
  function placeCentre(w, h, pad) {
    const b = window.QUANTL_WORDMARK.box, bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    const k = Math.min((w - 2 * pad) / bw, (h - 2 * pad) / bh);
    return { ox: w / 2 - (b.x0 + b.x1) / 2 * k, oy: h / 2 + (b.y0 + b.y1) / 2 * k, k };
  }

  /* ---------------- course ---------------- */
  function course(el, ctx, route) {
    css();
    el.classList.add('v-course');
    const c = ctx.courses.find(x => x.id === route.course) || ctx.courses.find(x => x.status === 'ready');
    const pr = ctx.progress(c);
    const next = pr.next;
    const chOf = l => c.chapters.find(ch => ch.lessons.includes(l));
    let chapter = Number.isInteger(route.chapter) ? route.chapter : (chOf(next)?.n ?? 0);
    const state = l => {
      if (l.status !== 'ready') return { kind: 'coming' };
      const p = ctx.api.progress(l.dir);
      if (p && p.i >= p.beats) return { kind: 'done' };
      if (p && p.i > 0) return { kind: 'started', f: pct(p.i, p.beats) };
      return { kind: 'new' };
    };
    const tabLabel = ch => ch.n === 0 ? `<span class="t">${esc(ch.title)}</span>` : `<span class="n">${ch.n}</span><span class="t">${esc(ch.title)}</span>`;
    const rowsHtml = () => {
      const ch = c.chapters.find(x => x.n === chapter) || c.chapters[0];
      const teach = ctx.api.mode() === 'teach';
      const n = ch.lessons.length;
      return `<div class="cb-rows" data-lag="0.1" data-run="1.1" style="grid-template-rows:repeat(${Math.ceil(n / 2)},auto)">${ch.lessons.map(l => {
        const s = state(l);
        const st = s.kind === 'done' ? '<span aria-label="done">✓</span>'
          : s.kind === 'started' ? `<span class="pb" aria-label="in progress"><i style="width:${s.f}%"></i></span>`
          : s.kind === 'coming' ? 'Coming soon' : '';
        const guide = teach && l.status === 'ready' ? `<button class="gd" type="button" data-guide="${esc(l.dir)}">Guide</button>` : '';
        return `<div class="cb-row ${s.kind === 'coming' ? 'coming' : ''} ${l === next ? 'next' : ''}" data-dir="${esc(l.dir)}" data-in="write" ${s.kind === 'coming' ? 'aria-disabled="true"' : 'role="link" tabindex="0"'}>
          <span class="no">${esc(ctx.lessonNo(c, l))}</span><span class="ti">${esc(l.title)}</span><span class="ld" data-rule></span><span class="st">${st}</span>${guide}</div>`;
      }).join('')}</div>`;
    };
    const np = pr.nextProgress;
    const nf = np ? pct(np.i, np.beats) : 0;
    const mode = ctx.api.mode();
    el.innerHTML = `
      <header class="cb-head">
        <span class="cb-hair cb-mainrule" data-rule="main" data-in="rule" data-at="0.05"></span>
        <button class="cb-back" type="button" data-in="fade">← Learn<span class="cb-r" data-rule></span></button>
        <span class="cb-br"></span>
        <h1 data-in="fade" data-at="0.1">${esc(c.name)}</h1>
        <div class="cb-mode" role="group" aria-label="Mode" data-in="fade" data-at="0.2">
          <button type="button" data-mode="learn" aria-pressed="${mode === 'learn'}">Learn</button><button type="button" data-mode="teach" aria-pressed="${mode === 'teach'}">Teach</button>
        </div>
      </header>
      <nav class="cb-tabs" role="tablist" aria-label="Chapters" data-lag="0.15" data-run="1.0" data-at="0.2">
        ${c.chapters.map(ch => `<button class="cb-tab" type="button" role="tab" data-ch="${ch.n}" aria-selected="${ch.n === chapter}" data-in="fade"><span>${tabLabel(ch)}</span><span class="tk"></span></button>`).join('')}
      </nav>
      <div class="cb-list" role="tabpanel">${rowsHtml()}</div>
      <footer class="cb-foot" data-in="fade" data-at="0.7">
        <div class="cb-next" role="link" tabindex="0" data-dir="${esc(next.dir)}"><span class="k">Continue</span><span class="no">${esc(ctx.lessonNo(c, next))}</span><span class="t">${esc(next.title)}</span><span class="ld" data-rule></span><span class="pb"><i style="width:${nf}%"></i></span></div>
        <div class="cb-sum">${pr.done} of ${pr.total} lessons done</div>
      </footer>`;

    // the lesson list's LaggedStart should follow the tabs on first entry
    el.querySelector('.cb-rows').dataset.at = '0.4';
    const list = el.querySelector('.cb-list');
    let busy = false;
    const wire = () => {
      list.querySelectorAll('.cb-row').forEach(r => {
        if (r.classList.contains('coming')) {
          r.addEventListener('click', () => { ctx.api.toast(`“${r.querySelector('.ti').textContent}” is coming soon`); shake(r.querySelector('.ti')); });
          return;
        }
        keyed(r, () => ctx.lesson(r.dataset.dir, r));
      });
      list.querySelectorAll('.gd').forEach(b => {
        b.addEventListener('click', e => { e.stopPropagation(); ctx.api.guide(b.dataset.guide); });
        b.addEventListener('keydown', e => e.stopPropagation());
      });
    };
    wire();
    const redraw = async () => {
      if (busy) return; busy = true;
      try { await QuantL.swap(list, () => { list.innerHTML = rowsHtml(); wire(); }); } finally { busy = false; }
    };
    el.querySelectorAll('.cb-tab').forEach(t => t.addEventListener('click', () => {
      const n = +t.dataset.ch;
      if (n === chapter || busy) return;
      chapter = n;
      el.querySelectorAll('.cb-tab').forEach(x => x.setAttribute('aria-selected', String(+x.dataset.ch === n)));
      redraw();
    }));
    el.querySelectorAll('.cb-mode button').forEach(b => b.addEventListener('click', () => {
      const m = b.dataset.mode;
      if (ctx.api.mode() === m || busy) return;
      ctx.api.setMode(m);
      el.querySelectorAll('.cb-mode button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.mode === m)));
      redraw();
    }));
    el.querySelector('.cb-back').addEventListener('click', e => ctx.go({ view: 'home' }, e.currentTarget));
    keyed(el.querySelector('.cb-next'), e => ctx.lesson(next.dir, el.querySelector('.cb-next')));
  }

  window.LAYOUTS = window.LAYOUTS || {};
  window.LAYOUTS[K] = {
    name: 'Course wall',
    blurb: 'The six courses fill the screen as a blackboard divided into panels; the wordmark and today’s game share one slim band above.',
    views: { home, course },
  };
})();
