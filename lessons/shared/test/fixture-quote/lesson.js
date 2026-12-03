// Two beats: the opening quote, then one plain beat.
(function (root) {
  const { Line, Create } = E;
  root.LESSON = {
    title: 'Fixture Quote Lesson',
    beats: [
      root.Q.beat(),
      { id: 'two', guide: { learn: 'learn two', teach: 'teach two', ask: 'q?', answer: 'a.' }, async run(ctx) { ctx.say(); ctx.frameNow([0, 0, 10, 6]); await ctx.play(Create(Line([0, 0], [10, 6], { stroke: '#5cd0b3', width: 3 }))); } },
    ],
  };
})(window);
