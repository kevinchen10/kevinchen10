(() => {
  const CSS = `
.fr-gamefirst{--bg:#0e0e0e;--ink:#fff;--muted:#b9b9b9;--grey:#888;--hair:#8888884d;--blue:#58C4DD;
  font-family:KaTeX_Main,Georgia,serif;color:var(--ink);background:var(--bg);line-height:1.3;
  --wm:700px;--h1:56px;--h2:42px;--ring:56px;--ringgap:38px;--btnw:495px;--btnh:52px;--btnf:19px;--ghf:18px;--ghh:44px;--hdrf:24px;--linkf:18px;--tz:19px;--sech:48px;--secl:20px;--dot:14px}
.fr-gamefirst *{box-sizing:border-box;min-width:0}
.fr-gamefirst a{color:inherit;text-decoration:none}
.fr-gamefirst .fr-hdr{position:sticky;top:0;z-index:4;height:64px;background:var(--bg);border-bottom:1px solid var(--hair);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 20px}
.fr-gamefirst .fr-brand{display:flex;align-items:baseline;gap:12px;white-space:nowrap}
.fr-gamefirst .fr-brand b{font-weight:400;font-size:var(--hdrf)}
.fr-gamefirst .fr-brand span{font-size:15px;color:var(--grey)}
.fr-gamefirst .fr-dots{display:flex;gap:10px}
.fr-gamefirst .fr-dots i{width:var(--dot);height:var(--dot);border-radius:50%;border:1.5px solid var(--grey);opacity:.8}
.fr-gamefirst .fr-nav{display:flex;justify-content:flex-end;gap:6px}
.fr-gamefirst .fr-nav a{font-size:var(--linkf);color:var(--muted);padding:0 12px;min-height:44px;display:flex;align-items:center;border-bottom:2px solid transparent;margin-bottom:-2px}
.fr-gamefirst .fr-nav a:hover,.fr-gamefirst .fr-nav a:focus-visible{color:var(--ink)}
.fr-gamefirst .fr-nav a.fr-nl{color:var(--blue)}
.fr-gamefirst .fr-hero{display:flex;flex-direction:column;align-items:center;text-align:center;padding:20px 16px 0}
.fr-gamefirst .fr-wm{width:min(var(--wm),100%);height:auto;display:block;overflow:visible}
.fr-gamefirst .fr-wm .c{fill:none;stroke:#8888884d;stroke-width:1.3}
.fr-gamefirst .fr-wm text{font-family:KaTeX_Main,Georgia,serif;font-size:205px;fill:none;stroke-linejoin:round;stroke-dasharray:1800;stroke-dashoffset:0}
.fr-gamefirst .fr-wm .o{stroke:var(--blue);stroke-width:7.5}
.fr-gamefirst .fr-wm .i{stroke:var(--bg);stroke-width:3.2}
.fr-gamefirst .fr-rule{width:min(var(--btnw),84%);height:2px;background:var(--grey);margin:18px 0 18px;transform-origin:center}
.fr-gamefirst h1{font-weight:400;font-size:var(--h1);margin:0;line-height:1.1}
.fr-gamefirst .fr-date{font-size:var(--h2);color:var(--grey);margin:6px 0 0;line-height:1.15}
.fr-gamefirst .fr-rings{display:flex;gap:var(--ringgap);margin:26px 0 22px}
.fr-gamefirst .fr-ring{width:var(--ring);height:var(--ring);border-radius:50%;border:2px solid var(--grey);color:var(--grey);display:flex;align-items:center;justify-content:center;font-size:calc(var(--ring) * .5)}
.fr-gamefirst .fr-ring.on{border-width:3px}
.fr-gamefirst .fr-play{width:var(--btnw);max-width:100%;min-height:var(--btnh);display:flex;align-items:center;justify-content:center;border:2px solid var(--ink);background:var(--bg);font-size:var(--btnf);padding:0 16px;border-radius:2px}
.fr-gamefirst .fr-play:hover,.fr-gamefirst .fr-play:focus-visible{background:#1a1a1a}
.fr-gamefirst .fr-ghosts{width:var(--btnw);max-width:100%;display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:8px}
.fr-gamefirst .fr-ghosts a{font-size:var(--ghf);color:var(--muted);min-height:var(--ghh);display:flex;align-items:center;padding:0 10px}
.fr-gamefirst .fr-ghosts a:hover,.fr-gamefirst .fr-ghosts a:focus-visible{color:var(--ink)}
.fr-gamefirst .fr-ghosts a.fr-gl{color:var(--blue)}
.fr-gamefirst .fr-ghosts a.fr-gl span{border-bottom:1px solid var(--blue);padding-bottom:1px}
.fr-gamefirst .fr-teaser{display:block;margin:18px auto 0;padding:14px 20px;max-width:92%;text-align:center;font-size:var(--tz);color:var(--muted);min-height:56px}
.fr-gamefirst .fr-teaser b{font-weight:400;color:var(--blue)}
.fr-gamefirst .fr-teaser u{text-decoration:none;color:var(--ink);border-bottom:1px solid var(--hair)}
.fr-gamefirst .fr-teaser:hover u,.fr-gamefirst .fr-teaser:focus-visible u{border-bottom-color:var(--blue)}
.fr-gamefirst .fr-sec{margin-top:36px;border-top:1px solid var(--hair);scroll-margin-top:64px;padding:44px 20px 60px}
.fr-gamefirst .fr-sech{text-align:center;margin-bottom:26px}
.fr-gamefirst .fr-sech h2{font-weight:400;font-size:var(--sech);margin:0;line-height:1.1}
.fr-gamefirst .fr-sech p{margin:8px 0 0;color:var(--grey);font-size:var(--secl)}
.fr-gamefirst .fr-anim .fr-wm .o,.fr-gamefirst .fr-anim .fr-wm .i{animation:fr-gf-draw 2.4s cubic-bezier(.83,0,.17,1) .1s both}
.fr-gamefirst .fr-anim .fr-wm .c{animation:fr-gf-fade 1.6s cubic-bezier(.65,0,.35,1) .3s both}
.fr-gamefirst .fr-anim .fr-rule{animation:fr-gf-rule 1.1s cubic-bezier(.83,0,.17,1) 1.7s both}
.fr-gamefirst .fr-anim h1,.fr-gamefirst .fr-anim .fr-date{animation:fr-gf-fade .9s cubic-bezier(.65,0,.35,1) 2.2s both}
.fr-gamefirst .fr-anim .fr-ring{animation:fr-gf-pop .6s cubic-bezier(.65,0,.35,1) calc(2.5s + var(--k) * .15s) both}
.fr-gamefirst .fr-anim .fr-play{animation:fr-gf-fade .9s cubic-bezier(.65,0,.35,1) 3.5s both}
.fr-gamefirst .fr-anim .fr-ghosts,.fr-gamefirst .fr-anim .fr-teaser{animation:fr-gf-fade .9s cubic-bezier(.65,0,.35,1) 3.8s both}
@keyframes fr-gf-draw{from{stroke-dashoffset:1800}}
@keyframes fr-gf-fade{from{opacity:0}}
@keyframes fr-gf-rule{from{transform:scaleX(0)}}
@keyframes fr-gf-pop{from{opacity:0;transform:scale(.6)}}
@media (prefers-reduced-motion:reduce){.fr-gamefirst .fr-anim *{animation:none!important}}
@container home (max-width:600px){
 .fr-gamefirst{--wm:100%;--h1:30px;--h2:21px;--ring:46px;--ringgap:8px;--btnw:100%;--btnh:60px;--btnf:21px;--ghf:17px;--ghh:44px;--hdrf:22px;--linkf:16px;--tz:17px;--sech:36px;--secl:17px;--dot:11px}
 .fr-gamefirst .fr-hdr{padding:0 12px;display:flex;justify-content:space-between;gap:8px}
 .fr-gamefirst .fr-brand{gap:6px}.fr-gamefirst .fr-brand span{font-size:12px}
 .fr-gamefirst .fr-dots{gap:4px}
 .fr-gamefirst .fr-nav{gap:0}.fr-gamefirst .fr-nav a{padding:0 7px}
 .fr-gamefirst .fr-hero{padding:34px 16px 0}
 .fr-gamefirst .fr-rule{width:94%;margin:12px 0 18px}
 .fr-gamefirst .fr-rings{margin:26px 0 22px}
 .fr-gamefirst .fr-ghosts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
 .fr-gamefirst .fr-ghosts a{justify-content:center;background:#141414;border:1px solid var(--hair);border-bottom-width:3px;border-radius:4px;padding:0 8px;min-height:48px}
 .fr-gamefirst .fr-ghosts a.fr-gl{order:3;grid-column:1/-1;border-color:#58C4DD66}
 .fr-gamefirst .fr-ghosts a.fr-gl span{border-bottom:0;padding:0}
 .fr-gamefirst .fr-teaser{margin-top:10px;padding:12px 10px}
 .fr-gamefirst .fr-sec{padding:36px 14px 48px;margin-top:20px}
}
@container home (min-width:1400px){
 .fr-gamefirst{--wm:1000px;--h1:84px;--h2:58px;--ring:84px;--ringgap:56px;--btnw:760px;--btnh:80px;--btnf:30px;--ghf:28px;--ghh:64px;--hdrf:30px;--linkf:28px;--tz:28px;--sech:68px;--secl:28px;--dot:20px}
 .fr-gamefirst .fr-hdr{padding:0 36px}
 .fr-gamefirst .fr-brand span{font-size:22px}
 .fr-gamefirst .fr-nav a{min-height:56px;padding:0 20px}
 .fr-gamefirst .fr-hero{padding-top:40px}
 .fr-gamefirst .fr-rule{margin:30px 0 30px}
 .fr-gamefirst .fr-rings{margin:48px 0 40px}
 .fr-gamefirst .fr-teaser{min-height:72px;margin-top:24px}
 .fr-gamefirst .fr-sec{padding-top:64px}
}`;

  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, text, parent) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };

  let styleEl = null;
  window.FRONTS = window.FRONTS || {};
  window.FRONTS['gamefirst'] = {
    name: 'Game first',
    blurb: 'The game’s own start screen stays the front door; Learn joins it as a third button, a one-line teaser, and a section below.',
    mount(root, api) {
      if (!document.querySelector('style[data-front="gamefirst"]')) {
        styleEl = document.createElement('style');
        styleEl.setAttribute('data-front', 'gamefirst');
        styleEl.textContent = CSS;
        document.head.appendChild(styleEl);
      }
      const g = api.game;
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      root.classList.add('fr-anim');
      if (reduce) root.classList.remove('fr-anim');
      const link = (parent, cls, text, href, fn) => {
        const a = el('a', cls, text, parent);
        a.href = href;
        a.addEventListener('click', e => { e.preventDefault(); fn(); });
        return a;
      };

      // Header
      const hdr = el('header', 'fr-hdr', null, root);
      const brand = el('a', 'fr-brand', null, hdr);
      brand.href = '#';
      brand.addEventListener('click', e => { e.preventDefault(); root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
      el('b', null, 'QuantL', brand);
      el('span', null, 'No. ' + g.no, brand);
      const dots = el('div', 'fr-dots', null, hdr);
      dots.setAttribute('aria-hidden', 'true');
      g.rounds.forEach(r => { const d = el('i', null, null, dots); if (r) { d.style.borderColor = r.color; d.style.background = r.color; d.style.opacity = 1; } });
      const nav = el('nav', 'fr-nav', null, hdr);
      nav.setAttribute('aria-label', 'Sections');
      link(nav, '', 'Play', g.url, () => api.playGame());
      let learnSec;
      const toLearn = () => learnSec && learnSec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      link(nav, 'fr-nl', 'Learn', '#learn', toLearn);

      // Hero
      const hero = el('section', 'fr-hero', null, root);
      const svg = document.createElementNS(SVGNS, 'svg');
      svg.setAttribute('class', 'fr-wm');
      svg.setAttribute('viewBox', '0 40 720 210');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'QuantL');
      [[250, 140, 130], [350, 118, 120], [235, 175, 95]].forEach(([x, y, r]) => {
        const c = document.createElementNS(SVGNS, 'circle');
        c.setAttribute('class', 'c'); c.setAttribute('cx', x + 90); c.setAttribute('cy', y + 40); c.setAttribute('r', r);
        svg.appendChild(c);
      });
      ['o', 'i'].forEach(k => {
        const t = document.createElementNS(SVGNS, 'text');
        t.setAttribute('class', k); t.setAttribute('x', 360); t.setAttribute('y', 170); t.setAttribute('text-anchor', 'middle');
        t.textContent = 'QuantL';
        svg.appendChild(t);
      });
      hero.appendChild(svg);
      el('div', 'fr-rule', null, hero);
      el('h1', null, 'The Daily Math Game', hero);
      el('p', 'fr-date', 'No. ' + g.no + ' · ' + g.dateLabel, hero);
      const rings = el('div', 'fr-rings', null, hero);
      g.rounds.forEach((r, i) => {
        const d = el('div', 'fr-ring' + (r ? ' on' : ''), String(i + 1), rings);
        d.style.setProperty('--k', i);
        if (r) { d.style.borderColor = r.color; d.style.color = r.color; d.title = r.word + ' · ' + r.score; }
      });
      const done = g.rounds.filter(Boolean).length;
      const label = g.status === 'done' ? 'See today’s results' : g.status === 'partial' ? 'Continue · ' + done + ' of 6 played' : 'Play today’s game';
      link(hero, 'fr-play', label, g.url, () => api.playGame());
      const gh = el('div', 'fr-ghosts', null, hero);
      link(gh, '', 'Monthly Teasers', g.teasersUrl, () => api.playGame('teasers'));
      const gl = link(gh, 'fr-gl', null, '#learn', toLearn);
      el('span', null, 'Learn', gl);
      link(gh, '', 'More', g.moreUrl, () => api.playGame('more'));

      // Teaser: the lesson to continue
      const ready = [];
      api.course.chapters.forEach(c => c.lessons.forEach(l => { if (l.status === 'ready') ready.push({ c, l, p: api.progress(l.dir) }); }));
      let pick = null;
      for (const x of ready) if (x.p && x.p.i < x.p.beats) pick = x;
      const isNew = !pick;
      if (!pick) pick = ready.find(x => !x.p) || ready[0];
      if (pick) {
        const a = el('a', 'fr-teaser', null, hero);
        a.href = pick.l.dir + '/index.html';
        a.addEventListener('click', e => { e.preventDefault(); api.open(pick.l.dir); });
        const chap = pick.c.n === 0 ? 'Introduction' : 'chapter ' + pick.c.n;
        el('b', null, 'Learn: ', a);
        a.appendChild(document.createTextNode('Geometry, ' + chap + ' · ' + (isNew ? 'Start ' : 'Continue ')));
        el('u', null, pick.l.title, a);
        a.appendChild(document.createTextNode((pick.p && !isNew ? ', step ' + pick.p.i + ' of ' + pick.p.beats : '') + ' →'));
      }

      // Learn section
      learnSec = el('section', 'fr-sec', null, root);
      learnSec.id = 'learn';
      const sh = el('div', 'fr-sech', null, learnSec);
      el('h2', null, 'Learn', sh);
      const nch = api.course.chapters.filter(c => c.n >= 1).length;
      el('p', null, 'Geometry · ' + nch + ' chapters', sh);
      const host = el('div', null, null, learnSec);
      api.mountLearn(host);

      // Sticky header sits below the playground's own bar when the page itself scrolls.
      const fix = () => {
        const bar = document.querySelector('.bar');
        let p = root.parentElement, own = false;
        while (p && p !== document.body) { const o = getComputedStyle(p).overflowY; if (o === 'auto' || o === 'scroll') { own = true; break; } p = p.parentElement; }
        const top = !own && bar ? bar.getBoundingClientRect().height : 0;
        hdr.style.top = top + 'px';
        learnSec.style.scrollMarginTop = (64 + top) + 'px';
      };
      fix();
      this._fix = fix;
      window.addEventListener('resize', fix);
    },
    unmount() {
      if (this._fix) window.removeEventListener('resize', this._fix);
      this._fix = null;
    },
  };
})();
