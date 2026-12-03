/* QuantL home, layout "split": two columns. The left (about 36%) holds the Fourier wordmark and
   a compact game block; the right (about 64%) is Learn, the six courses as a table of contents.
   In the course view the left column becomes the course index (chapters, mode, Continue) and the
   right shows the selected chapter's lessons as a grid of tiles. */
(() => {
  const KEY = 'split';
  const CSS = `
.ly-split{--ink:#fff;--muted:#b9b9b9;--grey:#888;--hair:#8888884d;--blue:#58C4DD;--ground:#0e0e0e}
.ly-split .q-view{height:100%;color:var(--ink);background:var(--ground);font:17px/1.35 KaTeX_Main,Georgia,serif}
.ly-split .q-view *{box-sizing:border-box}
.ly-split button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit}
.ly-split h1,.ly-split h2,.ly-split p,.ly-split ol{margin:0;padding:0;font-weight:400}
.ly-split ol{list-style:none}
.ly-split [role=button],.ly-split a{cursor:pointer}
.ly-split :focus-visible{outline:1px solid var(--blue);outline-offset:3px}
.ly-split .sp{display:grid;grid-template-columns:36% minmax(0,1fr);height:100%}
.ly-split .sp-left{display:flex;flex-direction:column;min-height:0;padding:26px 32px 24px 36px;border-right:1px solid var(--hair)}
.ly-split .sp-right{display:flex;flex-direction:column;min-height:0;padding:26px 40px 22px 40px}
.ly-split .sp-rule{height:1.5px;background:var(--grey);flex:none}
.ly-split .sp-hair{position:absolute;left:0;right:0;bottom:0;height:1px;background:var(--hair)}
.ly-split .sp-bar{display:inline-block;position:relative;width:84px;height:2px;background:#8888884d;vertical-align:middle}
.ly-split .sp-bar>i{position:absolute;left:0;top:0;bottom:0;background:var(--blue)}

/* ---- home: left ---- */
.ly-split .sp-mark{flex:1 1 0;min-height:96px;position:relative;margin:0 -14px}
.ly-split .sp-mark canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ly-split .sp-home .sp-rule{margin:14px 0 20px}
.ly-split .sp-game{display:flex;flex-direction:column;align-items:flex-start;flex:none}
.ly-split .sp-game-t{font-size:21px;line-height:1.2}
.ly-split .sp-game-d{color:var(--muted);font-size:15px;margin-top:3px}
.ly-split .sp-rings{margin-top:14px}
.ly-split .sp-rings svg{display:block}
.ly-split .sp-play{position:relative;margin-top:16px;padding:9px 18px 11px;font-size:17px;color:var(--ink);min-height:44px}
.ly-split .sp-play::before,.ly-split .sp-play::after{content:"";position:absolute;top:0;bottom:0;width:7px;border:1.5px solid var(--ink);transition:border-color .2s}
.ly-split .sp-play::before{left:0;border-right:0}
.ly-split .sp-play::after{right:0;border-left:0}
.ly-split .sp-play:hover::before,.ly-split .sp-play:hover::after{border-color:var(--blue)}
.ly-split .sp-play .sp-ul{position:absolute;left:18px;right:18px;bottom:8px;height:1px;background:var(--hair)}
.ly-split .sp-links{margin-top:12px;color:var(--grey);font-size:16px}
.ly-split .sp-links a{position:relative;color:var(--blue);display:inline-block;padding:3px 0}
.ly-split .sp-links a .sp-ul{position:absolute;left:0;right:0;bottom:1px;height:1px;background:#58C4DD55}
.ly-split .sp-links a:hover .sp-ul{background:var(--blue)}
.ly-split .sp-dot{padding:0 .45em}

/* ---- home: right (Learn) ---- */
.ly-split .sp-h{font-size:24px;line-height:1.1;padding-bottom:12px;flex:none}
.ly-split .sp-rows{flex:1 1 0;min-height:0;display:flex;flex-direction:column}
.ly-split .sp-top{height:1px;background:var(--hair);flex:none}
.ly-split .sp-row{flex:1 1 auto;position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto auto;
  grid-template-areas:"name aside glyph" "covers covers glyph" "cont cont glyph";align-content:center;column-gap:22px;padding:7px 2px 8px 0;transition:background .25s}
.ly-split .sp-name{grid-area:name;font-size:30px;line-height:1.12;color:var(--muted);transition:color .2s}
.ly-split .sp-covers{grid-area:covers;font-size:15px;line-height:1.3;color:var(--grey);margin-top:3px}
.ly-split .sp-aside{grid-area:aside;align-self:center;font-size:15px;color:var(--grey);white-space:nowrap}
.ly-split .sp-glyph{grid-area:glyph;align-self:center;line-height:0}
.ly-split .sp-glyph svg{width:78px;height:52px}
.ly-split .sp-row.is-soon .sp-aside{font-style:italic}
.ly-split .sp-row.is-soon:hover .sp-name{color:#d6d6d6}
.ly-split .sp-row.is-ready .sp-name{color:var(--ink)}
.ly-split .sp-row.is-ready .sp-covers{color:var(--muted)}
.ly-split .sp-row:hover .sp-hair{background:#888888aa}
.ly-split .sp-row.is-ready .sp-aside{color:var(--muted)}
.ly-split .sp-row .sp-bar{margin-left:10px}
.ly-split .sp-cont{grid-area:cont;justify-self:start;position:relative;margin-top:6px;color:var(--blue);font-size:16px;padding:2px 0 4px}
.ly-split .sp-cont b{font-weight:400;color:var(--ink);margin-left:.5em}
.ly-split .sp-cont .sp-ul{position:absolute;left:0;right:0;bottom:0;height:1px;background:#58C4DD66}
.ly-split .sp-cont:hover .sp-ul{background:var(--blue)}
.ly-split .sp-arrow{margin-left:.45em;color:var(--blue)}

/* ---- course: left (index) ---- */
.ly-split .sp-chead{display:flex;flex-direction:column;flex:none}
.ly-split .sp-back{order:-1;align-self:flex-start;position:relative;color:var(--blue);font-size:16px;padding:2px 0 5px;margin-bottom:8px}
.ly-split .sp-back .sp-ul{position:absolute;left:0;right:0;bottom:2px;height:1px;background:#58C4DD55}
.ly-split .sp-back:hover .sp-ul{background:var(--blue)}
.ly-split .sp-chead h1{font-size:40px;line-height:1.1}
.ly-split .sp-course .sp-rule{margin:12px 0 14px}
.ly-split .sp-mode{display:flex;gap:22px;flex:none;font-size:16px}
.ly-split .sp-mode button{position:relative;color:var(--grey);padding:3px 0 7px;min-height:32px}
.ly-split .sp-mode button:hover{color:var(--ink)}
.ly-split .sp-mode button[aria-pressed=true]{color:var(--ink)}
.ly-split .sp-mode button[aria-pressed=true]::after{content:"";position:absolute;left:0;right:0;bottom:2px;height:2px;background:var(--blue)}
.ly-split .sp-next{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-items:center;margin-top:14px;padding:4px 0 12px;flex:none}
.ly-split .sp-next .sp-thumb{width:96px;height:43px}
.ly-split .sp-next-k{display:block;color:var(--blue);font-size:15px;line-height:1.2}
.ly-split .sp-next-t{display:block;font-size:16px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ly-split .sp-next-p{display:block;font-size:14px;color:var(--grey);line-height:1.2;margin-top:3px}
.ly-split .sp-next-p .sp-bar{width:64px;margin-right:8px}
.ly-split .sp-next:hover .sp-hair{background:#888888aa}
.ly-split .sp-chs{margin-top:10px;flex:1 1 0;min-height:0;display:flex;flex-direction:column}
.ly-split .sp-ch{position:relative;display:grid;grid-template-columns:30px minmax(0,1fr);width:100%;padding:7px 0 7px 12px;min-height:44px;color:var(--muted)}
.ly-split .sp-ch::before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:2px;background:transparent;transition:background .25s}
.ly-split .sp-ch-n{font-size:17px;color:var(--grey);line-height:1.3}
.ly-split .sp-ch-t{font-size:17px;line-height:1.3;transition:color .2s}
.ly-split .sp-ch-c{grid-column:2;font-size:15px;color:var(--grey);line-height:1.3}
.ly-split .sp-ch:hover .sp-ch-t{color:var(--ink)}
.ly-split .sp-ch.is-soon .sp-ch-t{color:var(--grey)}
.ly-split .sp-ch[aria-pressed=true]::before{background:var(--blue)}
.ly-split .sp-ch[aria-pressed=true] .sp-ch-n,.ly-split .sp-ch[aria-pressed=true] .sp-ch-t{color:var(--blue)}

/* ---- course: right (lessons) ---- */
.ly-split .sp-lessons{padding-top:30px}
.ly-split .sp-lh{display:flex;align-items:baseline;gap:14px;flex:none;padding-bottom:14px}
.ly-split .sp-lh-k{color:var(--grey);font-size:16px;white-space:nowrap}
.ly-split .sp-lh h2{font-size:24px;line-height:1.15;flex:1 1 auto}
.ly-split .sp-lh-m{color:var(--grey);font-size:15px;white-space:nowrap}
.ly-split .sp-grid{flex:1 1 0;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:16px 22px}
.ly-split .sp-tile{position:relative;display:flex;flex-direction:column;min-height:0}
.ly-split .sp-thumb{position:relative;flex:1 1 0;min-height:38px;background:#000;border:1px solid #8888884d;overflow:hidden;transition:border-color .2s}
.ly-split .sp-thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}
.ly-split .sp-thumb.is-empty{background:#121212;border-style:dashed;border-color:#88888833}
.ly-split .sp-tile:hover .sp-thumb{border-color:#888}
.ly-split .sp-tt{flex:none;margin-top:7px;font-size:15px;line-height:1.25;min-height:calc(2.5em + 6px);padding-bottom:6px;position:relative}
.ly-split .sp-no{color:var(--grey);margin-right:.4em}
.ly-split .sp-tile.is-next .sp-no{color:var(--blue)}
.ly-split .sp-st{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;color:var(--grey);margin-top:5px;min-height:20px;white-space:nowrap}
.ly-split .sp-st .sp-bar{width:56px;margin-right:7px}
.ly-split .sp-tick{color:var(--blue)}
.ly-split .sp-tile.is-done .sp-st>span{color:var(--muted)}
.ly-split .sp-tile.is-coming .sp-tt{color:var(--grey)}
.ly-split .sp-tile.is-coming .sp-st{font-style:italic}
.ly-split .sp-guide{display:none;color:var(--blue);position:relative;padding:1px 0}
.ly-split .sp-guide:hover{text-decoration:underline;text-underline-offset:3px}
.ly-split .sp-teach .sp-guide{display:inline-block}
.ly-split .sp-grid.is-one .sp-tile{grid-column:span 2;grid-row:span 2}
.ly-split .sp-grid.is-one .sp-tile{justify-content:flex-start}
.ly-split .sp-grid.is-one .sp-thumb{flex:none;aspect-ratio:9/4;max-height:calc(100% - 80px)}
.ly-split .sp-grid.is-one .sp-tt{font-size:18px;min-height:0}
.ly-split .sp-quote{grid-row:span 2;align-self:start;margin:14px 0 0;color:var(--muted);font-style:italic;font-size:16px;line-height:1.45;padding:2px 0 2px 16px;border-left:1px solid var(--hair)}
.ly-split .sp-quote span{display:block;font-style:normal;color:var(--grey);font-size:15px;margin-top:10px}

/* ---- the Windows laptop at 125% ---- */
@container home (max-width:1180px){
  .ly-split .sp-left{padding:22px 28px 20px 30px}
  .ly-split .sp-right{padding:22px 32px 18px 34px}
  .ly-split .sp-name{font-size:28px}
  .ly-split .sp-glyph svg{width:66px;height:44px}
  .ly-split .sp-row{column-gap:18px;padding:5px 2px 6px 0}
  .ly-split .sp-h{font-size:22px;padding-bottom:10px}
  .ly-split .sp-home .sp-rule{margin:10px 0 14px}
  .ly-split .sp-rings{margin-top:10px}
  .ly-split .sp-play{margin-top:12px}
  .ly-split .sp-links{margin-top:8px}
  .ly-split .sp-chead h1{font-size:36px}
  .ly-split .sp-course .sp-rule{margin:10px 0 10px}
  .ly-split .sp-next{margin-top:10px;padding-bottom:10px}
  .ly-split .sp-chs{margin-top:6px}
  .ly-split .sp-ch{padding:5px 0 5px 12px}
  .ly-split .sp-lessons{padding-top:24px}
  .ly-split .sp-lh{padding-bottom:10px}
  .ly-split .sp-lh h2{font-size:22px}
  .ly-split .sp-grid{gap:12px 18px}
}
/* ---- the smart board ---- */
@container home (min-width:1400px){
  .ly-split .q-view{font-size:20px}
  .ly-split .sp-left{padding:36px 44px 34px 52px}
  .ly-split .sp-right{padding:36px 56px 30px 56px}
  .ly-split .sp-name{font-size:38px}
  .ly-split .sp-covers{font-size:18px}
  .ly-split .sp-aside{font-size:18px}
  .ly-split .sp-glyph svg{width:108px;height:72px}
  .ly-split .sp-row{column-gap:28px}
  .ly-split .sp-bar{width:110px;height:3px}
  .ly-split .sp-h{font-size:30px;padding-bottom:16px}
  .ly-split .sp-cont{font-size:19px;min-height:56px;display:inline-flex;align-items:center}
  .ly-split .sp-game-t{font-size:26px}
  .ly-split .sp-game-d{font-size:18px}
  .ly-split .sp-play{font-size:21px;min-height:60px;padding:14px 24px 16px}
  .ly-split .sp-play .sp-ul{left:24px;right:24px;bottom:12px}
  .ly-split .sp-links{font-size:19px}
  .ly-split .sp-links a{padding:16px 0}
  .ly-split .sp-links a .sp-ul{bottom:12px}
  .ly-split .sp-back{font-size:19px;min-height:56px;display:inline-flex;align-items:center;margin-bottom:0}
  .ly-split .sp-back .sp-ul{bottom:12px}
  .ly-split .sp-chead h1{font-size:50px}
  .ly-split .sp-course .sp-rule{margin:16px 0 14px}
  .ly-split .sp-mode{font-size:19px;gap:30px}
  .ly-split .sp-mode button{min-height:56px}
  .ly-split .sp-next .sp-thumb{width:144px;height:64px}
  .ly-split .sp-next-k{font-size:18px}
  .ly-split .sp-next-t{font-size:20px}
  .ly-split .sp-next-p{font-size:17px}
  .ly-split .sp-ch{min-height:72px;padding:10px 0 10px 16px;grid-template-columns:36px minmax(0,1fr)}
  .ly-split .sp-ch-n,.ly-split .sp-ch-t{font-size:21px}
  .ly-split .sp-ch-c{font-size:17px}
  .ly-split .sp-lessons{padding-top:40px}
  .ly-split .sp-lh h2{font-size:30px}
  .ly-split .sp-lh-k,.ly-split .sp-lh-m{font-size:18px}
  .ly-split .sp-lh{padding-bottom:18px}
  .ly-split .sp-grid{gap:22px 28px}
  .ly-split .sp-tt{font-size:19px;margin-top:10px}
  .ly-split .sp-st{font-size:17px;min-height:30px}
  .ly-split .sp-st .sp-bar{width:80px}
  .ly-split .sp-guide{padding:8px 0}
}
/* ---- the phone ---- */
@container home (max-width:600px){
  .ly-split .q-view{height:auto;min-height:100%}
  .ly-split .sp{display:flex;flex-direction:column;height:auto;min-height:100%}
  .ly-split .sp-left,.ly-split .sp-right{border:0;padding:0 16px}
  .ly-split .sp-home .sp-left{display:contents}
  .ly-split .sp-mark{order:1;flex:none;height:112px;margin:6px 4px 0}
  .ly-split .sp-home .sp-rule{order:2;margin:2px 16px 14px}
  .ly-split .sp-home .sp-right{order:3}
  .ly-split .sp-game{order:4;margin:18px 16px 22px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:12px}
  .ly-split .sp-game-t{font-size:19px;grid-column:1}
  .ly-split .sp-game-d{grid-column:1}
  .ly-split .sp-game-t,.ly-split .sp-game-d{grid-column:1 / -1}
  .ly-split .sp-rings{margin-top:10px;grid-column:1 / -1}
  .ly-split .sp-play{margin-top:12px;grid-column:1;justify-self:start;font-size:16px;padding:8px 16px 10px}
  .ly-split .sp-play .sp-ul{left:16px;right:16px;bottom:7px}
  .ly-split .sp-links{margin-top:12px;grid-column:2;font-size:15px;display:flex;flex-direction:column;align-items:flex-end;line-height:1.2}
  .ly-split .sp-links a{padding:2px 0}
  .ly-split .sp-links .sp-dot{display:none}
  .ly-split .sp-play{white-space:nowrap}
  .ly-split .sp-h{font-size:20px;padding-bottom:6px}
  .ly-split .sp-rows{flex:none}
  .ly-split .sp-row{flex:none;min-height:56px;column-gap:12px;padding:6px 0 7px}
  .ly-split .sp-name{font-size:20px;line-height:1.15}
  .ly-split .sp-covers{font-size:15px;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ly-split .sp-aside{font-size:14px}
  .ly-split .sp-row .sp-bar{width:44px;margin-left:8px}
  .ly-split .sp-glyph svg{width:48px;height:32px}
  .ly-split .sp-cont{font-size:15px;margin-top:3px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  /* course */
  .ly-split .sp-course .sp-left{padding:16px 16px 0}
  .ly-split .sp-chead h1{font-size:34px}
  .ly-split .sp-next{margin-top:10px}
  .ly-split .sp-chs{flex-direction:row;flex:none;margin-top:12px;border-bottom:1px solid var(--hair)}
  .ly-split .sp-chs li{flex:1 1 auto}
  .ly-split .sp-chs li:first-child{flex:2 1 auto}
  .ly-split .sp-ch{display:block;text-align:center;padding:10px 4px 11px;min-height:44px}
  .ly-split .sp-ch::before{left:0;right:0;top:auto;bottom:-1px;width:auto;height:2px}
  .ly-split .sp-ch .sp-ch-t,.ly-split .sp-ch .sp-ch-c{display:none}
  .ly-split .sp-ch .sp-ch-n{color:var(--muted);font-size:16px}
  .ly-split .sp-ch.is-soon .sp-ch-n{color:var(--grey)}
  .ly-split .sp-lessons{padding:14px 16px 24px}
  .ly-split .sp-lh{flex-wrap:wrap;gap:2px 6px;padding-bottom:8px}
  .ly-split .sp-lh h2{font-size:20px;flex-basis:100%;order:-1}
  .ly-split .sp-lh-k::after{content:" ·"}
  .ly-split .sp-grid,.ly-split .sp-grid.is-one{display:flex;flex-direction:column;gap:0;flex:none}
  .ly-split .sp-tile,.ly-split .sp-grid.is-one .sp-tile{display:grid;grid-template-columns:88px minmax(0,1fr);grid-template-rows:auto auto;column-gap:12px;align-items:center;padding:9px 0 10px}
  .ly-split .sp-thumb{grid-row:1 / span 2;width:88px;height:39px;flex:none;min-height:0}
  .ly-split .sp-tt,.ly-split .sp-grid.is-one .sp-tt{position:static;margin:0;padding:0;font-size:16px;min-height:0}
  .ly-split .sp-grid.is-one .sp-thumb{aspect-ratio:auto;max-height:none}
  .ly-split .sp-st{margin-top:2px;min-height:18px}
  .ly-split .sp-tile .sp-hair{bottom:0}
  .ly-split .sp-quote{margin-top:16px}
}
@media (prefers-reduced-motion: reduce){.ly-split *{transition:none!important}}
`;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const css = () => {
    if (document.querySelector(`style[data-ly="${KEY}"]`)) return;
    const s = document.createElement('style'); s.dataset.ly = KEY; s.textContent = CSS; document.head.appendChild(s);
  };
  /** Click and keyboard activation for an element acting as a button. */
  const act = (el, fn) => {
    el.addEventListener('click', e => fn(e));
    if (el.tagName !== 'BUTTON' && el.tagName !== 'A') {
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
    }
  };
  const link = el => { if (el.tagName === 'A') { el.tabIndex = 0; el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.click(); } }); } };
  const shake = el => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(1px)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  };
  const pct = p => p && p.beats ? Math.max(0, Math.min(1, p.i / p.beats)) : 0;
  const bar = f => `<span class="sp-bar" aria-hidden="true"><i style="width:${(f * 100).toFixed(1)}%"></i></span>`;
  const lessonState = (ctx, l) => {
    if (l.status !== 'ready') return 'coming';
    const p = ctx.api.progress(l.dir);
    if (p && p.i >= p.beats) return 'done';
    if (p && p.i > 0) return 'started';
    return 'new';
  };

  /* ---------------- home ---------------- */
  function home(el, ctx) {
    css();
    const g = ctx.game;
    const geo = ctx.courses.find(c => c.status === 'ready');
    const pr = geo ? ctx.progress(geo) : null;
    const row = c => {
      const ready = c.status === 'ready';
      let aside, cont = '';
      if (ready && pr) {
        aside = `<span>${pr.done} / ${pr.total}</span>${bar(pr.total ? pr.done / pr.total : 0)}`;
        cont = `<a class="sp-cont" data-cont>Continue<b>${esc(ctx.lessonNo(c, pr.next))} ${esc(pr.next.title)}</b><span class="sp-arrow">→</span><span class="sp-ul" data-rule></span></a>`;
      } else aside = ready ? '' : 'Coming soon';
      return `<div class="sp-row ${ready ? 'is-ready' : 'is-soon'}" role="button" tabindex="0" data-in="write" data-id="${esc(c.id)}"
        aria-label="${esc(c.name)}${ready ? '' : ', coming soon'}">
        <span class="sp-name">${esc(c.name)}</span>
        <span class="sp-aside">${aside}</span>
        <span class="sp-covers">${esc(c.covers)}</span>${cont}
        <span class="sp-glyph" data-in="create">${QuantL.glyph(c.id, { ready, size: 78 })}</span>
        <span class="sp-hair" data-rule></span>
      </div>`;
    };
    el.innerHTML = `<div class="sp sp-home">
      <aside class="sp-left">
        <div class="sp-mark" data-in="fade" data-dur="1"><canvas role="img" aria-label="QuantL"></canvas></div>
        <div class="sp-rule" data-rule data-in="rule"></div>
        <section class="sp-game" aria-label="The Daily Math Game">
          <h2 class="sp-game-t" data-in="fade" data-at="0.35">The Daily Math Game</h2>
          <p class="sp-game-d" data-in="fade" data-at="0.45">No. ${esc(g.no)} · ${esc(g.dateLabel)}</p>
          <div class="sp-rings" data-lag="0.15" data-run="1.2" data-at="0.6">${QuantL.rings(g, { size: 34, gap: 10 })}</div>
          <button class="sp-play" data-in="fade" data-at="0.9"><span></span><span class="sp-ul" data-rule></span></button>
          <p class="sp-links" data-in="fade" data-at="1.0"><a data-play="teasers">Monthly Teasers<span class="sp-ul" data-rule></span></a><span class="sp-dot">·</span><a data-play="more">More<span class="sp-ul" data-rule></span></a></p>
        </section>
      </aside>
      <main class="sp-right">
        <h1 class="sp-h" data-in="fade">Learn</h1>
        <div class="sp-top" data-in="rule" data-at="0.1"></div>
        <div class="sp-rows" data-lag="0.15" data-run="1.2" data-at="0.15">${ctx.courses.map(row).join('')}</div>
      </main>
    </div>`;
    el.querySelector('.sp-play span').textContent = QuantL.playLabel(g);
    // the rings scale with the view on the smart board (the svg has a viewBox)
    const rs = el.querySelector('.sp-rings svg');
    if (rs && el.offsetWidth >= 1400) { rs.setAttribute('width', +rs.getAttribute('width') * 1.3); rs.setAttribute('height', +rs.getAttribute('height') * 1.3); }

    ctx.wordmark(el.querySelector('canvas'), { start: 0.9, pad: 14 });

    for (const r of el.querySelectorAll('.sp-row')) {
      const c = ctx.courses.find(x => x.id === r.dataset.id);
      act(r, e => {
        if (e.target.closest('[data-cont]')) return;
        if (c.status === 'ready') ctx.go({ view: 'course', course: c.id }, r);
        else { shake(r); ctx.api.toast(`${c.name} is coming soon`); }
      });
    }
    const cont = el.querySelector('[data-cont]');
    if (cont) { link(cont); cont.addEventListener('click', e => { e.stopPropagation(); ctx.lesson(pr.next.dir, cont); }); }
    const play = el.querySelector('.sp-play');
    play.addEventListener('click', () => ctx.play(undefined, play));
    for (const a of el.querySelectorAll('[data-play]')) { link(a); a.addEventListener('click', () => ctx.play(a.dataset.play, a)); }
  }

  /* ---------------- course ---------------- */
  function course(el, ctx, route) {
    css();
    const c = ctx.courses.find(x => x.id === (route && route.course)) || ctx.courses.find(x => x.status === 'ready');
    const pr = ctx.progress(c);
    const next = pr.next;
    const chOf = l => c.chapters.find(ch => ch.lessons.includes(l));
    let sel = c.chapters.find(ch => ch.n === Number(route && route.chapter)) || chOf(next) || c.chapters[0];
    const mode = () => ctx.api.mode();
    const thumb = l => {
      const src = l.status === 'ready' && ctx.api.thumbs[l.dir];
      return src ? `<span class="sp-thumb"><img alt="" src="${esc(src)}"></span>` : `<span class="sp-thumb is-empty"></span>`;
    };
    const np = ctx.api.progress(next.dir);
    const nextLine = np && np.i > 0 && np.i < np.beats ? `${bar(pct(np))}${Math.round(pct(np) * 100)}%` : 'Not started';
    const chCount = ch => `${ch.lessons.length} ${ch.lessons.length === 1 ? 'lesson' : 'lessons'}`;
    const soonCh = ch => ch.lessons.every(l => l.status !== 'ready');

    el.innerHTML = `<div class="sp sp-course${mode() === 'teach' ? ' sp-teach' : ''}">
      <aside class="sp-left sp-index">
        <header class="sp-chead">
          <h1 data-in="fade">${esc(c.name)}</h1>
          <div class="sp-rule" data-rule data-in="rule"></div>
          <a class="sp-back" data-in="fade" data-back>← Learn<span class="sp-ul" data-rule></span></a>
        </header>
        <div class="sp-mode" role="group" aria-label="Mode" data-in="fade" data-at="0.15">
          <button data-mode="learn" title="Learn: lessons for students">Learn</button>
          <button data-mode="teach" title="Teach: for a teacher at a smart board; each lesson gets a Guide">Teach</button>
        </div>
        <a class="sp-next" data-in="fade" data-at="0.25" data-next>
          ${thumb(next)}
          <span><span class="sp-next-k">Continue</span><span class="sp-next-t">${esc(ctx.lessonNo(c, next))} ${esc(next.title)}</span><span class="sp-next-p">${nextLine}</span></span>
          <span class="sp-hair" data-rule></span>
        </a>
        <ol class="sp-chs" data-lag="0.15" data-run="1.0" data-at="0.3">${c.chapters.map(ch => `<li data-in="write">
          <button class="sp-ch${soonCh(ch) ? ' is-soon' : ''}" data-ch="${ch.n}" aria-pressed="${ch === sel}">
            <span class="sp-ch-n">${ch.n === 0 ? (ch.title === 'Introduction' ? '' : '0') : ch.n}</span>
            <span class="sp-ch-t">${esc(ch.title)}</span>
            <span class="sp-ch-c">${chCount(ch)}${soonCh(ch) ? ' · coming soon' : ''}</span>
          </button></li>`).join('')}</ol>
      </aside>
      <main class="sp-right sp-lessons" aria-live="polite"></main>
    </div>`;
    const root = el.querySelector('.sp');
    const region = el.querySelector('.sp-lessons');
    // the phone shows chapter tabs: "Introduction" by name, the others by number
    const phone = () => el.offsetWidth <= 600;
    for (const b of el.querySelectorAll('.sp-ch')) {
      const ch = c.chapters.find(x => x.n === +b.dataset.ch);
      if (ch.n === 0) b.querySelector('.sp-ch-n').textContent = phone() ? ch.title : '';
    }

    const renderLessons = () => {
      const ls = sel.lessons;
      const done = ls.filter(l => lessonState(ctx, l) === 'done').length;
      const meta = soonCh(sel) ? `${chCount(sel)} · coming soon` : `${chCount(sel)} · ${done} done`;
      const tile = l => {
        const st = lessonState(ctx, l);
        const p = ctx.api.progress(l.dir);
        const status = st === 'done' ? `<span><span class="sp-tick">✓</span> Done</span>`
          : st === 'started' ? `<span>${bar(pct(p))}${Math.round(pct(p) * 100)}%</span>`
          : st === 'coming' ? '<span>Coming soon</span>' : '<span>Not started</span>';
        return `<div class="sp-tile is-${st}${l === next ? ' is-next' : ''}" role="button" tabindex="0" data-in="fade" data-dir="${esc(l.dir)}"
          aria-label="${esc(ctx.lessonNo(c, l))} ${esc(l.title)}${st === 'coming' ? ', coming soon' : ''}">
          ${thumb(l)}
          <span class="sp-tt"><span class="sp-no">${sel.n === 0 ? '' : esc(ctx.lessonNo(c, l))}</span>${esc(l.title)}<span class="sp-hair" data-rule></span></span>
          <span class="sp-st">${status}${st !== 'coming' ? `<a class="sp-guide" data-guide>Guide</a>` : ''}</span>
        </div>`;
      };
      const one = ls.length === 1;
      const q = one && ls[0].quote ? `<blockquote class="sp-quote" data-in="fade">“${esc(ls[0].quote.text)}”<span>${esc(ls[0].quote.who)}</span></blockquote>` : '';
      region.innerHTML = `<header class="sp-lh" data-in="fade">
          ${sel.n === 0 ? '' : `<span class="sp-lh-k">Chapter ${sel.n}</span>`}<h2>${esc(sel.title)}</h2><span class="sp-lh-m">${meta}</span>
        </header>
        <div class="sp-grid${one ? ' is-one' : ''}" data-lag="0.12" data-run="1.1" data-at="0.15">${ls.map(tile).join('')}${q}</div>`;
      for (const t of region.querySelectorAll('.sp-tile')) {
        const l = ls.find(x => x.dir === t.dataset.dir);
        act(t, e => {
          if (e.target.closest('[data-guide]')) return;
          if (l.status !== 'ready') { shake(t); ctx.api.toast(`“${l.title}” is coming soon`); return; }
          ctx.lesson(l.dir, t);
        });
      }
      for (const a of region.querySelectorAll('[data-guide]')) {
        link(a);
        a.addEventListener('click', e => { e.stopPropagation(); ctx.api.guide(a.closest('.sp-tile').dataset.dir); });
      }
    };
    renderLessons();

    // chapters swap in place; a click during a swap is remembered and shown after it
    let swapping = false, shown = sel;
    const show = async () => {
      if (swapping) return;
      swapping = true;
      try {
        while (shown !== sel) { shown = sel; await QuantL.swap(region, renderLessons); }
      } finally { swapping = false; }
    };
    for (const b of el.querySelectorAll('.sp-ch')) {
      b.addEventListener('click', () => {
        const ch = c.chapters.find(x => x.n === +b.dataset.ch);
        if (ch === sel) return;
        sel = ch;
        for (const o of el.querySelectorAll('.sp-ch')) o.setAttribute('aria-pressed', String(o === b));
        show();
      });
    }

    const setModeUI = () => {
      for (const b of el.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', String(b.dataset.mode === mode()));
      root.classList.toggle('sp-teach', mode() === 'teach');
    };
    setModeUI();
    for (const b of el.querySelectorAll('[data-mode]')) b.addEventListener('click', () => { ctx.api.setMode(b.dataset.mode); setModeUI(); });

    const nx = el.querySelector('[data-next]');
    link(nx);
    nx.addEventListener('click', () => ctx.lesson(next.dir, nx));
    const back = el.querySelector('[data-back]');
    link(back);
    back.addEventListener('click', () => ctx.go({ view: 'home' }, back));
  }

  window.LAYOUTS = window.LAYOUTS || {};
  window.LAYOUTS[KEY] = {
    name: 'Two columns',
    blurb: 'The wordmark and today’s game on the left; Learn, the six courses as a table of contents, on the right. A course turns the left column into its index and the right into its lessons.',
    views: { home, course },
  };
})();
