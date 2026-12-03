// Teacher's guide for "Conditional Statements": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'An if-then statement has a hypothesis and a conclusion, and it promises something only when the hypothesis holds. An Euler diagram draws it as one circle inside another, and splits the page into three regions. The lesson starts from a car-rental promise and an airline ad, and ends back at the rental counter with the four days placed in a diagram.',
      time: 'About 12–15 minutes in teaching mode, with a minute for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'A conditional statement as a promise', beats: ['promise', 'four-days', 'resolve'],
        how: 'The class reads the rental company\'s promise, picks the one day of four on which it is broken, and later sees why the other three days break nothing: the promise only speaks about days when the company is out of cars.' },
      { name: 'Hypothesis and conclusion, and the arrow $a \\to b$', beats: ['parts', 'mars', 'your-turn'],
        how: 'The hypothesis follows "if" and the conclusion follows "then", even when "then" is left unsaid. The names $a$ and $b$ and the arrow come after the class has seen the two halves in their own colors. In "It is cold outside if it is snowing" the conclusion comes first but the word "if" still marks the hypothesis.' },
      { name: 'The Euler diagram and its three regions', beats: ['euler', 'place-people', 'texas'],
        how: 'One circle inside another: everything in the small circle is in the big one. The page splits into three regions, numbered 1 (inside both circles), 2 (inside the big circle only) and 3 (outside both).' },
      { name: 'If-then statements that hide their "if"', beats: ['confess', 'ghost'],
        how: 'Sentences such as "All leap years have 366 days" and "No ghost has a shadow" are if-thens in disguise. The class rewrites them, and sees that "no ghost has a shadow" does not mean "no shadow means ghost".' },
      { name: 'What a diagram shows and what it does not', beats: ['texas'],
        how: 'The Texas diagram shows the statement and its reworded forms, but not the turned-around statement: the ring of the big circle holds people elsewhere who also pay no state income tax.' },
    ],
    examples: [
      { name: 'The car-rental promise', beats: ['promise', 'four-days', 'resolve'],
        onScreen: 'A rental counter with a clerk and a key rack with empty hooks, and a sign with the promise. Four day cards, each with a tiny picture. At the end the days are placed in a diagram.',
        predict: 'Which of the four days breaks the promise.',
        reveal: 'Day 2 only: out of cars and no car found. Day 4 (cars on the lot, sent to a rival anyway) breaks nothing, because the promise says nothing about days with cars.' },
      { name: 'The airline ad about Mars', beats: ['mars'],
        onScreen: 'A rocket, a dotted flight path and a planet, with the ad written above: "If life is discovered on Mars, it will come as news to you."',
        predict: 'Which part of the ad is the conclusion.',
        reveal: '"It will come as news to you." The hypothesis is "life is discovered on Mars".' },
      { name: 'The Ozarks and the United States', beats: ['euler', 'place-people'],
        onScreen: 'A gold circle (the United States) with a teal circle (the Ozarks) inside, and a person walking in. Then three people to place: the Ozarks, Ohio and Canada.',
        predict: 'The region of each of the three people.',
        reveal: 'Ozarks: inside both circles (region 1). Ohio: inside the big circle only (region 2). Canada: outside both (region 3).' },
      { name: 'Leap years, ghosts and koala bears', beats: ['confess', 'ghost'],
        onScreen: 'Three sentences with no "if". The first turns into an if-then. Then two if-thens for "No ghost has a shadow".',
        predict: 'Which if-then means the same as "No ghost has a shadow".',
        reveal: '"If a creature is a ghost, it has no shadow." The ghosts circle sits inside the "no shadow" circle.' },
      { name: 'Cold and snowing', beats: ['your-turn'],
        onScreen: '"It is cold outside if it is snowing" with falling snowflakes. The class taps the hypothesis.',
        predict: 'The hypothesis.',
        reveal: '"It is snowing". The sentence rearranges to "If it is snowing, then it is cold outside."' },
      { name: 'Texas and the state income tax', beats: ['texas'],
        onScreen: '"If you live in Texas, you do not have to pay any state income tax", its diagram, and three statements to sort.',
        predict: 'Which of the three statements the diagram also shows.',
        reveal: 'The second and the third. The first is not shown: the ring holds people elsewhere who pay no state income tax.' },
    ],
    mistakes: [
      { wrong: 'Day 4 "breaks the promise" because the company sent the customer to a rival even though it had cars.',
        say: 'Ask what the promise says about days when the company has cars. It says nothing, so nothing can break. The promise is only about days when the company is out of cars.' },
      { wrong: 'The first clause is taken as the hypothesis ("It is cold outside" in the snow sentence).',
        say: 'Say it is the most popular answer, then point at the word "if": the hypothesis is whatever follows "if", wherever the sentence puts it. Rearranging to "If it is snowing, then it is cold outside" makes it plain.' },
      { wrong: '"No ghost has a shadow" is turned into "If it has no shadow, it is a ghost".',
        say: 'Ask about a tree or a coin: neither has a shadow in the dark, and neither is a ghost. The sentence only says that ghosts have no shadows.' },
      { wrong: 'The first Texas card is accepted: "If you pay no state income tax, you live in Texas".',
        say: 'Ask about someone who lives in another state that has no income tax. Such a person pays none and does not live in Texas, and the ring of the big circle is exactly where that person belongs.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'promise': 'A rental counter draws on: the counter, a clerk, and a key rack with empty hooks. A framed sign above reads "If we\'re out of cars, we\'ll get you one from our competition."',
      'four-days': 'The counter fades. Four cards appear, each with a day number, a tiny picture and one line. The class taps one; its frame turns yellow, then the broken day gets a blue frame (and a green check if the tap was right).',
      'parts': 'The cards go. The two halves of the sign take their colors: the hypothesis teal, the conclusion gold. The word "then" appears. The sentence settles in the middle with "hypothesis" and "conclusion" beneath, then shrinks to a → b with "if a, then b" and "a implies b" below.',
      'mars': 'A rocket, a dotted path and a planet. The airline\'s ad is written above, in white. The class taps a phrase; the conclusion is underlined in blue and the halves turn teal and gold.',
      'euler': 'The Ozarks sentence, with its halves colored. A gold circle (the United States) draws on, then a teal circle (the Ozarks) inside it. A person walks into the small circle, a white pulse runs round the big one, and the words "Euler diagram" appear.',
      'place-people': 'The diagram moves up. A card at the bottom names a person (the Ozarks, Ohio, Canada); the class taps a region for each. Tags settle in the regions, blue where a card was misplaced, and grey region numbers 1, 2, 3 write on.',
      'confess': 'Three plain sentences: leap years, ghosts, koala bears. The first one turns into "If a year is a leap year, then it has 366 days." with its halves colored.',
      'ghost': '"No ghost has a shadow." moves to the top. Two if-then boxes; the class taps one. The right one gets a blue frame and a small diagram appears: the ghosts circle (teal) inside the "no shadow" circle (gold).',
      'your-turn': '"It is cold outside if it is snowing." in white, with snowflakes falling. The class taps the hypothesis; a wrong tap gets a red cross, the right phrase a blue underline. The halves turn teal and gold and the sentence rearranges to "If it is snowing, then it is cold outside."',
      'texas': 'The Texas statement, its diagram (teal Texas inside gold "pays no state income tax"), and three cards to sort into "the diagram shows it" or "it doesn\'t". After the check, two white dots show people the diagram has room for.',
      'resolve': 'The rental promise at the top and a diagram: days they\'re out of cars (teal) inside days you get a rival\'s car (gold). Four days arrive from the right: days 1, 3 and 4 find their places; day 2 stops at the edge of the big circle with the grey words "day 2 has no place: it breaks the promise".',
      'teaser': 'A long tea-party table with two figures at the ends, a teapot and cups. "I see what I eat" and "I eat what I see" face each other with "same?" between.',
    },
    background: [
      'The promise reading of an if-then is the logician\'s material conditional: "if a then b" fails only when $a$ is true and $b$ is false. Days 3 and 4 are "vacuously" fine. The course never uses truth tables, so the lesson stays with the circles and the question "when is the promise broken?".',
      'Euler drew these circle diagrams in his letters to a German princess in 1768. Venn\'s diagrams of 1880 draw every region even when it is empty; Euler\'s draw only what the statement allows.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
