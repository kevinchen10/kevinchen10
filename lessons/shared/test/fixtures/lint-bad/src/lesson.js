// Lint fixture: every rule of lint.mjs fires once on this text (never built or run).
(function (root) {
  const { Text } = E;
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat());
  beat('hook', {
    learn: 'Two doors stand in a grey hallway, one painted a bright colour. The red door is on the left.',
    teach: 'Two doors in a hallway.',
    ask: 'Which door would you open?',
    answer: 'Either; the lesson labelled them both.',
  }, async (ctx) => { ctx.say(); });
  beat('centre', {
    learn: 'We realise the hallway centre is 3 metres from each door, as on page 12.',
    teach: 'The middle of the hallway.',
    ask: 'How far is the middle?',
    answer: '3 metres.',
  }, async (ctx) => { ctx.say(); ctx.scene.add(Text('practise here', { at: [0, 0] })); });
  const DOORS = [{ id: 'red', text: 'The red door' }, { id: 'blue', text: 'The blue door' }];
  beat('guess', {
    learn: 'Which door leads outside? Tap one of the two doors below.',
    teach: 'Tap your answer.',
    ask: 'Which door leads outside?',
    answer: 'The red door.',
  }, async (ctx) => {
    ctx.say();
    const w = W.options(ctx.scene, DOORS);
    const g = await ctx.ask(w, { default: 'red' });
    ctx.say(g === 'red' ? 'Yes.' : 'No.', 'Drag the marker.');
  });
  beat('quote-book', {
    learn: 'An old saying: a door that is closed to the north wind opens to the south.',
    teach: 'An old saying about doors.',
    ask: 'What does the saying mean?',
    answer: 'Open.',
  }, async (ctx) => { ctx.say(); });
  root.LESSON = { title: 'Lint Bad Fixture', beats };
})(window);
