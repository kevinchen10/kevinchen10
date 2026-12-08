// Fixture for color-linked captions (shared/test/tint.test.mjs): the lesson tints ∠C teal, AB gold and C pink; later beats
// add, change and remove tints with ctx.tint, and one tries green and red. The stage shows the same colors as the words.
(function () {
  const { Label, Line, Dot, Create } = E;
  const TEAL = '#5cd0b3', GOLD = '#f0ac5f', PINK = '#ee8fc6', BLUE = '#8f9ff0', LAV = '#c59ff0', ORCHID = '#ab12cd';
  const figure = (ctx, colors) => {
    ctx.frameNow([-5, -1, 5, 4]);
    const A = [-4, 0], B = [4, 0], C = [0, 3.4];
    const AB = Line(A, B, { stroke: colors.AB, width: 3 }), BC = Line(B, C, { stroke: colors.BC || '#ffffff', width: 3 }), CA = Line(C, A, { stroke: '#ffffff', width: 3 });
    const names = [['A', A, [-16, 10]], ['B', B, [16, 10]], ['C', C, [0, -18]]].map(([n, p, d]) => new Label(`\\mathrm{${n}}`, { at: p, dx: d[0], dy: d[1], size: 20, color: n === 'C' ? PINK : '#ffffff' }));
    ctx.scene.add(AB, BC, CA, ...names, ...[A, B, C].map((p) => new Dot(p)));
  };
  const beats = [
    {
      id: 'base', guide: { learn: 'base', teach: 'base' },
      async run(ctx) {
        ctx.scene.clear(); figure(ctx, { AB: GOLD });
        ctx.say('The angle $\\angle C$ at point C is not $\\angle CB$ or $\\angle CBD$; side AB is not ABC, and $\\overline{AB}$ is not $\\overline{ABC}$. *AB* stays italic, its copy $\\textcolor{#ffff00}{\\angle C}$ keeps its color.',
          'Point at $\\angle C$ and AB.');
      },
    },
    {
      id: 'more', guide: { learn: 'more', teach: 'more' },
      async run(ctx) {
        ctx.tint([['BC', BLUE]]);
        ctx.scene.clear(); figure(ctx, { AB: GOLD, BC: BLUE });
        ctx.say('Now BC joins AB, and $\\overline{BC}$ too.', 'Show BC and AB.');
      },
    },
    {
      id: 'swap', guide: { learn: 'swap', teach: 'swap' },
      async run(ctx) {
        ctx.tint([['AB', LAV], ['BC', null]]);
        ctx.scene.clear(); figure(ctx, { AB: LAV });
        ctx.say('AB changes color and BC is plain again.', 'AB and BC.');
      },
    },
    {
      id: 'bad', guide: { learn: 'bad', teach: 'bad' },
      async run(ctx) {
        ctx.tint([['XY', '#83C167'], ['YZ', '#fc6255'], ['ZW', ORCHID], ['UV', '#83c167', 'tex']]);
        ctx.say('XY and YZ stay white, ZW is colored. <b>not bold</b> <img src=x onerror="window.__pwned=1"> & "quoted" AB', 'XY YZ ZW.');
        await ctx.wait(1);
        ctx.say('Feedback: AB was right, and $\\angle C$ too.', 'Feedback: AB.');
      },
    },
  ];
  window.LESSON = { title: 'Tint Fixture', beats, tint: [['\\angle C', TEAL], ['AB', GOLD], ['C', PINK]] };
})();
