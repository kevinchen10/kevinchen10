// Verify fixture: beat one puts two labels on top of each other and one half off the right edge (layout warnings);
// beat two shows a single label in the middle (no warning).
(function (root) {
  const { Text, Line, Create } = E;
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beat('one', {
    learn: 'Two labels sit on top of each other.',
    teach: 'Two labels on top of each other.',
    ask: 'Can you read them?',
    answer: 'No.',
  }, async (ctx) => {
    ctx.say();
    ctx.frameNow([0, 0, 10, 6]);
    ctx.scene.add(Line([1, 3], [9, 3], { stroke: '#888888', width: 2 }));
    ctx.scene.add(Text('AAAA', { at: [5, 3], size: 22 }), Text('BBBB', { at: [5.1, 3], size: 22 }));
    ctx.scene.add(Text('EDGE', { space: 'hud', at: [ctx.size.w, ctx.size.h / 3], size: 22 }));
    await ctx.wait(0.1);
  });
  beat('two', {
    learn: 'One label alone in the middle.',
    teach: 'One label alone.',
    ask: 'Can you read it?',
    answer: 'Yes.',
  }, async (ctx) => {
    ctx.scene.clear();
    ctx.say();
    ctx.frameNow([0, 0, 10, 6]);
    ctx.scene.add(Text('C', { at: [5, 3], size: 22 }));
    await ctx.play(Create(Line([1, 2], [9, 2], { stroke: '#888888', width: 2 })), { runTime: 0.3 });
  });
  root.LESSON = { title: 'Verify Fixture', beats };
})(window);
