// Fixture for TransformMatchingTex (shared/test/morph.test.mjs). window.__setup(kind) puts a pair of labels on a fresh
// stage and returns nothing; window.__morph(kind) makes the animation for them without playing it, so the tests can step it.
// Beat 'play' plays the substitution with ctx.play; beat 'after' follows it, so going there replays 'play' instantly.
(function () {
  const { Label, Text, TransformMatchingTex, Write } = E;
  const TEAL = '#5cd0b3', GOLD = '#f0ac5f';
  const KINDS = {
    // ∡CBP slides out and ∡C flies in from the line above, the rest of the inequality stays put
    subst: () => ({
      from: new Label('\\measuredangle CBD > \\measuredangle CBP', { at: [0, 0], size: 30 }),
      extra: new Label('\\measuredangle CBP = \\textcolor{' + TEAL + '}{\\measuredangle C}', { at: [0, 2.2], size: 30 }),
      to: new Label('\\measuredangle CBD > \\textcolor{' + TEAL + '}{\\measuredangle C}', { at: [0, 0], size: 30 }),
      opts: { key: [['\\measuredangle CBP', null]], extra: 'extra' },
    }),
    // the same pair with no key: plain matching keeps the ∡ and C of CBP
    plain: () => ({
      from: new Label('\\measuredangle CBD > \\measuredangle CBP', { at: [0, 0], size: 30 }),
      to: new Label('\\measuredangle CBD > \\measuredangle C', { at: [0, -1.6], size: 30 }),
      opts: {},
    }),
    // HUD space, repeated digits, a sign that changes
    hud: (ctx) => ({
      from: new Label('x + 25 = 180', { space: 'hud', at: [ctx.size.w / 2, ctx.insets.top + 60], size: 28 }),
      to: new Label('x = 180 - 25', { space: 'hud', at: [ctx.size.w / 2, ctx.insets.top + 120], size: 28 }),
      opts: { run_time: 1.5 },
    }),
    // a swap that plain matching cannot do (a common subsequence keeps only one letter); key pairs both
    swap: () => ({
      from: new Label('A + B', { at: [-2, 0], size: 34 }),
      to: new Label('B + A', { at: [2, 0], size: 34 }),
      opts: { key: [['A', 'A'], ['B', 'B']] },
    }),
    // a glyph that changes size: the exponent comes down to the line
    size: () => ({
      from: new Label('x^{2}', { at: [-1.5, 0], size: 34, color: GOLD }),
      to: new Label('2x', { at: [1.5, 0], size: 34 }),
      opts: {},
    }),
    // words
    text: () => ({
      from: Text('two equal angles', { at: [0, 1], size: 24 }),
      to: Text('two angles that are equal', { at: [0, -1], size: 24 }),
      opts: {},
    }),
  };
  let ctxNow = null;
  window.__setup = (kind) => {
    const ctx = ctxNow, sc = ctx.scene;
    sc.clear();
    ctx.frameNow([-6, -3, 6, 4]);
    const k = KINDS[kind](ctx);
    sc.add(k.from);
    if (k.extra) sc.add(k.extra);
    sc.render();
    window.__m = k;
  };
  window.__morph = (kind) => {
    window.__setup(kind);
    const k = window.__m, o = Object.assign({}, k.opts);
    if (o.extra === 'extra') o.extra = [k.extra];
    return (k.anim = TransformMatchingTex(k.from, k.to, o));
  };
  const beats = [
    { id: 'lab', guide: { learn: 'lab', teach: 'lab' }, async run(ctx) { ctxNow = ctx; ctx.say('Morph lab.', 'Morph lab.'); ctx.frameNow([-6, -3, 6, 4]); } },
    {
      id: 'play', guide: { learn: 'play', teach: 'play' },
      async run(ctx) {
        ctxNow = ctx;
        ctx.scene.clear();
        ctx.say('Substitute.', 'Substitute.');
        ctx.frameNow([-6, -3, 6, 4]);
        const k = KINDS.subst();
        await ctx.play(Write([k.from, k.extra], { runTime: 0.5 }));
        window.__played = k;
        await ctx.play(TransformMatchingTex(k.from, k.to, { key: k.opts.key, extra: [k.extra], run_time: 2 }));
      },
    },
    { id: 'after', guide: { learn: 'after', teach: 'after' }, async run(ctx) { ctxNow = ctx; ctx.say('After.', 'After.'); } },
  ];
  window.LESSON = { title: 'Morph Fixture', beats };
})();
