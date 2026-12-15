/* src/player.js */
// Runs the lesson as a list of beats. One press per beat; guess beats lock Continue until
// the learner commits. Any beat's starting picture is rebuilt by replaying earlier beats instantly.
(function (root) {
  const MODE_KEY = 'lesson-mode';
  const CANCEL = { cancelled: true };
  const lessonKey = () => 'lesson-v1:' + String((root.LESSON && root.LESSON.title) || 'lesson').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const storage = {
    get() { try { return JSON.parse(root.localStorage.getItem(lessonKey()) || 'null'); } catch (e) { return null; } },
    set(v) { try { root.localStorage.setItem(lessonKey(), JSON.stringify(v)); } catch (e) { /* storage blocked */ } },
  };
  const modeStore = {
    get() { try { const v = root.localStorage.getItem(MODE_KEY); return v === 'teach' || v === 'learn' ? v : null; } catch (e) { return null; } },
    set(v) { try { root.localStorage.setItem(MODE_KEY, v); } catch (e) { /* storage blocked */ } },
  };

  // A formula is made of inline blocks, so the browser may break the line between it and a period or comma right after
  // it, leaving the punctuation alone at the start of the next line. Move that punctuation into the formula's word behind
  // a word joiner (U+2060), which forbids only that one break: a long formula can still wrap inside itself as before.
  // (Takes the punctuation off the front of parts[i + 1].)
  function glueAfter(m, parts, i) {
    const next = parts[i + 1], p = next && /^[.,;:!?)\]’”]+/.exec(next);
    if (!p) return m;
    parts[i + 1] = next.slice(p[0].length);
    return `${m}\u2060${escHTML(p[0])}`;
  }

  function captionHTML(text) {
    const parts = String(text).split(/(\$[^$]+\$)/);
    let html = '';
    for (let pi = 0; pi < parts.length; pi++) {
      const part = parts[pi];
      if (!part) continue;
      if (part[0] === '$' && part.length > 1 && part[part.length - 1] === '$') {
        let m;
        try { m = katex.renderToString(part.slice(1, -1), { throwOnError: false }); } catch (e) { m = part; }
        html += `<span class="w">${glueAfter(m, parts, pi)}</span>`;
      } else {
        // **bold** and *italic* runs may span several words
        for (const seg of part.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
          if (!seg) continue;
          let tag = null, body = seg;
          if (/^\*\*[^*]+\*\*$/.test(seg)) { tag = 'b'; body = seg.slice(2, -2); }
          else if (/^\*[^*]+\*$/.test(seg)) { tag = 'i'; body = seg.slice(1, -1); }
          for (const tok of body.split(/(\s+)/)) {
            if (!tok) continue;
            if (/^\s+$/.test(tok)) html += ' ';
            else html += `<span class="w">${tag ? `<${tag}>${tok}</${tag}>` : tok}</span>`;
          }
        }
      }
    }
    return `<span class="cap">${html}</span>`;
  }

  // ------------------------------------------------------------ tint: color-linked captions
  // A tint entry [pattern, color(, scope)] colors every whole-token occurrence of `pattern` in what the player shows:
  // inside $tex$ it wraps the TeX fragment in \textcolor{color}{...}; outside it wraps the plain word(s) in a colored span.
  // scope 'tex' or 'text' limits an entry to one of the two. Longest patterns win where matches overlap.
  const RIGHT_WRONG = { '#83c167': 'right', '#fc6255': 'wrong' };
  const escHTML = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function normColor(c) {
    if (typeof c !== 'string') return null;
    c = c.trim().toLowerCase();
    if (/^#[0-9a-f]{3}$/.test(c)) return '#' + c.slice(1).split('').map((x) => x + x).join('');
    if (/^#[0-9a-f]{6}$/.test(c) || /^[a-z]{3,20}$/.test(c)) return c;
    return null;
  }
  // One entry, checked: { pattern, color, scope } | { pattern, remove: true } | a string saying why it was refused.
  function checkTint(e) {
    if (!Array.isArray(e) || e.length < 2) return `tint: an entry must be [pattern, color], got ${JSON.stringify(e)}`;
    const [pattern, color, scope] = e;
    if (typeof pattern !== 'string' || !pattern.trim()) return `tint: the pattern must be a non-empty string, got ${JSON.stringify(pattern)}`;
    if (scope != null && scope !== 'tex' && scope !== 'text') return `tint: scope must be 'tex' or 'text', got ${JSON.stringify(scope)} for "${pattern}"`;
    if (color === null || color === false) return { pattern: pattern.trim(), remove: true };
    const c = normColor(color);
    if (!c) return `tint: "${color}" is not a color (use #rrggbb) for "${pattern}"`;
    if (RIGHT_WRONG[c]) return `tint: ${color} means ${RIGHT_WRONG[c]}; green and red are only for right and wrong, so "${pattern}" is not tinted`;
    return { pattern: pattern.trim(), color: c, scope: scope || null };
  }
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // compile a Map pattern -> { color, scope } into a list, longest pattern first
  function compileTint(map) {
    const out = [];
    for (const [pattern, v] of map) out.push({ pattern, color: v.color, scope: v.scope, re: new RegExp(pattern.split(/\s+/).map(reEsc).join('\\s+'), 'g') });
    return out.sort((a, b) => b.pattern.length - a.pattern.length || (a.pattern < b.pattern ? -1 : 1));
  }
  // Non-overlapping matches, longest pattern first; ok(s, e, t) decides whether a candidate counts.
  function findTint(src, tints, scope, ok) {
    const taken = [];
    for (const t of tints) {
      if (t.scope && t.scope !== scope) continue;
      t.re.lastIndex = 0;
      let m;
      while ((m = t.re.exec(src))) {
        const s = m.index, e = s + m[0].length;
        t.re.lastIndex = s + 1;
        if (e === s || !ok(s, e, t)) continue;
        if (taken.some((r) => s < r.e && r.s < e)) continue;
        taken.push({ s, e, color: t.color });
      }
    }
    return taken.sort((a, b) => a.s - b.s);
  }
  const wordCh = (ch) => !!ch && /[\p{L}\p{N}_]/u.test(ch);
  const plainOk = (src) => (s, e) => !(wordCh(src[s]) && wordCh(src[s - 1])) && !(wordCh(src[e - 1]) && wordCh(src[e]));
  // TeX: whole tokens only (a run of letters and digits is one token), never part of a command name, never inside
  // \textcolor{..}{..} or \color{..} (the author's own color wins), never an environment name or a length.
  function groupEnd(tex, i) { // i at '{': index after its matching '}' (or -1)
    let d = 0;
    for (let k = i; k < tex.length; k++) {
      const ch = tex[k];
      if (ch === '\\') { k++; continue; }
      if (ch === '{') d++;
      else if (ch === '}' && --d === 0) return k + 1;
    }
    return -1;
  }
  function texGuards(tex) {
    const guards = [];
    const re = /\\([a-zA-Z]+|.)/g;
    let m;
    while ((m = re.exec(tex))) {
      const s = m.index, name = m[1];
      let e = s + m[0].length;
      const groups = { textcolor: 2, color: 1, colorbox: 2, fcolorbox: 3, begin: 1, end: 1, hspace: 1, vspace: 1, kern: 0, mkern: 0, rule: 2, raisebox: 1 }[name];
      if (groups) {
        let k = e;
        for (let g = 0; g < groups; g++) {
          while (tex[k] === ' ') k++;
          if (tex[k] !== '{') break;
          const ge = groupEnd(tex, k);
          if (ge < 0) break;
          k = ge;
        }
        e = k;
        re.lastIndex = Math.max(re.lastIndex, e);
      }
      guards.push({ s, e });
    }
    return guards;
  }
  const texWord = (ch) => !!ch && /[A-Za-z0-9]/.test(ch);
  function tintTex(tex, tints) {
    const guards = texGuards(tex);
    const ok = (s, e) => {
      if (texWord(tex[s]) && (texWord(tex[s - 1]) || tex[s - 1] === '\\')) return false;
      if (tex[s] === '\\' && tex[s - 1] === '\\') return false;
      if (texWord(tex[e - 1]) && texWord(tex[e])) return false;
      if (tex[e - 1] === '\\') return false;
      for (const g of guards) if (s < g.e && g.s < e && !(s <= g.s && g.e <= e)) return false;
      let d = 0;
      for (let k = s; k < e; k++) {
        if (tex[k] === '\\') { k++; continue; }
        if (tex[k] === '{') d++;
        else if (tex[k] === '}' && --d < 0) return false;
      }
      return d === 0;
    };
    const hits = findTint(tex, tints, 'tex', ok);
    if (!hits.length) return tex;
    let out = '', at = 0;
    for (const h of hits) {
      const before = tex.slice(0, h.s).replace(/\s+$/, '');
      // after ^, _ or a command the colored part is one argument, so it gets braces of its own
      const brace = /[\^_]$/.test(before) || /\\[a-zA-Z]+$/.test(before);
      const frag = `\\textcolor{${h.color}}{${tex.slice(h.s, h.e)}}`;
      out += tex.slice(at, h.s) + (brace ? `{${frag}}` : frag);
      at = h.e;
    }
    return out + tex.slice(at);
  }
  // Plain text with its tinted stretches wrapped; everything is escaped.
  function tintPlain(src, ranges, from, to) {
    let html = '', k = from;
    for (const r of ranges) {
      if (r.e <= k || r.s >= to) continue;
      const s = Math.max(r.s, k), e = Math.min(r.e, to);
      if (s > k) html += escHTML(src.slice(k, s));
      html += `<span class="tint" style="color:${r.color}">${escHTML(src.slice(s, e))}</span>`;
      k = e;
    }
    if (k < to) html += escHTML(src.slice(k, to));
    return html;
  }
  // captionHTML with tints: the same markup, every caption character escaped, tinted tokens colored.
  // With no tints it is captionHTML itself, so lessons without `tint` render exactly as before.
  function tintedCaptionHTML(text, tints) {
    if (!tints || !tints.length) return captionHTML(text);
    const parts = String(text).split(/(\$[^$]+\$)/);
    let html = '';
    for (let pi = 0; pi < parts.length; pi++) {
      const part = parts[pi];
      if (!part) continue;
      if (part[0] === '$' && part.length > 1 && part[part.length - 1] === '$') {
        const src = part.slice(1, -1);
        let tex = tintTex(src, tints), m;
        if (tex !== src) {
          // a tint must never break a formula: if the tinted TeX does not parse, show it untinted
          try { katex.renderToString(tex, { throwOnError: true }); } catch (e) { tex = src; }
        }
        try { m = katex.renderToString(tex, { throwOnError: false }); } catch (e) { m = escHTML(part); }
        html += `<span class="w">${glueAfter(m, parts, pi)}</span>`;
      } else {
        for (const seg of part.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
          if (!seg) continue;
          let tag = null, body = seg;
          if (/^\*\*[^*]+\*\*$/.test(seg)) { tag = 'b'; body = seg.slice(2, -2); }
          else if (/^\*[^*]+\*$/.test(seg)) { tag = 'i'; body = seg.slice(1, -1); }
          const ranges = findTint(body, tints, 'text', plainOk(body));
          const re = /\s+|\S+/g;
          let t;
          while ((t = re.exec(body))) {
            if (/^\s/.test(t[0])) { html += ' '; continue; }
            const inner = tintPlain(body, ranges, t.index, t.index + t[0].length);
            html += `<span class="w">${tag ? `<${tag}>${inner}</${tag}>` : inner}</span>`;
          }
        }
      }
    }
    return `<span class="cap">${html}</span>`;
  }

  class Player {
    constructor(beats, scene, dom, lessonMode) {
      this.beats = beats; this.scene = scene; this.dom = dom;
      this.lessonMode = lessonMode === 'teach' ? 'teach' : 'learn';
      this.say_ = { learn: '', teach: undefined };
      this.i = 0; this.gen = 0; this.mode = 'idle';
      this.state = {};   // per-beat memory: committed guesses, explore progress
      this.drafts = {};  // per-beat draft guesses (survive resize)
      this.gate = null;  // current ask/explore gate
      this.ff = false;   // fast-forward requested in this beat
      this.pendingSay = null;
      this.tintErrors = new Set();
      this.baseTint = (root.LESSON && root.LESSON.tint) || null;
      this.resetTint();
      this.reduced = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (this.reduced) scene.timeScale = 0.3;
      // a double-click counts once: its second click (detail 2) would skip the new beat's animation
      // after a mouse or touch click the button gives up focus, so Space and Enter keep meaning "continue"
      const unfocus = (e) => { if (e.detail > 0 && e.currentTarget.blur) e.currentTarget.blur(); };
      dom.next.addEventListener('click', (e) => { unfocus(e); if (e.detail > 1) return; this.onNext(); });
      dom.back.addEventListener('click', (e) => { unfocus(e); if (e.detail > 1) return; this.onBack(); });
      document.addEventListener('keydown', (e) => this.onKey(e));
      if (dom.modeLabel) dom.modeLabel.addEventListener('click', (e) => { unfocus(e); if (e.detail > 1) return; this.toggleMode(); });
      this.applyMode();
      this.watchResize();
    }

    // ------------------------------------------------------------ ctx
    makeCtx(index, gen, rebuilding) {
      const P = this, beat = this.beats[index];
      const alive = () => { if (gen !== P.gen) throw CANCEL; };
      const ctx = {
        index, id: beat.id, scene: P.scene, rebuilding,
        get instant() { return P.scene.instant; },
        get size() { return P.scene.size; },
        get narrow() { return P.scene.size.w < 700; },
        get mode() { return P.lessonMode; },
        get uiScale() { return P.scene.uiScale; },
        get insets() { return Object.assign({}, P.scene.baseInsets); },
        get reduced() { return P.reduced; },
        store: (P.state[beat.id] = P.state[beat.id] || {}),
        async play(...args) { alive(); await P.scene.play(...args); alive(); },
        async wait(s = 1) { alive(); await P.scene.play(E.Wait(s)); alive(); },
        frame: (region, opts) => P.scene.frame(region, opts),
        frameNow: (region, opts) => P.scene.frameNow(region, opts),
        // learn text is the subtitle in learning mode; teach text is the direction in teaching mode
        // with no words at all, the beat's guide text is used, so the lesson and the teacher's guide cannot drift apart
        say(learn, teach) {
          alive();
          if (learn === undefined && teach === undefined && beat.guide) { learn = beat.guide.learn; teach = beat.guide.teach; }
          P.setSay(learn, teach, rebuilding || P.scene.instant);
        },
        caption(text) { alive(); P.setSay(text, undefined, rebuilding || P.scene.instant); },
        // add or replace tint entries from this beat on (going to beat k replays beats 0..k-1, so the tints follow the path)
        tint(list) { alive(); P.addTint(list); },
        poke() { P.refresh(); },
        draft: () => P.drafts[beat.id],
        // Wait for the learner to commit a guess. `widget` exposes draft, setDraft(v) and onChange.
        async ask(widget, opts = {}) {
          alive();
          const saved = P.state[beat.id] && P.state[beat.id].guess;
          if (rebuilding) {
            const v = saved !== undefined ? saved : opts.default;
            if (widget && widget.setDraft) widget.setDraft(v);
            if (widget && widget.lock) widget.lock(); // a revealed guess can't be changed later
            return v;
          }
          if (P.drafts[beat.id] !== undefined && widget.setDraft) widget.setDraft(P.drafts[beat.id]);
          widget.onChange = (v) => { P.drafts[beat.id] = v; P.refresh(); };
          P.scene.instant = false; P.ff = false;
          const value = await new Promise((resolve, reject) => {
            P.gate = { kind: 'ask', widget, resolve, reject, gen };
            P.setMode('asking');
          });
          alive();
          P.state[beat.id] = Object.assign(P.state[beat.id] || {}, { guess: value });
          ctx.store = P.state[beat.id];
          P.save();
          if (widget.lock) widget.lock();
          P.gate = null; P.setMode('running');
          return value;
        },
        // Let the learner explore until done() is true; Continue then moves on.
        async explore(spec) {
          alive();
          if (rebuilding) return;
          P.scene.instant = false; P.ff = false;
          if (spec.onChangeHook) spec.onChangeHook(() => P.refresh());
          await new Promise((resolve, reject) => {
            P.gate = { kind: 'explore', spec, resolve, reject, gen };
            P.setMode('exploring');
          });
          alive();
          P.gate = null;
        },
      };
      return ctx;
    }

    // ------------------------------------------------------------ navigation
    async goTo(i, { animate = true, fresh = true, resize = false } = {}) {
      i = Math.max(0, Math.min(this.beats.length - 1, i));
      const gen = ++this.gen;
      if (this.gate) { const g = this.gate; this.gate = null; g.reject(CANCEL); }
      const id = this.beats[i].id;
      if (fresh) { delete this.state[id]; delete this.drafts[id]; }
      const finishedHere = resize && this.i === i && (this.mode === 'done' || (this.state[id] && this.state[id].guess !== undefined));
      this.i = i; this.ff = false;
      document.body.dataset.beat = i; document.body.dataset.beatId = id;
      this.scene.clear();
      this.scene.measure();
      this.updateInsets();
      this.pendingSay = null;
      this.resetTint(); // tints come from the lesson, then from beats 0..i as they replay
      this.dom.progress.style.width = `${((i + 1) / this.beats.length * 100).toFixed(3)}%`;
      this.setMode('rebuild');
      try {
        this.scene.instant = true;
        const upto = finishedHere ? i + 1 : i;
        for (let j = 0; j < upto; j++) await this.beats[j].run(this.makeCtx(j, gen, true));
        if (gen !== this.gen) return;
        this.scene.render();
        if (this.pendingSay) { this.showSay(this.pendingSay.learn, this.pendingSay.teach, true, this.pendingSay.tint); this.pendingSay = null; }
        if (finishedHere) { this.scene.instant = false; this.setMode('done'); return; }
        this.scene.instant = !animate;
        this.setMode('running');
        if (fresh) this.save();
        await this.beats[i].run(this.makeCtx(i, gen, false));
        if (gen !== this.gen) return;
        this.scene.instant = false;
        this.setMode('done');
      } catch (e) {
        if (e !== CANCEL) { console.error(e); this.scene.instant = false; this.setMode('done'); }
      }
    }
    guesses() {
      const g = {};
      for (const k in this.state) if (this.state[k] && this.state[k].guess !== undefined) g[k] = this.state[k].guess;
      return g;
    }
    save() { storage.set({ i: this.i, guesses: this.guesses() }); }
    onNext() {
      const m = this.mode;
      if (m === 'running') { this.ff = true; this.scene.instant = true; this.scene.fastForward(); return; }
      if (m === 'asking' && this.gate && this.gate.widget.draft !== undefined) {
        const g = this.gate; this.gate = null; g.resolve(g.widget.draft); return;
      }
      if (m === 'exploring' && this.gate && this.gate.spec.done()) {
        const g = this.gate; this.gate = null; this.setMode('running'); g.resolve(); return;
      }
      if (m === 'asking' || m === 'exploring') { this.nudge(); return; } // locked: say what to do, change nothing
      if (m === 'done' && this.i < this.beats.length - 1) this.goTo(this.i + 1);
    }
    onBack() { if (this.i > 0 && this.mode !== 'rebuild') this.goTo(this.i - 1); }
    nudge() {
      const el = this.lessonMode === 'teach' ? this.dom.direction : this.dom.caption;
      if (!el) return;
      el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
      clearTimeout(this.nudgeTimer);
      this.nudgeTimer = setTimeout(() => el.classList.remove('nudge'), 600);
    }
    locked() { return this.dom.next.getAttribute('aria-disabled') === 'true'; }
    onKey(e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const t = e.target;
      const role = t && t.getAttribute ? t.getAttribute('role') : null;
      const onSlider = role === 'slider';
      const onButton = t && (t.tagName === 'BUTTON' || role === 'button');
      const k = e.key;
      if ((k === 'ArrowRight' && !onSlider) || k === 'PageDown') { e.preventDefault(); this.onNext(); }
      else if ((k === 'ArrowLeft' && !onSlider) || k === 'PageUp') { e.preventDefault(); this.onBack(); }
      else if ((k === ' ' || k === 'Enter') && !onButton && !onSlider) { e.preventDefault(); this.onNext(); }
      else if ((k === 't' || k === 'T') && !(t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) { e.preventDefault(); this.toggleMode(); }
    }

    // ------------------------------------------------------------ the two modes
    // Insets the camera keeps clear: the two edge zones, plus the subtitle band (learn) or the direction line (teach).
    updateInsets() {
      const narrow = this.scene.size.w < 700;
      const zone = narrow ? 48 : 64;
      const px = (cs, k) => parseFloat(cs[k]) || 0;
      let top = 8, bottom = 8;
      // keep the direction line clear of the mode label, whatever its width
      const ml = this.dom.modeLabel;
      if (ml && !ml.hidden && this.dom.direction) {
        const lr = ml.getBoundingClientRect();
        if (lr.width > 0) this.dom.direction.style.right = Math.max(0, root.innerWidth - lr.left + 8) + 'px';
      }
      if (this.dom.direction) this.clearCorner(this.dom.direction, narrow ? 2 : 1);
      if (this.lessonMode === 'learn') {
        top = 44; // the mode label sits in the top-right corner
        const cs = getComputedStyle(this.dom.caption);
        const lh = parseFloat(cs.lineHeight) || px(cs, 'fontSize') * 1.3;
        bottom = Math.ceil((narrow ? 3 : 2) * lh + px(cs, 'paddingTop') + px(cs, 'paddingBottom') + px(cs, 'bottom') + 10);
      } else {
        const cs = getComputedStyle(this.dom.direction);
        const lh = parseFloat(cs.lineHeight) || px(cs, 'fontSize') * 1.25;
        top = Math.ceil(px(cs, 'top') + (narrow ? 2 : 1) * lh + 10);
      }
      this.scene.baseInsets = { top, right: zone, bottom, left: zone };
      this.scene.refit();
    }
    // In teaching mode the direction line starts clear of the summary button in the top-left corner (src/summary.js): beside
    // it when a short line (22em) still fits before the mode label, else below the top row, where it runs to the right edge of
    // the mode label (and of the site's link home). updateInsets reads the line's top from its style, so the camera's top
    // inset follows it down. Without a summary button, or in learning mode, the line keeps its place from style.css.
    clearCorner(dir, lines) {
      dir.style.left = ''; dir.style.top = '';
      const sum = this.summary, btn = sum && sum.button;
      if (this.lessonMode !== 'teach' || !btn || !btn.isConnected) return;
      if (sum.fit) sum.fit(); // the button settles first (full label, icon, or below the mode label)
      const b = btn.getBoundingClientRect(), wrap = (this.dom.stageWrap || dir.parentElement).getBoundingClientRect();
      if (!(b.width > 0 && b.height > 0)) return;
      const cs = getComputedStyle(dir), px = (k) => parseFloat(cs[k]) || 0;
      const lh = parseFloat(cs.lineHeight) || px('fontSize') * 1.25;
      const l = wrap.left + px('left'), t = wrap.top + px('top'), r = wrap.right - px('right');
      if (b.right <= l || b.left >= r || b.bottom <= t || b.top >= t + lines * lh) return; // not in the line's way
      const gap = 12, beside = b.right + gap;
      if (r - beside >= 22 * px('fontSize')) { dir.style.left = (beside - wrap.left) + 'px'; return; }
      const row = [btn, this.dom.modeLabel, document.getElementById('quantl-home')]
        .filter((e) => e && !e.hidden && e.getBoundingClientRect().width > 0).map((e) => e.getBoundingClientRect());
      dir.style.top = (Math.max(...row.map((q) => q.bottom)) + 6 - wrap.top) + 'px';
      const end = Math.max(...row.map((q) => q.right));
      if (end > l) dir.style.right = Math.max(0, wrap.right - end) + 'px';
    }
    applyMode() {
      document.body.dataset.lessonMode = this.lessonMode;
      this.scene.uiScale = this.lessonMode === 'teach' ? 1.25 : 1;
      const ml = this.dom.modeLabel;
      if (ml) {
        ml.hidden = false;
        ml.textContent = this.lessonMode === 'teach' ? 'Teaching mode' : 'Learning mode';
        ml.setAttribute('aria-label', `${ml.textContent}. Switch to ${this.lessonMode === 'teach' ? 'learning' : 'teaching'} mode (T)`);
      }
      this.scene.measure();
      this.updateInsets();
    }
    toggleMode() { this.setLessonMode(this.lessonMode === 'teach' ? 'learn' : 'teach'); }
    setLessonMode(mode) {
      if (mode !== 'teach' && mode !== 'learn') return;
      modeStore.set(mode);
      if (mode === this.lessonMode) return;
      this.lessonMode = mode;
      this.applyMode();
      if (this.started) this.goTo(this.i, { animate: false, fresh: false, resize: true }); // same beat, other words, guesses kept
    }

    // ------------------------------------------------------------ ui state
    setMode(m) { this.mode = m; document.body.dataset.mode = m; this.refresh(); }
    refresh() {
      const { next, back } = this.dom;
      let state = 'ready', locked = false;
      if (this.mode === 'asking') {
        locked = !this.gate || this.gate.widget.draft === undefined;
        state = locked ? 'locked' : 'check';
      } else if (this.mode === 'exploring') { locked = !this.gate || !this.gate.spec.done(); state = locked ? 'locked' : 'ready'; }
      else if (this.mode === 'rebuild') { locked = true; state = 'locked'; }
      else if (this.mode === 'done' && this.i === this.beats.length - 1) { locked = true; state = 'end'; }
      const backLocked = this.i === 0 || this.mode === 'rebuild';
      back.setAttribute('aria-disabled', backLocked ? 'true' : 'false');
      next.setAttribute('aria-disabled', locked ? 'true' : 'false');
      next.dataset.state = state;
      next.setAttribute('aria-label', state === 'check' ? 'Check' : 'Continue');
      const check = next.querySelector('.check');
      const word = state === 'check' ? 'check' : '';
      if (check.textContent !== word) check.textContent = word;
    }
    // learn text is shown as the subtitle (learning mode); teach text as the direction (teaching mode)
    setSay(learn, teach, instant) {
      if (this.mode === 'rebuild') { this.pendingSay = { learn, teach, tint: this.tintList() }; return; }
      this.showSay(learn, teach, instant);
    }
    // ------------------------------------------------------------ tint state
    resetTint() { this.tint = new Map(); this.tintC = null; if (this.baseTint) this.addTint(this.baseTint); }
    addTint(list) {
      if (!list) return;
      if (!Array.isArray(list)) { this.tintError(`tint: expected a list of [pattern, color], got ${JSON.stringify(list)}`); return; }
      if (typeof list[0] === 'string') list = [list]; // a single [pattern, color]
      for (const e of list) {
        const c = checkTint(e);
        if (typeof c === 'string') { this.tintError(c); continue; }
        if (c.remove) this.tint.delete(c.pattern);
        else this.tint.set(c.pattern, { color: c.color, scope: c.scope });
      }
      this.tintC = null;
    }
    tintError(msg) { if (this.tintErrors.has(msg)) return; this.tintErrors.add(msg); console.error(msg); }
    tintList() { if (!this.tintC) this.tintC = compileTint(this.tint); return this.tintC; }
    showSay(learn, teach, instant, tint = this.tintList()) {
      this.say_ = { learn, teach };
      const learning = this.lessonMode === 'learn';
      const on = learning ? this.dom.caption : this.dom.direction, off = learning ? this.dom.direction : this.dom.caption;
      const text = learning ? learn : teach;
      off.innerHTML = '';
      if (text == null || text === '') { on.innerHTML = ''; return; }
      on.innerHTML = tint.length ? tintedCaptionHTML(text, tint) : captionHTML(text);
      const words = [...on.querySelectorAll('.w')];
      if (instant || this.reduced) { for (const w of words) { w.style.transition = 'none'; w.classList.add('on'); } return; }
      words.forEach((w, k) => { w.style.transitionDelay = `${Math.min(k * 28, 900)}ms`; });
      requestAnimationFrame(() => requestAnimationFrame(() => words.forEach((w) => w.classList.add('on'))));
    }

    // Only a change in the window's size rebuilds the stage; the dock never changes height
    // (the caption box is a fixed height), so nothing inside the page can trigger a rebuild.
    watchResize() {
      let timer = null, last = `${root.innerWidth}x${root.innerHeight}`;
      this.rebuilds = 0;
      const onResize = () => {
        const key = `${root.innerWidth}x${root.innerHeight}`;
        if (key === last) return;
        last = key;
        clearTimeout(timer);
        timer = setTimeout(() => { this.rebuilds++; this.goTo(this.i, { animate: false, fresh: false, resize: true }); }, 150);
      };
      root.addEventListener('resize', onResize);
      root.addEventListener('orientationchange', onResize);
    }

    start() {
      const saved = storage.get();
      this.started = true;
      this.goTo(0);
      if (saved && saved.i > 0 && saved.i < this.beats.length) this.offerResume(saved.i, saved.guesses || {});
    }
    offerResume(i, guesses) {
      const box = document.createElement('div');
      box.className = 'resume';
      box.style.top = ((this.scene.baseInsets.top || 0) + 8) + 'px';
      box.innerHTML = '<span>Pick up where you left off?</span><button type="button" class="k primary" data-act="resume"><span class="kl">Resume</span></button><button type="button" class="k ghost" data-act="restart"><span class="kl">Start over</span></button>';
      box.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest && e.target.closest('button[data-act]');
        const act = btn && btn.dataset.act;
        if (!act) return;
        box.remove();
        if (act === 'resume') {
          for (const k in guesses) this.state[k] = Object.assign(this.state[k] || {}, { guess: guesses[k] });
          this.goTo(i, { animate: false, fresh: false });
        }
        else storage.set({ i: 0 });
      });
      this.dom.stageWrap.appendChild(box);
      if (root.KEY) KEY.wire(box);
    }
  }

  root.P = {
    Player, captionHTML, modeStore,
    tint: { captionHTML: tintedCaptionHTML, check: checkTint, compile: (list) => compileTint(new Map(list.map(checkTint).filter((c) => typeof c !== 'string' && !c.remove).map((c) => [c.pattern, c]))), tex: tintTex },
    start(beats, scene, dom, mode) { const p = new Player(beats, scene, dom, mode); root.player = p; if (root.QSummary && root.LESSON_SUMMARY) p.summary = root.QSummary.mount(p); p.start(); return p; },
  };
})(window);

