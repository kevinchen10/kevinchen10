// The opening beat of every lesson: a quote from a mathematician, written on word by word.
// window.Q.beat() returns the beat; the text comes from window.LESSON_QUOTE (injected by build.mjs from quotes.json).
(function (root) {
  const { Text, Write, FadeIn } = E;
  const MUTED = '#888888';
  const DIRECTION = 'Read the quote aloud, then continue.';
  const quote = () => root.LESSON_QUOTE || { text: '', who: '' };

  // "— who", or "— attributed to who" when the wording is traditional rather than documented
  const byline = (q) => `— ${q.attributed ? 'attributed to ' : ''}${q.who}`;

  // an italic Text label (a real italic face is built into every lesson page)
  function italic(s, o) {
    const t = Text(s, o);
    const make = t.createEl.bind(t);
    t.createEl = () => { const el = make(); el.style.fontStyle = 'italic'; return el; };
    return t;
  }
  // height of a block of text of this width and size, as the page will lay it out
  function heightOf(s, width, px) {
    const el = document.createElement('div');
    el.className = 'lbl text';
    el.style.cssText = `position:absolute;visibility:hidden;white-space:normal;line-height:1.25;font-style:italic;text-align:center;width:${width}px;font-size:${px}px`;
    // one span per word and per run of spaces, as Label.render lays the text out
    for (const w of String(s).split(/(\s+)/)) { const sp = document.createElement('span'); sp.textContent = w; el.appendChild(sp); }
    (document.getElementById('labels') || document.body).appendChild(el);
    const h = el.getBoundingClientRect().height;
    el.remove();
    return h;
  }

  async function run(ctx) {
    // a rebuild of an earlier step leaves the stage empty: the quote is gone once the lesson moves on
    if (ctx.rebuilding && root.player && root.player.i !== ctx.index) { ctx.say(); return; }
    const q = quote();
    // the italic face is not on the page yet, so wait for it: measuring with fallback metrics counts a line too many
    if (document.fonts && document.fonts.load) {
      try { await document.fonts.load(`italic 400 ${Math.round((ctx.narrow ? 21 : 30) * ctx.uiScale)}px Newsreader`, q.text + ' ' + byline(q)); } catch (e) { /* measure anyway */ }
    }
    const ins = ctx.insets, w = ctx.size.w, h = ctx.size.h;
    const width = Math.max(120, Math.min(900, w - ins.left - ins.right - (ctx.narrow ? 20 : 48)));
    const top = ins.top + 8, room = h - ins.bottom - 8 - top;
    let size = ctx.narrow ? 21 : 30; // before the teaching-mode scale
    const by = byline(q);
    const measure = (sz) => {
      const px = sz * ctx.uiScale, bpx = px * 0.62, gap = px * 0.7;
      return { px, bpx, gap, hq: heightOf(q.text, width, px), hb: heightOf(by, width, bpx) };
    };
    let m = measure(size);
    while (m.hq + m.gap + m.hb > room && size > 12) { size *= 0.93; m = measure(size); }
    const y0 = top + Math.max(0, (room - (m.hq + m.gap + m.hb)) / 2);
    const cx = ins.left + (w - ins.left - ins.right) / 2;
    const qm = italic(q.text, { at: [cx, y0], space: 'hud', valign: 'top', width, size, color: '#ffffff', z: 30 });
    const bm = italic(by, { at: [cx, y0 + m.hq + m.gap], space: 'hud', valign: 'top', width, size: size * 0.62, color: MUTED, z: 30 });
    ctx.say();
    const words = q.text.split(/\s+/).length;
    await ctx.play(Write(qm, { runTime: Math.max(1.6, Math.min(5, words * 0.2)) }));
    await ctx.wait(0.3);
    await ctx.play(FadeIn(bm, { runTime: 0.9 }));
  }

  function beat() {
    const q = quote();
    return {
      id: 'quote',
      guide: {
        learn: '',
        teach: DIRECTION,
        ask: q.ask || 'What do you think the quote means?',
        answer: q.answer || '',
        screen: 'A black stage. The quote writes on word by word, then the name of the person who said it, in grey.',
      },
      run,
    };
  }
  root.Q = { beat, byline, DIRECTION };
})(window);
