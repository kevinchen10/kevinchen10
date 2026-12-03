(() => {
  const CSS = `
.th-shelf{--blue:#58C4DD;--yel:#FFFF00;--mut:#888;--faint:#333;--ease:cubic-bezier(.83,0,.17,1);
  font-family:Newsreader,Georgia,serif;color:#fff;background:#0e0e0e;font-size:17px;line-height:1.4;
  padding:20px clamp(16px,3.5cqw,56px) 56px;overflow-x:clip}
.th-shelf *{box-sizing:border-box;min-width:0}
.th-shelf a{color:inherit;text-decoration:none}
.th-shelf button{font:inherit;color:inherit;cursor:pointer}
.th-shelf :focus-visible{outline:2px solid var(--blue);outline-offset:3px}

.th-shelf .top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:22px}
.th-shelf .brand{font-size:19px;color:var(--mut);letter-spacing:.02em;font-weight:400;margin:0}
.th-shelf .pill{display:inline-flex;border:1px solid var(--faint);border-radius:999px;padding:3px;background:#0e0e0e}
.th-shelf .pill button{background:none;border:0;border-radius:999px;padding:0 18px;min-height:40px;color:var(--mut);transition:color .3s,background .3s}
.th-shelf .pill button:hover{color:#fff}
.th-shelf .pill button[aria-checked=true]{background:var(--blue);color:#0e0e0e}

/* feature */
.th-shelf .feature{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(20px,3cqw,48px);align-items:center;margin-bottom:46px}
.th-shelf .fthumb{display:block;position:relative;border:1px solid var(--faint);background:#0e0e0e;aspect-ratio:16/7;overflow:hidden;border-radius:4px}
.th-shelf .fthumb img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s var(--ease)}
.th-shelf .fthumb:hover img{transform:scale(1.03)}
.th-shelf .kicker{color:var(--blue);font-size:15px;letter-spacing:.14em;text-transform:uppercase;margin:0 0 8px}
.th-shelf .ftitle{font-size:clamp(28px,3.2cqw,46px);font-weight:500;line-height:1.1;margin:0 0 12px;letter-spacing:-.01em}
.th-shelf .fquote{font-style:italic;color:#bbb;margin:0 0 20px;font-size:18px;}
.th-shelf .fquote b{display:block;font-style:normal;font-weight:400;color:var(--mut);font-size:15px;margin-top:4px}
.th-shelf .scrub{position:relative;height:4px;background:var(--faint);border-radius:2px;margin:6px 8px 10px 0}
.th-shelf .scrub .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--blue);border-radius:2px}
.th-shelf .scrub .dot{position:absolute;top:50%;left:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--yel)}
.th-shelf .step{color:var(--mut);font-size:15px;margin:0 0 20px}
.th-shelf .play{display:inline-flex;align-items:center;gap:12px;min-height:56px;padding:0 30px 0 22px;border-radius:999px;background:var(--blue);color:#0e0e0e;border:0;font-size:20px;font-weight:500;transition:background .3s,transform .3s}
.th-shelf .play:hover{background:#fff}
.th-shelf .play svg{width:22px;height:22px;fill:#0e0e0e}

/* rows */
.th-shelf .chap{margin-bottom:34px}
.th-shelf .chead{display:flex;align-items:center;gap:14px;margin-bottom:12px}
.th-shelf .chead h2{font-size:22px;font-weight:500;margin:0;flex:1;display:flex;gap:12px;align-items:baseline}
.th-shelf .chead h2 .cn{color:var(--blue);font-variant-numeric:tabular-nums}
.th-shelf .chead h2.soon .cn{color:var(--mut)}
.th-shelf .chead h2 .soonnote{color:var(--mut);font-size:15px;font-weight:400;font-style:italic}
.th-shelf .nav{display:flex;gap:8px;flex:none}
.th-shelf .nav button{width:44px;height:44px;border-radius:50%;background:none;border:1px solid var(--faint);display:grid;place-items:center;transition:border-color .3s,opacity .3s}
.th-shelf .nav button:hover:not(:disabled){border-color:var(--blue)}
.th-shelf .nav button:disabled{opacity:.3;cursor:default}
.th-shelf .nav svg{width:18px;height:18px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.th-shelf .scroller{list-style:none;margin:0;padding:0 0 6px;display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}
.th-shelf .scroller::-webkit-scrollbar{display:none}
.th-shelf .card{flex:0 0 clamp(240px,23cqw,340px);scroll-snap-align:start;display:flex;flex-direction:column}
.th-shelf .cardlink,.th-shelf .coming{display:block;width:100%;text-align:left;background:none;border:0;padding:0}
.th-shelf .cthumb{position:relative;aspect-ratio:16/7;overflow:hidden;border:1px solid var(--faint);background:#0e0e0e;border-radius:3px}
.th-shelf .cthumb img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s var(--ease)}
.th-shelf .cardlink:hover .cthumb img{transform:scale(1.03)}
.th-shelf .pbar{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.14)}
.th-shelf .pbar i{display:block;height:100%;background:var(--blue)}
.th-shelf .done{position:absolute;right:8px;bottom:9px;font-size:13px;line-height:1;color:var(--blue);border:1px solid var(--blue);background:rgba(0,0,0,.75);border-radius:999px;padding:3px 9px 4px;letter-spacing:.04em}
.th-shelf .ctitle{display:flex;gap:8px;align-items:baseline;margin-top:10px;font-size:18px;font-weight:500;line-height:1.25;transition:color .3s}
.th-shelf .cnum{color:var(--mut);font-variant-numeric:tabular-nums;font-weight:400;flex:none}
.th-shelf .cardlink:hover .ctitle{color:var(--blue)}
.th-shelf .csteps{color:var(--mut);font-size:15px;margin-top:2px}
.th-shelf .guide{display:none;align-self:flex-start;margin-top:6px;color:var(--blue);font-size:16px;min-height:44px;align-items:center;border-bottom:1px solid transparent;padding:0 2px}
.th-shelf .guide:hover{border-bottom-color:var(--blue)}
.th-shelf.teach .guide{display:inline-flex}

/* coming */
.th-shelf .coming{cursor:default}
.th-shelf .cthumb.empty{border-color:#262626;display:grid;place-items:center}
.th-shelf .cthumb.empty svg{width:100%;height:100%;display:block}
.th-shelf .cthumb.empty .tag{position:absolute;left:0;right:0;bottom:9px;text-align:center;color:var(--mut);font-size:14px;letter-spacing:.14em;text-transform:uppercase}
.th-shelf .coming .ctitle{color:#999}
.th-shelf .coming .sk{stroke-dasharray:1;stroke-dashoffset:0}

/* motion */
.th-shelf.go .card{animation:th-shelf-in .7s var(--ease) both;animation-delay:calc(var(--d,0) * 70ms + 500ms)}
.th-shelf.go .coming .sk{animation:th-shelf-draw 1.4s var(--ease) both;animation-delay:calc(var(--d,0) * 70ms + 700ms)}
@keyframes th-shelf-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes th-shelf-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.th-shelf .scrub .fill,.th-shelf .scrub .dot{transition:width 1.5s var(--ease),left 1.5s var(--ease)}
@media (prefers-reduced-motion:reduce){
  .th-shelf *,.th-shelf *::before{animation:none!important;transition:none!important}
}

/* narrow */
@container home (max-width:600px){
  .th-shelf{padding:14px 16px 40px}
  .th-shelf .top{margin-bottom:16px}
  .th-shelf .feature{grid-template-columns:minmax(0,1fr);gap:16px;margin-bottom:34px}
  .th-shelf .ftitle{font-size:30px}
  .th-shelf .fquote{font-size:17px}
  .th-shelf .play{width:100%;justify-content:center}
  .th-shelf .card{flex-basis:70%}
  .th-shelf .chead h2{font-size:20px;gap:10px}
  .th-shelf .chead h2 .soonnote{display:none}
  .th-shelf .scroller{gap:14px;scroll-padding-left:0}
}
/* smart board */
@container home (min-width:1500px){
  .th-shelf{font-size:22px;padding:32px 64px 80px}
  .th-shelf .brand{font-size:26px}
  .th-shelf .pill button{min-height:56px;padding:0 30px;font-size:22px}
  .th-shelf .kicker{font-size:19px}
  .th-shelf .ftitle{font-size:52px}
  .th-shelf .fquote{font-size:24px}
  .th-shelf .fquote b,.th-shelf .step{font-size:19px}
  .th-shelf .scrub{height:6px}
  .th-shelf .scrub .dot{width:20px;height:20px;margin:-10px 0 0 -10px}
  .th-shelf .play{min-height:64px;font-size:26px;padding:0 40px 0 30px}
  .th-shelf .play svg{width:28px;height:28px}
  .th-shelf .chead h2{font-size:30px}
  .th-shelf .chead h2 .soonnote{font-size:19px}
  .th-shelf .nav button{width:56px;height:56px}
  .th-shelf .nav svg{width:24px;height:24px}
  .th-shelf .card{flex-basis:clamp(300px,24cqw,420px)}
  .th-shelf .ctitle{font-size:24px}
  .th-shelf .csteps,.th-shelf .cthumb.empty .tag{font-size:19px}
  .th-shelf .done{font-size:17px}
  .th-shelf .pbar{height:4px}
  .th-shelf .guide{font-size:21px;min-height:56px}
}
`;

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const svgEl = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const CHEV = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l14-8.5z"/></svg>';

  // Muted protractor-and-rays sketch for lessons that are still being made.
  const SKETCH = `<svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#555" stroke-width="1.5" stroke-linecap="round">
    <path class="sk" pathLength="1" d="M90 112 H270 A90 90 0 0 0 90 112 Z"/>
    <path class="sk" pathLength="1" d="M120 112 A60 60 0 0 1 240 112" stroke="#444"/>
    <path class="sk" pathLength="1" d="M90 112 L130 52 M90 112 L180 36 M90 112 L240 62" stroke="#666" stroke-dasharray="none"/>
    <path class="sk" pathLength="1" d="M92 106 A14 14 0 0 1 102 100" stroke="#777"/>
    <circle cx="180" cy="112" r="2.5" fill="#555" stroke="none"/>
  </svg>`;

  let styleEl = null, cleanup = [];

  window.THEMES = window.THEMES || {};
  window.THEMES.shelf = {
    name: 'Episode shelf',
    blurb: 'A video library like the lesson player: every lesson is an episode with its opening scene as thumbnail, and Continue on top.',
    mount(root, api) {
      if (!document.querySelector('style[data-theme="shelf"]')) {
        styleEl = document.createElement('style'); styleEl.dataset.theme = 'shelf'; styleEl.textContent = CSS; document.head.appendChild(styleEl);
      }
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      const lessons = [];
      api.course.chapters.forEach(c => c.lessons.forEach(l => lessons.push({ c, l })));
      const label = (c, l) => c.n === 0 ? '0' : c.n + '.' + l.n;

      // top bar
      const top = el('div', 'top');
      top.appendChild(el('h1', 'brand', 'Geometry'));
      const pill = el('div', 'pill'); pill.setAttribute('role', 'radiogroup'); pill.setAttribute('aria-label', 'Mode');
      const modeBtns = {};
      [['learn', 'Learn'], ['teach', 'Teach']].forEach(([m, t]) => {
        const b = el('button', null, t); b.type = 'button'; b.setAttribute('role', 'radio');
        b.addEventListener('click', () => { api.setMode(m); sync(); });
        pill.appendChild(b); modeBtns[m] = b;
      });
      top.appendChild(pill);
      root.appendChild(top);

      // feature
      const ready = lessons.filter(x => x.l.status === 'ready');
      const prog = (x) => api.progress(x.l.dir);
      let pick = ready.find(x => { const p = prog(x); return p && p.i > 0 && p.i < p.beats; })
        || ready.find(x => { const p = prog(x); return !p || p.i === 0; })
        || ready[0];
      let playLabel = null, fillEl = null, dotEl = null, target = 0;
      if (pick) {
        const { c, l } = pick; const p = prog(pick) || { i: 0, beats: l.beats };
        target = l.beats ? p.i / l.beats : 0;
        const f = el('section', 'feature'); f.setAttribute('aria-label', 'Continue');
        const th = el('a', 'fthumb'); th.href = l.dir + '/index.html'; th.tabIndex = -1; th.setAttribute('aria-hidden', 'true');
        if (api.thumbs[l.dir]) { const im = el('img'); im.src = api.thumbs[l.dir]; im.alt = ''; th.appendChild(im); }
        th.addEventListener('click', e => { e.preventDefault(); api.open(l.dir); });
        const txt = el('div', 'ftext');
        txt.appendChild(el('p', 'kicker', (p.i > 0 ? 'Continue · ' : 'Start · ') + (c.n === 0 ? 'Introduction' : 'Lesson ' + c.n + '.' + l.n)));
        txt.appendChild(el('h2', 'ftitle', l.title));
        if (l.quote) { const q = el('p', 'fquote', '“' + l.quote.text.replace(/^[“"]|[”"]$/g, '') + '”'); q.appendChild(el('b', null, l.quote.who)); txt.appendChild(q); }
        const sc = el('div', 'scrub'); sc.setAttribute('role', 'progressbar'); sc.setAttribute('aria-valuemin', '0'); sc.setAttribute('aria-valuemax', String(l.beats)); sc.setAttribute('aria-valuenow', String(p.i));
        fillEl = el('div', 'fill'); dotEl = el('div', 'dot'); sc.append(fillEl, dotEl); txt.appendChild(sc);
        txt.appendChild(el('p', 'step', 'Step ' + p.i + ' of ' + l.beats));
        const pb = el('a', 'play'); pb.href = l.dir + '/index.html'; pb.innerHTML = PLAY; playLabel = el('span'); pb.appendChild(playLabel);
        pb.addEventListener('click', e => { e.preventDefault(); api.open(l.dir); });
        txt.appendChild(pb);
        f.append(th, txt); root.appendChild(f);
        const setScrub = (v) => { fillEl.style.width = v * 100 + '%'; dotEl.style.left = v * 100 + '%'; };
        if (reduce) setScrub(target);
        else {
          setScrub(0);
          const t = setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => setScrub(target))), 250);
          cleanup.push(() => clearTimeout(t));
        }
      }

      // rows
      const rows = [];
      let idx = 0;
      api.course.chapters.forEach(c => {
        const sec = el('section', 'chap');
        const soon = c.lessons.every(l => l.status !== 'ready');
        const h = el('div', 'chead');
        const h2 = el('h2', soon ? 'soon' : '');
        h2.append(el('span', 'cn', c.n === 0 ? '0' : String(c.n)), el('span', null, c.title));
        if (soon) h2.appendChild(el('span', 'soonnote', 'being made'));
        h.appendChild(h2);
        const nav = el('div', 'nav');
        const prev = el('button'); prev.type = 'button'; prev.innerHTML = CHEV('M15 5l-7 7 7 7'); prev.setAttribute('aria-label', 'Previous episodes');
        const next = el('button'); next.type = 'button'; next.innerHTML = CHEV('M9 5l7 7-7 7'); next.setAttribute('aria-label', 'Next episodes');
        nav.append(prev, next); h.appendChild(nav);
        const ul = el('ul', 'scroller');
        c.lessons.forEach(l => {
          const li = el('li', 'card'); li.style.setProperty('--d', String(Math.min(idx++, 12)));
          const lab = label(c, l);
          if (l.status === 'ready') {
            const a = el('a', 'cardlink'); a.href = l.dir + '/index.html';
            const th = el('div', 'cthumb');
            if (api.thumbs[l.dir]) { const im = el('img'); im.src = api.thumbs[l.dir]; im.alt = ''; im.loading = 'lazy'; th.appendChild(im); }
            const p = api.progress(l.dir);
            if (p && p.i >= p.beats) th.appendChild(el('span', 'done', 'done'));
            else if (p && p.i > 0) { const pbar = el('div', 'pbar'); const i = el('i'); i.style.width = (p.i / p.beats * 100) + '%'; pbar.appendChild(i); th.appendChild(pbar); }
            a.appendChild(th);
            const t = el('div', 'ctitle'); t.append(el('span', 'cnum', lab), el('span', null, l.title)); a.appendChild(t);
            a.appendChild(el('div', 'csteps', l.beats + ' steps'));
            a.addEventListener('click', e => { e.preventDefault(); api.open(l.dir); });
            li.appendChild(a);
            const g = el('a', 'guide', 'Guide'); g.href = l.dir + '/guide.html';
            g.setAttribute('aria-label', 'Teacher’s guide: ' + l.title);
            g.addEventListener('click', e => { e.preventDefault(); api.guide(l.dir); });
            li.appendChild(g);
          } else {
            const b = el('button', 'coming'); b.type = 'button';
            const th = el('div', 'cthumb empty'); th.appendChild(svgEl(SKETCH)); th.appendChild(el('span', 'tag', 'being made'));
            b.appendChild(th);
            const t = el('div', 'ctitle'); t.append(el('span', 'cnum', lab), el('span', null, l.title)); b.appendChild(t);
            b.appendChild(el('div', 'csteps', 'coming soon'));
            b.addEventListener('click', () => api.open(l.dir));
            li.appendChild(b);
          }
          ul.appendChild(li);
        });
        const step = () => Math.max(200, ul.clientWidth * 0.85);
        prev.addEventListener('click', () => ul.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
        next.addEventListener('click', () => ul.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
        const upd = () => { prev.disabled = ul.scrollLeft < 4; next.disabled = ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 4; };
        ul.addEventListener('scroll', upd, { passive: true });
        rows.push(upd);
        sec.append(h, ul); root.appendChild(sec);
      });
      const updAll = () => rows.forEach(f => f());
      let ro = null;
      if (window.ResizeObserver) { ro = new ResizeObserver(updAll); ro.observe(root); cleanup.push(() => ro.disconnect()); }
      requestAnimationFrame(updAll);

      function sync() {
        const m = api.mode();
        root.classList.toggle('teach', m === 'teach');
        Object.keys(modeBtns).forEach(k => modeBtns[k].setAttribute('aria-checked', String(k === m)));
        if (playLabel) playLabel.textContent = m === 'teach' ? 'Present' : (prog(pick) && prog(pick).i > 0 ? 'Continue' : 'Start');
      }
      sync();
      root.classList.add('go');
    },
    unmount() {
      cleanup.forEach(f => { try { f(); } catch (e) {} }); cleanup = [];
      if (styleEl) { styleEl.remove(); styleEl = null; }
    },
  };
})();
