// Verify fixture whose check fails the same way on two beats: each subtitle is far longer than two lines.
(function (root) {
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  const LONG = 'This subtitle goes on and on, far past the two lines a subtitle may take at this width, so that check.mjs reports it on every beat that shows it, and verify.mjs prints that message only once with the list of beats. It keeps going for a third line and a fourth, longer than any subtitle should ever be, so no screen is wide enough for it.';
  beat('first', { learn: LONG, teach: 'First.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); await ctx.wait(0.1); });
  beat('second', { learn: LONG, teach: 'Second.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); await ctx.wait(0.1); });
  root.LESSON = { title: 'Verify Check Fixture', beats };
})(window);
