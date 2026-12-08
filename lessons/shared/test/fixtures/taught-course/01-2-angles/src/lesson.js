(function (root) {
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat());
  beat('one', { learn: 'An *angle* is two rays: $\\angle ABC$.', teach: 'One.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('two', { learn: 'By the Protractor Postulate, $\\measuredangle ABC = 40^\\circ$. The Ruler Postulate again.', teach: 'Two.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('takeaway', { learn: 'Keep this: an angle is two rays from one point.', teach: 'What to keep.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  root.LESSON = { title: 'Angles', beats };
})(window);
