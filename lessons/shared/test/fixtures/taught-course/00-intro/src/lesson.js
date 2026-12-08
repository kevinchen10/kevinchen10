(function (root) {
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat());
  beat('one', { learn: 'A *point* is a dot with no size. Not *every* dot counts.', teach: 'One.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('two', { learn: 'Two points make a *segment*.', teach: 'Two.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('takeaway', { learn: 'Keep this: a point has no size.', teach: 'What to keep.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  root.LESSON = { title: 'The Intro', beats };
})(window);
