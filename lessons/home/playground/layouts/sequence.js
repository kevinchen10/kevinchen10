/* Sequence line: the six courses are points on one axis, because their order is the point.
   Home: the Fourier wordmark top left, the day's game small at top right, and Learn below as a
   number line (Algebra 1 -> Statistics) whose selected point opens a detail panel underneath.
   Course view: the chapters are segments of one ruler (a minor tick per lesson); the selected
   chapter's lessons sit under it as a compact two-column list. Phone: the axis turns vertical. */
(() => {
  const KEY = 'sequence';
  const CSS = `
.ly-sequence .q-view{--pad:34px;--pt:14px;--pb:18px;--fs:17px;--sb:15px;--h2:24px;--wm:180px;--doty:22px;--axh:98px;--nm:19px;--ring:26px;
  --pn:44px;--gly:172px;--tap:44px;--row:50px;--ttl:36px;--rly:12px;--vert:0;--rowh:42px;--gap:40px;--ppt:28px;
  height:100%;background:#0e0e0e;color:#fff;font-family:KaTeX_Main,Georgia,serif;font-size:var(--fs);line-height:1.35}
.ly-sequence .q-view *{box-sizing:border-box}
.ly-sequence :where(.q-view button){font:inherit;color:inherit;background:none;border:0;border-radius:0;padding:0;margin:0;cursor:pointer;text-align:inherit;-webkit-tap-highlight-color:transparent}
.ly-sequence .q-view button:focus-visible{outline:1.5px solid #58C4DD;outline-offset:4px}
.ly-sequence .sq-u{display:block;height:1px;background:#8888884d;margin-top:4px;transition:background .3s}
.ly-sequence .sq-bar{display:block;position:relative;height:2px;background:#8888884d;overflow:hidden}
.ly-sequence .sq-bar i{position:absolute;left:0;top:0;bottom:0;background:#58C4DD}
.ly-sequence .sq-ck{display:inline-block;width:1em;height:1em;vertical-align:-.15em}

/* ---------- home ---------- */
.ly-sequence .sq-home{height:100%;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr);
  grid-template-areas:"mark game" "learn learn";column-gap:32px;padding:var(--pt) var(--pad) var(--pb)}
.ly-sequence .sq-mark{grid-area:mark;min-width:0}
.ly-sequence .sq-wm{display:block;height:var(--wm);width:calc(min(100%, var(--wm) * 3.9) + var(--pad));margin-left:calc(-1 * var(--pad))}
.ly-sequence .sq-game{grid-area:game;align-self:start;display:flex;flex-direction:column;align-items:flex-end;text-align:right;padding-top:10px}
.ly-sequence .sq-gt{font-size:var(--fs);color:#fff}
.ly-sequence .sq-gd{font-size:var(--sb);color:#b9b9b9;margin-top:2px}
.ly-sequence .sq-gr{line-height:0;margin:12px 0 4px}
.ly-sequence .sq-gr svg{display:block;height:var(--ring);width:auto}
.ly-sequence .sq-play{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tap);font-size:var(--sb);color:#fff}
.ly-sequence .sq-play .t{display:flex;align-items:center;gap:.55em}
.ly-sequence .sq-play svg{width:.7em;height:.8em;flex:none}
.ly-sequence .sq-play .sq-u{background:#58C4DD;height:1.5px}
.ly-sequence .sq-play:hover .t{color:#58C4DD}
.ly-sequence .sq-gl{display:flex;align-items:center;gap:.5em;font-size:var(--sb);color:#888}
.ly-sequence .sq-gl button{color:#b9b9b9;display:inline-flex;flex-direction:column;justify-content:center;min-height:calc(var(--tap) - 8px)}
.ly-sequence .sq-gl button .sq-u{margin-top:1px}
.ly-sequence .sq-gl button:hover{color:#fff}
.ly-sequence .sq-gl button:hover .sq-u{background:#58C4DD}
.ly-sequence .sq-learn{grid-area:learn;display:flex;flex-direction:column;min-height:0;margin-top:4px}
.ly-sequence .sq-h{font-weight:400;font-size:var(--h2);margin:0 0 4px;letter-spacing:.03em;color:#fff}
.ly-sequence .sq-axis{position:relative;height:var(--axh);flex:none}
.ly-sequence .sq-shaft{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.ly-sequence .sq-shaft path{fill:none;stroke:#888;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.ly-sequence .sq-tk{position:absolute;top:0;height:100%;display:flex;flex-direction:column;align-items:center;color:#b9b9b9}
.ly-sequence .sq-tg{display:block;flex:none;overflow:visible}
.ly-sequence .sq-tl{display:flex;flex-direction:column;align-items:center;margin-top:2px}
.ly-sequence .sq-tn{font-size:var(--nm);white-space:nowrap;transition:color .25s}
.ly-sequence .sq-ts{font-size:var(--sb);color:#888;white-space:nowrap}
.ly-sequence .sq-tk.ready .sq-ts{color:#58C4DD}
.ly-sequence .sq-tk .sq-u{align-self:stretch;background:transparent;margin-top:3px}
.ly-sequence .sq-tk.soon .sq-tn{color:#888}
.ly-sequence .sq-tk:hover .sq-tn,.ly-sequence .sq-tk.on .sq-tn{color:#fff}
.ly-sequence .sq-tk.on .sq-u{background:#ffffffb0}
.ly-sequence .sq-ring{position:absolute;left:0;top:0;width:28px;height:28px;border:1.5px solid #fff;border-radius:50%;pointer-events:none;
  transition:left .5s cubic-bezier(.65,0,.35,1),top .5s cubic-bezier(.65,0,.35,1)}
.ly-sequence .sq-pw{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;margin-top:8px}
.ly-sequence .sq-prule{height:1px;background:#8888884d;flex:none}
.ly-sequence .sq-caret{position:absolute;top:-9px;left:0;width:20px;height:10px;overflow:visible;transition:left .5s cubic-bezier(.65,0,.35,1)}
.ly-sequence .sq-caret path{fill:#0e0e0e;stroke:#888;stroke-width:1.2;stroke-linejoin:round}
.ly-sequence .sq-panel{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:var(--gly) minmax(0,1.1fr) minmax(0,1fr);
  column-gap:var(--gap);align-content:start;padding-top:var(--ppt)}
.ly-sequence .sq-pg{line-height:0;padding-top:6px}
.ly-sequence .sq-pg svg{width:100%;height:auto}
.ly-sequence .sq-pm{display:flex;flex-direction:column;align-items:flex-start;min-width:0}
.ly-sequence .sq-pn{font-weight:400;font-size:var(--pn);line-height:1.05;margin:0}
.ly-sequence .sq-pn.soon{color:#b9b9b9}
.ly-sequence .sq-pc{margin:8px 0 0;color:#b9b9b9;font-size:var(--fs);max-width:32em}
.ly-sequence .sq-pp{margin-top:14px;display:flex;align-items:center;gap:14px;font-size:var(--sb);color:#b9b9b9;align-self:stretch}
.ly-sequence .sq-pp .sq-bar{flex:1;max-width:220px}
.ly-sequence .sq-pa{margin-top:14px;display:flex;align-items:flex-end;gap:12px 36px;flex-wrap:wrap}
.ly-sequence .sq-cont{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tap);text-align:left}
.ly-sequence .sq-cont .k{font-size:var(--sb);color:#58C4DD}
.ly-sequence .sq-cont .t{font-size:var(--fs);color:#fff}
.ly-sequence .sq-cont .t b{font-weight:400;color:#b9b9b9;margin-right:.45em}
.ly-sequence .sq-cont .sq-bar{margin-top:6px;height:2px}
.ly-sequence .sq-cont:hover .t{color:#58C4DD}
.ly-sequence .sq-open{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tap);color:#fff}
.ly-sequence .sq-open .sq-u{background:#888}
.ly-sequence .sq-open:hover{color:#58C4DD}
.ly-sequence .sq-open:hover .sq-u{background:#58C4DD}
.ly-sequence .sq-soon{margin:14px 0 0;font-size:var(--fs);color:#fff}
.ly-sequence .sq-after{margin:4px 0 0;font-size:var(--sb);color:#888}
.ly-sequence .sq-pch{display:flex;flex-direction:column;min-width:0}
.ly-sequence .sq-pchh{font-size:var(--sb);color:#888;margin-bottom:2px}
.ly-sequence .sq-chr{display:flex;align-items:center;gap:10px;min-height:calc(var(--row) - 4px);color:#fff;width:100%}
.ly-sequence .sq-chr .no{width:1.1em;flex:none;color:#888}
.ly-sequence .sq-chr .ti{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:0 1 auto;min-width:0}
.ly-sequence .sq-chr .ld,.ly-sequence .sq-lr .ld{flex:1 1 20px;min-width:20px;height:1px;background:#8888884d;transition:background .25s}
.ly-sequence .sq-chr .ct{flex:none;font-size:var(--sb);color:#b9b9b9}
.ly-sequence .sq-chr.coming .ti,.ly-sequence .sq-chr.coming .ct{color:#888}
.ly-sequence .sq-chr:hover .ld,.ly-sequence .sq-lr:hover .ld{background:#58C4DD}
.ly-sequence .sq-chr:hover .ti{color:#58C4DD}

/* ---------- course ---------- */
.ly-sequence .sq-course{height:100%;display:flex;flex-direction:column;padding:var(--pt) var(--pad) var(--pb)}
.ly-sequence .sq-chd{order:1;display:flex;align-items:center;gap:8px 30px;flex-wrap:wrap}
.ly-sequence .sq-mrule{order:2;flex:none;height:1.5px;background:#888;margin-top:8px}
.ly-sequence .sq-back{display:inline-flex;flex-direction:column;justify-content:center;min-height:var(--tap);color:#b9b9b9;font-size:var(--fs)}
.ly-sequence .sq-back:hover{color:#fff}
.ly-sequence .sq-back:hover .sq-u{background:#58C4DD}
.ly-sequence .sq-ttl{font-weight:400;font-size:var(--ttl);line-height:1.1;margin:0}
.ly-sequence .sq-cd{display:flex;flex-direction:column;gap:6px;font-size:var(--sb);color:#b9b9b9;min-width:8em}
.ly-sequence .sq-sp{flex:1 1 0}
.ly-sequence .sq-mode{display:flex;align-items:center;font-size:var(--fs)}
.ly-sequence .sq-mode button{min-height:var(--tap);padding:0 12px;color:#888;display:inline-flex;flex-direction:column;justify-content:center}
.ly-sequence .sq-mode button::after{content:"";display:block;height:1.5px;margin-top:4px;background:transparent;transition:background .3s}
.ly-sequence .sq-mode button[aria-pressed=true]{color:#fff}
.ly-sequence .sq-mode button[aria-pressed=true]::after{background:#58C4DD}
.ly-sequence .sq-mode button:hover{color:#fff}
.ly-sequence .sq-mode i{width:1px;height:1.1em;background:#8888884d}
.ly-sequence .sq-ruler{order:3;position:relative;margin-top:22px;flex:none}
.ly-sequence .sq-rl{position:absolute;left:0;right:0;top:var(--rly);height:1.5px;margin-top:-.75px;background:#888}
.ly-sequence .sq-segs{display:flex;position:relative}
.ly-sequence .sq-seg{flex:1 1 0;min-width:0;position:relative;padding:calc(var(--rly) + 16px) 14px 4px;min-height:var(--tap);color:#b9b9b9;text-align:left}
.ly-sequence .sq-seg::before,.ly-sequence .sq-seg:last-child::after{content:"";position:absolute;left:0;top:calc(var(--rly) - 10px);height:20px;width:1.5px;margin-left:-.75px;background:#888}
.ly-sequence .sq-seg:last-child::after{left:auto;right:0;margin:0 -.75px 0 0}
.ly-sequence .sq-sbl{position:absolute;left:0;right:0;top:var(--rly);height:3.5px;margin-top:-1.75px;background:#58C4DD;transform:scaleX(0);transform-origin:left center;transition:transform .55s cubic-bezier(.65,0,.35,1)}
.ly-sequence .sq-seg.on .sq-sbl{transform:scaleX(1)}
.ly-sequence .sq-mt{position:absolute;top:var(--rly);height:7px;width:1px;margin-left:-.5px;background:#888;transition:background .4s}
.ly-sequence .sq-seg.on .sq-mt{background:#58C4DD}
.ly-sequence .sq-sl{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:var(--fs);transition:color .25s}
.ly-sequence .sq-sl b{font-weight:400;margin-right:.45em;color:#888}
.ly-sequence .sq-sl .st{display:none}
.ly-sequence .sq-sc{display:block;font-size:var(--sb);color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ly-sequence .sq-seg:hover .sq-sl,.ly-sequence .sq-seg.on .sq-sl{color:#fff}
.ly-sequence .sq-seg.on .sq-sl b{color:#58C4DD}
.ly-sequence .sq-seg.soon .sq-sl{color:#888}
.ly-sequence .sq-seg.soon.on .sq-sl{color:#b9b9b9}
.ly-sequence .sq-list{order:4;flex:1 1 auto;min-height:0;margin-top:18px}
.ly-sequence .sq-lt{display:none;font-weight:400;font-size:var(--fs);margin:0 0 4px;color:#fff}
.ly-sequence .sq-ls{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);column-gap:64px}
.ly-sequence .sq-ls.two{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(var(--rows),auto);grid-auto-flow:column}
.ly-sequence .sq-ls.one{max-width:calc(50% - 32px)}
.ly-sequence .sq-li{display:flex;align-items:center;gap:16px;min-width:0}
.ly-sequence .sq-lr{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:12px;min-height:var(--row);color:#fff}
.ly-sequence .sq-lr .no{width:2.2em;flex:none;color:#888}
.ly-sequence .sq-lr .ti{flex:0 1 auto;min-width:0;transition:color .25s}
.ly-sequence .sq-lr:hover .ti{color:#58C4DD}
.ly-sequence .sq-lr .pr{flex:none;min-width:56px;display:flex;justify-content:flex-end;align-items:center;font-size:var(--sb);color:#58C4DD}
.ly-sequence .sq-lr .pr .sq-bar{width:56px}
.ly-sequence .sq-li.next .no{color:#58C4DD}
.ly-sequence .sq-li.coming .sq-lr{color:#888}
.ly-sequence .sq-li.coming .pr{color:#888}
.ly-sequence .sq-li.coming .sq-lr:hover .ti{color:#b9b9b9}
.ly-sequence .sq-guide{flex:none;min-height:var(--row);font-size:var(--sb);color:#58C4DD;display:inline-flex;align-items:center}
.ly-sequence .sq-guide:hover{color:#fff}
.ly-sequence .sq-guide.off{visibility:hidden}

/* ---------- Windows laptop at 125% ---------- */
@container home (max-width:1150px){
  .ly-sequence .q-view{--pad:28px;--pt:8px;--pb:12px;--fs:16px;--h2:21px;--wm:148px;--axh:88px;--nm:18px;--pn:34px;--gly:132px;--row:44px;--ttl:32px;--gap:30px;--ppt:14px}
  .ly-sequence .sq-pc{margin-top:6px}
  .ly-sequence .sq-pp,.ly-sequence .sq-pa{margin-top:10px}
  .ly-sequence .sq-ruler{margin-top:16px}
  .ly-sequence .sq-list{margin-top:12px}
}
/* ---------- smart board ---------- */
@container home (min-width:1400px){
  .ly-sequence .q-view{--pad:52px;--pt:24px;--pb:28px;--fs:22px;--sb:18px;--h2:30px;--wm:230px;--doty:30px;--axh:144px;--nm:26px;--ring:34px;
    --pn:62px;--gly:240px;--tap:56px;--row:68px;--ttl:46px;--rly:14px;--gap:56px;--ppt:40px}
  .ly-sequence .sq-ring{width:36px;height:36px}
  .ly-sequence .sq-pc{margin-top:12px}
  .ly-sequence .sq-pp,.ly-sequence .sq-pa{margin-top:20px}
  .ly-sequence .sq-learn{margin-top:14px}
  .ly-sequence .sq-pp .sq-bar{max-width:300px}
  .ly-sequence .sq-lr .pr .sq-bar{width:72px}
  .ly-sequence .sq-ruler{margin-top:28px}
  .ly-sequence .sq-list{margin-top:22px}
}
/* ---------- phone ---------- */
@container home (max-width:640px){
  .ly-sequence .q-view{--pad:16px;--pt:10px;--pb:24px;--fs:17px;--sb:15px;--h2:21px;--wm:100px;--vert:1;--rowh:42px;--pn:28px;--tap:44px;--row:46px;--ttl:30px;--ring:22px;--ppt:14px;height:auto;min-height:100%}
  .ly-sequence .sq-home{grid-template-columns:minmax(0,1fr);grid-template-rows:auto;grid-template-areas:"mark" "game" "learn";height:auto}
  .ly-sequence .sq-wm{width:calc(100% + 2 * var(--pad));margin:0 calc(-1 * var(--pad))}
  .ly-sequence .sq-game{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"t r" "d d" "p p" "l l";align-items:center;text-align:left;
    column-gap:12px;padding:10px 0 2px;margin-top:4px;border-top:1px solid #8888884d;border-bottom:1px solid #8888884d}
  .ly-sequence .sq-gt{grid-area:t}.ly-sequence .sq-gd{grid-area:d}
  .ly-sequence .sq-gr{grid-area:r;margin:0;justify-self:end}
  .ly-sequence .sq-play{grid-area:p;justify-self:start;min-height:40px}
  .ly-sequence .sq-gl{grid-area:l;justify-self:start}
  .ly-sequence .sq-learn{margin-top:14px}
  .ly-sequence .sq-tk{flex-direction:row;align-items:center;left:0;width:100%;color:#b9b9b9}
  .ly-sequence .sq-tl{flex-direction:row;align-items:baseline;flex:1;margin:0 0 0 10px;gap:10px;position:relative}
  .ly-sequence .sq-ts{margin-left:auto}
  .ly-sequence .sq-tk .sq-u{position:absolute;left:0;right:0;bottom:-5px;margin:0}
  .ly-sequence .sq-caret{display:none}
  .ly-sequence .sq-pw{margin-top:6px}
  .ly-sequence .sq-panel{grid-template-columns:64px minmax(0,1fr);column-gap:14px;padding-top:14px}
  .ly-sequence .sq-pg{padding-top:4px}
  .ly-sequence .sq-pch{display:none}
  .ly-sequence .sq-pc{font-size:var(--sb);margin-top:4px}
  .ly-sequence .sq-pp{margin-top:8px}
  .ly-sequence .sq-pa{margin-top:6px;gap:4px 24px}
  .ly-sequence .sq-course{height:auto}
  .ly-sequence .sq-chd{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"b m" "t t" "d d" "c c";gap:0 16px;align-items:center}
  .ly-sequence .sq-back{grid-area:b;justify-self:start}
  .ly-sequence .sq-mode{grid-area:m}
  .ly-sequence .sq-mode button{padding:0 8px}
  .ly-sequence .sq-ttl{grid-area:t;margin-top:2px}
  .ly-sequence .sq-sp{display:none}
  .ly-sequence .sq-cd{grid-area:d;margin-top:2px}
  .ly-sequence .sq-cd .sq-bar{display:none}
  .ly-sequence .sq-chd > .sq-cont{grid-area:c;justify-self:start;margin-top:4px}
  .ly-sequence .sq-seg{padding:calc(var(--rly) + 14px) 8px 4px}
  .ly-sequence .sq-sl .lt{display:none}
  .ly-sequence .sq-sl .st{display:inline}
  .ly-sequence .sq-sl b{margin:0}
  .ly-sequence .sq-sc{display:none}
  .ly-sequence .sq-list{margin-top:10px}
  .ly-sequence .sq-lt{display:block}
  .ly-sequence .sq-ls.two{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-auto-flow:row}
  .ly-sequence .sq-ls.one{max-width:none}
  .ly-sequence .sq-li{border-bottom:1px solid #8888884d}
  .ly-sequence .sq-lr .ld{display:none}
  .ly-sequence .sq-lr .ti{flex:1 1 auto}
}
@media (prefers-reduced-motion:reduce){
  .ly-sequence .sq-ring,.ly-sequence .sq-caret,.ly-sequence .sq-sbl,.ly-sequence .sq-mt,.ly-sequence .sq-u{transition:none}
}`;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const frac = p => (p && p.beats ? Math.max(0, Math.min(1, p.i / p.beats)) : 0);
  const bar = (f, rule) => `<span class="sq-bar"${rule ? ' data-rule' : ''}><i style="width:${(f * 100).toFixed(1)}%"></i></span>`;
  const CHECK = '<svg class="sq-ck" viewBox="0 0 16 16" aria-label="done" role="img"><path d="M3 8.5L6.5 12L13 4.5" fill="none" stroke="#58C4DD" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
  const nextLabel = (ctx, course, l) => { const no = ctx.lessonNo(course, l); return no === 'Introduction' ? '' : no; };

  /* ---------------- home ---------------- */
  function home(el, ctx) {
    css();
    const C = ctx.courses, g = ctx.game;
    const sel0 = Math.max(0, C.findIndex(c => c.id === 'geometry'));
    const sub = c => {
      if (c.status !== 'ready') return 'Coming soon';
      const p = ctx.progress(c); return `${p.done} of ${p.total} done`;
    };
    el.innerHTML = `
<div class="sq-home">
  <div class="sq-mark"><canvas class="sq-wm" role="img" aria-label="QuantL"></canvas></div>
  <section class="sq-learn" aria-label="Learn">
    <h2 class="sq-h" data-in="fade">Learn</h2>
    <div class="sq-axis">
      <svg class="sq-shaft" data-in="create" data-at="0.1" data-dur="1.1" aria-hidden="true"><path class="sq-shl" data-rule d="M0 0"/><path class="sq-arr" d="M0 0"/></svg>
      <div class="sq-ticks" data-lag="0.15" data-at="0.35" data-run="1.2">
        ${C.map((c, i) => `<button class="sq-tk ${c.status === 'ready' ? 'ready' : 'soon'}" data-in="create" data-i="${i}" aria-pressed="false" aria-label="${esc(c.name)}${c.status === 'ready' ? '' : ', coming soon'}"><svg class="sq-tg" aria-hidden="true"></svg><span class="sq-tl"><span class="sq-tn">${esc(c.name)}</span><span class="sq-ts">${esc(sub(c))}</span><span class="sq-u" data-rule></span></span></button>`).join('')}
      </div>
      <span class="sq-ring" aria-hidden="true"></span>
    </div>
    <div class="sq-pw">
      <div class="sq-prule" data-in="rule" data-at="0.55"></div>
      <svg class="sq-caret" viewBox="0 0 20 10" aria-hidden="true"><path d="M1 10L10 1L19 10"/></svg>
      <div class="sq-panel" aria-live="polite"></div>
    </div>
  </section>
  <aside class="sq-game" aria-label="The Daily Math Game">
    <div class="sq-gt" data-in="fade">The Daily Math Game</div>
    <div class="sq-gd" data-in="fade" data-at="0.08">No. ${esc(g.no)} · ${esc(g.dateLabel)}</div>
    <div class="sq-gr" data-lag="0.15" data-at="0.2">${QuantL.rings(g, { size: 26, gap: 8 })}</div>
    <button class="sq-play" data-in="fade" data-at="0.45"><span class="t">${PLAY}<span>${esc(QuantL.playLabel(g))}</span></span><span class="sq-u" data-rule></span></button>
    <div class="sq-gl" data-in="fade" data-at="0.55"><button data-w="teasers">Monthly Teasers<span class="sq-u" data-rule></span></button><span aria-hidden="true">·</span><button data-w="more">More<span class="sq-u" data-rule></span></button></div>
  </aside>
</div>`;

    const wmCanvas = el.querySelector('.sq-wm');
    const box = window.QUANTL_WORDMARK && window.QUANTL_WORDMARK.box;
    let wmLeft = 34;
    ctx.wordmark(wmCanvas, {
      start: 0.9,
      place: box ? (w, h) => {
        // the word sits on the page margin (the canvas reaches out to the stage edge for the circles)
        const bw = box.x1 - box.x0, bh = box.y1 - box.y0;
        const phone = w < 500;
        const k = Math.min((h - 20) / bh, (w - (phone ? 2 * wmLeft : wmLeft + 8)) / bw);
        const x = phone ? (w - bw * k) / 2 : wmLeft;
        return { ox: x - box.x0 * k, oy: h / 2 + (box.y0 + box.y1) / 2 * k, k };
      } : undefined,
    });

    const ax = el.querySelector('.sq-axis');
    const shl = el.querySelector('.sq-shl'), arr = el.querySelector('.sq-arr'), shaft = el.querySelector('.sq-shaft');
    const ticks = [...el.querySelectorAll('.sq-tk')];
    const ring = el.querySelector('.sq-ring'), caret = el.querySelector('.sq-caret');
    const panel = el.querySelector('.sq-panel');
    let sel = sel0, geom = null;

    // Position the axis, its ticks, the selection ring and the panel's caret. Tick drawings are
    // only rebuilt when the orientation or size class changes (so a resize doesn't kill entry).
    function layout() {
      const cs = getComputedStyle(ax);
      const vert = cs.getPropertyValue('--vert').trim() === '1';
      const dy = parseFloat(cs.getPropertyValue('--doty')) || 22;
      const rowH = parseFloat(cs.getPropertyValue('--rowh')) || 42;
      const W = ax.clientWidth;
      wmLeft = parseFloat(cs.getPropertyValue('--pad')) || 34;
      const sig = `${vert}|${dy}|${rowH}`;
      const rebuild = !geom || geom.sig !== sig;
      if (vert) ax.style.height = `${C.length * rowH + 16}px`; else ax.style.height = '';
      const H = ax.clientHeight;
      const colW = (W - 36) / C.length;
      geom = { vert, dy, rowH, W, H, colW, sig };
      shaft.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const d = vert ? `M15 2V${H - 3}` : `M2 ${dy}H${W - 3}`;
      const a = vert ? `M8 ${H - 13}L15 ${H - 3}L22 ${H - 13}` : `M${W - 13} ${dy - 7}L${W - 3} ${dy}L${W - 13} ${dy + 7}`;
      if (shl.getAttribute('d') !== d) shl.setAttribute('d', d);
      if (arr.getAttribute('d') !== a) arr.setAttribute('d', a);
      ticks.forEach((t, i) => {
        const c = C[i], ready = c.status === 'ready';
        if (vert) { t.style.left = '0px'; t.style.top = `${i * rowH}px`; t.style.width = '100%'; t.style.height = `${rowH}px`; }
        else { t.style.left = `${i * colW}px`; t.style.top = '0px'; t.style.width = `${colW}px`; t.style.height = '100%'; }
        if (!rebuild) return;
        const svg = t.querySelector('.sq-tg');
        const r = dy > 24 ? 8 : 6.5;
        const dot = ready ? `<circle cx="15" cy="C" r="${r}" fill="#58C4DD" stroke="#58C4DD" stroke-width="1.5"/>`
          : `<circle cx="15" cy="C" r="${r}" fill="#0e0e0e" stroke="#888" stroke-width="1.5"/>`;
        if (vert) {
          const cy = rowH / 2;
          svg.setAttribute('width', 30); svg.setAttribute('height', rowH); svg.setAttribute('viewBox', `0 0 30 ${rowH}`);
          svg.innerHTML = `<path d="M5 ${cy}H25" stroke="#888" stroke-width="1.5" fill="none"/>${dot.replace('cy="C"', `cy="${cy}"`)}`;
        } else {
          svg.setAttribute('width', 30); svg.setAttribute('height', 2 * dy); svg.setAttribute('viewBox', `0 0 30 ${2 * dy}`);
          svg.innerHTML = `<path d="M15 ${dy - 11}V${dy + 11}" stroke="#888" stroke-width="1.5" fill="none"/>${dot.replace('cy="C"', `cy="${dy}"`)}`;
        }
      });
      place();
    }
    function place() {
      if (!geom) return;
      const rr = ring.offsetWidth / 2 || 14;
      if (geom.vert) { ring.style.left = `${15 - rr}px`; ring.style.top = `${sel * geom.rowH + geom.rowH / 2 - rr}px`; }
      else { ring.style.left = `${(sel + 0.5) * geom.colW - rr}px`; ring.style.top = `${geom.dy - rr}px`; }
      caret.style.left = `${(sel + 0.5) * geom.colW - 10}px`;
    }

    function renderPanel(i) {
      const c = C[i];
      if (c.status !== 'ready') {
        const prev = C[i - 1], next = C[i + 1];
        const where = prev && next ? `After ${prev.name}, before ${next.name}` : prev ? `After ${prev.name}` : `Before ${next.name}`;
        panel.innerHTML = `
<div class="sq-pg" data-in="create">${QuantL.glyph(c.id, { ready: false, size: 160 })}</div>
<div class="sq-pm">
  <h3 class="sq-pn soon" data-in="fade">${esc(c.name)}</h3>
  <p class="sq-pc" data-in="fade" data-at="0.08">${esc(c.covers)}</p>
  <p class="sq-soon" data-in="fade" data-at="0.16">Coming soon</p>
  <p class="sq-after" data-in="fade" data-at="0.24">${esc(where)}</p>
</div>`;
        return;
      }
      const p = ctx.progress(c);
      const nl = p.next, nno = nextLabel(ctx, c, nl);
      panel.innerHTML = `
<div class="sq-pg" data-in="create">${QuantL.glyph(c.id, { ready: true, size: 160 })}</div>
<div class="sq-pm">
  <h3 class="sq-pn" data-in="fade">${esc(c.name)}</h3>
  <p class="sq-pc" data-in="fade" data-at="0.08">${esc(c.covers)}</p>
  <div class="sq-pp" data-in="fade" data-at="0.16"><span>${p.done} of ${p.total} lessons done</span>${bar(p.total ? p.done / p.total : 0)}</div>
  <div class="sq-pa" data-in="fade" data-at="0.24">
    <button class="sq-cont" data-dir="${esc(nl.dir)}"><span class="k">${p.nextProgress ? 'Continue' : 'Start'}</span><span class="t">${nno ? `<b>${esc(nno)}</b>` : ''}${esc(nl.title)}</span>${bar(frac(p.nextProgress), true)}</button>
    <button class="sq-open">Open ${esc(c.name)}<span class="sq-u" data-rule></span></button>
  </div>
</div>
<div class="sq-pch" data-lag="0.12" data-at="0.2">
  <div class="sq-pchh" data-in="fade">Chapters</div>
  ${c.chapters.map(ch => {
    const coming = ch.lessons.every(l => l.status !== 'ready');
    return `<button class="sq-chr${coming ? ' coming' : ''}" data-in="write" data-n="${ch.n}"><span class="no">${ch.n || ''}</span><span class="ti">${esc(ch.title)}</span><span class="ld" data-rule></span><span class="ct">${plural(ch.lessons.length, 'lesson')}${coming ? ' · coming soon' : ''}</span></button>`;
  }).join('')}
</div>`;
    }

    const swapPanel = swapper(panel);
    let shown = sel;
    function select(i) {
      sel = i;
      ticks.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-pressed', String(k === i)); });
      place();
      if (shown !== i) swapPanel(() => { renderPanel(sel); shown = sel; });
    }
    ticks.forEach((t, i) => t.classList.toggle('on', i === sel));
    ticks[sel].setAttribute('aria-pressed', 'true');
    renderPanel(sel);
    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(ax);

    // hover (with a short intent delay) or click selects; clicking the selected one acts on it
    let hoverT = 0;
    ticks.forEach((t, i) => {
      t.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(hoverT); hoverT = setTimeout(() => select(i), 110);
      });
      t.addEventListener('pointerleave', () => clearTimeout(hoverT));
      t.addEventListener('click', () => {
        clearTimeout(hoverT);
        if (sel !== i) { select(i); return; }
        const c = C[i];
        if (c.status === 'ready') ctx.go({ view: 'course', course: c.id }, t);
        else { ctx.api.toast(`${c.name} is coming soon`); shake(t); }
      });
    });
    panel.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const c = C[shown];
      if (b.classList.contains('sq-cont')) ctx.lesson(b.dataset.dir, b);
      else if (b.classList.contains('sq-open')) ctx.go({ view: 'course', course: c.id }, b);
      else if (b.classList.contains('sq-chr')) ctx.go({ view: 'course', course: c.id, chapter: +b.dataset.n }, b);
    });
    el.querySelector('.sq-play').addEventListener('click', e => ctx.play(undefined, e.currentTarget));
    el.querySelectorAll('.sq-gl button').forEach(b => b.addEventListener('click', () => ctx.play(b.dataset.w, b)));
    return () => { ro.disconnect(); clearTimeout(hoverT); };
  }

  /* ---------------- course ---------------- */
  function course(el, ctx, route) {
    css();
    const geo = ctx.courses.find(c => c.id === (route.course || 'geometry') && c.status === 'ready') || ctx.courses.find(c => c.id === 'geometry');
    const p = ctx.progress(geo);
    const nl = p.next, nno = nextLabel(ctx, geo, nl);
    const nextCh = geo.chapters.find(ch => ch.lessons.includes(nl));
    let cur = route.chapter ?? (nextCh ? nextCh.n : geo.chapters[0].n);
    if (!geo.chapters.some(ch => ch.n === cur)) cur = geo.chapters[0].n;
    const mode = () => ctx.api.mode();
    el.innerHTML = `
<div class="sq-course">
  <div class="sq-mrule" data-rule data-in="rule" data-at="0.05"></div>
  <header class="sq-chd">
    <button class="sq-back" data-in="fade">← Learn<span class="sq-u" data-rule></span></button>
    <h1 class="sq-ttl" data-in="fade" data-at="0.05">${esc(geo.name)}</h1>
    <span class="sq-cd" data-in="fade" data-at="0.1"><span>${p.done} of ${p.total} lessons done</span>${bar(p.total ? p.done / p.total : 0)}</span>
    <span class="sq-sp"></span>
    <button class="sq-cont" data-in="fade" data-at="0.15" data-dir="${esc(nl.dir)}"><span class="k">${p.nextProgress ? 'Continue' : 'Start'}</span><span class="t">${nno ? `<b>${esc(nno)}</b>` : ''}${esc(nl.title)}</span>${bar(frac(p.nextProgress), true)}</button>
    <div class="sq-mode" role="group" aria-label="Mode" data-in="fade" data-at="0.2"><button data-m="learn" aria-pressed="false">Learn</button><i aria-hidden="true"></i><button data-m="teach" aria-pressed="false">Teach</button></div>
  </header>
  <nav class="sq-ruler" aria-label="Chapters">
    <div class="sq-rl" data-in="rule" data-at="0.2" data-dur="1"></div>
    <div class="sq-segs" data-lag="0.15" data-at="0.3" data-run="1">
      ${geo.chapters.map(ch => {
        const n = ch.lessons.length, coming = ch.lessons.every(l => l.status !== 'ready');
        const done = ch.lessons.filter(l => { const q = ctx.api.progress(l.dir); return q && q.i >= q.beats; }).length;
        const mts = ch.lessons.map((_, k) => `<span class="sq-mt" style="left:${((k + 0.5) / n * 100).toFixed(2)}%"></span>`).join('');
        const label = ch.n === 0 ? `<span class="lt">${esc(ch.title)}</span><span class="st">Intro</span>` : `<b>${ch.n}</b><span class="lt">${esc(ch.title)}</span>`;
        const count = `${plural(n, 'lesson')}${coming ? ' · coming soon' : done ? ` · ${done} done` : ''}`;
        return `<button class="sq-seg${coming ? ' soon' : ''}" data-in="fade" data-n="${ch.n}" style="flex-grow:${Math.max(n, 4)}" aria-pressed="false" aria-label="${esc(ch.n ? `Chapter ${ch.n}: ` : '')}${esc(ch.title)}, ${esc(count)}"><span class="sq-sbl"></span>${mts}<span class="sq-sl">${label}</span><span class="sq-sc">${esc(count)}</span></button>`;
      }).join('')}
    </div>
  </nav>
  <div class="sq-list"></div>
</div>`;
    const list = el.querySelector('.sq-list');
    const segs = [...el.querySelectorAll('.sq-seg')];
    const modeBtns = [...el.querySelectorAll('.sq-mode button')];
    const syncSegs = () => segs.forEach(s => { const on = +s.dataset.n === cur; s.classList.toggle('on', on); s.setAttribute('aria-pressed', String(on)); });
    const syncMode = () => modeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === mode())));

    function renderList() {
      const ch = geo.chapters.find(c => c.n === cur);
      const teach = mode() === 'teach';
      const n = ch.lessons.length;
      const rows = ch.lessons.map(l => {
        const ready = l.status === 'ready';
        const q = ready ? ctx.api.progress(l.dir) : null;
        const fin = q && q.i >= q.beats;
        const pr = !ready ? 'Coming soon' : fin ? CHECK : q && q.i > 0 ? bar(frac(q)) : '';
        const no = nextLabel(ctx, geo, l);
        const cls = `sq-li${ready ? '' : ' coming'}${l === nl ? ' next' : ''}`;
        const guide = teach ? `<button class="sq-guide${ready ? '' : ' off'}" data-guide="${esc(l.dir)}"${ready ? '' : ' tabindex="-1" aria-hidden="true"'}>Guide</button>` : '';
        return `<li class="${cls}" data-in="write"><button class="sq-lr" data-dir="${esc(l.dir)}" data-ready="${ready ? 1 : 0}"><span class="no">${esc(no)}</span><span class="ti">${esc(l.title)}</span><span class="ld" data-rule></span><span class="pr">${pr}</span></button>${guide}</li>`;
      }).join('');
      const layoutCls = n > 4 ? 'two' : 'one';
      list.innerHTML = `<h2 class="sq-lt" data-in="fade">${ch.n ? `Chapter ${ch.n} · ` : ''}${esc(ch.title)}</h2><ol class="sq-ls ${layoutCls}" style="--rows:${Math.ceil(n / 2)}" data-lag="0.12" data-at="0.05">${rows}</ol>`;
    }
    syncSegs(); syncMode(); renderList();
    const swapList = swapper(list);

    el.querySelector('.sq-back').addEventListener('click', e => ctx.go({ view: 'home' }, e.currentTarget));
    el.querySelector('.sq-chd .sq-cont').addEventListener('click', e => ctx.lesson(e.currentTarget.dataset.dir, e.currentTarget));
    segs.forEach(s => s.addEventListener('click', () => {
      const n = +s.dataset.n;
      if (n === cur) return;
      cur = n; syncSegs();
      swapList(renderList);
    }));
    modeBtns.forEach(b => b.addEventListener('click', () => {
      if (b.dataset.m === mode()) return;
      ctx.api.setMode(b.dataset.m); syncMode();
      swapList(renderList);
    }));
    list.addEventListener('click', e => {
      const gb = e.target.closest('.sq-guide');
      if (gb) { ctx.api.guide(gb.dataset.guide); return; }
      const r = e.target.closest('.sq-lr'); if (!r) return;
      if (r.dataset.ready === '1') ctx.lesson(r.dataset.dir, r);
      else { const l = geo.lessons.find(x => x.dir === r.dataset.dir); ctx.api.toast(`“${l ? l.title : 'This lesson'}” is coming soon`); shake(r); }
    });
  }

  window.LAYOUTS = window.LAYOUTS || {};
  window.LAYOUTS[KEY] = {
    name: 'Sequence line',
    blurb: 'The six courses are points on one axis, in the order they are taken; the chosen point opens beneath it.',
    views: { home, course },
  };
})();
