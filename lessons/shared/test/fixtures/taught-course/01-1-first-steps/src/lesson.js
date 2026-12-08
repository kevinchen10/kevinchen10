(function (root) {
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat());
  beat('one', { learn: 'A *point* again, and a *ray*: $\\overrightarrow{AB}$.', teach: 'One.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('two', { learn: 'The Ruler Postulate gives every point a number.', teach: 'Two.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('takeaway', { learn: 'Keep this: rays start at a point.', teach: 'What to keep.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  root.LESSON = { title: 'First Steps', beats };
})(window);
