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
      dom.next.addEventListener('click', () => this.onNext());
      dom.back.addEventListener('click', () => this.onBack());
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
        if (fresh) storage.set({ i });
        await this.beats[i].run(this.makeCtx(i, gen, false));
        if (gen !== this.gen) return;
        this.scene.instant = false;
        this.setMode('done');
      } catch (e) {
        if (e !== CANCEL) { console.error(e); this.scene.instant = false; this.setMode('done'); }
      }
    }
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
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target;
      const role = t && t.getAttribute ? t.getAttribute('role') : null;
      const onControl = t && (t.tagName === 'BUTTON' || role === 'slider' || role === 'button');
      if ((e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') && !onControl) { e.preventDefault(); if (!this.dom.next.disabled) this.onNext(); }
      else if (e.key === 'ArrowLeft' && !onControl) { e.preventDefault(); this.onBack(); }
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

    watchResize() {
      let timer = null, last = null;
      const onResize = () => {
        const r = this.scene.svg.getBoundingClientRect();
        const key = `${Math.round(r.width)}x${Math.round(r.height)}`;
        if (key === last) return;
        const first = last === null; last = key;
        if (first) return;
        clearTimeout(timer);
        timer = setTimeout(() => this.goTo(this.i, { animate: false, fresh: false, resize: true }), 150);
      };
      if (root.ResizeObserver) new ResizeObserver(onResize).observe(this.dom.stageWrap);
      else root.addEventListener('resize', onResize);
    }

    start() {
      const saved = storage.get();
      this.goTo(0);
      if (saved && saved.i > 0 && saved.i < this.beats.length) this.offerResume(saved.i);
    }
    offerResume(i) {
      const box = document.createElement('div');
      box.className = 'resume';
      box.innerHTML = '<span>Pick up where you left off?</span><button type="button" class="primary" data-act="resume">Resume</button><button type="button" class="ghost" data-act="restart">Start over</button>';
      box.addEventListener('click', (e) => {
        const act = e.target && e.target.dataset && e.target.dataset.act;
        if (!act) return;
        box.remove();
        if (act === 'resume') this.goTo(i, { animate: false });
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
