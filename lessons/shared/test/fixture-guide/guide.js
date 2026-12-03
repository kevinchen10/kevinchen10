// Tiny summary used to test the shared guide generator.
(function () {
  const summary = {
    overview: { source: 'Fixture source, page 1', bigIdea: 'A line draws. A guess is made.', time: 'about 2 minutes' },
    concepts: [
      { name: 'Drawing on', beats: ['one'], how: 'The class watches a line draw on.' },
      { name: 'Guessing', beats: ['path', 'two'], how: 'The class predicts, then compares with $x^2$ and with *italic* words.' },
      { name: 'Stars in math', beats: ['one'], how: 'Math $a*b*c$ keeps its stars.' },
    ],
    examples: [
      { name: 'The line', onScreen: 'A teal line.', predict: 'Where it ends.', reveal: 'It ends at the corner.' },
    ],
    mistakes: [
      { wrong: 'The box is a button for <b>everything</b>.', say: 'Tap it only to guess.' },
    ],
    screens: { one: 'A teal line draws on.', two: 'A grey box.' },
    background: ['First background paragraph.', 'Second background paragraph.'],
  };
  window.GUIDE.render(document.getElementById('guide'), window.LESSON, summary);
})();
