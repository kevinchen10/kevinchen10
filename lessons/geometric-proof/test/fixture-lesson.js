// Three-beat fixture for player tests: an animation, a guess, an ending.
(function () {
  const { Line, Create, FadeIn, Text, Poly } = E;
  function makeWidget(scene) {
    const box = Poly([[20, 20], [140, 20], [140, 70], [20, 70]], { space: 'hud', closed: true, stroke: '#888888', hit: 'all', attrs: { tabindex: 0, role: 'button' } });
    const w = {
      draft: undefined,
      onChange: null,
      setDraft(v) { this.draft = v; box.set({ stroke: v === undefined ? '#888888' : '#ffff00' }); if (this.onChange) this.onChange(v); },
      mobs: [box],
    };
    scene.add(box);
    box.el.addEventListener('click', () => w.setDraft(1));
    window.__fixtureWidget = w;
    return w;
  }
  window.LESSON = [
    {
      id: 'one',
      async run(ctx) {
        ctx.caption('beat one: a line draws on');
        ctx.frameNow([0, 0, 100, 60]);
        await ctx.play(Create(Line([0, 0], [100, 60], { stroke: '#5cd0b3', width: 3 })), { runTime: 1.5 });
      },
    },
    {
      id: 'two',
      async run(ctx) {
        ctx.caption('beat two: make a guess');
        const w = makeWidget(ctx.scene);
        const v = await ctx.ask(w, { default: 0 });
        ctx.caption(`revealed ${v}`);
        await ctx.play(FadeIn(Text('truth', { at: [50, 30], color: '#58c4dd' })));
      },
    },
    {
      id: 'three',
      async run(ctx) {
        ctx.caption('beat three: the end');
        await ctx.wait(0.3);
      },
    },
  ];
})();
