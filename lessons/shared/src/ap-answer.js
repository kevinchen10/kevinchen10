// AP graph kit (the expression answer and our keypad): adds AP.answer to window.AP. Inlined only into lessons whose
// lesson.config.json says "course": "ap". Uses AP.expr, AP.keepKeys (ap-plane.js), KaTeX and KEY (keys.js). Its CSS is in
// src/ap.css.
//
// FINAL API
//   AP.answer(ctx, { prompt, answer, lo, hi, hints: [[wrongText, hintText], …], fallback, vars ['x'], form [], formMsg {},
//                    keys { drop: [], add: [] }, id (the beat's id), preview ('y = ', or '' when vars is []), complex (false),
//                    kind ('expression'), endsMsg (interval kind) })
//     -> Promise<{ right: true, tries }>
//     An HTML block (.ap-ans) in #labels: the prompt, a text box (.ap-ans-in, inputmode="none", so a phone shows no system
//     keyboard; a laptop types into it as usual), a live KaTeX preview of what parses (or the parse message in gray), the
//     message line (.ap-msg) and our keypad (.ap-keys) of KEY buttons, data-key = 7 8 9 4 5 6 1 2 3 0 . x ^ √ π ( ) / + − ± ⌫,
//     plus Check (data-key="check", disabled until the box parses) and, in teaching mode, Show answer (data-key="show").
//     √ types "√(", ± wraps the whole answer in −( … ) or takes that wrap off again, ⌫ deletes before the caret.
//     vars: the letters the box accepts (the answer and the hints are read with them too); [] makes a numbers-only answer, where
//     typing x gets the parser's own "This answer has no “x” in it". form: names of AP.form (ap-expr.js), all required; the
//     answer itself must pass them (else AP.answer throws). formMsg: { name: text } replaces a form's "Right value; now …".
//     keys: data-key values to take off the keypad (drop) or put on it (add, typed as they are, before ⌫ and Check).
//     preview: the text in front of the live preview.
//     complex: true makes a complex answer: the box (and the answer and hints) parse with { vars: [], complex: true }, so i
//     is the imaginary unit and no letter is read; AP.cx.same judges in place of AP.expr.same (lo and hi are not used);
//     preview defaults to ''. The keypad gets an i key only from keys: { add: ['i'] } (a laptop types i into the box).
//     kind: 'expression' (or 'expr'; the default, all of the above) or 'equation': an equation in x and y. Its answer, its
//     hints and the box are read by AP.expr.parseEq with vars (default ['x', 'y']; a bare expression is y = it) and compared
//     by AP.expr.sameEq on [lo, hi]² (in place of AP.expr.same); every form must pass on both sides; preview defaults to ''
//     and shows the whole equation; nothing is stripped from the front; ± negates what follows the = sign. The keypad gets y
//     and = only from keys: { add: ['y', '='] }. An unknown kind throws, and so does complex: true with 'equation'.
//     kind 'interval': an interval or a union of them, read by AP.ivset.parse (ap-line.js) and compared by AP.ivset.same; vars,
//     lo and hi are not used and a form throws. Its keypad is ( [ ) ] , ∞ ∪ − 0–9 . / √ then ⌫ and Check (keys.drop and
//     keys.add as usual); a laptop types the characters, and - types −, i types ∞ (inf and infinity too), u or U types ∪.
//     The preview is "x ∈ " and AP.ivset.tex once the box parses, the text as typed before that. Check works as soon as
//     something is typed; judging: (1) a box that does not parse shows its message in gray (in the preview line) and judges
//     nothing; (2) the same set: ✓; (3) the same as a hint: ✗ and the hint; (4) the same ends, some in or out wrongly (AP.ivset.
//     endsOnly): ✗ and endsMsg, default "Right ends; now check which ends belong: [ or ] includes an end, ( or ) leaves it
//     out."; (5) ✗ and fallback. The ledger, Show answer and the layout as for expressions.
//     Judging (Enter in the box, or Check): (1) a box that does not parse shows the parse message in gray and judges nothing;
//     (2) AP.expr.same(input, answer, { lo, hi, v }) (AP.cx.same for a complex answer) and every form passes: a green ✓, the box locks and the promise resolves;
//     (3) the same value in a form that fails: that form's message in white (the first failing form, in `form` order), no mark,
//     the box stays open; (4) the same as a hint's wrongText: a red ✗ and that hint in white; (5) anything else: a red ✗ and
//     fallback.
//     Ledger: the first judged try (2–5) is the guess the summary's ledger reads, player.guesses()[id]: 'right' when it was
//     right, else 'tried'. It is written when the answer turns right (so a resize after a wrong try still rebuilds the beat
//     with the box open and Continue locked); a lesson lists the beat in LESSON_SUMMARY.guesses with
//     opts { right: '<the answer>', tried: 'another answer first' } and right: 'right'.
//     A leading "y =" or "f(x) =" is allowed and ignored. A box that does not parse is never judged. Keys typed in the box stay in it (AP.keepKeys): ←/→ move the caret,
//     Space types a space, Enter judges; none of them reaches the player.
//     Focus, on a fine pointer (a laptop): the box takes the focus when the beat goes live (the player's mode turns "exploring")
//     and again on a keypad press, so typing and Enter always reach it; a right answer blurs it, so Enter, Space and → continue.
//     On a coarse pointer (a phone) the box never takes the focus by itself.
//     The promise also carries, at once:
//       insets: { right } (a laptop or a phone held sideways: a side panel at the stage's right; its content stays left of the
//               edge zone, its black ground runs on under the zone to the screen's edge; the keys sit right under the message) or
//               { bottom } (a phone held upright: docked at the bottom, above the subtitle, anchored by its bottom; the
//               message keeps room for a two-line hint). Frame the figure with
//               ctx.frameNow(region, { insets }) so it stays clear of the block.
//       el (the block), fill(text, { judge }) (types text into the box; judge: true also judges it), lock().
//     Rebuilding the beat (Back, a resize, an instant replay) after a right answer shows it right again, without waiting.
(function (root) {
  const AP = root.AP || (root.AP = {});
  const MINUS = '−';
  const KEYS = [
    ['7', '8', '9', 'x', '^', '√'],
    ['4', '5', '6', '(', ')', 'π'],
    ['1', '2', '3', '+', '−', '/'],
    ['0', '.', '±', '⌫', 'check'],
  ];
  const LAST = ['⌫', 'check']; // added keys go before these
  const KINDS = ['expression', 'expr', 'equation', 'interval'];
  // the interval keypad, in order (then ⌫ and Check)
  const IV_KEYS = ['(', '[', ')', ']', ',', '∞', '∪', '−', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '/', '√', '⌫', 'check'];
  // a laptop's keys in an interval box: - types −, i types ∞ (and the rest of "inf" or "infinity" is swallowed), u and U type ∪
  const IV_TYPE = { '-': '−', i: '∞', I: '∞', u: '∪', U: '∪' };
  const ENDS_MSG = 'Right ends; now check which ends belong: [ or ] includes an end, ( or ) leaves it out.';
  const INSERT = { '√': '√(' };
  const OPS = new Set(['+', '−', '±', '^', '.']); // glyphs the text face draws small
  const LABEL = { check: 'Check', show: 'Show answer' };
  const ARIA = { '⌫': 'Delete', '±': 'Negate the whole answer', '√': 'Square root', '^': 'Power', '−': 'Minus', '∞': 'Infinity', '∪': 'Union' };
  const pretty = (s) => String(s).replace(/-/g, MINUS);

  // "−(…)" whose outer parentheses match each other: the inside; otherwise null
  function unwrapNeg(v) {
    const m = /^\s*[−-]\s*\((.*)\)\s*$/.exec(v);
    if (!m) return null;
    let depth = 0;
    for (const ch of m[1]) {
      if (ch === '(') depth++;
      else if (ch === ')' && --depth < 0) return null;
    }
    return depth === 0 ? m[1] : null;
  }

  // where the block goes: 'dock' (a phone held upright), 'side' (a phone held sideways: a coarse pointer in landscape; it
  // lays the lesson out about 530 px tall, so a height test cannot tell it from a laptop) or 'panel' (a laptop)
  function placeOf(size) {
    if (size.h > size.w) return 'dock';
    if (root.matchMedia && root.matchMedia('(pointer: coarse)').matches) return 'side';
    return 'panel';
  }

  AP.answer = function (ctx, spec) {
    const scene = ctx.scene;
    const store = ctx.store || {};
    // the kind of answer: how the box is read (parse), compared (same), checked for forms (sides) and previewed (tex)
    const kind = spec.kind ?? 'expression';
    if (!KINDS.includes(kind)) throw new Error(`AP.answer: unknown kind "${kind}" (known: expression, equation, interval)`);
    const eq = kind === 'equation', iv = kind === 'interval';
    // a complex answer is a number: i is the imaginary unit, no letters, the real and imaginary parts compared
    const complex = !!spec.complex;
    if (complex && (eq || iv)) throw new Error('AP.answer: complex: true goes with the expression kind only');
    if (iv && (spec.form || []).length) throw new Error('AP.answer: an interval answer takes no form');
    const vars = complex ? [] : spec.vars || (eq ? ['x', 'y'] : ['x']), v = vars[0] || 'x';
    const range = { lo: spec.lo ?? -10, hi: spec.hi ?? 10, v };
    const K = iv ? {
      parse: (text) => AP.ivset.parse(text),
      same: (p, q) => AP.ivset.same(p.set, q.set),
      ends: (p, q) => AP.ivset.endsOnly(p.set, q.set),
      sides: () => [],
      tex: (p) => `x \\in ${AP.ivset.tex(p.set)}`,
    } : eq ? {
      parse: (text) => AP.expr.parseEq(text, { vars }),
      same: (p, q) => AP.expr.sameEq(p, q, { lo: range.lo, hi: range.hi, vars }),
      sides: (p) => [p.left, p.right],
      tex: (p) => `${AP.expr.toTex(p.left)} = ${AP.expr.toTex(p.right)}`,
    } : {
      parse: (text) => AP.expr.parse(text, { vars, complex }),
      same: complex ? (p, q) => AP.cx.same(p.ast, q.ast) : (p, q) => AP.expr.same(p.ast, q.ast, range),
      sides: (p) => [p.ast],
      tex: (p) => AP.expr.toTex(p.ast),
    };
    const target = K.parse(spec.answer);
    if (!target.ok) throw new Error(`AP.answer: the answer does not parse: ${spec.answer}`);
    const forms = spec.form || [];
    // the first form (in `form` order) that some side of the answer fails, with its message: [name, msg] or undefined
    const formFail = (p) => forms.map((f) => [f, K.sides(p).map((a) => AP.form.check(a, f, { v })).find((r) => !r.ok)]).find(([, r]) => r);
    const bad0 = formFail(target);
    if (bad0) throw new Error(`AP.answer: the answer ${spec.answer} is not in the form "${bad0[0]}"`);
    const formMsg = spec.formMsg || {};
    const ledgerId = spec.id ?? ctx.id;
    const lead0 = spec.preview ?? (vars.length && !eq && !iv ? 'y = ' : '');
    const hints = (spec.hints || []).map(([w, h]) => {
      const p = K.parse(w);
      if (!p.ok) throw new Error(`AP.answer: a hint's wrong answer does not parse: ${w}`);
      return { p, text: h };
    });

    // ------------------------------------------------------------ the block
    const place = placeOf(scene.size);
    const el = document.createElement('div');
    el.className = `ap-ans ap-${place}`;
    if (ctx.mode === 'teach') el.classList.add('ap-teach');
    const prompt = document.createElement('div');
    prompt.className = 'ap-prompt';
    prompt.textContent = spec.prompt || '';
    const input = document.createElement('input');
    input.className = 'ap-ans-in';
    input.type = 'text';
    for (const [k, v] of [['inputmode', 'none'], ['autocomplete', 'off'], ['autocapitalize', 'off'], ['autocorrect', 'off'], ['spellcheck', 'false'], ['aria-label', 'Your answer']]) input.setAttribute(k, v);
    AP.keepKeys(input);
    const prev = document.createElement('div');
    prev.className = 'ap-prev';
    const msg = document.createElement('div');
    msg.className = 'ap-msg';
    msg.setAttribute('aria-live', 'polite');
    const keys = document.createElement('div');
    keys.className = 'ap-keys';
    const drop = new Set((spec.keys && spec.keys.drop) || []), add = (spec.keys && spec.keys.add) || [];
    const base = (iv ? IV_KEYS : KEYS.flat()).filter((k) => !drop.has(k));
    const flat = [...base.filter((k) => !LAST.includes(k)), ...add.filter((k) => !base.includes(k)), ...base.filter((k) => LAST.includes(k))];
    if (ctx.mode === 'teach') flat.push('show');
    keys.innerHTML = flat.map((k) => KEY.html(LABEL[k] || k, k === 'check' ? 'ap-wide' : k === 'show' ? 'ap-row' : OPS.has(k) ? 'ap-op' : '')).join('');
    const btn = {};
    [...keys.children].forEach((b, i) => {
      const k = flat[i];
      b.dataset.key = k;
      if (ARIA[k]) b.setAttribute('aria-label', ARIA[k]);
      btn[k] = b;
    });
    el.append(prompt, input, prev, msg, keys);

    // ------------------------------------------------------------ state
    let tries = 0, locked = false, resolveP;
    const promise = new Promise((r) => { resolveP = r; });
    // a learner may write the whole equation: a leading "y =" or "f(x) =" is part of the answer, not a parse problem
    // (an equation is read whole: its left side is part of it; ± negates its right side)
    const LEAD = eq ? /^[^=]*=\s*/ : /^\s*(y|f\s*\(\s*x\s*\))\s*=\s*/i;
    const lead = () => (LEAD.exec(input.value) || [''])[0];
    const body = () => (eq || iv ? input.value : input.value.slice(lead().length));
    const parsed = () => (body().trim() ? K.parse(body()) : null);

    function render() {
      const p = parsed();
      prev.classList.toggle('bad', !!(p && !p.ok));
      if (!p) prev.textContent = '';
      // (an interval being typed shows as typed: its parse message waits for Check)
      else if (!p.ok) prev.textContent = iv ? body() : p.msg;
      else {
        try { prev.innerHTML = root.katex.renderToString(`${lead0}${K.tex(p)}`, { throwOnError: false }); } catch (e) { prev.textContent = ''; }
      }
      btn.check.disabled = locked || !(p && (p.ok || iv));
    }
    // a mark (✓ or ✗) and its words; with no mark but words (a right value in the wrong form), the words alone, in white
    function say(mark, text) {
      msg.textContent = '';
      if (!mark && !text) return;
      if (mark) {
        const m = document.createElement('span');
        m.className = `ap-mark ${mark === '✓' ? 'right' : 'wrong'}`;
        m.textContent = mark;
        msg.append(m);
      }
      if (text) {
        const s = document.createElement('span');
        s.className = 'ap-say';
        s.textContent = text;
        if (mark) msg.append(' ');
        msg.append(s);
      }
    }
    // the summary's ledger: the first judged try's verdict (kept in the beat's store, so a rebuild after a wrong try remembers
    // it), written once the answer is right
    const firstTry = (verdict) => { if (!store.apFirst) store.apFirst = verdict; };
    function record() {
      const P = root.player;
      const guess = store.apFirst || 'right';
      if (P && P.state) {
        P.state[ledgerId] = Object.assign(P.state[ledgerId] || {}, { guess });
        if (P.save) P.save();
      } else if (ledgerId === ctx.id) store.guess = guess;
    }
    function lock() {
      locked = true;
      input.readOnly = true;
      for (const k in btn) btn[k].disabled = true;
      el.classList.add('done');
      // the locked box lets go of the keys: Enter, Space and → move the lesson on again
      if (document.activeElement === input) input.blur();
    }
    // a laptop (a fine pointer) types straight into the box; a phone never focuses it by itself (no system keyboard)
    const fine = !!(root.matchMedia && root.matchMedia('(pointer: fine)').matches);
    const grab = () => { if (fine && !locked && input.isConnected && document.activeElement !== input) input.focus({ preventScroll: true }); };
    function judge() {
      if (locked) return;
      const p = parsed();
      if (p && !p.ok && iv) { prev.textContent = p.msg; return; }
      if (!p || !p.ok) return;
      tries++;
      if (K.same(p, target)) {
        const bad = formFail(p);
        if (bad) {
          firstTry('tried');
          say(null, formMsg[bad[0]] || bad[1].msg);
          return;
        }
        firstTry('right');
        say('✓');
        lock();
        store.apAnswer = input.value;
        record();
        resolveP({ right: true, tries });
        return;
      }
      firstTry('tried');
      const h = hints.find((x) => K.same(p, x.p));
      if (!h && K.ends && K.ends(p, target)) { say('✗', spec.endsMsg || ENDS_MSG); return; }
      say('✗', h ? h.text : spec.fallback || '');
    }
    function setValue(v, caret) {
      input.value = v;
      const c = caret == null ? v.length : caret;
      try { input.setSelectionRange(c, c); } catch (e) { /* not a text box yet */ }
      say(null);
      render();
    }
    function press(k) {
      if (locked) return;
      if (k === 'check') { judge(); return; }
      if (k === 'show') { setValue(pretty(spec.answer)); judge(); return; }
      const v = input.value;
      let a = input.selectionStart ?? v.length;
      const b = input.selectionEnd ?? v.length;
      if (k === '±') {
        const pre = lead(), rest = v.slice(pre.length);
        const inner = unwrapNeg(rest);
        if (inner != null) setValue(pre + inner);
        else if (rest.trim()) setValue(`${pre}${MINUS}(${rest})`);
        return;
      }
      if (k === '⌫') {
        if (a === b) { if (a === 0) return; a -= 1; }
        setValue(v.slice(0, a) + v.slice(b), a);
        return;
      }
      const t = INSERT[k] || k;
      setValue(v.slice(0, a) + t + v.slice(b), a + t.length);
    }

    input.addEventListener('input', () => { say(null); render(); });
    let spell = 0; // how much of "infinity" an interval box has seen since i typed ∞
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); judge(); return; }
      if (!iv || e.ctrlKey || e.metaKey || e.altKey) return;
      if (spell > 0 && spell < 8 && e.key.toLowerCase() === 'infinity'[spell]) { e.preventDefault(); spell++; return; }
      spell = 0;
      const t = IV_TYPE[e.key];
      if (t) { e.preventDefault(); press(t); if (t === '∞') spell = 1; }
    });
    // a key never takes the focus from the box, so a laptop's caret stays where it was
    keys.addEventListener('pointerdown', (e) => { if (e.target.closest('.k')) e.preventDefault(); });
    keys.addEventListener('click', (e) => {
      const b = e.target.closest('.k');
      if (b && !b.disabled) { spell = 0; grab(); press(b.dataset.key); }
    });

    // ------------------------------------------------------------ layout (inside the player's insets: never over the
    // edge zones, the subtitle or the mode label)
    const ins = scene.baseInsets || {};
    const L = ins.left || 0, R = ins.right || 0, T = ins.top || 0, B = ins.bottom || 0;
    const W = scene.size.w, H = scene.size.h, gap = 12;
    let insets;
    scene.labels.append(el);
    if (place === 'dock') {
      // anchored by its bottom, just above the subtitle: a hint longer than the two lines the message keeps grows the block
      // up over the figure, never down under the subtitle or off the screen
      Object.assign(el.style, { left: L + 'px', width: (W - L - R) + 'px', top: 'auto', bottom: B + 'px' });
      const h = el.offsetHeight;
      insets = { bottom: h + gap };
    } else {
      const width = place === 'side' ? Math.round(W * 0.46) : Math.round(300 * (ctx.uiScale || 1));
      // the black ground runs on under the Continue zone to the screen's edge (the zone and its arrow sit above it), so the
      // curve and the numbers do not come out again right of the panel; the content keeps clear of the zone
      Object.assign(el.style, { left: (W - R - width) + 'px', top: T + 'px', width: (width + R) + 'px', paddingRight: R + 'px', height: Math.max(0, H - T - B) + 'px' });
      insets = { right: width + gap };
    }
    KEY.wire(keys);
    render();

    if (ctx.rebuilding && store.apAnswer !== undefined) {
      setValue(store.apAnswer);
      say('✓');
      lock();
      resolveP({ right: true, tries: 0 });
    }

    // the box takes the focus when the beat goes live (the player's mode turns "exploring"), not during the beat's intro,
    // where → and Space still skip the animation
    const live = () => document.body.dataset.mode === 'exploring';
    if (fine && !locked) {
      if (live()) grab();
      else if (root.MutationObserver) {
        const mo = new MutationObserver(() => {
          if (!el.isConnected || locked) { mo.disconnect(); return; }
          if (live()) { mo.disconnect(); grab(); }
        });
        mo.observe(document.body, { attributes: true, attributeFilter: ['data-mode'] });
      }
    }

    return Object.assign(promise, {
      el, insets, lock,
      fill(text, o = {}) { if (locked) return; setValue(text); if (o.judge) judge(); },
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
