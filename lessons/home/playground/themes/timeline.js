(() => {
  const CSS = `
.th-timeline{--blue:#58C4DD;--yellow:#FFFF00;--muted:#888;--faint:#333;--ease:cubic-bezier(.83,0,.17,1);
  --bh:40px;--cw:208px;--pad:152px;
  position:relative;box-sizing:border-box;min-height:100%;background:#0e0e0e;color:#fff;font-family:Newsreader,Georgia,serif;
  padding:22px max(4cqw,18px) 56px;overflow-x:clip}
.th-timeline *{box-sizing:border-box}
.th-timeline button{font:inherit;color:inherit}
.th-timeline .name{position:absolute;left:max(4cqw,18px);top:22px;margin:0;font-size:18px;font-weight:400;letter-spacing:.12em;color:var(--muted);text-transform:uppercase}
.th-timeline .tlwrap{position:relative;padding-top:var(--pad)}
.th-timeline .tlbar{display:flex;gap:7px;align-items:flex-start;margin:0;padding:0;list-style:none}
.th-timeline .ch{display:flex;flex-direction:column;min-width:0;list-style:none;--c:#fff}
.th-timeline .ch.c0{min-width:5.6em}
.th-timeline .ch.c1{--c:#5CD0B3}.th-timeline .ch.c2{--c:#F0AC5F}.th-timeline .ch.c3{--c:#8C93F5}
.th-timeline .segs{display:flex;gap:2px;margin:0;padding:0;list-style:none;width:100%}
.th-timeline .row{flex:1 1 0;min-width:0;list-style:none}
.th-timeline .seg{display:block;width:100%;height:var(--bh);padding:0;margin:0;border:0;background:none;cursor:pointer;text-align:left;position:relative;-webkit-tap-highlight-color:transparent}
.th-timeline .seg:focus-visible{outline:2px solid #fff;outline-offset:3px;border-radius:2px}
.th-timeline .track{position:absolute;inset:0;border-radius:2px}
.th-timeline .bg{position:absolute;inset:0;background:var(--c);opacity:.35;border-radius:2px;transition:opacity .25s var(--ease)}
.th-timeline .coming .bg{background:repeating-linear-gradient(135deg,var(--c) 0 2px,transparent 2px 8px);opacity:.5;outline:1.5px dashed var(--c);outline-offset:-1.5px}
.th-timeline .seg:hover .bg{opacity:.6}
.th-timeline .coming:hover .bg{opacity:.8}
.th-timeline .fill{position:absolute;inset:0;background:var(--c);border-radius:2px;transform-origin:0 50%;transform:scaleX(var(--p,0));animation:th-tl-fx 0.8s var(--ease) calc(1.25s + var(--k)*45ms) both}
.th-timeline .sel .track{box-shadow:0 0 0 2px #0e0e0e,0 0 0 4px #fff}
.th-timeline .lt{display:none}
.th-timeline .ph{position:absolute;top:-12px;bottom:-12px;left:calc(var(--p)*100%);width:3px;margin-left:-1.5px;background:var(--yellow);border-radius:2px;pointer-events:none;z-index:2;animation:th-tl-drop .7s var(--ease) 2.5s both}
.th-timeline .ph::before{content:"";position:absolute;left:50%;top:-7px;width:11px;height:11px;background:var(--yellow);transform:translateX(-50%) rotate(45deg);border-radius:2px}
.th-timeline .ph em{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);white-space:nowrap;font-style:normal;font-size:14px;color:var(--yellow);letter-spacing:.02em}
.th-timeline .chl{margin-top:14px;font-size:15px;line-height:1.25;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;max-width:100%}
.th-timeline .chl b{color:var(--c);font-weight:500;margin-right:.45em}
.th-timeline .draw{animation:th-tl-drawh 1.5s var(--ease) both}
.th-timeline .card{position:absolute;z-index:5;width:var(--cw);background:#0a0a0a;border:1px solid #444;border-radius:6px;padding:7px;pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .18s,transform .18s var(--ease);box-shadow:0 8px 24px #0e0e0e}
.th-timeline .card.on{opacity:1;transform:none}
.th-timeline .card img,.th-timeline .frame{display:block;width:100%;aspect-ratio:360/160;object-fit:cover;border-radius:3px;background:#0e0e0e}
.th-timeline .frame{border:1.5px dashed #666;display:flex;align-items:center;justify-content:center;color:var(--muted);font-style:italic;font-size:15px}
.th-timeline .card .cap{display:flex;gap:.6em;align-items:baseline;margin-top:6px;font-size:15px;line-height:1.2}
.th-timeline .card .cap b{font-weight:500;color:var(--c,#fff);flex:none}
.th-timeline .stage{margin-top:34px}
.th-timeline .detail{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:6px 44px;align-items:start;transition:opacity .15s linear}
.th-timeline .detail.out{opacity:0}
.th-timeline .detail.in{animation:th-tl-in .45s var(--ease) both}
.th-timeline .dthumb{display:block;border:1px solid var(--faint);border-radius:6px;overflow:hidden;line-height:0}
.th-timeline .dthumb img{width:100%;aspect-ratio:360/160;object-fit:cover;display:block}
.th-timeline .dthumb.frame{display:flex;border:1.5px dashed #666;aspect-ratio:360/160;font-size:22px;line-height:1.2;border-radius:6px}
.th-timeline .dch{font-size:16px;color:var(--muted);margin:0 0 6px;letter-spacing:.02em}
.th-timeline .dch b{color:var(--c);font-weight:500;margin-right:.5em}
.th-timeline .dt{font-size:40px;line-height:1.1;font-weight:500;margin:0 0 16px;letter-spacing:-.005em}
.th-timeline .dt a{color:inherit;text-decoration:none}
.th-timeline .dt a:hover{text-decoration:underline;text-decoration-color:var(--blue);text-underline-offset:6px}
.th-timeline .q{margin:0 0 16px;font-style:italic;font-size:20px;line-height:1.45;color:#ddd;max-width:34em}
.th-timeline .q cite{display:block;margin-top:6px;font-style:normal;font-size:16px;color:var(--muted)}
.th-timeline .stp{font-size:17px;color:var(--muted);margin:0 0 18px}
.th-timeline .acts{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.th-timeline .btn{min-height:48px;padding:0 24px;border:2px solid var(--blue);background:none;border-radius:999px;font-size:19px;cursor:pointer;color:#fff;transition:background .2s}
.th-timeline .btn:hover{background:rgba(88,196,221,.22)}
.th-timeline .btn.cur{background:rgba(88,196,221,.18)}
.th-timeline .btn:focus-visible,.th-timeline .mchip:focus-visible,.th-timeline .guide:focus-visible,.th-timeline .dt a:focus-visible,.th-timeline .dthumb:focus-visible{outline:2px solid #fff;outline-offset:3px}
.th-timeline .mrow{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin-top:16px;font-size:15px;color:var(--muted)}
.th-timeline .mchip{background:none;border:1px solid var(--faint);border-radius:999px;color:var(--muted);padding:0 14px;min-height:34px;cursor:pointer;font-size:15px}
.th-timeline .mchip:hover{color:#fff;border-color:#666}
.th-timeline .guide{color:var(--blue);font-size:17px;text-decoration:underline;text-underline-offset:4px}
.th-timeline .soon{color:var(--muted);font-style:italic;font-size:19px;margin:0}
.th-timeline .here{display:none}
@keyframes th-tl-fx{from{transform:scaleX(0)}}
@keyframes th-tl-fy{from{transform:scaleY(0)}}
@keyframes th-tl-drop{from{opacity:0;transform:translateY(-26px)}}
@keyframes th-tl-dropv{from{opacity:0;transform:translateX(-26px)}}
@keyframes th-tl-in{from{opacity:0;transform:translateY(8px)}}
@keyframes th-tl-drawh{from{clip-path:inset(-60px 100% -60px -12px)}to{clip-path:inset(-60px -12px -60px -12px)}}
@keyframes th-tl-drawv{from{clip-path:inset(-12px -80px 100% -80px)}to{clip-path:inset(-12px -80px -12px -80px)}}

@container home (min-width:1500px){
  .th-timeline{--bh:64px;--cw:320px;--pad:236px;padding-top:34px;padding-bottom:80px}
  .th-timeline .name{font-size:26px;top:34px}
  .th-timeline .tlbar{gap:10px}
  .th-timeline .ch.c0{min-width:118px}
  .th-timeline .segs{gap:3px}
  .th-timeline .chl{font-size:22px;margin-top:18px}
  .th-timeline .ph{top:-16px;bottom:-16px;width:4px;margin-left:-2px}
  .th-timeline .ph::before{width:15px;height:15px;top:-9px}
  .th-timeline .ph em{font-size:20px;bottom:calc(100% + 10px)}
  .th-timeline .card{padding:10px}
  .th-timeline .card .cap{font-size:22px;margin-top:8px}
  .th-timeline .frame{font-size:22px}
  .th-timeline .stage{margin-top:48px}
  .th-timeline .detail{gap:6px 64px;grid-template-columns:minmax(0,5fr) minmax(0,6fr)}
  .th-timeline .dch{font-size:24px}
  .th-timeline .dt{font-size:60px;margin-bottom:24px}
  .th-timeline .q{font-size:30px;max-width:30em}
  .th-timeline .q cite{font-size:23px}
  .th-timeline .stp{font-size:26px}
  .th-timeline .btn{min-height:68px;padding:0 38px;font-size:28px}
  .th-timeline .mrow{font-size:22px;margin-top:22px}
  .th-timeline .mchip{min-height:56px;font-size:22px;padding:0 22px}
  .th-timeline .guide{font-size:26px;display:inline-flex;align-items:center;min-height:56px}
  .th-timeline .soon{font-size:28px}
}

@container home (max-width:600px){
  .th-timeline{padding:18px 16px 48px}
  .th-timeline .name{position:static;font-size:15px;margin-bottom:22px}
  .th-timeline .tlwrap{padding-top:0}
  .th-timeline .tlbar{flex-direction:column;gap:6px}
  .th-timeline .ch,.th-timeline .ch.c0{flex:none !important;width:100%;min-width:0}
  .th-timeline .segs{flex-direction:column;gap:0}
  .th-timeline .row{flex:none;width:100%}
  .th-timeline .chl{order:-1;margin:16px 0 4px;font-size:14px;letter-spacing:.06em;text-transform:uppercase;white-space:normal;color:var(--c)}
  .th-timeline .chl b{margin-right:.6em}
  .th-timeline .seg{height:auto;min-height:52px;display:grid;grid-template-columns:12px minmax(0,1fr);gap:0 14px;align-items:stretch;padding:4px 0}
  .th-timeline .track{position:relative;inset:auto;width:12px;margin:0;align-self:stretch}
  .th-timeline .row+.row .track{margin-top:0}
  .th-timeline .fill{transform-origin:50% 0;transform:scaleY(var(--p,0));animation-name:th-tl-fy}
  .th-timeline .seg:hover .bg{opacity:.35}
  .th-timeline .coming:hover .bg{opacity:.5}
  .th-timeline .ph{top:calc(var(--p)*100%);bottom:auto;left:-6px;right:-6px;width:auto;height:3px;margin:-1.5px 0 0;animation-name:th-tl-dropv}
  .th-timeline .ph::before{left:auto;right:-9px;top:50%;transform:translateY(-50%) rotate(45deg);width:9px;height:9px}
  .th-timeline .ph em{display:none}
  .th-timeline .lt{display:flex;flex-direction:column;justify-content:center;gap:1px;min-width:0;padding:4px 0}
  .th-timeline .lt .n{font-size:13px;color:var(--muted)}
  .th-timeline .lt .t{font-size:18px;line-height:1.2;color:#ddd}
  .th-timeline .sel .lt .t{color:#fff;font-weight:500}
  .th-timeline .coming .lt .t{color:#999}
  .th-timeline .here{display:inline;color:var(--yellow);margin-left:.6em}
  .th-timeline .draw{animation-name:th-tl-drawv;animation-duration:1.8s}
  .th-timeline .stage{display:none}
  .th-timeline .card{display:none}
  .th-timeline .row .detail{display:block;margin:6px 0 16px 26px;padding:14px;border:1px solid var(--faint);border-radius:8px}
  .th-timeline .detail .dthumb{margin-bottom:14px}
  .th-timeline .dt{font-size:28px;margin-bottom:12px}
  .th-timeline .q{font-size:17px}
  .th-timeline .stp{font-size:16px;margin-bottom:14px}
  .th-timeline .btn{flex:1 1 130px;padding:0 14px;font-size:18px;min-height:52px}
  .th-timeline .mrow{margin-top:14px}
  .th-timeline .mchip{min-height:44px}
  .th-timeline .guide{display:inline-flex;align-items:center;min-height:44px}
}
@media (prefers-reduced-motion:reduce){
  .th-timeline *{animation:none !important;transition:none !important}
}`;

  const SVGNS = null;
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  let cleanup = [];

  window.THEMES = window.THEMES || {};
  window.THEMES['timeline'] = {
    name: 'Course timeline',
    blurb: 'The whole course as one long video: chapters are chapter markers, lessons are segments of the scrubber.',
    mount(root, api) {
      if (!document.head.querySelector('style[data-theme="timeline"]')) {
        const st = document.createElement('style');
        st.setAttribute('data-theme', 'timeline');
        st.textContent = CSS;
        document.head.appendChild(st);
      }
      const timers = [];
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };

      // ---- data
      const items = [];
      api.course.chapters.forEach(ch => ch.lessons.forEach(l => {
        const p = l.status === 'ready' ? api.progress(l.dir) : null;
        const frac = p && p.beats ? Math.max(0, Math.min(1, p.i / p.beats)) : 0;
        items.push({ ch, l, p, frac, steps: l.beats || 13, ready: l.status === 'ready', num: ch.n === 0 ? 'Intro' : ch.n + '.' + l.n });
      }));
      let furthest = -1;
      items.forEach((it, i) => { if (it.frac > 0) furthest = i; });
      let sel = items.findIndex(it => it.ready && it.p && it.p.i > 0 && it.p.i < it.p.beats);
      if (sel < 0) sel = items.findIndex(it => it.ready && !(it.p && it.p.i >= it.p.beats));
      if (sel < 0) sel = 0;

      // ---- build
      root.textContent = '';
      root.appendChild(el('h1', 'name', 'Geometry'));
      const wrap = el('div', 'tlwrap');
      root.appendChild(wrap);
      const bar = el('ul', 'tlbar draw');
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', 'Course timeline');
      wrap.appendChild(bar);
      const card = el('div', 'card');
      card.setAttribute('aria-hidden', 'true');
      wrap.appendChild(card);
      const stage = el('div', 'stage');
      root.appendChild(stage);
      const detail = el('div', 'detail');
      detail.setAttribute('aria-live', 'polite');
      stage.appendChild(detail);

      const segEls = [], rowEls = [];
      let k = 0;
      api.course.chapters.forEach(ch => {
        const sum = ch.lessons.reduce((a, l) => a + (l.beats || 13), 0);
        const li = el('li', 'ch c' + ch.n);
        li.style.flex = sum + ' 1 0';
        const segs = el('ul', 'segs');
        ch.lessons.forEach(l => {
          const idx = k++;
          const it = items[idx];
          const row = el('li', 'row');
          row.style.flex = it.steps + ' 1 0';
          const b = el('button', 'seg' + (it.ready ? '' : ' coming'));
          b.type = 'button';
          b.setAttribute('aria-label', it.num + ' ' + l.title + (it.ready ? '' : ' (being made)'));
          const track = el('span', 'track');
          track.appendChild(el('span', 'bg'));
          if (it.frac > 0) {
            const f = el('span', 'fill');
            f.style.setProperty('--p', it.frac);
            f.style.setProperty('--k', idx);
            track.appendChild(f);
          }
          if (idx === furthest) {
            const ph = el('span', 'ph');
            ph.style.setProperty('--p', it.frac);
            ph.appendChild(el('em', null, 'you are here'));
            track.appendChild(ph);
          }
          b.appendChild(track);
          const lt = el('span', 'lt');
          lt.appendChild(el('span', 'n', ch.n === 0 ? 'Introduction' : 'Lesson ' + it.num));
          const t = el('span', 't', l.title);
          lt.appendChild(t);
          if (idx === furthest) lt.firstChild.appendChild(el('span', 'here', 'you are here'));
          b.appendChild(lt);
          row.appendChild(b);
          segs.appendChild(row);
          segEls.push(b); rowEls.push(row);
          row.dataset.i = idx;
        });
        li.appendChild(segs);
        const chl = el('span', 'chl');
        if (ch.n === 0) chl.appendChild(document.createTextNode('Introduction'));
        else { chl.appendChild(el('b', null, String(ch.n))); chl.appendChild(document.createTextNode(ch.title)); }
        chl.title = ch.n === 0 ? 'Introduction' : 'Chapter ' + ch.n + ': ' + ch.title;
        li.appendChild(chl);
        bar.appendChild(li);
      });
      // chapter span colour for each segment row
      rowEls.forEach((r, i) => { r.classList.toggle('sel', i === sel); });

      // ---- draw-on housekeeping
      const onEnd = (e) => { if (e.target === bar) bar.classList.remove('draw'); };
      bar.addEventListener('animationend', onEnd);

      // ---- layout
      let narrow = false;
      function placeDetail() {
        if (narrow) rowEls[sel].appendChild(detail);
        else stage.appendChild(detail);
      }
      function measure() {
        const n = root.clientWidth <= 600;
        if (n !== narrow) { narrow = n; placeDetail(); hideCard(); }
      }
      narrow = root.clientWidth <= 600;

      // ---- preview card
      let cardT = 0;
      function showCard(i, autoHide) {
        if (narrow) return;
        const it = items[i];
        card.textContent = '';
        card.style.setProperty('--c', getComputedStyle(segEls[i].closest('.ch')).getPropertyValue('--c'));
        if (it.ready && api.thumbs[it.l.dir]) { const im = el('img'); im.src = api.thumbs[it.l.dir]; im.alt = ''; card.appendChild(im); }
        else card.appendChild(el('div', 'frame', 'being made'));
        const cap = el('div', 'cap');
        cap.appendChild(el('b', null, it.num));
        cap.appendChild(el('span', null, it.l.title));
        card.appendChild(cap);
        const wr = wrap.getBoundingClientRect(), sr = segEls[i].getBoundingClientRect();
        const w = card.offsetWidth, h = card.offsetHeight;
        const cx = sr.left - wr.left + sr.width / 2;
        card.style.left = Math.max(0, Math.min(wr.width - w, cx - w / 2)) + 'px';
        card.style.top = Math.max(0, sr.top - wr.top - h - 22) + 'px';
        card.classList.add('on');
        clearTimeout(cardT);
        if (autoHide) cardT = later(hideCard, 2600);
      }
      function hideCard() { clearTimeout(cardT); card.classList.remove('on'); }

      // ---- details
      let fadeT = 0;
      function buildDetail() {
        const it = items[sel], l = it.l, ch = it.ch;
        detail.textContent = '';
        detail.style.setProperty('--c', ({ 0: '#fff', 1: '#5CD0B3', 2: '#F0AC5F', 3: '#8C93F5' })[ch.n]);
        const mode = api.mode();
        let th;
        if (it.ready) {
          th = el('a', 'dthumb');
          th.href = l.dir + '/index.html';
          th.setAttribute('aria-label', 'Open ' + l.title);
          th.tabIndex = -1;
          if (api.thumbs[l.dir]) { const im = el('img'); im.src = api.thumbs[l.dir]; im.alt = ''; th.appendChild(im); }
          th.addEventListener('click', e => { e.preventDefault(); api.open(l.dir); });
        } else {
          th = el('div', 'dthumb frame', 'being made');
        }
        detail.appendChild(th);
        const info = el('div', 'info');
        const dch = el('p', 'dch');
        if (ch.n === 0) dch.appendChild(document.createTextNode('Introduction'));
        else { dch.appendChild(el('b', null, 'Chapter ' + ch.n)); dch.appendChild(document.createTextNode(ch.title)); }
        info.appendChild(dch);
        const h = el('h2', 'dt');
        if (it.ready) {
          const a = el('a', null, l.title); a.href = l.dir + '/index.html';
          a.addEventListener('click', e => { e.preventDefault(); api.open(l.dir); });
          h.appendChild(a);
        } else h.textContent = l.title;
        info.appendChild(h);
        if (l.quote) {
          const q = el('blockquote', 'q', '“' + l.quote.text.replace(/^[“"]|[”"]$/g, '') + '”');
          q.appendChild(el('cite', null, '— ' + l.quote.who));
          info.appendChild(q);
        }
        if (it.ready) {
          const started = it.p && it.p.i > 0 && it.p.i < it.p.beats;
          info.appendChild(el('p', 'stp', started ? 'Step ' + it.p.i + ' of ' + it.p.beats : (it.p && it.p.i >= it.p.beats ? 'Finished · ' + it.p.beats + ' steps' : l.beats + ' steps')));
          const acts = el('div', 'acts');
          const mk = (label, m) => {
            const b = el('button', 'btn' + (mode === m ? ' cur' : ''), label);
            b.type = 'button';
            b.addEventListener('click', () => { api.setMode(m); buildDetail(); api.open(l.dir); });
            return b;
          };
          acts.appendChild(mk('Learn alone', 'learn'));
          acts.appendChild(mk('Teach the class', 'teach'));
          info.appendChild(acts);
          const mrow = el('div', 'mrow');
          const chip = el('button', 'mchip', 'Mode: ' + (mode === 'teach' ? 'teaching the class' : 'learning alone'));
          chip.type = 'button';
          chip.title = 'Switch mode';
          chip.addEventListener('click', () => { api.setMode(mode === 'teach' ? 'learn' : 'teach'); buildDetail(); const c = detail.querySelector('.mchip'); if (c) c.focus({ preventScroll: true }); });
          mrow.appendChild(chip);
          if (mode === 'teach') {
            const g = el('a', 'guide', 'Teacher’s guide');
            g.href = l.dir + '/guide.html';
            g.addEventListener('click', e => { e.preventDefault(); api.guide(l.dir); });
            mrow.appendChild(g);
          }
          info.appendChild(mrow);
        } else {
          info.appendChild(el('p', 'soon', 'Being made — not open yet.'));
        }
        detail.appendChild(info);
      }
      function select(i, opts) {
        opts = opts || {};
        if (i < 0 || i >= items.length) return;
        const changed = i !== sel;
        rowEls[sel].classList.remove('sel');
        segEls[sel].tabIndex = -1;
        sel = i;
        rowEls[sel].classList.add('sel');
        segEls[sel].tabIndex = 0;
        segEls.forEach((b, j) => { if (j === sel) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        if (opts.focus) segEls[sel].focus({ preventScroll: false });
        if (!changed && !opts.force) return;
        clearTimeout(fadeT);
        const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        const swap = () => { buildDetail(); placeDetail(); detail.classList.remove('out'); if (!reduce) { detail.classList.remove('in'); void detail.offsetWidth; detail.classList.add('in'); } };
        if (reduce || opts.instant) swap();
        else { detail.classList.add('out'); detail.classList.remove('in'); fadeT = later(swap, 140); }
      }

      // ---- events
      segEls.forEach((b, i) => {
        b.tabIndex = i === sel ? 0 : -1;
        if (i === sel) b.setAttribute('aria-current', 'true');
        b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showCard(i); });
        b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideCard(); });
        b.addEventListener('click', () => { select(i); showCard(i, true); });
        b.addEventListener('focus', () => { if (b.matches(':focus-visible')) showCard(i, true); });
        b.addEventListener('blur', hideCard);
      });
      bar.addEventListener('keydown', e => {
        const cur = segEls.indexOf(document.activeElement);
        if (cur < 0) return;
        let to = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = Math.min(items.length - 1, cur + 1);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = Math.max(0, cur - 1);
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = items.length - 1;
        else if (e.key === 'Enter') {
          e.preventDefault();
          select(cur);
          api.open(items[cur].l.dir);
          return;
        }
        if (to == null) return;
        e.preventDefault();
        select(to, { focus: true });
        showCard(to, true);
      });

      buildDetail();
      placeDetail();
      const ro = new ResizeObserver(measure);
      ro.observe(root);
      cleanup = [() => ro.disconnect(), () => timers.forEach(clearTimeout)];
    },
    unmount() {
      cleanup.forEach(f => { try { f(); } catch (e) {} });
      cleanup = [];
    },
  };
})();
