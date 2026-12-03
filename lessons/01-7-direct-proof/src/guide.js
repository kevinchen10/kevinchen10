// Teacher's guide for "Direct Proof: Arguments with Several Premises": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'A direct proof is a chain of if-then statements in which the conclusion of each is the hypothesis of the next. However long the chain, it proves that its first hypothesis brings its last conclusion; the statements in the chain are the premises and the statement they prove is a theorem. The lesson opens with a machine for keeping cool: a push on a wheelbarrow sets off a pulley, a kicking wheel, a bear, a toy bird, a love-bird and a fan. The learner sees that certain links make a certain result, writes the machine as six linked if-thens and collapses them to a single statement, then fills a missing link in an eclipse proof, puts four statements in order, untangles a scrambled proof about babies and crocodiles, and judges a driver\'s five beliefs.',
      time: 'About 14–16 minutes in teaching mode, with a minute or two for each of the four guesses. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'A chain of if-thens', beats: ['links', 'letters'],
        how: 'The machine becomes six if-thens. Each conclusion is the next hypothesis. With letters the chain is a → b, b → c, on to f → g, and the middle letters drop out, leaving a → g.' },
      { name: 'Premises, conclusion, theorem, direct proof', beats: ['theorem'],
        how: 'The six linked statements are the premises, a → g is the conclusion, a statement proved by deduction from accepted statements is a theorem, and the whole argument is a direct proof.' },
      { name: 'Certainty comes from the links, not from testing', beats: ['machine', 'run', 'sure-guess'],
        how: 'Running a machine many times makes a result likely. If every link is certain, the first event forces the last, every time. That is what a proof does.' },
      { name: 'A missing link must hook both neighbors', beats: ['missing'],
        how: 'The gap in the eclipse proof must start with the conclusion before it and end with the hypothesis after it. A statement that is true but does not connect cannot fill it.' },
      { name: 'Putting links in order', beats: ['order', 'crocodiles'],
        how: 'Start with the link whose hypothesis appears nowhere else, then follow the conclusions. A scrambled proof is first rewritten as if-thens, then ordered.' },
      { name: 'Contrapositives inside a chain', beats: ['crocodiles', 'your-turn'],
        how: 'When a statement points the wrong way, replace it by its contrapositive, which says the same thing, and the chain closes up.' },
    ],
    examples: [
      { name: 'The cooling machine', beats: ['machine', 'run', 'sure-guess', 'links', 'letters', 'resolve'],
        onScreen: 'Seven small drawings in a row (three rows on a phone): a man with a wheelbarrow, a pulley and a kicking wheel, a bear and a doll, a toy bird, a love-bird, a fan, a face. Arrows join neighbors. It runs once, then is written as six if-thens and as letters.',
        predict: 'Can you be sure a push will always bring a breeze?',
        reveal: 'Yes, if every step always works: the push forces the breeze. That chain of certain links is a proof.' },
      { name: 'The eclipse and the crickets', beats: ['missing'],
        onScreen: 'The theorem "if there is a total eclipse, the temperature can be found without a thermometer" with a small eclipse and a cricket. Its proof is a chain with one dashed empty box and three answer boxes.',
        predict: 'Which statement fills the gap?',
        reveal: 'If the sky becomes dark, crickets think it is night: it starts where the link before ends and ends where the link after begins.' },
      { name: 'Dallas (ordering)', beats: ['order'],
        onScreen: 'Four if-then statements about going to Dallas, scrambled in a pool above four empty places. The learner taps them in order and the chain collapses to its theorem.',
        predict: 'In what order do the four statements chain?',
        reveal: 'Dallas, plane, airport, cabs, taxis: if you go to Dallas, you see rows of yellow taxis.' },
      { name: 'Babies and crocodiles (rewrite, flip, reorder)', beats: ['confess', 'crocodiles'],
        onScreen: 'Three scrambled sentences and the theorem above them, with a baby and a crocodile. Each is rewritten as an if-then, the crocodile one is flipped to its contrapositive, and the three are reordered into a chain.',
        predict: 'What must be true about babies and crocodiles?',
        reveal: 'Baby, illogical, despised, cannot manage a crocodile: babies cannot manage crocodiles.' },
      { name: 'The driver\'s five beliefs', beats: ['your-turn'],
        onScreen: 'Five beliefs about cars, a small car and two answer boxes. After the guess the beliefs become a chain with two statements flipped to their contrapositives.',
        predict: 'Does it make sense to buy a cheap front-wheel drive?',
        reveal: 'No. Front-wheel drive leads, through grips well, heavy, good brakes and powerful, to expensive.' },
    ],
    mistakes: [
      { wrong: 'Many successful runs of the machine prove it always works.', say: 'Testing makes a result likely. A proof makes it certain, because each link is certain.' },
      { wrong: 'A missing link just has to be true.', say: 'It also has to connect: its hypothesis is the conclusion before it and its conclusion is the hypothesis after it.' },
      { wrong: 'Starting a chain at the wrong end.', say: 'Look for the hypothesis that appears nowhere else as a conclusion. That statement goes first.' },
      { wrong: 'Not flipping a statement whose parts are backwards (the crocodile and car puzzles).', say: 'Use its contrapositive, which says the same thing. Then the chain closes up.' },
      { wrong: '"No belief mentions both front-wheel drive and price, so the driver is fine."', say: 'The conclusion of a chain need not be in any single premise. Chain the five beliefs and the two ends meet.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'machine': 'Seven line drawings appear one after another, each with its name and an arrow to the next: a man in a chair with a wheelbarrow, a pulley and a wheel with boots, a bear with a doll, a toy bird, a love-bird, a fan, a face.',
      'run': 'The machine runs: the wheelbarrow rolls, a pulse of light runs along each arrow, the wheel spins, the bear eats the doll, the toy bird asks "Do you love me?", the love-bird nods, the fan spins and white breeze lines reach his face.',
      'sure-guess': 'The machine is back at rest with two boxes below: "Yes, if every step always works." and "Only by testing it many times." After the guess the right box has a blue frame beside the yellow pick, and a white tick appears over each part.',
      'links': 'The machine shrinks to a strip (it fades out on a phone) and six if-then boxes write on below it, one after another, with a flash along each arrow where one box hands over to the next. The first hypothesis is teal and the final conclusion gold.',
      'letters': 'The six boxes turn into letters, a → b, b → c, on to f → g, then collapse into one box, a → g, which turns back into words: if the man pushes the wheelbarrow, the fan blows a breeze on his face.',
      'theorem': 'No pictures. "a → b, b → c, c → d, d → e, e → f, f → g" under a bracket marked "six premises", then "a → g" under a bracket marked "the conclusion", then "a theorem", and "direct proof" over the whole.',
      'missing': 'The theorem about the eclipse at the top, with a small eclipse and a cricket beside it. Below, the proof as linked boxes with one dashed empty box, and three answer boxes. After the guess the right statement fills the gap in a blue frame and a flash runs along both of its arrows.',
      'order': 'Four if-then boxes about Dallas, scrambled. The learner taps them into the chain; each tapped box gets a yellow frame and an arrow. After the reveal a right order collapses to "if you go to Dallas, you see rows of yellow taxis", a wrong order shows the right order in blue.',
      'confess': '"Theorem: Babies cannot manage crocodiles." with three loose sentences below it, and a drawing of a baby and a crocodile.',
      'crocodiles': 'The three sentences sit in three boxes. They are rewritten as if-thens, the crocodile one is flipped (a circular-arrow mark appears), the second and third boxes swap, arrows join the chain, and it collapses to the theorem.',
      'your-turn': 'Five beliefs about cars written out, a small car and two answer boxes (a red cross marks a wrong pick). After the guess the beliefs become a chain of five boxes with two flipped statements marked with circular arrows.',
      'resolve': 'The machine again. It runs, then under it a gray label "the proof", the row "a → b → c → d → e → f → g", and below that "a → g" with the word "theorem" in a frame.',
      'teaser': 'Two doors in a wall with a sign above each, written as grey squiggles, and a small figure standing between them.',
    },
    background: [
      'Machines like this are named after the American cartoonist Rube Goldberg, whose drawings made complicated contraptions for simple jobs famous.',
      'The cricket link is real: counting a snowy tree cricket\'s chirps in 15 seconds and adding 40 gives roughly the temperature in °F (Dolbear\'s law, 1897).',
      'The driver puzzle assumes that "not light" means "heavy" and "not low-powered" means "powerful". It is worth saying so aloud: the chain uses those two readings as well as the two contrapositives.',
      'Carroll\'s "sorites" puzzles (Symbolic Logic, 1896) are a good source of more scrambled chains. Rewriting each premise as an if-then, flipping where needed and ordering is the whole method.',
      'A chain of if-thens is called a sorites, or a hypothetical syllogism when it has just two links (the previous lesson). The word "premise" means a statement the argument starts from.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
