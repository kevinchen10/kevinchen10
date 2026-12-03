// Three-beat fixture for player tests: an animation, a guess, an ending.
(function () {
  const { Line, Create, FadeIn, Text, Poly, Glyph } = E;
  // HUD items ignore the camera insets, so place them from ctx.insets (below the direction line, clear of the zones).
  function makeWidget(ctx) {
    const scene = ctx.scene, ins = ctx.insets, x0 = ins.left + 40, y0 = ins.top + 8;
    const box = Poly([[x0, y0], [x0 + 120, y0], [x0 + 120, y0 + 50], [x0, y0 + 50]], { space: 'hud', closed: true, stroke: '#888888', hit: 'all', attrs: { tabindex: 0, role: 'button' } });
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
  const beats = [
    {
      id: 'one',
      guide: { learn: 'learn one', teach: 'teach one' },
      async run(ctx) {
        ctx.say('beat one: a line draws on', 'Watch the line.');
        const lab = Text('size twenty', { at: [50, 40], size: 20 });
        window.__lab = lab; ctx.scene.add(lab);
        const gl = new Glyph(GLYPH.check, { at: [80, 10], size: 40 }); window.__glyph = gl; ctx.scene.add(gl);
        ctx.frameNow([0, 0, 100, 60]);
        await ctx.play(Create(Line([0, 0], [100, 60], { stroke: '#5cd0b3', width: 3 })), { runTime: 1.5 });
      },
    },
    {
      id: 'two',
      guide: { learn: 'learn two', teach: 'teach two' },
      async run(ctx) {
        ctx.say('beat two: make a guess', 'Tap the box.');
        const w = makeWidget(ctx);
        const v = await ctx.ask(w, { default: 0 });
        ctx.say(`revealed ${v}`, `Revealed ${v}.`);
        await ctx.play(FadeIn(Text('truth', { at: [50, 30], color: '#58c4dd' })));
      },
    },
    {
      id: 'three',
      guide: { learn: 'learn three', teach: 'teach three' },
      async run(ctx) {
        ctx.say('beat three: a slower animation', 'Watch the second line.');
        await ctx.play(Create(Line([0, 60], [100, 0], { stroke: '#f0ac5f', width: 3 })), { runTime: 1.5 });
      },
    },
    {
      id: 'path',
      guide: { learn: 'learn path', teach: 'teach path' },
      async run(ctx) {
        ctx.say('beat four: drag along the path', 'Drag the marker.');
        ctx.frameNow([-10, -20, 110, 20]);
        const pm = W.pathMarker(ctx.scene, [[0, 0], [100, 0]], { start: 50 });
        window.__pm = pm;
        await ctx.ask(pm, { default: 50 });
      },
    },
    {
      id: 'angle',
      guide: { learn: 'learn angle', teach: 'teach angle' },
      async run(ctx) {
        ctx.say('beat five: open the angle', 'Open the angle.');
        ctx.frameNow([-60, -20, 60, 60]);
        const am = W.angleMarker(ctx.scene, [0, 0], 180, { dir: -1, start: 20, max: 120 });
        window.__am = am;
        await ctx.ask(am, { default: 30 });
      },
    },
    {
      id: 'after',
      guide: { learn: 'learn after', teach: 'teach after' },
      async run(ctx) { ctx.say(); await ctx.wait(0.2); }, // no words given: the guide text is used
    },
  ];
  window.LESSON = { title: 'Fixture Lesson', beats };
})();
