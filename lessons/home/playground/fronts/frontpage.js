(() => {
  const E = 'cubic-bezier(.65,0,.35,1)', Q = 'cubic-bezier(.83,0,.17,1)';
  const CSS = `
.fr-frontpage{--u:1px;--blue:#58C4DD;--muted:#b9b9b9;--grey:#888;--hair:#8888884d;background:#0e0e0e;color:#fff;font:calc(17*var(--u))/1.45 KaTeX_Main,Georgia,serif;min-height:100%}
.fr-frontpage *{box-sizing:border-box;min-width:0}
.fr-frontpage a{color:inherit;text-decoration:none}
.fr-frontpage :focus-visible{outline:2px solid var(--blue);outline-offset:3px}
.fr-frontpage .hd{position:sticky;top:0;z-index:4;height:calc(64*var(--u));display:flex;align-items:center;gap:calc(22*var(--u));padding:0 calc(20*var(--u));background:#0e0e0e;border-bottom:1px solid var(--hair)}
.fr-frontpage .brand{font-size:calc(24*var(--u));margin-right:auto}
.fr-frontpage .hd .nav{color:var(--muted);font-size:calc(18*var(--u));padding:calc(10*var(--u)) calc(6*var(--u));min-height:calc(44*var(--u));display:inline-flex;align-items:center}
.fr-frontpage .hd .nav:hover{color:#fff}
.fr-frontpage .wrap{max-width:calc(1100*var(--u));margin:0 auto;padding:calc(26*var(--u)) calc(24*var(--u)) calc(56*var(--u))}
.fr-frontpage .rule{height:1px;background:#8888889e;transform-origin:left;animation:fr-fp-rule 1.1s ${Q} both}
.fr-frontpage .mast{padding:calc(6*var(--u)) 0}
.fr-frontpage .mark{display:block;width:min(100%,calc(640*var(--u)));height:auto;margin:0 auto}
.fr-frontpage .mark .ring{fill:none;stroke:#8888884d;stroke-width:1.2}
.fr-frontpage .mark .o1{stroke:#58C4DD;stroke-width:5.5;fill:none;stroke-linejoin:round}
.fr-frontpage .mark .o2{stroke:#0e0e0e;stroke-width:2.6;fill:none;stroke-linejoin:round}
.fr-frontpage .mark text{font-family:KaTeX_Main,Georgia,serif;font-size:170px}
.fr-frontpage .mark .o1,.fr-frontpage .mark .o2{stroke-dasharray:3200;animation:fr-fp-draw 2.4s ${Q} .2s both}
.fr-frontpage .dateline{margin:0;padding:calc(10*var(--u)) 0;text-align:center;color:var(--grey);font-size:calc(19*var(--u));letter-spacing:.02em}
.fr-frontpage .cols{display:grid;grid-template-columns:1fr 1px 1fr;gap:0 calc(40*var(--u));padding:calc(34*var(--u)) 0 calc(36*var(--u))}
.fr-frontpage .vr{background:var(--hair);transform-origin:top;animation:fr-fp-vr 1s ${Q} .5s both}
.fr-frontpage .col{display:flex;flex-direction:column;animation:fr-fp-up .8s ${E} both}
.fr-frontpage .play{animation-delay:.9s}.fr-frontpage .learn{animation-delay:1.15s}
.fr-frontpage .kick{color:var(--grey);font-size:calc(16*var(--u));letter-spacing:.14em;text-transform:uppercase;margin:0 0 calc(6*var(--u))}
.fr-frontpage h1,.fr-frontpage h2{font-weight:400;margin:0;line-height:1.12}
.fr-frontpage .ph{font-size:calc(38*var(--u))}
.fr-frontpage .rings{display:flex;flex-wrap:wrap;gap:calc(14*var(--u));margin:calc(24*var(--u)) 0 calc(12*var(--u))}
.fr-frontpage .rg{width:calc(62*var(--u));height:calc(62*var(--u));border-radius:50%;border:2px solid var(--grey);color:var(--grey);display:grid;place-items:center;font-size:calc(24*var(--u));animation:fr-fp-pop .55s ${Q} both;animation-delay:calc(1.1s + var(--k)*.12s);cursor:default}
.fr-frontpage .status{color:var(--muted);margin:0 0 calc(22*var(--u));font-size:calc(18*var(--u))}
.fr-frontpage .btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:calc(52*var(--u));padding:calc(10*var(--u)) calc(16*var(--u));font:inherit;font-size:calc(20*var(--u));color:#fff;background:#0e0e0e;border:2px solid #fff;border-radius:2px;cursor:pointer;text-align:center}
.fr-frontpage .btn:hover{background:#1c1c1c}
.fr-frontpage .ghosts{display:grid;grid-template-columns:1fr 1fr;gap:calc(12*var(--u));margin-top:calc(12*var(--u))}
.fr-frontpage .ghost{display:flex;align-items:center;justify-content:center;min-height:calc(46*var(--u));font:inherit;font-size:calc(17*var(--u));color:var(--muted);background:#161616;border:1px solid var(--hair);border-bottom:2px solid #000;border-radius:2px;cursor:pointer}
.fr-frontpage .ghost:hover{color:#fff;background:#1f1f1f}
.fr-frontpage .key{margin-top:calc(30*var(--u));padding-top:calc(16*var(--u));border-top:1px solid var(--hair)}
.fr-frontpage .key h3{margin:0 0 calc(8*var(--u));font-size:calc(16*var(--u));font-weight:400;color:var(--grey);letter-spacing:.06em}
.fr-frontpage .krow{display:grid;grid-template-columns:calc(18*var(--u)) 1fr auto auto;align-items:center;gap:calc(12*var(--u));padding:calc(5*var(--u)) 0;font-size:calc(17*var(--u))}
.fr-frontpage .krow i{width:calc(16*var(--u));height:calc(16*var(--u));border-radius:50%;border:2px solid;display:block}
.fr-frontpage .krow .rng{color:var(--grey);font-size:calc(15*var(--u))}
.fr-frontpage .krow .mine{display:inline-flex;gap:4px;min-width:calc(40*var(--u));justify-content:flex-end;font-size:calc(14*var(--u))}
.fr-frontpage .thumb{display:block;border:1px solid var(--hair);margin-top:calc(14*var(--u));background:#000;aspect-ratio:5/2;overflow:hidden}
.fr-frontpage .thumb img{display:block;width:100%;height:100%;object-fit:cover}
.fr-frontpage .meta{color:var(--grey);font-size:calc(16*var(--u));margin:calc(14*var(--u)) 0 calc(2*var(--u))}
.fr-frontpage .ltitle{font-size:calc(26*var(--u));line-height:1.2;margin:0}
.fr-frontpage .quote{margin:calc(10*var(--u)) 0 0;font-style:italic;color:var(--muted);font-size:calc(17*var(--u));line-height:1.45}
.fr-frontpage .quote cite{display:block;font-style:normal;color:var(--grey);font-size:calc(15*var(--u));margin-top:calc(4*var(--u))}
.fr-frontpage .prog{height:2px;background:#8888884d;margin-top:calc(16*var(--u));position:relative}
.fr-frontpage .prog i{position:absolute;inset:0 auto 0 0;background:var(--blue);transform-origin:left;animation:fr-fp-rule 1.2s ${Q} 1.5s both}
.fr-frontpage .step{color:var(--grey);font-size:calc(15*var(--u));margin:calc(6*var(--u)) 0 calc(14*var(--u))}
.fr-frontpage .lfoot{margin:auto 0 0;padding-top:calc(16*var(--u));display:flex;justify-content:space-between;align-items:center;gap:12px;color:var(--grey);font-size:calc(16*var(--u))}
.fr-frontpage .lfoot a{color:var(--blue);min-height:calc(44*var(--u));display:inline-flex;align-items:center;white-space:nowrap}
.fr-frontpage .lfoot a:hover{text-decoration:underline}
.fr-frontpage .sec{padding-top:calc(30*var(--u))}
.fr-frontpage .sech{font-size:calc(34*var(--u));font-weight:400;margin:calc(26*var(--u)) 0 calc(18*var(--u));text-align:center}
.fr-frontpage .lhost{margin:0 calc(-24*var(--u))}
@keyframes fr-fp-rule{from{transform:scaleX(0)}}
@keyframes fr-fp-vr{from{transform:scaleY(0)}}
@keyframes fr-fp-draw{from{stroke-dashoffset:3200}to{stroke-dashoffset:0}}
@keyframes fr-fp-up{from{opacity:0;transform:translateY(14px)}}
@keyframes fr-fp-pop{from{opacity:0;transform:scale(.3)}}
@container home (max-width:600px){
 .fr-frontpage .hd{padding:0 16px;gap:14px}
 .fr-frontpage .brand{font-size:22px}
 .fr-frontpage .wrap{padding:16px 16px 40px}
 .fr-frontpage .cols{grid-template-columns:1fr;gap:26px 0;padding:24px 0 28px}
 .fr-frontpage .vr{height:1px;transform-origin:left;animation-name:fr-fp-rule}
 .fr-frontpage .ph{font-size:32px}
 .fr-frontpage .rings{gap:8px;justify-content:space-between;flex-wrap:nowrap;margin-top:18px}
 .fr-frontpage .rg{width:calc((100% - 40px)/6);height:auto;aspect-ratio:1;font-size:19px}
 .fr-frontpage .lesson{display:grid;grid-template-columns:128px 1fr;gap:0 16px;align-items:start}
 .fr-frontpage .lesson .thumb{grid-row:1/3;margin:6px 0 0;aspect-ratio:1/1}
 .fr-frontpage .lesson .meta{margin:4px 0 2px}
 .fr-frontpage .lesson .ltitle{font-size:22px}
 .fr-frontpage .lesson .rest{grid-column:1/-1}
 .fr-frontpage .lhost{margin:0 -16px}
 .fr-frontpage .key{display:none}
 .fr-frontpage .lfoot{flex-wrap:wrap}
}
@container home (min-width:1400px){
 .fr-frontpage{--u:1.45px}
 .fr-frontpage .wrap{max-width:calc(1260*var(--u))}
 .fr-frontpage .thumb{aspect-ratio:3/1}
 .fr-frontpage .lhost{margin:0 calc(-24*var(--u))}
}
@media (prefers-reduced-motion:reduce){
 .fr-frontpage *{animation:none!important;transition:none!important}
}`;

  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };

  function scroller(node) {
    for (let p = node.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p;
    }
    return null;
  }

  window.FRONTS = window.FRONTS || {};
  window.FRONTS.frontpage = {
    name: 'Front page',
    blurb: 'A daily is a newspaper: QuantL as a front page, masthead on top, Play and Learn as two lead stories.',
    mount(root, api) {
      if (!document.querySelector('style[data-front="frontpage"]')) {
        const s = document.createElement('style'); s.setAttribute('data-front', 'frontpage'); s.textContent = CSS; document.head.appendChild(s);
      }
      const g = api.game;
      let learnSec;
      const scrollToLearn = (e) => {
        e.preventDefault();
        const sc = scroller(root);
        const rect = learnSec.getBoundingClientRect();
        const k = root.offsetWidth ? root.getBoundingClientRect().width / root.offsetWidth : 1;
        const topLine = sc ? sc.getBoundingClientRect().top : 0;
        const delta = (rect.top - topLine) / (k || 1) - 68;
        if (sc) sc.scrollBy({ top: delta, behavior: 'smooth' }); else window.scrollBy({ top: rect.top - 68, behavior: 'smooth' });
      };

      // header
      const hd = el('header', 'hd', null, root);
      const brand = el('a', 'brand', 'QuantL', hd); brand.href = '#';
      brand.addEventListener('click', (e) => { e.preventDefault(); const sc = scroller(root); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); else window.scrollTo({ top: 0, behavior: 'smooth' }); });
      const playLink = el('a', 'nav', 'Play', hd); playLink.href = g.url;
      playLink.addEventListener('click', (e) => { e.preventDefault(); const sc = scroller(root); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); else window.scrollTo({ top: 0, behavior: 'smooth' }); });
      const learnLink = el('a', 'nav', 'Learn', hd); learnLink.href = '#learn';
      learnLink.addEventListener('click', scrollToLearn);

      const wrap = el('div', 'wrap', null, root);

      // masthead
      el('div', 'rule', null, wrap);
      const mast = el('div', 'mast', null, wrap);
      const svg = document.createElementNS(SVGNS, 'svg');
      svg.setAttribute('class', 'mark'); svg.setAttribute('viewBox', '0 0 700 250'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'QuantL');
      const mk = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); (parent || svg).appendChild(n); return n; };
      mk('circle', { class: 'ring', cx: 250, cy: 150, r: 100 });
      mk('circle', { class: 'ring', cx: 400, cy: 105, r: 98 });
      mk('circle', { class: 'ring', cx: 560, cy: 160, r: 62 });
      for (const c of ['o1', 'o2']) { const t = mk('text', { class: c, x: 350, y: 168, 'text-anchor': 'middle' }); t.textContent = 'QuantL'; }
      mast.appendChild(svg);
      el('div', 'rule', null, wrap);
      el('p', 'dateline', `${g.dateLabel} · No. ${g.no}`, wrap);

      // columns
      const cols = el('div', 'cols', null, wrap);
      const play = el('section', 'col play', null, cols);
      el('div', 'vr', null, cols);
      const learn = el('section', 'col learn', null, cols);
      play.setAttribute('aria-label', 'Play'); learn.setAttribute('aria-label', 'Learn');

      // Play
      el('p', 'kick', 'Play', play);
      el('h1', 'ph', 'The Daily Math Game', play);
      const rings = el('div', 'rings', null, play);
      g.rounds.forEach((r, i) => {
        const d = el('span', 'rg', String(i + 1), rings);
        d.style.setProperty('--k', i);
        d.tabIndex = 0;
        if (r) { d.style.borderColor = r.color; d.style.color = r.color; d.title = r.word; d.setAttribute('aria-label', `Round ${i + 1}: ${r.word}`); }
        else d.setAttribute('aria-label', `Round ${i + 1}: not played`);
      });
      const n = g.rounds.filter(Boolean).length;
      el('p', 'status', g.status === 'done' ? 'All 6 played' : `${n} of 6 played`, play);
      const pf = el('div', 'pfoot', null, play);
      const label = g.status === 'new' ? 'Play today’s game' : g.status === 'partial' ? `Continue · ${n} of 6 played` : 'See today’s results';
      const go = (a, which) => a.addEventListener('click', (e) => { e.preventDefault(); api.playGame(which); });
      const start = el('a', 'btn', label, pf); start.href = g.url; go(start);
      const gh = el('div', 'ghosts', null, pf);
      const t = el('a', 'ghost', 'Monthly Teasers', gh); t.href = g.teasersUrl; go(t, 'teasers');
      const m = el('a', 'ghost', 'More', gh); m.href = g.moreUrl; go(m, 'more');

      const key = el('div', 'key', null, play);
      el('h3', null, 'How rounds are scored', key);
      [['Bullseye', '95\u2013100', '#58C4DD', 95], ['A hair off', '85\u201394', '#83C167', 85], ['Close', '70\u201384', '#FFFF00', 70], ['In the area', '26\u201369', '#5CD0B3', 26], ['Way off', '0\u201325', '#888888', 0]].forEach(([w, r, c, lo], bi, arr) => {
        const row = el('div', 'krow', null, key);
        el('i', null, null, row).style.borderColor = c;
        el('span', null, w, row);
        const hi = bi ? arr[bi - 1][3] : 101;
        const mine = el('span', 'mine', null, row);
        g.rounds.forEach((rd, i) => { if (rd && rd.score >= lo && rd.score < hi) { const b = el('span', null, String(i + 1), mine); b.style.color = c; b.title = `Round ${i + 1}`; } });
        el('span', 'rng', r, row);
      });

      // Learn
      el('p', 'kick', 'Learn', learn);
      el('h2', 'ph', 'Geometry', learn);
      const lessons = [];
      (api.course.chapters || []).forEach(c => c.lessons.forEach(l => { if (l.status === 'ready') lessons.push({ c, l, p: api.progress(l.dir) }); }));
      const cur = lessons.find(x => x.p && x.p.i > 0 && x.p.i < x.p.beats) || lessons.find(x => !x.p || x.p.i === 0) || lessons[0];
      if (cur) {
        const { c, l, p } = cur;
        const box = el('div', 'lesson', null, learn);
        const a = el('a', 'thumb', null, box); a.href = l.dir + '/index.html';
        const th = api.thumbs && api.thumbs[l.dir];
        if (th) { const im = el('img', null, null, a); im.src = th; im.alt = ''; }
        const head = el('div', 'head', null, box);
        el('p', 'meta', c.n === 0 ? 'Introduction' : `Chapter ${c.n} · Lesson ${l.n}`, head);
        el('h3', 'ltitle', l.title, head).style.fontWeight = '400';
        const rest = el('div', 'rest', null, box);
        if (l.quote && l.quote.text) {
          const bq = el('blockquote', 'quote', '“' + l.quote.text + '”', rest);
          el('cite', null, l.quote.who, bq);
        }
        const i = p ? p.i : 0, nb = p ? p.beats : l.beats;
        const pr = el('div', 'prog', null, rest);
        const bar = el('i', null, null, pr); bar.style.width = (nb ? Math.round(100 * i / nb) : 0) + '%';
        el('p', 'step', `step ${i} of ${nb}`, rest);
        const cont = el('a', 'btn', i > 0 ? 'Continue' : 'Start the lesson', rest); cont.href = l.dir + '/index.html';
        cont.addEventListener('click', (e) => { e.preventDefault(); api.open(l.dir); });
        a.addEventListener('click', (e) => { e.preventDefault(); api.open(l.dir); });
      }
      const done = lessons.filter(x => x.p && x.p.i >= x.p.beats).length;
      const lf = el('div', 'lfoot', null, learn);
      el('span', null, `${done} of ${lessons.length} lessons finished`, lf);
      const all = el('a', null, 'All lessons →', lf); all.href = '#learn'; all.addEventListener('click', scrollToLearn);

      // Learn section
      learnSec = el('section', 'sec', null, wrap); learnSec.id = 'learn';
      el('div', 'rule', null, learnSec);
      el('h2', 'sech', 'Learn', learnSec);
      const host = el('div', 'lhost', null, learnSec);
      api.mountLearn(host);
    },
    unmount() {},
  };
})();
