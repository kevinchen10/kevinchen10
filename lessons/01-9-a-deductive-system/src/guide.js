// Teacher's guide for "A Deductive System": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'Definitions and proofs can’t go back forever without going in circles, so a deductive system starts from undefined terms and postulates, then builds definitions and theorems on them by logic. Like a game’s rules, its postulates should be sufficient and consistent, and they can be changed.',
      time: 'About 14–16 minutes in teaching mode, with a minute or two for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Circular definitions', beats: ['dictionary', 'italian', 'resolve'],
        how: 'A reader chases “ecology” to “cycle” to “circle” and back to the start. An all-Italian dictionary does the same with two words. The class sees that some words must already be known; at the end the loop is broken by a block of known words.' },
      { name: 'Undefined terms and postulates', beats: ['undefined', 'postulates'],
        how: 'A tree of words, each defined by simpler ones, ends in a few words with nothing under them: the undefined terms. A tree of statements, each proved from earlier ones, ends in a few that are accepted without proof: the postulates. The names come after the pictures.' },
      { name: 'The deductive system', beats: ['system', 'card-terms'],
        how: 'After the two trees, a building of blocks rises: undefined terms and postulates at the base, definitions and theorems above. The class sorts four credit-card statements into definitions and postulates, then sees two postulates prove a theorem.' },
      { name: 'A system is like a game', beats: ['game'],
        how: 'A football and goalposts, and a rulebook that counts up to 197 rules: to play, you learn the terms (definitions) and the rules (postulates).' },
      { name: 'Sufficient and consistent rules', beats: ['sufficient', 'consistent'],
        how: 'Two sets of dice rules. The first leaves six sums with no instruction (not sufficient). The second makes every double both win and lose (not consistent). The class taps the gap and the clash before the screen shows them.' },
      { name: 'Postulates are agreed, not proved', beats: ['confess'],
        how: 'The building returns; one postulate is swapped and the theorems above it rearrange. Change a rule and you get a different game.' },
      { name: 'Indirect proof inside a system', beats: ['your-turn'],
        how: 'Four facts about Mr. Boddy’s murder. The class picks the culprit, then watches an indirect proof: suppose it was not Mustard, follow the facts to a contradiction with the one about bullets.' },
    ],
    examples: [
      { name: 'The ecology loop (hook and resolution)', beats: ['dictionary', 'resolve'],
        onScreen: 'Three dictionary entries joined by arrows that come back to the start; at the end a block of known words breaks the loop.',
        predict: 'Whether the reader will ever learn what “ecology” means.',
        reveal: 'No: the entries lead round to where they began. The loop breaks only when some words are already known.' },
      { name: 'The Italian dictionary', beats: ['italian'],
        onScreen: '“sorprendere = meravigliare” and “meravigliare = sorprendere”, with two answers to tap.',
        predict: 'Whether you could learn the word by looking further.',
        reveal: 'Every definition uses other words, so you need some words you already know.' },
      { name: 'The credit-card agreement', beats: ['card-terms'],
        onScreen: 'A credit card and an agreement, four statements to sort; then the sort stays on screen with the two postulates chained into a gold theorem above it.',
        predict: 'Which statements are definitions and which are rules.',
        reveal: 'Two definitions (finance charge, supercheck) and two postulates; the postulates prove: if you go over your limit, the fee is added to your new balance.' },
      { name: 'Football’s rulebook', beats: ['game'],
        onScreen: 'A football, goalposts and an open rulebook with a counter that runs up to 197.',
        predict: 'How many rules a football rulebook might hold.',
        reveal: '197: a lot of terms and rules to learn before you can play well.' },
      { name: 'Two sets of dice rules', beats: ['sufficient', 'consistent'],
        onScreen: 'Two dice, then a strip of sums 2 to 12; later a six-by-six grid of throws.',
        predict: 'A sum the rules miss; a throw where the rules contradict.',
        reveal: 'Sums 4, 5, 6, 8, 9 and 10 have no rule; every double wins and loses at once.' },
      { name: 'Mr. Boddy', beats: ['your-turn'],
        onScreen: 'A library room, a revolver and a closed box of bullets, four facts and three suspects to tap; then the indirect proof as a chain.',
        predict: 'Who did it.',
        reveal: 'Colonel Mustard: if he did not, the facts lead to a bullet being fired, and none was.' },
    ],
    mistakes: [
      { wrong: 'Students think postulates are “obvious theorems” that just have not been proved yet.',
        say: 'Say that postulates are agreed on, like the rules of a game, and ask what would change if one of them were different. The swap on the building shows that the theorems change too.' },
      { wrong: 'Students mix up sufficient and consistent.',
        say: 'Sufficient: the rules cover every case, so nothing is left out. Consistent: the rules never clash, so no case gets two answers. Ask which dice rules had a gap and which had a clash.' },
      { wrong: 'Students call every if-then statement in a document a definition.',
        say: 'Ask whether the statement names a new thing (a definition) or says what must happen (a rule). Only the finance charge and the supercheck name things.' },
      { wrong: 'In the murder puzzle, students pick Miss Scarlet because she is named most often.',
        say: 'Ask what follows if she did it: she used a revolver, so a bullet was fired. But no bullet was fired, so she did not do it.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'quote': 'A black stage. The quote writes on word by word, then the name of the person who said it, in grey.',
      'dictionary': 'A reader at a desk with a thick book. Three boxes, “ecology” (with only “… cycle …” under it), “cycle” and “circle”, join with arrows and a long arrow brings the last back to the first; a white dot runs once round the loop.',
      'italian': 'An all-Italian dictionary with two entries that define each other, and two answers to tap. After the tap, arrows loop between the entries and a lavender block, “a word you already know”, appears under them.',
      'undefined': 'A tree of words (supercheck, finance charge, check, account, advance, money, pay) with arrows from each word to the words that define it. The bottom row turns lavender and is labeled “undefined terms”.',
      'postulates': 'The word tree slides aside. Beside it a tree of statements grows; its bottom row turns teal and is labeled “postulates: accepted without proof”.',
      'system': 'A building of blocks: lavender and teal along the base, white definition blocks above, gold theorem blocks on top. “deductive system” writes on, with a legend of the four kinds of piece.',
      'card-terms': 'A credit card and an agreement, four statements dealt one at a time, and two bins, “definition” and “postulate”. After the reveal, the sorter stays with the learner’s tags and the blue answers; above it the two definitions are framed in white and the two teal postulates chain on into a gold theorem.',
      'game': 'Goalposts and a football, an open rulebook with a counter that runs up to “197 rules”, and two lines: “terms → definitions” and “rules → postulates”.',
      'sufficient': 'Two dice roll and settle. Two rules, and a strip of the sums 2 to 12 to tap. After the tap, “win” and “lose” write under the covered sums; the six others shade blue with a question mark.',
      'consistent': 'Three rules and a six-by-six grid of throws to tap. After the tap, every cell shows its outcome, and the six doubles, which show both “win” and “lose”, are framed in blue.',
      'confess': 'The building again. The teal blocks lift, one is swapped for a dashed teal block, and the gold blocks above it rearrange.',
      'your-turn': 'A library room, a revolver and a box of bullets, “Someone has killed Mr. Boddy.”, four facts and three answers. After the tap, a chain: suppose not Mustard, then Scarlet, a revolver, a bullet, a contradiction with fact 2, and “So Colonel Mustard did it.” in gold.',
      'resolve': 'The ecology loop returns. A lavender block of known words rises under it, the way back to the start fades, and an arrow comes down to the block.',
      'teaser': 'A desert from above with long straight lines and a giant bird; then two posts with a string pulled tight, and the words “point”, “line” and “plane” in lavender.',
    },
    background: [
      'Euclid’s *Elements* (about 300 BC) begins with definitions, five postulates and five “common notions”. Replacing his fifth (parallel) postulate gives the non-Euclidean geometries of Bolyai, Lobachevsky and Riemann: a real case of “change a rule, get a different game”.',
      'Hilbert’s *Foundations of Geometry* (1899) made the undefined terms explicit: point, line and plane. Gödel (1931) showed that a consistent system rich enough for arithmetic cannot be complete: some true statements cannot be proved inside it, a deep cousin of “sufficient”.',
      'The Mr. Boddy puzzle is an indirect proof: the supposition is the opposite of the conclusion (not the opposite of a fact), and the contradiction is with one of the given facts.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
