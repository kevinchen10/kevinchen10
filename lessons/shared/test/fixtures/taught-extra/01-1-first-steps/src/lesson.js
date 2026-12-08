(function (root) {
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat());
  beat('one', { learn: 'A *shadow term* that must not appear.', teach: 'One.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('two', { learn: 'Nothing.', teach: 'Two.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  beat('takeaway', { learn: 'Keep this: never shown.', teach: 'What to keep.', ask: 'Q?', answer: 'A.' }, async (ctx) => { ctx.say(); });
  root.LESSON = { title: 'Shadowed Copy', beats };
})(window);
