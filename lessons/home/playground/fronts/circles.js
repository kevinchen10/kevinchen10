(() => {
  const CSS = `
/* VOICE a calm first proposition, drawn before your eyes
   IDEA Euclid's first construction: two equal circles, each through the other's centre, are Play and Learn
   PICTURE the outlined wordmark, then two big circles drawing on, side by side (stacked on a phone)
   COLOUR ground #0e0e0e, white ink, Play circle white, Learn circle blue #58C4DD
   TYPE KaTeX Main throughout; sizes scale with the circle radius via --u
   LAYOUT the circles are sized from the container; content sits in each circle's own crescent */
.fr-circles{--bg:#0e0e0e;--ink:#fff;--mut:#b9b9b9;--grey:#888;--hair:#8888884d;--blue:#58C4DD;--ez:cubic-bezier(.65,0,.35,1);--qz:cubic-bezier(.83,0,.17,1);
  background:var(--bg);color:var(--ink);font-family:KaTeX_Main,Georgia,serif;font-size:17px;line-height:1.3;min-height:100%;overflow-x:clip}
.fr-circles *{box-sizing:border-box;min-width:0}
.fr-circles a{color:inherit;text-decoration:none}
.fr-circles .fr-hd{position:sticky;top:0;z-index:4;height:64px;display:flex;align-items:center;gap:20px;padding:0 max(3vw,16px);background:var(--bg);border-bottom:1px solid var(--hair)}
.fr-circles .fr-brand{font-size:24px;margin-right:auto;min-height:44px;display:flex;align-items:center}
.fr-circles .fr-hd nav{display:flex;gap:6px}
.fr-circles .fr-hd nav a{font-size:18px;color:var(--mut);min-height:44px;padding:0 12px;display:flex;align-items:center;border-radius:6px;transition:color .3s var(--ez)}
.fr-circles .fr-hd nav a:hover,.fr-circles .fr-hd nav a:focus-visible{color:var(--ink)}
.fr-circles a:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
.fr-circles .fr-top{display:flex;flex-direction:column;align-items:center;padding:16px 12px 30px;scroll-margin-top:64px}
.fr-circles .fr-wm{display:block;height:auto;overflow:visible;margin:0 auto 10px}
.fr-circles .fr-wm text{font-family:KaTeX_Main,Georgia,serif;font-size:100px;fill:none;stroke-linejoin:round;stroke-linecap:round}
.fr-circles .fr-wm .o1{stroke:var(--blue);stroke-width:5.5}
.fr-circles .fr-wm .o2{stroke:var(--bg);stroke-width:2.6}
.fr-circles .fr-wm .k{fill:none;stroke:var(--hair);stroke-width:1.2}
.fr-circles .fr-fig{position:relative;flex:none}
.fr-circles .fr-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.fr-circles .fr-svg .ring{fill:none;stroke-linecap:round}
.fr-circles .fr-svg .ring.p{stroke:#e6e6e6}
.fr-circles .fr-svg .ring.l{stroke:var(--blue)}
.fr-circles .fr-svg .tri{fill:none;stroke:var(--hair);stroke-width:1}
.fr-circles .fr-svg .apex{fill:none;stroke:var(--grey);stroke-width:1.2;opacity:.7}
.fr-circles .fr-svg .dp{fill:#e6e6e6}
.fr-circles .fr-svg .dl{fill:var(--blue)}
.fr-circles .fr-box{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:calc(var(--u)*9px)}
.fr-circles .fr-box>*{max-width:100%}
.fr-circles .fr-kick{font-size:calc(var(--u)*13px);letter-spacing:.18em;text-transform:uppercase;color:var(--grey)}
.fr-circles .fr-l .fr-kick{color:var(--blue)}
.fr-circles .fr-h{margin:0;font-weight:400;font-size:calc(var(--u)*21px);line-height:1.12;text-wrap:balance}
.fr-circles .fr-sub{margin:0;color:var(--grey);font-size:calc(var(--u)*14.5px);line-height:1.25;text-wrap:balance}
.fr-circles .fr-rings{display:flex;gap:calc(var(--u)*5px);justify-content:center;margin:calc(var(--u)*2px) 0}
.fr-circles .fr-rg{width:calc(var(--u)*26px);height:calc(var(--u)*26px);flex:none;border-radius:50%;border:calc(var(--u)*2px) solid var(--grey);display:grid;place-items:center;font-size:calc(var(--u)*14px);color:var(--mut);line-height:1}
.fr-circles .fr-btn{display:flex;align-items:center;justify-content:center;text-align:center;width:100%;min-height:max(44px,calc(var(--u)*52px));padding:calc(var(--u)*6px) calc(var(--u)*10px);border:2px solid #fff;border-radius:3px;background:var(--bg);color:#fff;font-size:calc(var(--u)*15.5px);line-height:1.15;transition:background .3s var(--ez),color .3s var(--ez)}
.fr-circles .fr-l .fr-btn{border-color:var(--blue);color:var(--blue)}
.fr-circles .fr-btn:hover,.fr-circles .fr-btn:focus-visible{background:#fff;color:#000}
.fr-circles .fr-l .fr-btn:hover,.fr-circles .fr-l .fr-btn:focus-visible{background:var(--blue);color:#000}
.fr-circles .fr-links{display:flex;gap:calc(var(--u)*10px);justify-content:center;flex-wrap:nowrap}
.fr-circles .fr-all{color:var(--grey);font-size:calc(var(--u)*14.5px);padding:0 calc(var(--u)*6px);white-space:nowrap}
.fr-circles .fr-links a{color:var(--mut);font-size:calc(var(--u)*13.5px);min-height:max(40px,calc(var(--u)*46px));padding:0 calc(var(--u)*5px);display:flex;align-items:center;white-space:nowrap;border-bottom:1px solid transparent;transition:color .3s var(--ez)}
.fr-circles .fr-links a:hover,.fr-circles .fr-links a:focus-visible{color:#fff}
.fr-circles .fr-l .fr-links a{color:var(--grey)}
.fr-circles .fr-l .fr-links a:hover,.fr-circles .fr-l .fr-links a:focus-visible{color:var(--blue)}
.fr-circles .fr-step{margin:0;color:var(--mut);font-size:calc(var(--u)*14.5px);font-style:italic}
.fr-circles .fr-narrow .fr-box{gap:calc(var(--u)*5px)}
.fr-circles .fr-narrow .fr-kick{display:none}
.fr-circles .fr-narrow .fr-links a{padding:0 calc(var(--u)*12px);min-width:44px;justify-content:center}
.fr-circles .fr-narrow .fr-h{font-size:calc(var(--u)*20px)}
.fr-circles .fr-narrow .fr-rings{margin:calc(var(--u)*1px) 0}
.fr-circles .fr-narrow .fr-links a{min-height:max(40px,calc(var(--u)*46px))}
.fr-circles .fr-narrow .fr-row{display:flex;gap:calc(var(--u)*6px);align-items:center;width:100%}
.fr-circles .fr-narrow .fr-row .fr-btn{flex:1 1 auto;width:auto}
.fr-circles .fr-narrow .fr-row a.fr-all{flex:none}
.fr-circles .fr-learn{padding:24px max(3vw,16px) 8px;scroll-margin-top:64px;border-top:1px solid var(--hair)}
.fr-circles .fr-learn h2{margin:0 0 6px;font-weight:400;font-size:clamp(34px,4.2cqi,56px);color:var(--blue);letter-spacing:.01em}
.fr-circles .fr-mount{margin:0 -6px}
/* motion: all of it is a backwards-filled animation, so the resting state is the finished drawing */
@keyframes fr-wm{from{stroke-dasharray:3400;stroke-dashoffset:3400}to{stroke-dasharray:3400;stroke-dashoffset:0}}
@keyframes fr-ring{from{stroke-dasharray:1;stroke-dashoffset:1}to{stroke-dasharray:1;stroke-dashoffset:0}}
@keyframes fr-fade{from{opacity:0}to{opacity:1}}
@keyframes fr-in{from{opacity:0;transform:translateY(calc(var(--u)*12px))}to{opacity:1;transform:none}}
.fr-circles .fr-wm .o1,.fr-circles .fr-wm .o2{animation:fr-wm 1.7s var(--qz) backwards}
.fr-circles .fr-wm .k{animation:fr-fade 1.2s var(--ez) backwards}
.fr-circles .fr-svg .ring{transform:rotate(-90deg);transform-origin:center;transform-box:fill-box}
.fr-circles .fr-svg .ring.p{animation:fr-ring 1.5s var(--qz) 1.3s backwards}
.fr-circles .fr-svg .ring.l{animation:fr-ring 1.5s var(--qz) 2.4s backwards}
.fr-circles .fr-svg .tri,.fr-circles .fr-svg .apex,.fr-circles .fr-svg .dp,.fr-circles .fr-svg .dl{animation:fr-fade 1s var(--ez) 3.7s backwards}
.fr-circles .fr-p>*{animation:fr-in .9s var(--qz) calc(3.4s + var(--i)*.11s) backwards}
.fr-circles .fr-l>*{animation:fr-in .9s var(--qz) calc(3.9s + var(--i)*.11s) backwards}
@media (prefers-reduced-motion: reduce){
  .fr-circles .fr-wm *,.fr-circles .fr-svg *,.fr-circles .fr-box>*{animation:none!important;transition:none!important}
}
`;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const sv = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); return e; };
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const scrollTo = (target) => target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  const scroller = (node) => { for (let p = node.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight + 1) return p; } return null; };

  let ro = null, styleEl = null, rafId = 0;

  window.FRONTS = window.FRONTS || {};
  window.FRONTS.circles = {
    name: 'Two circles',
    blurb: 'Euclid’s first construction: two equal circles, each through the other’s centre, are Play and Learn.',
    mount(root, api) {
      if (!document.querySelector('style[data-front="circles"]')) {
        styleEl = document.createElement('style'); styleEl.dataset.front = 'circles'; styleEl.textContent = CSS; document.head.appendChild(styleEl);
      }
      const g = api.game;

      // ---- header
      const hd = el('header', 'fr-hd');
      const brand = el('a', 'fr-brand', 'QuantL'); brand.href = '#top';
      const nav = el('nav'); nav.setAttribute('aria-label', 'Sections');
      const aPlay = el('a', null, 'Play'); aPlay.href = '#play';
      const aLearn = el('a', null, 'Learn'); aLearn.href = '#learn';
      nav.append(aPlay, aLearn); hd.append(brand, nav);

      // ---- first screen
      const top = el('section', 'fr-top'); top.id = 'play';
      const wm = sv('svg', { class: 'fr-wm', role: 'img', 'aria-label': 'QuantL' });
      const wmK = sv('g', { 'aria-hidden': 'true' });
      for (let i = 0; i < 3; i++) wmK.appendChild(sv('circle', { class: 'k' }));
      const t1 = sv('text', { class: 'o1', x: 0, y: 0 }); t1.textContent = 'QuantL';
      const t2 = sv('text', { class: 'o2', x: 0, y: 0 }); t2.textContent = 'QuantL';
      wm.append(wmK, t1, t2);

      const fig = el('div', 'fr-fig');
      const svg = sv('svg', { class: 'fr-svg', 'aria-hidden': 'true' });
      const tri = sv('path', { class: 'tri' });
      const apex = sv('circle', { class: 'apex' });
      const ringP = sv('circle', { class: 'ring p', pathLength: 1 });
      const ringL = sv('circle', { class: 'ring l', pathLength: 1 });
      const dotP = sv('circle', { class: 'dp' });
      const dotL = sv('circle', { class: 'dl' });
      svg.append(tri, ringP, ringL, apex, dotP, dotL);

      // Play content
      const bp = el('div', 'fr-box fr-p');
      let ix = 0; const put = (box, node) => { node.style.setProperty('--i', ix++); box.appendChild(node); return node; };
      const kP = put(bp, el('div', 'fr-kick', 'Play'));
      put(bp, el('h2', 'fr-h', 'The Daily Math Game'));
      put(bp, el('p', 'fr-sub', `No. ${g.no} · ${g.dateLabel}`));
      const rings = put(bp, el('div', 'fr-rings')); rings.setAttribute('role', 'list');
      g.rounds.forEach((r, i) => {
        const d = el('span', 'fr-rg', String(i + 1)); d.setAttribute('role', 'listitem');
        if (r) { d.style.borderColor = r.color; d.style.color = '#fff'; d.setAttribute('aria-label', `Round ${i + 1}: ${r.word}`); } else d.setAttribute('aria-label', `Round ${i + 1}: not played`);
        rings.appendChild(d);
      });
      const playLabel = g.status === 'done' ? 'See today’s results' : g.status === 'partial' ? `Continue · ${g.rounds.filter(Boolean).length} of 6 played` : 'Play today’s game';
      const playBtn = put(bp, el('a', 'fr-btn', playLabel)); playBtn.href = g.url;
      playBtn.addEventListener('click', e => { e.preventDefault(); api.playGame(); });
      const lk = put(bp, el('div', 'fr-links'));
      [['Monthly Teasers', g.teasersUrl, 'teasers'], ['More', g.moreUrl, 'more']].forEach(([t, h, w]) => {
        const a = el('a', null, t); a.href = h; a.addEventListener('click', e => { e.preventDefault(); api.playGame(w); }); lk.appendChild(a);
      });
      // Learn content
      const bl = el('div', 'fr-box fr-l'); ix = 0;
      put(bl, el('div', 'fr-kick', 'Learn'));
      put(bl, el('h2', 'fr-h', 'Geometry'));
      const lessons = []; api.course.chapters.forEach(c => c.lessons.forEach(l => { if (l.status === 'ready') lessons.push(l); }));
      let cur = null, curP = null;
      for (const l of lessons) { const p = api.progress(l.dir); if (p && p.i > 0 && p.i < p.beats) { cur = l; curP = p; break; } }
      if (!cur) for (const l of lessons) { const p = api.progress(l.dir); if (!p || p.i === 0) { cur = l; curP = p; break; } }
      if (!cur) { cur = lessons[0]; curP = cur ? api.progress(cur.dir) : null; }
      const started = !!(curP && curP.i > 0 && curP.i < curP.beats);
      if (cur) {
        put(bl, el('p', 'fr-sub', cur.title));
        put(bl, el('p', 'fr-step', started ? `step ${curP.i} of ${curP.beats}` : `${cur.beats} steps`));
      }
      const row = put(bl, el('div', 'fr-row'));
      const goBtn = el('a', 'fr-btn', started ? 'Continue' : 'Start');
      if (cur) { goBtn.href = cur.dir + '/index.html'; goBtn.addEventListener('click', e => { e.preventDefault(); api.open(cur.dir); }); }
      const all = el('a', 'fr-all', 'All lessons'); all.href = '#learn';
      row.append(goBtn);
      const allWrap = put(bl, el('div', 'fr-links')); allWrap.appendChild(all);
      // in the narrow layout "All lessons" sits beside the button
      fig.append(svg, bp, bl);
      top.append(wm, fig);

      // ---- Learn section
      const learn = el('section', 'fr-learn'); learn.id = 'learn';
      const h2 = el('h2', null, 'Learn');
      const mount = el('div', 'fr-mount');
      learn.append(h2, mount);

      root.append(hd, top, learn);
      api.mountLearn(mount);

      const go = (target) => (e) => { e.preventDefault(); if (target === 'top') { const s = scroller(root); if (s) s.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); else window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); } else scrollTo(target); };
      brand.addEventListener('click', go('top'));
      aPlay.addEventListener('click', go(top));
      aLearn.addEventListener('click', go(learn));
      all.addEventListener('click', go(learn));

      // ---- wordmark geometry (measured once fonts are in)
      let aspect = 2.9;
      const fitWordmark = () => {
        let w = 330, vb = null;
        try { const b = t1.getBBox(); if (b.width > 20) w = b.width; } catch (e) {}
        const pad = 8, asc = 78, desc = 30;
        vb = [-pad, -asc - pad, w + 2 * pad, asc + desc + 2 * pad];
        wm.setAttribute('viewBox', vb.join(' '));
        aspect = vb[2] / vb[3];
        const cs = wmK.children;
        const H = asc + desc;
        const set = (c, cx, cy, r) => { c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r); };
        set(cs[0], w * .30, -asc * .15 + H * .1, H * .56);
        set(cs[1], w * .43, -asc * .1, H * .78);
        set(cs[2], w * .58, -asc * .45 + H * .25, H * .5);
        layout();
      };

      // ---- layout from the container width
      let lastKey = '';
      function layout() {
        const W = root.clientWidth || 1240;
        const sc = scroller(root);
        const vh = sc ? sc.clientHeight : window.innerHeight || 800;
        const narrow = W <= 720;
        const wmW = narrow ? Math.min(W - 70, 300) : W >= 1400 ? 400 : 340;
        wm.style.width = wmW + 'px';
        const wmH = wmW / aspect;
        let r, u, Fw, Fh;
        if (narrow) { r = Math.max(150, Math.min(Math.floor((W - 24) / 2), 270)); u = r / 230; Fw = 2 * r; Fh = 3 * r; }
        else {
          const cap = W >= 1400 ? 345 : 305;
          r = Math.floor(Math.min(W * .3, cap, Math.max(215, (vh - 64 - wmH - 78) / 2)));
          u = Math.max(.8, r / 238); Fw = 3 * r; Fh = 2 * r;
        }
        const key = [W, vh, narrow, aspect].join();
        if (key === lastKey) return; lastKey = key;
        fig.classList.toggle('fr-narrow', narrow);
        fig.style.cssText = `width:${Fw}px;height:${Fh}px;--u:${u}`;
        svg.setAttribute('viewBox', `0 0 ${Fw} ${Fh}`);
        const sw = Math.max(2.4, u * 3);
        ringP.style.strokeWidth = ringL.style.strokeWidth = sw + 'px';
        const A = narrow ? [r, r] : [r, r], B = narrow ? [r, 2 * r] : [2 * r, r];
        [[ringP, A], [ringL, B]].forEach(([c, p]) => { c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', r); });
        const ap = narrow ? [r + r * Math.sqrt(3) / 2, 1.5 * r] : [1.5 * r, r - r * Math.sqrt(3) / 2];
        tri.setAttribute('d', `M${A[0]} ${A[1]}L${ap[0]} ${ap[1]}L${B[0]} ${B[1]}Z`);
        apex.setAttribute('cx', ap[0]); apex.setAttribute('cy', ap[1]); apex.setAttribute('r', Math.max(4, u * 5));
        dotP.setAttribute('cx', A[0]); dotP.setAttribute('cy', A[1]); dotP.setAttribute('r', Math.max(3, u * 4));
        dotL.setAttribute('cx', B[0]); dotL.setAttribute('cy', B[1]); dotL.setAttribute('r', Math.max(3, u * 4));
        const place = (box, x, y, w, h) => { box.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; };
        if (narrow) {
          const w = Math.min(r * 1.12, 2 * r - 24), h = r * .84;
          place(bp, r - w / 2, r * .2, w, r * .715);
          place(bl, r - w / 2, 2 * r + r * .05, w, h - r * .03);
          // lay the Learn row out: button + "All lessons" side by side
          if (all.parentNode !== row) row.appendChild(all);
          all.className = 'fr-all fr-lnk';
        } else {
          const w = r * .76, h = r * 1.0;
          place(bp, r * .545 - w / 2, r - h / 2, w, h);
          place(bl, 2.5 * r - w / 2, r - h / 2, w, h);
          if (all.parentNode !== allWrap) allWrap.appendChild(all);
          all.className = 'fr-all';
        }
        allWrap.style.display = narrow ? 'none' : '';
      }
      const afterFonts = () => { fitWordmark(); };
      try { document.fonts.load('100px KaTeX_Main').then(afterFonts, afterFonts); } catch (e) { afterFonts(); }
      fitWordmark();
      ro = new ResizeObserver(() => { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(layout); });
      ro.observe(root);
    },
    unmount() {
      if (ro) { ro.disconnect(); ro = null; }
      cancelAnimationFrame(rafId);
    },
  };
})();
