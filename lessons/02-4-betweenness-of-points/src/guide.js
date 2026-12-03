// Teacher's guide for "Betweenness of Points": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: '"Between" only makes sense for points on one line, and a ruler makes it exact: B is between A and C when its coordinate lies between theirs. Then the two short distances add up to the long one, AB + BC = AC, the first theorem of the course.',
      time: 'About 12–15 minutes in teaching mode, with a minute or two for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Betweenness needs collinear points', beats: ['between-guess', 'no-between'],
        how: 'Two triples of cities on the upside-down map. For the first, one city is plainly in the middle; for the second the question has no answer, because no line holds all three.' },
      { name: 'The definition, by coordinates, both directions', beats: ['ruler-abc', 'other-way'],
        how: 'A ruler under A, B and C reads 4, 5 and 7. Flipping the ruler reads 7, 6 and 4. The points never moved, so the definition has to allow both orders: a < b < c or a > b > c.' },
      { name: 'The Betweenness of Points Theorem', beats: ['detour', 'sum'],
        how: 'The class first predicts, with the cities, how much farther the trip is by way of the middle one, then sees the same sum with bars on the ruler: the two short bars end to end exactly cover the long one.' },
      { name: 'Its proof, both cases', beats: ['proof', 'confess'],
        how: 'Five statements with reasons for a ruler that grows left to right; the class picks the last reason. Then the second case, where the ruler runs the other way, is written out with the same reasons.' },
      { name: 'Using the definition on bare numbers', beats: ['your-turn'],
        how: 'Three points given only by their coordinates, listed in an order that tempts the student to pick the wrong one. Sorting the numbers settles it.' },
    ],
    examples: [
      { name: 'San Francisco, Las Vegas, Santa Fe, and the detour', beats: ['upside-down', 'between-guess', 'detour', 'resolve'],
        onScreen: 'The United States turned upside down, south at the top. The three cities nearly line up; a pink direct path and a gold path by way of Las Vegas run side by side.',
        predict: 'Which of the three lies in between, and how much longer the trip is when it stops in Las Vegas.',
        reveal: 'Las Vegas; 417 + 516 = 933 against 923, only about 10 miles more, because Las Vegas sits almost on the line.' },
      { name: 'St. Louis, Minneapolis, Denver', beats: ['no-between', 'detour'],
        onScreen: 'Three cities that form a clear triangle, then the line through each pair, always missing the third.',
        predict: 'Whether any of the three sits in between the others.',
        reveal: 'None: they are not collinear. And the stop in Minneapolis costs 369 miles: 466 + 698 = 1,164 against 795.' },
      { name: 'A, B, C at 4, 5 and 7, and flipped', beats: ['ruler-abc', 'other-way', 'sum'],
        onScreen: 'A ruler under three points; teal coordinates; the ruler flips and reads 7, 6, 4; gold bars 1 and 2 lie end to end over a pink bar 3.',
        predict: 'Whether B is still between A and C after the flip.',
        reveal: 'Yes: 7 > 6 > 4. And AB + BC = AC, 1 + 2 = 3.' },
      { name: 'The proof for a < b < c and for a > b > c', beats: ['proof', 'confess'],
        onScreen: 'A statements-and-reasons table beside a figure of A, B and C with their coordinates as letters.',
        predict: 'The reason for the last step.',
        reveal: 'Substitution, from steps 3 and 4. The flipped case reads AB = |a − b| = a − b and BC = |b − c| = b − c and ends the same way.' },
      { name: 'Y, P and A at 1, 7 and 3', beats: ['your-turn'],
        onScreen: 'Three entries, "Y: 1", "P: 7", "A: 3", and three answer boxes; afterward a number line from 0 to 8.',
        predict: 'Which of Y, P and A lies in between.',
        reveal: 'A, since 1 < 3 < 7; YA + AP = 2 + 4 = 6 = YP.' },
    ],
    mistakes: [
      { wrong: 'Choosing the point whose letter is listed in the middle (P).',
        say: 'The order the points are named in says nothing. Ask for the three coordinates, put them in order on a number line, and read off the one in the middle.' },
      { wrong: 'Thinking the definition needs a < b < c only.',
        say: 'Flip the ruler: the same points now read 7, 6 and 4, and B is still between. The definition allows either direction.' },
      { wrong: 'Calling a city "between" two others it is nowhere near the line of (St. Louis, Minneapolis, Denver).',
        say: 'Ask whether one straight line passes through all three. If not, betweenness does not apply.' },
      { wrong: 'Believing AB + BC = AC for any three points.',
        say: 'Point to the Minneapolis trip: 466 + 698 is much more than 795. The sum is equal only when B is between A and C.' },
      { wrong: 'Choosing "Reflexive" or "Multiplication" for the last step of the proof.',
        say: 'Nothing is multiplied and nothing equals itself here: two things equal the same quantity, c − a, so one can stand in for the other. That is substitution.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'upside-down': 'The outline of the United States draws on upside down, south at the top. Six cities pop in with their names, and a small arrow marked N points down.',
      'between-guess': 'San Francisco, Las Vegas and Santa Fe grow and brighten while the rest dim, and the camera moves in on them. Tap one. After the guess a thin white line joins San Francisco and Santa Fe, passing just below Las Vegas, which is circled in blue.',
      'no-between': 'St. Louis, Minneapolis and Denver brighten. Four boxes: each of the cities, or "None of them". After the guess a triangle joins the three, and for each city the line through the other two draws on and misses it, with a dashed gap.',
      'detour': 'Back to the first three cities with a pink direct path labeled 923 mi and a gold path by way of Las Vegas. Three boxes. After the guess the legs read 417 and 516 and "417 + 516 = 933 vs 923 (+10)" writes at the top; then the camera moves to the second trip, 466 and 698 against 795, "+369".',
      'ruler-abc': 'The map fades. A ruler under the points A, B and C reads 4, 5 and 7 in teal; "4 < 5 < 7" writes, then "A-B-C", then the definition of betweenness.',
      'other-way': 'The ruler flips over and A, B, C now read 7, 6, 4. Two boxes: yes or no. After the guess "7 > 6 > 4" writes under "4 < 5 < 7" and the definition pulses.',
      'sum': 'The ruler flips back. Gold bars AB and BC (1 and 2) lift and lie end to end under a pink bar AC (3). "AB + BC = AC", "1 + 2 = 3" and the theorem, with its name, write on.',
      'proof': 'A statements-and-reasons table for a < b < c with the last reason blank, beside A, B and C with their coordinates a, b and c and the same gold and pink bars. Three boxes: Substitution, Reflexive, Multiplication. After the guess the reason fills in and rows 3 and 4 flash.',
      'confess': 'The same proof for a > b > c, beside the same figure with an arrow showing that the numbers now grow toward A.',
      'your-turn': 'Three entries, "Y: 1", "P: 7", "A: 3", and boxes Y, P and A. After the guess the points land on a number line from 0 to 8, "1 < 3 < 7" writes, and gold bars YA = 2 and AP = 4 lie end to end under pink YP = 6.',
      'resolve': 'The upside-down map again with the three cities, the pink direct path and the gold path. "417 + 516 = 933 ≠ 923" writes and the camera zooms toward Las Vegas, which sits just off the line.',
      'teaser': 'A net of straight strokes draws on from the top, row by row, and a bird shows in the changing spacing.',
    },
    background: [
      'The mileages are great-circle distances (the shortest route over the globe), computed from the cities’ latitudes and longitudes, so "straight line" on the flat map is only approximately the same thing.',
      'That AB + BC is never less than AC, with equality only when B is between A and C, is the Triangle Inequality, proved in a later chapter. Hilbert’s axioms of order make betweenness an undefined term; this course instead defines it with the Ruler Postulate. The opening quote is Archimedes’ assumption that the straight line is the shortest of all lines with the same endpoints.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
