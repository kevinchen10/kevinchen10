// Runs the lesson as a list of beats. One press per beat; guess beats lock Continue until
// the learner commits. Any beat's starting picture is rebuilt by replaying earlier beats instantly.
(function (root) {
  const KEY = 'gp-lesson-v1';
  const CANCEL = { cancelled: true };
  const storage = {
    get() { try { return JSON.parse(root.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    set(v) { try { root.localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage blocked */ } },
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
    constructor(beats, scene, dom) {
      this.beats = beats; this.scene = scene; this.dom = dom;
      this.i = 0; this.gen = 0; this.mode = 'idle';
      this.state = {};   // per-beat memory: committed guesses, explore progress
      this.drafts = {};  // per-beat draft guesses (survive resize)
      this.gate = null;  // current ask/explore gate
      this.ff = false;   // fast-forward requested in this beat
      this.captionText = '';
      this.reduced = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (this.reduced) scene.timeScale = 0.3;
      // a double-click counts once: its second click (detail 2) would skip the new beat's animation
      dom.next.addEventListener('click', (e) => { if (e.detail > 1) return; this.onNext(); });
      dom.back.addEventListener('click', (e) => { if (e.detail > 1) return; this.onBack(); });
      document.addEventListener('keydown', (e) => this.onKey(e));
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
        get reduced() { return P.reduced; },
        store: (P.state[beat.id] = P.state[beat.id] || {}),
        async play(...args) { alive(); await P.scene.play(...args); alive(); },
        async wait(s = 1) { alive(); await P.scene.play(E.Wait(s)); alive(); },
        frame: (region, opts) => P.scene.frame(region, opts),
        frameNow: (region, opts) => P.scene.frameNow(region, opts),
        caption(text) { alive(); P.setCaption(text, rebuilding || P.scene.instant); },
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
      this.setMode('rebuild');
      try {
        this.scene.instant = true;
        const upto = finishedHere ? i + 1 : i;
        for (let j = 0; j < upto; j++) await this.beats[j].run(this.makeCtx(j, gen, true));
        if (gen !== this.gen) return;
        this.scene.render();
        if (this.pendingCaption != null) { this.showCaption(this.pendingCaption, true); this.pendingCaption = null; }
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
      if (m === 'done' && this.i < this.beats.length - 1) this.goTo(this.i + 1);
    }
    onBack() { if (this.i > 0) this.goTo(this.i - 1); }
    onKey(e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const t = e.target;
      const role = t && t.getAttribute ? t.getAttribute('role') : null;
      const onSlider = role === 'slider';
      const onButton = t && (t.tagName === 'BUTTON' || role === 'button');
      if (e.key === 'ArrowRight' && !onSlider) { e.preventDefault(); if (!this.dom.next.disabled) this.onNext(); }
      else if (e.key === 'ArrowLeft' && !onSlider) { e.preventDefault(); this.onBack(); }
      else if ((e.key === ' ' || e.key === 'Enter') && !onButton && !onSlider) { e.preventDefault(); if (!this.dom.next.disabled) this.onNext(); }
    }

    // ------------------------------------------------------------ ui state
    setMode(m) { this.mode = m; document.body.dataset.mode = m; this.refresh(); }
    refresh() {
      const { next, back } = this.dom;
      back.disabled = this.i === 0 || this.mode === 'rebuild';
      let label = 'Continue', disabled = false;
      if (this.mode === 'asking') { label = 'Check'; disabled = !this.gate || this.gate.widget.draft === undefined; }
      else if (this.mode === 'exploring') { disabled = !this.gate || !this.gate.spec.done(); }
      else if (this.mode === 'rebuild') disabled = true;
      else if (this.mode === 'done' && this.i === this.beats.length - 1) disabled = true;
      next.textContent = label; next.disabled = disabled;
    }
    setCaption(text, instant) {
      this.captionText = text;
      if (this.mode === 'rebuild') { this.pendingCaption = text; return; }
      this.showCaption(text, instant);
    }
    showCaption(text, instant) {
      const el = this.dom.caption;
      el.innerHTML = captionHTML(text);
      const words = [...el.querySelectorAll('.w')];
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
      this.goTo(0);
      if (saved && saved.i > 0 && saved.i < this.beats.length) this.offerResume(saved.i, saved.guesses || {});
    }
    offerResume(i, guesses) {
      const box = document.createElement('div');
      box.className = 'resume';
      box.innerHTML = '<span>Pick up where you left off?</span><button type="button" class="primary" data-act="resume">Resume</button><button type="button" class="ghost" data-act="restart">Start over</button>';
      box.addEventListener('click', (e) => {
        const act = e.target && e.target.dataset && e.target.dataset.act;
        if (!act) return;
        box.remove();
        if (act === 'resume') {
          for (const k in guesses) this.state[k] = Object.assign(this.state[k] || {}, { guess: guesses[k] });
          this.goTo(i, { animate: false, fresh: false });
        }
        else storage.set({ i: 0 });
      });
      this.dom.stageWrap.appendChild(box);
    }
  }

  root.P = {
    Player, captionHTML,
    start(beats, scene, dom) { const p = new Player(beats, scene, dom); root.player = p; p.start(); return p; },
  };
})(window);
