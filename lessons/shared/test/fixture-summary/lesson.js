// Six beats for the summary tests: the quote, four plain steps (one asks), and an ending.
(function (root) {
  const { Line, Create, Poly } = E;
  const plain = (id, color) => ({ id, guide: { learn: 'learn ' + id, teach: 'teach ' + id }, async run(ctx) { ctx.say('step ' + id, 'Watch ' + id + '.'); ctx.frameNow([0, 0, 10, 6]); await ctx.play(Create(Line([0, 0], [10, 6], { stroke: color, width: 3 })), { runTime: 0.3 }); } });
  function widget(ctx) {
    const ins = ctx.insets, x0 = ins.left + 40, y0 = ins.top + 8;
    const box = Poly([[x0, y0], [x0 + 120, y0], [x0 + 120, y0 + 50], [x0, y0 + 50]], { space: 'hud', closed: true, stroke: '#888888', hit: 'all', attrs: { tabindex: 0, role: 'button' } });
    const w = { draft: undefined, onChange: null, setDraft(v) { this.draft = v; if (this.onChange) this.onChange(v); }, mobs: [box] };
    ctx.scene.add(box); box.el.addEventListener('click', () => w.setDraft('b'));
    return w;
  }
  root.LESSON = {
    title: 'Fixture Summary Lesson',
    beats: [
      root.Q.beat(),
      plain('one', '#F0AC5F'),
      { id: 'two', guide: { learn: 'learn two', teach: 'teach two', ask: 'Which box?', answer: 'Box a.' }, async run(ctx) { ctx.say('pick a box', 'Tap the box.'); await ctx.ask(widget(ctx), { default: 'a' }); } },
      plain('three', '#EE8FC6'),
      plain('four', '#5CD0B3'),
      plain('end', '#FFFFFF'),
    ],
  };
})(window);
