(function () {
  const summary = {
    overview: { bigIdea: 'Doors, after \x48arold \x4aacobs.', time: 'About 2 minutes.' },
    screens: { hook: 'Two doors in a grey hallway.', centre: 'The hallway.', guess: 'Two doors.', 'quote-book': 'A saying.' },
  };
  window.GUIDE.render(document.getElementById('guide'), window.LESSON, summary);
})();
