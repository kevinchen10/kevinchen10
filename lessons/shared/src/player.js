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

  function captionHTML(text) {
    const parts = String(text).split(/(\$[^$]+\$)/);
    let html = '';
    for (const part of parts) {
      if (!part) continue;
      if (part[0] === '$' && part.length > 1 && part[part.length - 1] === '$') {
        let m;
        try { m = katex.renderToString(part.slice(1, -1), { throwOnError: false }); } catch (e) { m = part; }
        html += `<span class="w">${m}</span>`;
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
      this.dom.progress.style.width = `${((i + 1) / this.beats.length * 100).toFixed(3)}%`;
      this.setMode('rebuild');
      try {
        this.scene.instant = true;
        const upto = finishedHere ? i + 1 : i;
        for (let j = 0; j < upto; j++) await this.beats[j].run(this.makeCtx(j, gen, true));
        if (gen !== this.gen) return;
        this.scene.render();
        if (this.pendingSay) { this.showSay(this.pendingSay.learn, this.pendingSay.teach, true); this.pendingSay = null; }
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
      if (this.mode === 'rebuild') { this.pendingSay = { learn, teach }; return; }
      this.showSay(learn, teach, instant);
    }
    showSay(learn, teach, instant) {
      this.say_ = { learn, teach };
      const learning = this.lessonMode === 'learn';
      const on = learning ? this.dom.caption : this.dom.direction, off = learning ? this.dom.direction : this.dom.caption;
      const text = learning ? learn : teach;
      off.innerHTML = '';
      if (text == null || text === '') { on.innerHTML = ''; return; }
      on.innerHTML = captionHTML(text);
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
    start(beats, scene, dom, mode) { const p = new Player(beats, scene, dom, mode); root.player = p; p.start(); return p; },
  };
})(window);
