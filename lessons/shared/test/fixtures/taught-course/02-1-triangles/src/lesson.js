(function (root) {
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat());
  beat('one', { learn: 'A *triangle*: $\\triangle ABC$.', teach: 'One.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('two', { learn: 'The Exterior Angle Theorem waits.', teach: 'Two.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('takeaway', { learn: 'Keep this: three sides.', teach: 'What to keep.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  root.LESSON = { title: 'Triangles', beats };
})(window);
