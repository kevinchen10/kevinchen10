/* src/summary.js */
// The lesson summary: what the lesson taught, its key formula in the lesson's colors, and a way back into any part.
// Data comes from the lesson's own src/summary.js (window.LESSON_SUMMARY) and its generated thumbnails
// (window.LESSON_SUMMARY_THUMBS); see docs/superpowers/specs/2026-12-14-lesson-summaries-design.md.
//   QSummary.validate(data, beats) -> [problem strings]   (empty when the data fits the lesson)
//   QSummary.mount(player)                                  (called by P.start when the lesson has a summary)
// It opens by itself when the last step ends, and from the "Lesson summary" button. Both play the intro, except
// right after a part was opened from the summary: then it comes back as it was left, with no intro.
(function (root) {
  const COLORS = ['c-gold', 'c-pink', 'c-teal', 'c-lav', 'c-peri', 'c-gray', 'c-white'];
  const STEP_KINDS = ['draw', 'fade', 'pop', 'move'];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ------------------------------------------------------------------ checking a lesson's data
  function validate(d, beats) {
    const out = [], ids = (beats || []).map((b) => b && b.id), has = (id) => ids.includes(id);
    if (!d || typeof d !== 'object') return ['LESSON_SUMMARY is missing'];
    if (typeof d.key !== 'string' || !d.key.trim()) out.push('key: the formula or statement is missing');
    if (!Array.isArray(d.keep) || d.keep.length < 2 || d.keep.length > 4) out.push('keep: 2 to 4 takeaways');
    const h = d.hero;
    if (!h || typeof h.svg !== 'string' || !/^0 0 \d+(\.\d+)? \d+(\.\d+)?$/.test(h.viewBox || '')) out.push('hero: needs viewBox "0 0 W H" and svg');
    else {
      if (!Array.isArray(h.steps) || !h.steps.length) out.push('hero.steps: at least one step');
      else for (const s of h.steps) {
        if (!Array.isArray(s) || s.length !== 4 || !STEP_KINDS.includes(s[1]) || !(s[2] >= 0) || !(s[3] > 0)) { out.push(`hero.steps: bad step ${JSON.stringify(s)}`); continue; }
        if (!h.svg.includes(`data-a="${s[0]}"`)) out.push(`hero.steps: no element data-a="${s[0]}" in hero.svg`);
        else if (s[1] === 'move' && !new RegExp(`data-a="${s[0]}"[^>]*data-from="[-\\d. ]+"[^>]*data-to="[-\\d. ]+"`).test(h.svg)) out.push(`hero.steps: "${s[0]}" moves but needs data-from="x y" and data-to="x y" (in that order)`);
        else if (s[1] === 'draw' && !new RegExp(`data-a="${s[0]}"[^>]*pathLength="1"|pathLength="1"[^>]*data-a="${s[0]}"`).test(h.svg)) out.push(`hero.steps: "${s[0]}" draws but has no pathLength="1"`);
      }
      if (!(h.end > 0 && h.end <= 3000)) out.push('hero.end: 1 to 3000 ms');
      const flies = [...d.key.matchAll(/data-fly="([^"]+)"/g)].map((m) => m[1]);
      for (const f of flies) if (!h.svg.includes(`data-fly-src="${f}"`)) out.push(`key: data-fly="${f}" has no data-fly-src="${f}" in hero.svg`);
    }
    if (d.strip !== undefined) {
      if (!Array.isArray(d.strip) || d.strip.length < 2 || d.strip.length > 5) out.push('strip: 2 to 5 entries, or leave it out');
      else for (const s of d.strip) if (!s || !s.svg || !s.value || !s.label || !has(s.beat)) out.push(`strip: bad entry ${JSON.stringify(s && s.value)} (svg, value, label, beat id)`);
    }
    if (!Array.isArray(d.parts) || d.parts.length < 4 || d.parts.length > 8) out.push('parts: 4 to 8 cards');
    else {
      let last = -1;
      for (const p of d.parts) {
        if (!p || !p.title || !has(p.beat)) { out.push(`parts: "${p && p.title}" needs a title and a beat id of this lesson (got ${JSON.stringify(p && p.beat)})`); continue; }
        if (p.still !== undefined && !has(p.still)) out.push(`parts: "${p.title}" still ${JSON.stringify(p.still)} is not a beat id`);
        const i = ids.indexOf(p.beat);
        if (i <= last) out.push(`parts: "${p.title}" is out of lesson order`);
        last = i;
      }
      if (ids.length > 1 && d.parts[0] && d.parts[0].beat !== ids[1]) out.push(`parts: the first card starts at the first step after the quote ("${ids[1]}")`);
    }
    if (!Array.isArray(d.guesses)) out.push('guesses: a list (empty when the lesson asks nothing)');
    else for (const g of d.guesses) {
      if (!g || !has(g.beat)) { out.push(`guesses: ${JSON.stringify(g && g.beat)} is not a beat id`); continue; }
      if (!g.q || !g.opts || typeof g.opts !== 'object' || !Object.keys(g.opts).length) out.push(`guesses: "${g.beat}" needs q and opts`);
      else {
        // right: one key, or a list when more than one answer is right
        const rights = Array.isArray(g.right) ? g.right : [g.right];
        if (!rights.length) out.push(`guesses: "${g.beat}" right key: none given`);
        for (const r of rights) if (!Object.prototype.hasOwnProperty.call(g.opts, r)) out.push(`guesses: "${g.beat}" right key ${JSON.stringify(r)} is not one of its opts`);
      }
      if (g.see !== undefined && !has(g.see)) out.push(`guesses: "${g.beat}" see ${JSON.stringify(g.see)} is not a beat id`);
    }
    const all = [d.key, ...(d.keep || [])].join(' ');
    for (const m of all.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) if (/^c-/.test(c) && !COLORS.includes(c)) out.push(`unknown color class ${c}`);
    return out;
  }

  // ------------------------------------------------------------------ the summary in a lesson
  function mount(player) {
    const d = root.LESSON_SUMMARY, thumbs = root.LESSON_SUMMARY_THUMBS || {};
    const app = document.getElementById('app'), wrap = player.dom.stageWrap;
    if (!d || !app || !wrap) return null;
    const problems = validate(d, player.beats);
    if (problems.length) { console.error('lesson summary: ' + problems.join('; ')); return null; }
    const ids = player.beats.map((b) => b.id), at = (id) => ids.indexOf(id), LAST = ids.length - 1;
    const title = (root.LESSON && root.LESSON.title) || '';
    const learn = () => player.lessonMode !== 'teach';
    const next = { href: app.dataset.nextHref || '', title: app.dataset.nextTitle || '' };

    // the button, top left beside the back zone
    const btn = document.createElement('button');
    btn.id = 'summary-btn'; btn.type = 'button'; btn.className = 'qs-btn';
    btn.innerHTML = '<svg viewBox="0 0 22 16" aria-hidden="true"><path d="M3 4 H19 M3 8 H15 M3 12 H17"/></svg><span>Lesson summary</span>';
    app.appendChild(btn);
    const label = btn.querySelector('span');
    // the overlay: a header strip with the way back, the scrolling summary, and a layer for words and stills in flight
    const box = document.createElement('section');
    box.id = 'summary'; box.className = 'qs'; box.hidden = true; box.setAttribute('aria-label', 'Lesson summary');
    box.innerHTML = `<div class="qs-head"><span>${esc(title)} · lesson summary</span><button type="button" class="qs-close" data-close>Back to the lesson</button></div><div class="qs-body" tabindex="-1"></div>`;
    const fly = document.createElement('div'); fly.className = 'qs-fly';
    app.appendChild(box); app.appendChild(fly);
    const body = box.querySelector('.qs-body');

    // the button never sits on the mode label or the way home: full label, else the icon alone, else below them
    const others = () => ['mode-label', 'quantl-home'].map((id) => document.getElementById(id)).filter((e) => e && !e.hidden && e.offsetParent !== null);
    const hits = () => { const r = btn.getBoundingClientRect(); return others().some((m) => { const q = m.getBoundingClientRect(); return Math.min(r.right, q.right) - Math.max(r.left, q.left) > -8 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > -4; }); };
    // (it writes only what changed, and watches only the others, so it can never set itself off)
    const look = (icon, top) => {
      if (label.hidden !== icon) label.hidden = icon;
      if (btn.classList.contains('icon') !== icon) btn.classList.toggle('icon', icon);
      if (icon) { if (btn.getAttribute('aria-label') !== 'Lesson summary') btn.setAttribute('aria-label', 'Lesson summary'); } else if (btn.hasAttribute('aria-label')) btn.removeAttribute('aria-label');
      if (btn.style.top !== top) btn.style.top = top;
    };
    function fit() {
      look(false, '');
      if (!hits()) return;
      look(true, '');
      if (hits()) look(true, (Math.max(...others().map((m) => m.getBoundingClientRect().bottom)) + 6) + 'px');
    }
    fit(); root.addEventListener('resize', fit);
    if (root.MutationObserver) {
      const mo = new MutationObserver(fit);
      for (const el of [player.dom.modeLabel, document.getElementById('quantl-home')]) if (el) mo.observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
    }

    // ---------------------------------------------------------------- the page
    const partOf = (beatId) => { const i = at(beatId); let k = 0; d.parts.forEach((p, j) => { if (at(p.beat) <= i) k = j; }); return k; };
    const rows = () => { const g = player.guesses(); return d.guesses.map((x) => ({ ...x, see: x.see || x.beat, mine: g[x.beat], ok: (Array.isArray(x.right) ? x.right : [x.right]).includes(g[x.beat]), part: partOf(x.beat) })).map((x) => ({ ...x, has: x.mine !== undefined })); };
    const chips = (k, rs) => learn() ? rs.filter((r) => r.part === k && r.has).map((r) => `<span class="qs-chip ${r.ok ? 'right' : 'wrong'}" title="${esc(r.q)}">${r.ok ? '✓' : '✗'}</span>`).join('') : '';
    function ledger(rs) {
      if (!learn() || !d.guesses.length) return '';
      const done = rs.filter((r) => r.has);
      if (!done.length) return '<div data-a="ledger"><h3>Your guesses</h3><p class="qs-sub">No guesses saved yet. They show up here as you answer them in the lesson.</p></div>';
      return `<div data-a="ledger"><h3>Your guesses</h3><p class="qs-score">${done.filter((r) => r.ok).length} of ${done.length} right the first time</p><table class="qs-ledger"><tbody>${rs.map((r) => `<tr>
        <td class="m">${!r.has ? '' : r.ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>'}</td><td class="q">${esc(r.q)}</td>
        <td class="g">${!r.has ? '<span class="qs-muted">skipped</span>' : (r.opts[r.mine] !== undefined ? r.opts[r.mine] : '?')}</td><td class="t">${r.ok ? '' : (Array.isArray(r.right) ? r.right : [r.right]).map((k) => r.opts[k]).join(' or ')}</td>
        <td><button type="button" data-go="${esc(r.see)}">See why</button></td></tr>`).join('')}</tbody></table></div>`;
    }
    function render() {
      const rs = rows();
      body.innerHTML = `<div class="qs-hero"><div>
          <h2 data-a="title">${esc(title)}</h2><p class="qs-sub" data-a="title">${learn() ? 'What you learned' : 'Summary'}</p>
          <div class="qs-key" data-a="key">${d.key}</div>
          <ol class="qs-keep">${d.keep.map((k) => `<li data-a="keep">${k}</li>`).join('')}</ol></div>
        <div class="qs-fig"><svg viewBox="${d.hero.viewBox}" aria-hidden="true">${d.hero.svg}</svg></div></div>
        ${d.strip ? `<div class="qs-strip" style="--n:${d.strip.length}">${d.strip.map((s) => `<button class="qs-kind" type="button" data-a="kind" data-go="${esc(s.beat)}"><svg viewBox="0 0 62 42" aria-hidden="true">${s.svg}</svg><b>${s.value}</b><span>${s.label}</span></button>`).join('')}</div>` : ''}
        <h3 data-a="parts">Go back to a part</h3>
        <div class="qs-track"><svg class="qs-line" aria-hidden="true"></svg><div class="qs-cards" style="--n:${d.parts.length}">${d.parts.map((p, k) => `<button class="qs-card" type="button" data-a="card" data-k="${k}" data-go="${esc(p.beat)}">${thumbs[p.beat] ? `<img src="${thumbs[p.beat]}" alt="">` : '<span class="qs-noimg"></span>'}<b>${esc(p.title)}</b><span class="qs-chips">${chips(k, rs)}</span></button>`).join('')}</div></div>
        <div class="qs-lower">${ledger(rs)}${next.href ? `<div class="qs-next" data-a="next"><span>Next: ${esc(next.title)}</span><a href="${esc(next.href)}">Next lesson</a></div>` : ''}</div>`;
      trackKey = ''; layoutTrack();
    }
    let trackKey = '';
    function layoutTrack() {
      const tw = body.querySelector('.qs-track'); if (!tw || box.hidden) return;
      const cards = [...tw.querySelectorAll('.qs-card')], n = cards.length;
      const wrapped = n > 1 && cards[n - 1].offsetTop > cards[0].offsetTop + 4;
      tw.classList.toggle('wrapped', wrapped);
      if (wrapped || !n) return;
      const W = tw.clientWidth, pts = cards.map((c, i) => [c.offsetLeft + c.offsetWidth / 2, 42 - (n > 1 ? i * 32 / (n - 1) : 0)]);
      const key = W + '|' + pts.join(' '); if (key === trackKey) return; trackKey = key;
      tw.querySelector('.qs-line').innerHTML = `<path data-a="trackline" pathLength="1" d="M-6 46 L${pts.map((p) => p.join(' ')).join(' L')} L${W + 6} 8"/>` +
        pts.map((p, i) => `<g data-a="stop" data-stop="${i}"><path d="M${p[0]} ${p[1]} V52"/><circle cx="${p[0]}" cy="${p[1]}" r="7"/></g>`).join('');
    }
    if (root.ResizeObserver) new ResizeObserver(() => layoutTrack()).observe(box);

    // ---------------------------------------------------------------- motion
    let anims = [], intro = false, timer = 0;
    const ease = 'cubic-bezier(.65,0,.35,1)', out = 'cubic-bezier(.2,.8,.2,1)';
    const A = (el, kf, o) => { if (!el || !el.animate) return null; const a = el.animate(kf, Object.assign({ fill: 'both', easing: ease }, o)); anims.push(a); return a; };
    const all = (s) => [...box.querySelectorAll(s)];
    const draw = (el, delay, duration) => A(el, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { delay, duration });
    const fade = (el, delay, duration = 380, dy = 0) => A(el, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }], { delay, duration, easing: out });
    const pop = (el, delay, duration) => { if (el && el.style) { el.style.transformBox = 'fill-box'; el.style.transformOrigin = '50% 50%'; } return A(el, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }], { delay, duration, easing: 'cubic-bezier(.3,1.6,.5,1)' }); };
    // along a straight path, turned by data-rot degrees; it fades out at the end when it has data-leave
    const move = (el, delay, duration) => {
      const f = el.dataset.from.trim().split(/\s+/).map(Number), t = el.dataset.to.trim().split(/\s+/).map(Number), rot = ` rotate(${+el.dataset.rot || 0}deg)`;
      const leave = el.dataset.leave !== undefined;
      return A(el, [{ transform: `translate(${f[0]}px,${f[1]}px)${rot}`, opacity: 1 }, { transform: `translate(${t[0]}px,${t[1]}px)${rot}`, opacity: 1, offset: leave ? 0.88 : 1 }, ...(leave ? [{ transform: `translate(${t[0] + (t[0] - f[0]) * 0.1}px,${t[1] + (t[1] - f[1]) * 0.1}px)${rot}`, opacity: 0 }] : [])], { delay, duration, easing: 'cubic-bezier(.4,0,.6,1)' });
    };
    function settle() { intro = false; clearTimeout(timer); anims.forEach((a) => a.cancel()); anims = []; fly.innerHTML = ''; }
    // a word flies from the figure into the formula: drawn where it lands, started from where it was
    function flyWord(src, dst, delay, duration) {
      if (!src || !dst) return;
      const fr = app.getBoundingClientRect(), s = src.getBoundingClientRect(), t = dst.getBoundingClientRect();
      if (!t.height || !s.height) return;
      const w = document.createElement('span');
      w.innerHTML = dst.innerHTML; w.className = 'qs-word ' + dst.className;
      w.style.left = (t.left - fr.left) + 'px'; w.style.top = (t.top - fr.top) + 'px'; w.style.fontSize = getComputedStyle(dst).fontSize;
      w.style.opacity = '0'; // seen only while it flies: before, the figure's own word shows; after, the formula's
      fly.appendChild(w);
      const k = s.height / t.height;
      anims.push(w.animate([{ transform: `translate(${s.left - t.left}px,${s.top - t.top}px) scale(${k})`, opacity: 1 }, { transform: 'none', opacity: 1 }], { delay, duration, easing: ease, fill: 'none' }));
      A(dst, [{ opacity: 0 }, { opacity: 0 }], { duration: delay + duration, fill: 'none' });
    }
    function playIntro() {
      settle(); intro = true; body.scrollTop = 0;
      if (reduced()) { settle(); return; }
      const one = (s) => box.querySelector(`[data-a="${s}"]`);
      A(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 120 });
      all('[data-a="title"]').forEach((t) => fade(t, 300, 500, 10));
      // the lesson's own figure draws itself
      for (const [name, how, t0, dur] of d.hero.steps) {
        all(`.qs-fig [data-a="${name}"]`).forEach((el) => (how === 'draw' ? draw : how === 'pop' ? pop : how === 'move' ? move : (e, a, b) => fade(e, a, b, 6))(el, t0 + 250, dur));
      }
      const T = d.hero.end + 250;
      const key = one('key');
      fade(key, T, 400);
      [...key.querySelectorAll('[data-fly]')].forEach((dst, i) => flyWord(box.querySelector(`.qs-fig [data-fly-src="${dst.dataset.fly}"]`), dst, T + 150 + i * 100, 750));
      all('[data-a="keep"]').forEach((k, i) => fade(k, T + 700 + i * 160, 420, 10));
      all('[data-a="kind"]').forEach((k, i) => fade(k, T + 1000 + i * 110, 380, 12));
      fade(one('parts'), T + 1200, 300);
      draw(one('trackline'), T + 1250, 800);
      all('[data-a="stop"]').forEach((s, i) => { s.style.transformBox = 'fill-box'; s.style.transformOrigin = '50% 0'; A(s, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }], { delay: T + 1350 + i * 95, duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' }); });
      all('[data-a="card"]').forEach((c, i) => fade(c, T + 1400 + i * 95, 520, 28));
      // a chip lands yellow, like a guess, then turns right or wrong, as in the lesson
      all('.qs-chip').forEach((c, i) => A(c, [{ transform: 'scale(0)', background: '#FFFF00', color: 'transparent' }, { transform: 'scale(1)', background: '#FFFF00', color: 'transparent', offset: 0.35 }, { transform: 'scale(1)', background: '#FFFF00', color: 'transparent', offset: 0.7 }, { transform: 'scale(1)', background: c.classList.contains('right') ? '#83C167' : '#FC6255', color: '#000000' }], { delay: T + 2100 + i * 80, duration: 1000, easing: 'linear' }));
      fade(one('ledger'), T + 2500, 500, 12); fade(one('next'), T + 2700, 500, 12);
      timer = setTimeout(() => { if (intro) settle(); }, T + 4000);
    }

    // ---------------------------------------------------------------- open, close, zoom
    let fromZoom = false, keptScroll = 0, isOpen = false;
    function open(o = {}) {
      if (isOpen) return;
      isOpen = true; box.hidden = false; app.classList.add('qs-open');
      render();
      const quiet = fromZoom && !o.intro; fromZoom = false;
      box.querySelector('.qs-close').focus({ preventScroll: true });
      if (quiet) { settle(); body.scrollTop = keptScroll; return; }
      if (!reduced()) anims.push(wrap.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(.9)', filter: 'brightness(.3) blur(3px)' }], { duration: 520, easing: ease }));
      playIntro();
    }
    function close() {
      if (!isOpen) return;
      settle(); isOpen = false; app.classList.remove('qs-open');
      const done = () => { box.hidden = true; btn.focus({ preventScroll: true }); };
      if (reduced()) return done();
      wrap.animate([{ transform: 'scale(.9)', filter: 'brightness(.3) blur(3px)' }, { transform: 'none', filter: 'none' }], { duration: 480, easing: ease });
      box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish = done;
    }
    // a card's still grows from its place to fill the stage, and the lesson takes over at that part
    function zoomInto(card, beatId) {
      settle();
      fromZoom = true; keptScroll = body.scrollTop;
      const img = card && card.querySelector('img');
      isOpen = false; app.classList.remove('qs-open');
      armed = false; // reaching the end again reopens it (quietly)
      player.goTo(at(beatId));
      if (!img || reduced()) { box.hidden = true; return; }
      const fr = app.getBoundingClientRect(), r = img.getBoundingClientRect(), H = fr.width * 418 / 1013;
      const z = document.createElement('div'); z.className = 'qs-zoom'; z.innerHTML = `<img src="${img.getAttribute('src')}" alt="">`;
      fly.appendChild(z);
      const pos = (x, y, w, h, rad) => ({ left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', borderRadius: rad + 'px' });
      const grow = z.animate([pos(r.left - fr.left, r.top - fr.top, r.width, r.height, 5), pos(0, Math.max(0, (fr.height - H) * 0.35), fr.width, Math.min(H, fr.height), 0)], { duration: 560, easing: ease, fill: 'forwards' });
      box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
      grow.onfinish = () => {
        box.hidden = true; box.getAnimations().forEach((a) => a.cancel());
        z.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 250, fill: 'forwards' }).onfinish = () => z.remove();
      };
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-go],[data-close]');
      if (intro) { settle(); if (!b || b.dataset.close === undefined) return; } // a tap during the intro only skips it
      if (!b) return;
      if (b.dataset.close !== undefined) return close();
      zoomInto(b.classList.contains('qs-card') ? b : null, b.dataset.go);
    });
    // a card and its stop on the track light up together
    box.addEventListener('pointerover', (e) => {
      const c = e.target.closest('.qs-card');
      all('[data-stop]').forEach((s) => s.classList.toggle('lit', !!c && s.dataset.stop === c.dataset.k));
    });
    btn.addEventListener('click', () => open());
    // while it is open, the lesson's keys stay with the summary
    root.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (intro && (e.key === ' ' || e.key === 'Enter')) { settle(); }
      if (!box.contains(e.target) || ['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp'].includes(e.key)) e.stopPropagation();
    }, true);

    // it opens by itself once each time the last step ends
    let armed = true;
    const setMode = player.setMode.bind(player);
    player.setMode = (m) => {
      setMode(m);
      if (player.i !== LAST || m !== 'done') { if (player.i !== LAST) armed = true; return; }
      if (!armed) return;
      armed = false;
      setTimeout(() => { if (player.i === LAST && player.mode === 'done') open(); }, reduced() ? 0 : 700);
    };
    // button and fit: the player keeps its direction line clear of the button (Player.clearCorner)
    return { open, close, get isOpen() { return isOpen; }, get intro() { return intro; }, button: btn, fit };
  }

  root.QSummary = { validate, mount };
})(window);

