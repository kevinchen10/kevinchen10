(() => {
  const CSS = `
.th-contents{--blue:#58C4DD;--yellow:#FFFF00;--muted:#888;--faint:#333;--ease:cubic-bezier(.83,0,.17,1);
  font-family:Newsreader,Georgia,serif;font-size:18px;line-height:1.35;color:#fff;background:#0e0e0e;min-height:100%;padding-bottom:6em;
  font-variant-numeric:lining-nums tabular-nums;-webkit-text-size-adjust:100%}
.th-contents *{box-sizing:border-box}
.th-contents a{color:inherit;text-decoration:none}
.th-contents button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.th-contents a:focus-visible,.th-contents button:focus-visible{outline:2px solid var(--blue);outline-offset:3px;border-radius:2px}
.th-contents .col{max-width:760px;margin:0 auto;padding:0 24px}

/* sticky jump row */
.th-contents .jump{position:sticky;top:0;z-index:5;background:rgba(0,0,0,.92);border-bottom:1px solid #1d1d1d;backdrop-filter:blur(6px)}
.th-contents .jump .col{display:flex;align-items:center;gap:.2em;min-height:44px;font-size:.84em;color:var(--muted)}
.th-contents .jump .dotsep{color:#444;user-select:none}
.th-contents .jump button{padding:.55em .55em;color:var(--muted);transition:color .2s}
.th-contents .jump button:hover{color:#fff}
.th-contents .jump button[aria-current=true]{color:#fff;box-shadow:inset 0 -1px 0 var(--blue)}
.th-contents .jump button:first-child{margin-left:-.55em}

/* masthead */
.th-contents h1{margin:0;font-weight:500;font-size:5.6em;line-height:1;letter-spacing:-.015em;padding:.62em 0 .08em}
.th-contents .tools{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.4em 2em;padding:.5em 0 1.2em;border-bottom:1px solid #222}
.th-contents .modes{display:flex;align-items:baseline;gap:.5em;font-size:1.12em}
.th-contents .modes .mid{color:#555}
.th-contents .modes button{color:var(--muted);padding:.35em .1em;border-bottom:1px solid transparent;transition:color .2s}
.th-contents .modes button:hover{color:#fff}
.th-contents .modes button[aria-pressed=true]{color:#fff;border-bottom-color:#fff}
.th-contents .cont{font-size:1.12em;color:var(--muted);padding:.35em 0;border-bottom:1px solid transparent}
.th-contents .cont .cl{margin-right:.35em}
.th-contents .cont b{font-weight:500;color:var(--blue)}
.th-contents .cont:hover{border-bottom-color:var(--blue)}

/* chapters */
.th-contents .ch{position:relative;padding-top:3.4em}
.th-contents .ch-head{position:relative;display:block;margin-bottom:1em}
.th-contents .ch-num{position:absolute;right:calc(100% + 30px);top:.02em;font-size:7em;line-height:.74;font-weight:400;color:var(--faint);letter-spacing:-.02em;user-select:none}
.th-contents .ch-title{margin:0;font-size:1.95em;line-height:1.12;font-weight:500;letter-spacing:-.005em}
.th-contents ol{list-style:none;margin:0;padding:0}

/* entries */
.th-contents .entry{position:relative;display:flex;align-items:stretch;padding:.15em 0 0}
.th-contents .entry::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:#1f1f1f}
.th-contents .main{flex:1 1 auto;min-width:0;display:block;padding:.62em 0 .78em}
.th-contents .row{display:flex;align-items:baseline;gap:.5em}
.th-contents .num{flex:none;width:3.1em;color:var(--muted);font-size:.95em}
.th-contents .intro .title{font-size:1.95em;line-height:1.12;letter-spacing:-.005em}
.th-contents .intro .main{padding-top:.4em}
.th-contents .intro .guide{padding-top:1.1em}
.th-contents .title{flex:0 1 auto;font-size:1.22em;font-weight:500;line-height:1.2;transition:color .2s}
.th-contents .leader{flex:1 1 1.5em;min-width:1em;align-self:flex-end;height:0;margin-bottom:.34em;border-bottom:.14em dotted #3a3a3a;transition:border-color .25s}
.th-contents .count{flex:none;font-size:.92em;color:var(--muted);text-align:right;white-space:nowrap}
.th-contents .quote{display:block;margin:.28em 0 0 3.1em;max-width:36em;font-size:.84em;font-style:italic;color:#9a9a9a;line-height:1.38}
.th-contents .intro .quote{margin-left:0}
.th-contents .quote .who{color:#6f6f6f;white-space:normal}
.th-contents .main:hover .title,.th-contents .main:focus-visible .title{color:var(--blue)}
.th-contents .main:hover .leader,.th-contents .main:focus-visible .leader{border-bottom-color:#9a9a9a}
.th-contents .guide{flex:none;align-self:flex-start;display:none;width:3.6em;text-align:right;padding:.78em 0 .6em .4em;font-size:.88em;color:var(--muted);transition:color .2s}
.th-contents .guide span{border-bottom:1px solid #444}
.th-contents .guide:hover{color:var(--blue)}.th-contents .guide:hover span{border-bottom-color:var(--blue)}
.th-contents.is-teach .guide{display:block}
.th-contents .fill{position:absolute;left:0;bottom:0;height:1px;width:100%;background:var(--blue);transform-origin:left;transform:scaleX(var(--p,0));z-index:1}
.th-contents .here{position:absolute;left:-1.35em;top:1.35em;width:.46em;height:.46em;border-radius:50%;background:var(--yellow)}
.th-contents .st-done .count{color:var(--blue)}
.th-contents .st-doing .count{color:#fff}
.th-contents .st-coming .num,.th-contents .st-coming .title{color:#6c6c6c}
.th-contents .st-coming .count{color:#5c5c5c;font-style:italic}
.th-contents .st-coming .quote{color:#5c5c5c}.th-contents .st-coming .quote .who{color:#4c4c4c}
.th-contents .st-coming .main{cursor:default}
.th-contents .st-coming .main:hover .title{color:#8a8a8a}

/* motion: plays once, complete at rest */
@keyframes th-contents-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes th-contents-draw{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes th-contents-fill{from{transform:scaleX(0)}to{transform:scaleX(var(--p,0))}}
.th-contents .rv{animation:th-contents-in .7s var(--ease) both;animation-delay:calc(var(--i,0) * 55ms)}
.th-contents .leader{animation:th-contents-draw .9s var(--ease) both;animation-delay:calc(var(--i,0) * 55ms + 260ms)}
.th-contents .fill{animation:th-contents-fill 1.1s var(--ease) both;animation-delay:calc(var(--i,0) * 55ms + 500ms)}
@media (prefers-reduced-motion: reduce){.th-contents .rv,.th-contents .leader,.th-contents .fill{animation:none}}

/* medium: numeral beside the title instead of the margin */
@container home (max-width: 1099px){
  .th-contents .ch-head{display:flex;align-items:baseline;gap:.35em}
  .th-contents .ch-num{position:static;font-size:5.4em;line-height:.8;margin-left:-.04em;flex:none}
}
@container home (max-width: 600px){
  .th-contents{font-size:17px}
  .th-contents .col{padding:0 22px}
  .th-contents h1{font-size:3.7em;padding-top:.5em}
  .th-contents .ch{padding-top:2.6em}
  .th-contents .ch-head{display:block}
  .th-contents .ch-num{display:block;font-size:4.2em;line-height:.85;margin:0 0 .12em -.03em}
  .th-contents .ch-title{font-size:1.6em}
  .th-contents .num{width:2.5em}
  .th-contents .quote{margin-left:2.5em;font-size:14px;max-width:none}
  .th-contents .intro .quote{margin-left:0}
  .th-contents .leader{flex-basis:.8em;min-width:.8em}
  .th-contents .title{font-size:1.1em}
  .th-contents .intro .title{font-size:1.6em}
  .th-contents .row{flex-wrap:wrap;row-gap:0}
  .th-contents .count{font-size:.86em;margin-left:auto}
  .th-contents .here{left:-1.05em;top:1.3em}
  .th-contents .guide{width:3.2em;font-size:.84em}
  .th-contents .tools{flex-direction:column;align-items:flex-start;gap:.2em}
  .th-contents .jump .col{overflow-x:auto;scrollbar-width:none}
  .th-contents .jump button{padding:.6em .5em;white-space:nowrap}
}
/* smart board */
@container home (min-width: 1500px){
  .th-contents{font-size:26px}
  .th-contents .col{max-width:1180px;padding:0 40px}
  .th-contents .ch-num{right:calc(100% + 40px)}
  .th-contents .jump .col{min-height:64px}
  .th-contents .jump button{min-height:56px;padding:.5em .8em}
  .th-contents .modes button,.th-contents .cont{min-height:56px;display:inline-flex;align-items:center}
  .th-contents .main{min-height:56px;padding:.7em 0 .85em}
  .th-contents .guide{min-height:56px;width:4em;padding-top:.9em}
  .th-contents .fill,.th-contents .entry::after{height:2px}
  .th-contents .leader{border-bottom-width:3px}
  .th-contents .here{width:.5em;height:.5em;left:-1.1em}
}
`;

  const h = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  let cleanup = [];

  window.THEMES = window.THEMES || {};
  window.THEMES['contents'] = {
    name: 'Contents page',
    blurb: 'A typeset table of contents in white on black: chapter numerals, dot leaders and quotes, with no pictures at all.',
    mount(root, api) {
      if (!document.querySelector('style[data-theme="contents"]')) {
        const st = document.createElement('style');
        st.setAttribute('data-theme', 'contents');
        st.textContent = CSS;
        document.head.appendChild(st);
      }
      const chapters = api.course.chapters;
      const all = [];
      chapters.forEach(c => c.lessons.forEach(l => all.push(l)));
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

      // continue target
      const prog = (l) => (l.status === 'ready' ? api.progress(l.dir) : null);
      let cont = all.find(l => { const p = prog(l); return l.status === 'ready' && p && p.i > 0 && p.i < p.beats; })
        || all.find(l => l.status === 'ready' && !prog(l))
        || all.find(l => l.status === 'ready');

      const wire = (a, l) => {
        a.href = l.dir + '/index.html';
        a.addEventListener('click', (e) => { e.preventDefault(); api.open(l.dir); });
      };

      // sticky jump row
      const jump = h('nav', 'jump');
      jump.setAttribute('aria-label', 'Chapters');
      const jc = h('div', 'col');
      jump.appendChild(jc);
      root.appendChild(jump);

      // masthead
      const head = h('header', 'col rv');
      head.style.setProperty('--i', 0);
      head.appendChild(h('h1', '', 'Geometry'));
      const tools = h('div', 'tools');
      const modes = h('div', 'modes');
      modes.setAttribute('role', 'group');
      modes.setAttribute('aria-label', 'Mode');
      const mb = {};
      [['learn', 'Learning'], ['teach', 'Teaching']].forEach(([m, label], k) => {
        if (k) modes.appendChild(h('span', 'mid', '·'));
        const b = h('button', '', label);
        b.type = 'button';
        b.addEventListener('click', () => { api.setMode(m); syncMode(); });
        mb[m] = b;
        modes.appendChild(b);
      });
      tools.appendChild(modes);
      if (cont) {
        const a = h('a', 'cont');
        a.appendChild(h('span', 'cl', 'Continue:'));
        a.appendChild(h('b', '', cont.title));
        wire(a, cont);
        tools.appendChild(a);
      }
      head.appendChild(tools);
      root.appendChild(head);

      function syncMode() {
        const m = api.mode();
        root.classList.toggle('is-teach', m === 'teach');
        mb.learn.setAttribute('aria-pressed', String(m !== 'teach'));
        mb.teach.setAttribute('aria-pressed', String(m === 'teach'));
      }

      // chapters
      const main = h('main', 'col');
      root.appendChild(main);
      const chEls = [];
      let idx = 1;
      chapters.forEach((c, ci) => {
        const sec = h('section', 'ch');
        if (c.n > 0) {
          const hd = h('div', 'ch-head rv');
          hd.style.setProperty('--i', idx++);
          hd.appendChild(h('span', 'ch-num', String(c.n)));
          hd.appendChild(h('h2', 'ch-title', c.title));
          sec.appendChild(hd);
        }
        const ol = h('ol');
        c.lessons.forEach(l => {
          const p = prog(l);
          const coming = l.status !== 'ready';
          const done = p && p.i >= p.beats;
          const doing = p && p.i > 0 && p.i < p.beats;
          const li = h('li', 'entry rv ' + (coming ? 'st-coming' : done ? 'st-done' : doing ? 'st-doing' : 'st-new') + (c.n === 0 ? ' intro' : ''));
          li.style.setProperty('--i', idx++);
          const a = h('a', 'main');
          wire(a, l);
          if (coming) a.setAttribute('aria-disabled', 'true');
          const row = h('span', 'row');
          if (c.n > 0) row.appendChild(h('span', 'num', c.n + '.' + l.n));
          row.appendChild(h('span', 'title', l.title));
          row.appendChild(h('span', 'leader'));
          row.appendChild(h('span', 'count', coming ? 'in preparation' : done ? 'done' : doing ? 'step ' + p.i + ' of ' + p.beats : l.beats + ' steps'));
          a.appendChild(row);
          if (l.quote) {
            const q = h('span', 'quote', l.quote.text);
            q.appendChild(document.createTextNode(' '));
            q.appendChild(h('span', 'who', '— ' + l.quote.who));
            a.appendChild(q);
          }
          li.appendChild(a);
          const g = h('a', 'guide');
          if (!coming) {
            g.appendChild(h('span', '', 'guide'));
            g.href = l.dir + '/guide.html';
            g.setAttribute('aria-label', 'Teacher’s guide: ' + l.title);
            g.addEventListener('click', (e) => { e.preventDefault(); api.guide(l.dir); });
          } else g.setAttribute('aria-hidden', 'true');
          li.appendChild(g);
          if (p && p.beats) {
            const f = h('span', 'fill');
            f.style.setProperty('--p', Math.max(0, Math.min(1, p.i / p.beats)));
            li.appendChild(f);
          }
          if (doing) li.appendChild(h('span', 'here'));
          ol.appendChild(li);
        });
        sec.appendChild(ol);
        main.appendChild(sec);
        chEls.push(sec);
      });

      // jump buttons
      const jb = [];
      chapters.forEach((c, ci) => {
        if (ci) jc.appendChild(h('span', 'dotsep', '·'));
        const b = h('button', '', c.n === 0 ? 'Introduction' : String(c.n));
        b.type = 'button';
        b.setAttribute('aria-label', c.n === 0 ? 'Introduction' : 'Chapter ' + c.n + ': ' + c.title);
        b.addEventListener('click', () => scrollToChapter(ci));
        jc.appendChild(b);
        jb.push(b);
      });

      const scroller = () => {
        for (let e = root.parentElement; e; e = e.parentElement) {
          const o = getComputedStyle(e).overflowY;
          if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 1) return e;
        }
        return document.scrollingElement || document.documentElement;
      };
      const isDoc = (s) => s === document.scrollingElement || s === document.documentElement || s === document.body;
      function scrollToChapter(ci) {
        const s = scroller();
        const top = chEls[ci].getBoundingClientRect().top - (isDoc(s) ? 0 : s.getBoundingClientRect().top);
        const y = s.scrollTop + top - jump.offsetHeight - 6;
        const opts = { top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' };
        if (isDoc(s)) window.scrollTo(opts); else s.scrollTo(opts);
      }
      function spy() {
        const s = scroller();
        const base = isDoc(s) ? 0 : s.getBoundingClientRect().top;
        const line = base + jump.offsetHeight + 60;
        let cur = 0;
        chEls.forEach((e, i) => { if (e.getBoundingClientRect().top - line <= 0) cur = i; });
        jb.forEach((b, i) => b.toggleAttribute('aria-current', i === cur));
        jb.forEach((b, i) => { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      }
      const targets = [window];
      for (let e = root.parentElement; e; e = e.parentElement) targets.push(e);
      targets.forEach(t => t.addEventListener('scroll', spy, { passive: true }));
      window.addEventListener('resize', spy);
      cleanup.push(() => {
        targets.forEach(t => t.removeEventListener('scroll', spy));
        window.removeEventListener('resize', spy);
      });

      try {
        const pt = parseFloat(getComputedStyle(root.parentElement).paddingTop) || 0;
        if (pt) jump.style.top = -pt + 'px';
      } catch (e) {}
      syncMode();
      spy();
    },
    unmount() {
      cleanup.forEach(f => f());
      cleanup = [];
    },
  };
})();
