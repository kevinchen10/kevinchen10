(function () {
  const summary = {
    overview: { bigIdea: 'Doors.', time: 'About 2 minutes.' },
    screens: { hook: 'Two doors in a gray hallway.', center: 'The hallway.', guess: 'Two doors.', saying: 'A saying.' },
  };
  window.GUIDE.render(document.getElementById('guide'), window.LESSON, summary);
})();
