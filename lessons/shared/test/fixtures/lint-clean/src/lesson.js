// Lint fixture: the same lesson written cleanly; no rule of lint.mjs fires (never built or run).
(function (root) {
  const { Text } = E;
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat());
  beat('hook', {
    learn: 'Two doors stand in a gray hallway, one painted a bright color. Otherwise they look the same.',
    teach: 'Two doors in a hallway.',
    ask: 'Which door would you open?',
    answer: 'Either; the lesson labeled them both.',
  }, async (ctx) => { ctx.say(); });
  beat('center', {
    learn: 'We realize the hallway center is 3 meters from each door. Rise, advise, promise and exercise are fine.',
    teach: 'The middle of the hallway.',
    ask: 'How far is the middle?',
    answer: '3 meters.',
  }, async (ctx) => { ctx.say(); ctx.scene.add(Text('practice here', { at: [0, 0] })); });
  const DOORS = [{ id: 'red', text: 'The red door' }, { id: 'blue', text: 'The blue door' }];
  beat('guess', {
    learn: 'Which door leads outside? Tap one of the two doors below.',
    teach: 'Tap the red or the blue door below.',
    ask: 'Which door leads outside?',
    answer: 'The red door.',
  }, async (ctx) => {
    ctx.say();
    const w = W.options(ctx.scene, DOORS);
    const g = await ctx.ask(w, { default: 'red' });
    ctx.say(g === 'red' ? 'Yes.' : 'No.', 'Drag the yellow marker on the number line.');
  });
  beat('saying', {
    learn: 'A closed door keeps out one wind and lets in another.',
    teach: 'A saying about doors.',
    ask: 'What does the saying mean?',
    answer: 'Open.',
  }, async (ctx) => { ctx.say(); });
  root.LESSON = { title: 'Lint Clean Fixture', beats };
})(window);
