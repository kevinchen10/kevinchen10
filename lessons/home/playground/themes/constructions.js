(() => {
  const CSS = `
.th-constructions{background:#0e0e0e;color:#fff;font-family:Newsreader,Georgia,serif;box-sizing:border-box;padding:28px 40px 72px;overflow-x:hidden;min-height:100%;--blue:#58C4DD;--yel:#FFFF00}
.th-constructions *{box-sizing:border-box}
.th-constructions .top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px 32px;max-width:1500px;margin:0 auto 44px}
.th-constructions h1{margin:0;font-weight:500;font-size:44px;letter-spacing:.01em;line-height:1.1}
.th-constructions .ctl{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px}
.th-constructions .cont{display:inline-flex;align-items:center;min-height:52px;padding:0 26px;border:2px solid var(--blue);border-radius:999px;color:var(--blue);text-decoration:none;font-size:21px;font-weight:500;transition:background .25s,color .25s}
.th-constructions .cont:hover,.th-constructions .cont:focus-visible{background:var(--blue);color:#0e0e0e;outline:none}
.th-constructions .cue{color:#888;font-size:17px;max-width:300px;line-height:1.3}
.th-constructions .mode{display:inline-flex;border:1px solid #333;border-radius:999px;padding:3px;gap:3px}
.th-constructions .mode button{font:inherit;font-size:18px;color:#aaa;background:none;border:1px solid transparent;border-radius:999px;min-height:46px;padding:0 20px;cursor:pointer;white-space:nowrap}
.th-constructions .mode button:hover{color:#fff}
.th-constructions .mode button[aria-pressed=true]{color:#fff;border-color:var(--blue);background:rgba(88,196,221,.14)}
.th-constructions .mode button:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.th-constructions main{max-width:1500px;margin:0 auto}
.th-constructions .ch{margin:0 0 64px}
.th-constructions h2{margin:0 0 14px;font-weight:400;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 16px}
.th-constructions h2 .cn{font-size:15px;letter-spacing:.14em;text-transform:uppercase;color:#888}
.th-constructions h2 .ct{font-size:28px;color:rgba(255,255,255,.92);line-height:1.2}
.th-constructions .note{margin:-4px 0 12px;color:#9a9a9a;font-size:17px;font-style:italic}
.th-constructions .fig svg{display:block;margin:0 auto;overflow:visible;max-width:100%}
.th-constructions svg text{font-family:Newsreader,Georgia,serif}
.th-constructions .g{fill:none;stroke:#8a8a8a;stroke-width:1.5;opacity:.6;stroke-linecap:round}
.th-constructions .fillp{fill:none;stroke:var(--blue);stroke-width:3.5;stroke-linecap:round}
.th-constructions .ar{fill:none;stroke:#777;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.th-constructions .ar.done{stroke:var(--blue)}
.th-constructions .part{--c:rgba(255,255,255,.7);cursor:pointer;outline:none}
.th-constructions .part.st-done{--c:#58C4DD}
.th-constructions .part.st-cur{--c:#FFFF00}
.th-constructions .part.st-coming{--c:rgba(255,255,255,.4);cursor:default}
.th-constructions .part:hover,.th-constructions .part:focus-visible{--c:#fff}
.th-constructions .part.st-done:hover{--c:#a6e6f4}
.th-constructions .part.st-cur:hover{--c:#ffff9a}
.th-constructions .s{fill:none;stroke:var(--c);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:stroke-width .25s}
.th-constructions .s.th{stroke-width:3}
.th-constructions .s.dash{stroke-dasharray:7 8}
.th-constructions .part:hover .s,.th-constructions .part:focus-visible .s{stroke-width:3.2}
.th-constructions .part:hover .s.th,.th-constructions .part:focus-visible .s.th{stroke-width:4.4}
.th-constructions .tint{fill:var(--c);fill-opacity:0;stroke:none;transition:fill-opacity .25s}
.th-constructions .st-cur .tint{fill-opacity:.07}
.th-constructions .st-done .tint{fill-opacity:.05}
.th-constructions .part:hover .tint{fill-opacity:.13}
.th-constructions .dot{fill:var(--c);stroke:none}
.th-constructions .dotb{fill:#0e0e0e;stroke:var(--c);stroke-width:3}
.th-constructions .hit{fill:rgba(0,0,0,.001);stroke:transparent;stroke-width:2}
.th-constructions .rayhit{fill:none;stroke:rgba(0,0,0,.001);stroke-width:30;stroke-linecap:round;pointer-events:stroke}
.th-constructions .part:focus-visible .hit{stroke:var(--blue)}
.th-constructions .lift{transition:transform .35s cubic-bezier(.83,0,.17,1)}
.th-constructions .part:hover .lift,.th-constructions .part:focus-visible .lift{transform:translateY(-3px)}
.th-constructions .lb{fill:rgba(255,255,255,.9);transition:fill .25s}
.th-constructions .st-coming .lb{fill:#9a9a9a}
.th-constructions .part:hover .lb,.th-constructions .part:focus-visible .lb{fill:var(--blue)}
.th-constructions .nm{fill:#888;transition:fill .25s}
.th-constructions .part:hover .nm{fill:var(--blue)}
.th-constructions .pt{fill:#fff;font-style:italic}
.th-constructions .stp{fill:var(--yel)}
.th-constructions .gd{cursor:pointer;outline:none}
.th-constructions .gd text{fill:var(--blue);text-decoration:underline;text-underline-offset:3px}
.th-constructions .gd:hover text,.th-constructions .gd:focus-visible text{fill:#fff}
.th-constructions .gd:focus-visible rect{stroke:var(--blue)}
.th-constructions .badge{fill:#0e0e0e;stroke:var(--c);stroke-width:2}
.th-constructions .badget{fill:#ccc;font-weight:500}
@keyframes th-c-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes th-c-fade{from{opacity:0}}
.th-constructions.anim .dr{stroke-dasharray:1;animation:th-c-draw 1.4s cubic-bezier(.83,0,.17,1) var(--d,0s) backwards}
.th-constructions.anim .fd,.th-constructions.anim .ch>h2,.th-constructions.anim .note{animation:th-c-fade .9s cubic-bezier(.83,0,.17,1) var(--d,0s) backwards}
@media (prefers-reduced-motion:reduce){
  .th-constructions.anim .dr,.th-constructions.anim .fd,.th-constructions.anim .ch>h2,.th-constructions.anim .note{animation:none;stroke-dasharray:none}
  .th-constructions .lift,.th-constructions .s,.th-constructions .lb,.th-constructions .tint{transition:none}
}
@container home (max-width:600px){
  .th-constructions{padding:20px 16px 56px}
  .th-constructions .top{margin-bottom:34px;gap:14px}
  .th-constructions h1{font-size:34px;width:100%}
  .th-constructions .ctl{width:100%;flex-direction:column;align-items:stretch;gap:12px}
  .th-constructions .cont{justify-content:center;min-height:50px}
  .th-constructions .cue{max-width:none;font-size:16px}
  .th-constructions .mode{display:flex}
  .th-constructions .mode button{flex:1;padding:0 8px;font-size:17px;min-height:46px}
  .th-constructions h2{flex-direction:column;gap:2px}
  .th-constructions h2 .ct{font-size:24px}
  .th-constructions .ch{margin-bottom:52px}
}
@container home (min-width:1400px){
  .th-constructions{padding:44px 64px 110px}
  .th-constructions .top{margin-bottom:72px}
  .th-constructions h1{font-size:68px}
  .th-constructions .cont{min-height:68px;padding:0 40px;font-size:30px}
  .th-constructions .cue{font-size:24px;max-width:480px}
  .th-constructions .mode button{font-size:26px;min-height:62px;padding:0 32px}
  .th-constructions h2 .cn{font-size:20px}
  .th-constructions h2 .ct{font-size:42px}
  .th-constructions .note{font-size:24px}
  .th-constructions .ch{margin-bottom:100px}
}
`;

  const NS_FONT = '"Newsreader", Georgia, serif';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const n1 = (v) => (Math.round(v * 10) / 10);

  const cv = document.createElement('canvas').getContext('2d');
  function tw(t, size, weight, italic) {
    cv.font = `${italic ? 'italic ' : ''}${weight || 400} ${size}px ${NS_FONT}`;
    return cv.measureText(t).width;
  }
  function wrap(t, size, maxW, weight) {
    const words = String(t).split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (cur && tw(test, size, weight) > maxW) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  window.THEMES = window.THEMES || {};
  window.THEMES['constructions'] = {
    name: 'Constructions',
    blurb: 'Each chapter is drawn as the figure it is about (a construction, an argument, a ruler, a protractor) and each lesson is a part of it you tap.',
    mount(root, api) {
      if (!document.head.querySelector('style[data-theme="constructions"]')) {
        const st = document.createElement('style');
        st.dataset.theme = 'constructions';
        st.textContent = CSS;
        document.head.appendChild(st);
      }
      const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const chapters = api.course.chapters;
      const lessonsAll = chapters.flatMap((c) => c.lessons);
      let animate = !reduce;
      let animTimer = 0, rafId = 0, rendered = false;

      // ---- header ----
      const prog = (l) => (l.status === 'ready' ? api.progress(l.dir) : null);
      let cont = lessonsAll.find((l) => { const p = prog(l); return l.status === 'ready' && p && p.i > 0 && p.i < p.beats; })
        || lessonsAll.find((l) => l.status === 'ready' && !(prog(l) && prog(l).i > 0))
        || lessonsAll.find((l) => l.status === 'ready');
      const cp = cont && prog(cont);
      const cueText = cont ? esc(cont.title) + (cp && cp.i > 0 && cp.i < cp.beats ? ` · step ${cp.i} of ${cp.beats}` : ' · not started') : '';
      root.innerHTML = `
        <header class="top">
          <h1>Geometry</h1>
          <div class="ctl">
            ${cont ? `<a class="cont" href="${esc(cont.dir)}/index.html" data-dir="${esc(cont.dir)}">Continue</a><span class="cue">${cueText}</span>` : ''}
            <div class="mode" role="group" aria-label="Mode">
              <button type="button" data-m="learn">Learn alone</button>
              <button type="button" data-m="teach">Teach the class</button>
            </div>
          </div>
        </header>
        <main></main>`;
      const main = root.querySelector('main');
      const modeBtns = root.querySelectorAll('.mode button');
      const syncMode = () => modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === api.mode())));
      syncMode();

      const figs = [];
      chapters.forEach((c, ci) => {
        const sec = document.createElement('section');
        sec.className = 'ch';
        const coming = c.lessons.every((l) => l.status !== 'ready');
        sec.innerHTML = `<h2>${c.n ? `<span class="cn">Chapter ${c.n}</span>` : ''}<span class="ct">${esc(c.title)}</span></h2>${coming ? '<p class="note">This chapter is still being made.</p>' : ''}<div class="fig"></div>`;
        main.appendChild(sec);
        figs.push({ c, ci, el: sec.querySelector('.fig'), sec });
      });

      const onClick = (e) => {
        const mb = e.target.closest('button[data-m]');
        if (mb && root.contains(mb)) { api.setMode(mb.dataset.m); syncMode(); render(false); return; }
        const g = e.target.closest('a[data-guide]');
        if (g && root.contains(g)) { e.preventDefault(); api.guide(g.dataset.guide); return; }
        const a = e.target.closest('a[data-dir]');
        if (a && root.contains(a)) { e.preventDefault(); api.open(a.dataset.dir); }
      };
      root.addEventListener('click', onClick);

      // ---- rendering ----
      function render(first) {
        const W = root.clientWidth;
        if (!W) return;
        const mw = main.clientWidth;
        if (!first && animate) { animate = false; root.classList.remove('anim'); }
        const big = W >= 1400, narrow = W <= 600;
        const fs = big ? 23 : narrow ? 16 : 18;
        const meta = big ? 19 : 15;
        const lh = Math.round(fs * 1.3);
        const mh = meta + 14;
        const minT = big ? 64 : 48;
        const cw = Math.max(280, Math.min(mw, 1500));
        const teach = api.mode() === 'teach';
        const stOf = (l) => {
          if (l.status !== 'ready') return 'coming';
          const p = api.progress(l.dir);
          if (p && p.beats && p.i >= p.beats) return 'done';
          if (p && p.i > 0) return 'cur';
          return 'none';
        };
        const needMeta = (l) => stOf(l) === 'cur' || (teach && l.status === 'ready');

        figs.forEach(({ c, ci, el, sec }) => {
          const base = 0.2 + ci * 0.9;
          let ns = 0, nl = 0;
          const sd = () => (animate ? ` style="--d:${(base + (ns++) * 0.1).toFixed(2)}s"` : '');
          const ld = (extra) => (animate ? ` style="--d:${(base + 1.3 + (extra == null ? (nl++) * 0.07 : extra)).toFixed(2)}s"` : '');
          sec.style.setProperty('--d', animate ? base.toFixed(2) + 's' : '0s');
          sec.querySelector('h2').style.setProperty('--d', animate ? (base - 0.1).toFixed(2) + 's' : '0s');
          const note = sec.querySelector('.note');
          if (note) note.style.setProperty('--d', animate ? (base + 0.3).toFixed(2) + 's' : '0s');
          const dr = (cls, d, extra) => `<path class="${cls} dr" pathLength="1" d="${d}"${sd()}${extra || ''}/>`;
          const hit = (x, y, w, h) => `<rect class="hit" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="8"/>`;
          const lbl = (x, y, lines, anchor, size, cls, lhh) => {
            const L = lhh || lh;
            return `<text class="${cls || 'lb'}" x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor || 'start'}" font-size="${size || fs}"${ld()}>` +
              lines.map((s, i) => `<tspan x="${n1(x)}" dy="${i ? L : 0}">${esc(s)}</tspan>`).join('') + '</text>';
          };
          // meta row (step label inside the part, guide link outside it); returns {inn,out}
          const metaRow = (x, y, l, anchor) => {
            const items = [];
            const p = prog(l);
            if (stOf(l) === 'cur') items.push({ t: `step ${p.i} of ${p.beats}`, k: 's' });
            if (teach && l.status === 'ready') items.push({ t: 'guide', k: 'g' });
            if (!items.length) return { inn: '', out: '' };
            const gap = 18;
            items.forEach((it) => { it.w = tw(it.t, meta); });
            const total = items.reduce((a, b) => a + b.w, 0) + gap * (items.length - 1);
            let cx = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
            let inn = '', out = '';
            items.forEach((it) => {
              if (it.k === 's') {
                inn += `<text class="stp ${animate ? 'fd' : ''}" x="${n1(cx)}" y="${n1(y)}" font-size="${meta}"${ld()}>${esc(it.t)}</text>`;
              } else {
                const hw = Math.max(it.w + 18, big ? 70 : 52), hh = big ? 56 : 44;
                out += `<a class="gd" href="${esc(l.dir)}/guide.html" data-guide="${esc(l.dir)}" aria-label="Teacher's guide: ${esc(l.title)}">` +
                  `<rect class="hit" x="${n1(cx + it.w / 2 - hw / 2)}" y="${n1(y - meta * 0.35 - hh / 2)}" width="${n1(hw)}" height="${hh}" rx="8"/>` +
                  `<text x="${n1(cx)}" y="${n1(y)}" font-size="${meta}">${esc(it.t)}</text></a>`;
              }
              cx += it.w + gap;
            });
            return { inn, out };
          };
          const part = (l, hits, inner, mt) => {
            const s = stOf(l);
            return `<a class="part st-${s}" href="${esc(l.dir)}/index.html" data-dir="${esc(l.dir)}" aria-label="${esc(l.title)}${s === 'coming' ? ' (still being made)' : ''}">${hits}<g class="lift">${inner}${mt.inn}</g></a>${mt.out}`;
          };

          let H = 0, body = '';

          // ================= Introduction: Euclid's first construction =================
          if (c.n === 0) {
            const l = c.lessons[0];
            const wide = cw >= 720;
            const d = wide ? (big ? 190 : Math.min(140, (cw - 360) / 3.2)) : Math.min(120, (cw - 40) / 3);
            const figW = 3 * d + 20;
            const top = 46;
            const Ay = top + d, Hf = top + 2 * d + 12;
            const ts = big ? 40 : narrow ? 25 : 30;
            const tlh = Math.round(ts * 1.22);
            const textX = figW + (big ? 90 : 56);
            const tWidth = wide ? cw - textX - 8 : cw - 8;
            const tl = wrap(l.title, ts, tWidth);
            const mt0 = needMeta(l) ? mh : 0;
            const blockH = tl.length * tlh + mt0;
            const ox = wide ? 0 : (cw - figW) / 2;
            const A = [ox + 10 + d, Ay], B = [ox + 10 + 2 * d, Ay], C = [ox + 10 + 1.5 * d, Ay - d * Math.sqrt(3) / 2];
            const P = (p) => `${n1(p[0])} ${n1(p[1])}`;
            let tx, ty0, anchor;
            if (wide) { tx = textX; anchor = 'start'; ty0 = Ay - blockH / 2 + ts * 0.85; H = Hf; }
            else { tx = cw / 2; anchor = 'middle'; ty0 = Hf + 14 + ts * 0.85; H = Hf + 14 + blockH + 6; }
            const textTop = ty0 - ts * 0.85;
            const mt = metaRow(tx, textTop + tl.length * tlh + meta * 0.9 + 4, l, anchor);
            let fig = '';
            fig += `<circle class="g dr" pathLength="1" cx="${n1(A[0])}" cy="${n1(A[1])}" r="${d}"${sd()}/>`;
            fig += `<circle class="g dr" pathLength="1" cx="${n1(B[0])}" cy="${n1(B[1])}" r="${d}"${sd()}/>`;
            const tri = `M${P(A)} L${P(B)} L${P(C)} Z`;
            const inner = `<path class="tint" d="${tri}"/>${dr('s th', tri)}`;
            const hits = `<path class="hit" d="${tri}"/>` + hit(wide ? textX - 12 : 0, textTop - 12, wide ? tWidth + 16 : cw, blockH + 18);
            const labels = `<g${animate ? ' class="fd"' : ''}${ld()}><circle class="dotw" cx="${n1(A[0])}" cy="${n1(A[1])}" r="4.5" fill="#fff"/><circle cx="${n1(B[0])}" cy="${n1(B[1])}" r="4.5" fill="#fff"/><circle cx="${n1(C[0])}" cy="${n1(C[1])}" r="4.5" fill="#fff"/>` +
              `<text class="pt" x="${n1(A[0] - 14)}" y="${n1(A[1] + 6)}" text-anchor="end" font-size="${fs + 5}">A</text>` +
              `<text class="pt" x="${n1(B[0] + 14)}" y="${n1(B[1] + 6)}" text-anchor="start" font-size="${fs + 5}">B</text>` +
              `<text class="pt" x="${n1(C[0])}" y="${n1(C[1] - 24)}" text-anchor="middle" font-size="${fs + 5}">C</text></g>`;
            body = fig + part(l, hits, inner + lbl(tx, ty0, tl, anchor, ts, 'lb', tlh), mt) + labels;
          }

          // ================= Chapter 1: proof chain =================
          else if (c.n === 1) {
            const L = c.lessons;
            const cols = cw >= 780 ? 3 : (W > 600 ? 2 : 1);
            const gapX = cols > 1 ? (big ? 96 : 60) : 0;
            const gapY = big ? 72 : 50;
            const boxW = (cw - 4 - (cols - 1) * gapX) / cols;
            const numW = fs + 16;
            const padL = 16, padR = 14;
            const textW = boxW - padL - numW - padR;
            const anyFoot = teach || L.some((l) => stOf(l) === 'cur');
            const wr = L.map((l) => wrap(l.title, fs, textW));
            const maxLines = Math.max(...wr.map((w) => w.length));
            const boxH = Math.max(minT + 12, maxLines * lh + 28 + (anyFoot ? mh : 0));
            const rows = Math.ceil(L.length / cols);
            H = rows * boxH + (rows - 1) * gapY + 6;
            const pos = L.map((l, i) => {
              const r = Math.floor(i / cols), j = i % cols;
              const col = r % 2 === 0 ? j : cols - 1 - j;
              return { x: 2 + col * (boxW + gapX), y: 2 + r * (boxH + gapY), r, j, col };
            });
            let arrows = '';
            L.forEach((l, i) => {
              if (i === L.length - 1) return;
              const a = pos[i], b = pos[i + 1];
              const done = stOf(l) === 'done' ? ' done' : '';
              let dd;
              if (a.r === b.r) {
                const dir = a.r % 2 === 0 ? 1 : -1;
                const y = a.y + boxH / 2;
                const x1 = dir > 0 ? a.x + boxW + 7 : a.x - 7;
                const x2 = dir > 0 ? b.x - 7 : b.x + boxW + 7;
                dd = `M${n1(x1)} ${n1(y)} H${n1(x2)} M${n1(x2 - dir * 10)} ${n1(y - 6)} L${n1(x2)} ${n1(y)} L${n1(x2 - dir * 10)} ${n1(y + 6)}`;
              } else {
                const x = a.x + boxW / 2;
                const y1 = a.y + boxH + 7, y2 = b.y - 7;
                dd = `M${n1(x)} ${n1(y1)} V${n1(y2)} M${n1(x - 6)} ${n1(y2 - 10)} L${n1(x)} ${n1(y2)} L${n1(x + 6)} ${n1(y2 - 10)}`;
              }
              arrows += `<path class="ar${done} dr" pathLength="1" d="${dd}"${sd()}/>`;
            });
            let boxes = '';
            L.forEach((l, i) => {
              const p = pos[i];
              const tx = p.x + padL + numW;
              const by0 = p.y + (boxH - (anyFoot ? mh : 0) - wr[i].length * lh) / 2 + lh * 0.78;
              const rect = `x="${n1(p.x)}" y="${n1(p.y)}" width="${n1(boxW)}" height="${n1(boxH)}" rx="10"`;
              const inner = `<rect class="tint" ${rect}/><rect class="s th dr" pathLength="1" ${rect}${sd()}/>` +
                `<text class="nm${animate ? ' fd' : ''}" x="${n1(p.x + padL)}" y="${n1(by0 + 1)}" font-size="${fs + 8}"${ld()}>${l.n}</text>` + lbl(tx, by0, wr[i], 'start');
              const mt = metaRow(tx, p.y + boxH - 14, l, 'start');
              boxes += part(l, `<rect class="hit" ${rect}/>`, inner, mt);
            });
            body = arrows + boxes;
          }

          // ================= Chapter 2: ruler / number line =================
          else if (c.n === 2) {
            const L = c.lessons, N = L.length;
            const letters = 'ABCDEF';
            const furthest = L.reduce((m, l, i) => { const p = prog(l); return p && p.i > 0 ? i : m; }, -1);
            if (!narrow) {
              const labelW = Math.min(big ? 300 : 250, (cw - 30) / 4.1);
              const x0 = labelW / 2 + 4, x1 = cw - labelW / 2 - 4, sp = (x1 - x0) / (N - 1);
              const stem = big ? 40 : 30;
              const blocks = L.map((l) => { const lines = wrap(l.title, fs, labelW - 6); return { lines, h: lines.length * lh + (needMeta(l) ? mh : 0) }; });
              const letterH = fs + 20;
              const aboveH = Math.max(letterH, stem + Math.max(...blocks.filter((_, i) => i % 2 === 0).map((b) => b.h)));
              const belowH = Math.max(letterH, stem + Math.max(...blocks.filter((_, i) => i % 2 === 1).map((b) => b.h)));
              const ay = aboveH + 10;
              H = ay + belowH + 12;
              const px = (i) => x0 + i * sp;
              let ticks = '';
              for (let i = 0; i < N; i++) {
                ticks += `M${n1(px(i))} ${ay - 12} V${ay + 12}`;
                if (i < N - 1) for (let k = 1; k < 5; k++) { const x = px(i) + sp * k / 5; ticks += `M${n1(x)} ${ay - 5} V${ay + 5}`; }
              }
              body = dr('g', `M${n1(x0 - 14)} ${ay} H${n1(x1 + 14)}`) + dr('g', ticks);
              if (furthest >= 0) body += `<path class="fillp dr" pathLength="1" d="M${n1(x0)} ${ay} H${n1(px(furthest))}"${sd()}/>`;
              L.forEach((l, i) => {
                const up = i % 2 === 0, b = blocks[i], x = px(i);
                const top = up ? ay - stem - b.h : ay + stem;
                const by0 = top + lh * 0.8;
                const mt = metaRow(x, top + b.lines.length * lh + meta * 0.9 + 4, l, 'middle');
                const hy = up ? top - 6 : ay - 14, hh = up ? ay + 14 - (top - 6) : top + b.h + 6 - (ay - 14);
                const sy1 = up ? ay - 10 : ay + 10, sy2 = up ? ay - stem + 4 : ay + stem - 4;
                const inner = `<path class="s" d="M${n1(x)} ${sy1} V${sy2}"/><circle class="dotb" cx="${n1(x)}" cy="${ay}" r="7"/>` +
                  lbl(x, by0, b.lines, 'middle') +
                  `<text class="pt${animate ? ' fd' : ''}" x="${n1(x)}" y="${up ? ay + 16 + fs : ay - 18}" text-anchor="middle" font-size="${fs + 4}"${ld()}>${letters[i]}</text>`;
                body += part(l, hit(x - labelW / 2, hy, labelW, hh), inner, mt);
              });
            } else {
              const ax = 44, tx = ax + 36, tWid = cw - tx - 2;
              let y = 18;
              const rowsInfo = L.map((l) => {
                const lines = wrap(l.title, fs, tWid);
                const h = Math.max(minT, lines.length * lh + (needMeta(l) ? mh : 0) + 10);
                const r = { lines, top: y, h, dy: y + lh * 0.8 - fs * 0.32 };
                y += h + 6;
                return r;
              });
              H = y + 6;
              const dyAt = (i) => rowsInfo[i].dy;
              let ticks = '';
              for (let i = 0; i < N; i++) {
                ticks += `M${ax - 11} ${n1(dyAt(i))} H${ax + 11}`;
                if (i < N - 1) for (let k = 1; k < 5; k++) { const yy = dyAt(i) + (dyAt(i + 1) - dyAt(i)) * k / 5; ticks += `M${ax - 5} ${n1(yy)} H${ax + 5}`; }
              }
              body = dr('g', `M${ax} ${n1(dyAt(0) - 12)} V${n1(dyAt(N - 1) + 18)}`) + dr('g', ticks);
              if (furthest >= 0) body += `<path class="fillp dr" pathLength="1" d="M${ax} ${n1(dyAt(0))} V${n1(dyAt(furthest))}"${sd()}/>`;
              L.forEach((l, i) => {
                const r = rowsInfo[i], dy = dyAt(i);
                const mt = metaRow(tx, r.top + r.lines.length * lh + meta * 0.9 + 4, l, 'start');
                const inner = `<path class="s" d="M${ax + 9} ${n1(dy)} H${tx - 12}"/><circle class="dotb" cx="${ax}" cy="${n1(dy)}" r="7"/>` +
                  lbl(tx, r.top + lh * 0.8, r.lines, 'start') +
                  `<text class="pt${animate ? ' fd' : ''}" x="${ax - 17}" y="${n1(dy + fs * 0.35)}" text-anchor="end" font-size="${fs + 3}"${ld()}>${letters[i]}</text>`;
                body += part(l, hit(2, r.top - 2, cw - 2, r.h + 4), inner, mt);
              });
            }
          }

          // ================= Chapter 3: protractor (coming) =================
          else {
            const L = c.lessons, N = L.length;
            const ang = (k) => 20 + k * 28;
            const list = cw < 820;
            const chrome = (cx, cy, R, withTicks) => {
              let t = '';
              for (let a = 0; a <= 180; a += 5) {
                const len = a % 30 === 0 ? 17 : a % 10 === 0 ? 11 : 6;
                const r1 = R, r2 = R - len, rad = a * Math.PI / 180;
                t += `M${n1(cx + r1 * Math.cos(rad))} ${n1(cy - r1 * Math.sin(rad))} L${n1(cx + r2 * Math.cos(rad))} ${n1(cy - r2 * Math.sin(rad))}`;
              }
              const r3 = R * 0.3;
              return dr('g', `M${n1(cx + R)} ${n1(cy)} A${n1(R)} ${n1(R)} 0 0 0 ${n1(cx - R)} ${n1(cy)}`) +
                dr('g', `M${n1(cx - R - 12)} ${n1(cy)} H${n1(cx + R + 12)}`) +
                dr('g', `M${n1(cx + r3)} ${n1(cy)} A${n1(r3)} ${n1(r3)} 0 0 0 ${n1(cx - r3)} ${n1(cy)}`) +
                dr('g', t) + `<circle class="fd" cx="${n1(cx)}" cy="${n1(cy)}" r="4" fill="#aaa"${ld(0)}/>`;
            };
            if (!list) {
              const labelW = Math.min(big ? 330 : 250, cw * 0.21);
              const R = Math.min(big ? 310 : 235, (cw - 2 * (labelW + 28)) / 2.3);
              const Lr = 1.12 * R, cx = cw / 2;
              const infos = L.map((l, k) => {
                const th = ang(k) * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
                const lines = wrap(l.title, fs, labelW);
                const bh = lines.length * lh;
                const side = cs > 0 ? 1 : -1;
                const up = Math.max(0, Math.min(1, (sn - 0.6) / 0.4)) * (bh / 2);
                const tipx = cx + Lr * cs, tipy = -Lr * sn; // relative to cy = 0
                const top = tipy - up - bh / 2;
                return { l, cs, sn, lines, bh, side, tipx, tipy, top, lx: tipx + side * 14 };
              });
              const minTop = Math.min(...infos.map((o) => o.top));
              const cy = Math.max(-minTop + 10, Lr + 10);
              H = cy + 30;
              body = chrome(cx, cy, R);
              infos.forEach((o) => {
                const tipy = cy + o.tipy, top = cy + o.top;
                const ray = `M${n1(cx)} ${n1(cy)} L${n1(o.tipx)} ${n1(tipy)}`;
                const hx = o.side > 0 ? o.lx - 8 : o.lx - labelW - 2;
                const inner = `<path class="s dash${animate ? ' fd' : ''}" d="${ray}"${ld(0.2)}/>` +
                  lbl(o.lx, top + lh * 0.8, o.lines, o.side > 0 ? 'start' : 'end');
                body += part(o.l, `<path class="rayhit" d="${ray}"/>` + hit(hx, top - 6, labelW + 10, o.bh + 12), inner, { inn: '', out: '' });
              });
            } else {
              const R = Math.min(150, (cw - 120) / 2), Lr = R + 24, cx = cw / 2;
              const cy = Lr + 22;
              const figH = cy + 22;
              body = chrome(cx, cy, R);
              L.forEach((l, k) => {
                const th = ang(k) * Math.PI / 180;
                const tx = cx + Lr * Math.cos(th), ty = cy - Lr * Math.sin(th);
                const ray = `M${n1(cx)} ${n1(cy)} L${n1(tx)} ${n1(ty)}`;
                const inner = `<path class="s dash${animate ? ' fd' : ''}" d="${ray}"${ld(0.2)}/><circle class="badge" cx="${n1(tx)}" cy="${n1(ty)}" r="14"/>` +
                  `<text class="badget" x="${n1(tx)}" y="${n1(ty + 5)}" text-anchor="middle" font-size="14">${k + 1}</text>`;
                body += part(l, `<path class="rayhit" d="${ray}"/>`, inner, { inn: '', out: '' });
              });
              let y = figH + 14;
              L.forEach((l, k) => {
                const lines = wrap(l.title, fs, cw - 64);
                const rh = Math.max(minT, lines.length * lh + 16);
                const inner = `<circle class="badge" cx="20" cy="${n1(y + rh / 2)}" r="14"/><text class="badget" x="20" y="${n1(y + rh / 2 + 5)}" text-anchor="middle" font-size="14">${k + 1}</text>` +
                  lbl(52, y + rh / 2 - (lines.length - 1) * lh / 2 + fs * 0.32, lines, 'start');
                body += part(l, hit(0, y, cw, rh), inner, { inn: '', out: '' });
                y += rh + 2;
              });
              H = y + 4;
            }
          }

          el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${n1(cw)}" height="${n1(H)}" viewBox="0 0 ${n1(cw)} ${n1(H)}" role="group" aria-label="${esc(c.title)}">${body}</svg>`;
        });

        if (first) {
          root.classList.toggle('anim', animate);
          if (animate) animTimer = setTimeout(() => { root.classList.remove('anim'); animate = false; }, 8500);
        }
        rendered = true;
      }

      render(true);
      const schedule = () => { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(() => render(false)); };
      let lastW = root.clientWidth;
      const ro = new ResizeObserver(() => { const w = root.clientWidth; if (w !== lastW) { lastW = w; schedule(); } });
      ro.observe(root);
      if (document.fonts && document.fonts.load && !document.fonts.check('16px Newsreader')) {
        Promise.all(['400 16px Newsreader', 'italic 400 16px Newsreader', '500 16px Newsreader'].map((f) => document.fonts.load(f)))
          .then(() => { if (this_alive) schedule(); }).catch(() => {});
      }
      let this_alive = true;
      this._cleanup = () => {
        this_alive = false;
        ro.disconnect();
        clearTimeout(animTimer);
        cancelAnimationFrame(rafId);
        root.removeEventListener('click', onClick);
      };
    },
    unmount() {
      if (this._cleanup) { this._cleanup(); this._cleanup = null; }
    },
  };
})();
