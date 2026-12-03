// Teacher's guide for "Drawing Conclusions": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'Taken literally, a passage makes every proposed conclusion true, false or not certain. Most everyday mistakes are not-certain conclusions treated as true: the dinner guests who were sure about Peg, a reader who "knows" the trolls turned to stone. The lesson builds the three verdicts from a dinner sentence, practises them on two story passages, and ends by naming the mistake.',
      time: 'About 12–15 minutes in teaching mode, with a minute or two for each sorting step. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Taking a passage as literally true', beats: ['three-bins', 'sort-muggs', 'your-turn'],
        how: 'The class sorts cards and argues only from the text on the screen: what the passage says, never what they know from elsewhere.' },
      { name: 'The three verdicts: true, false, not certain', beats: ['guest-thoughts', 'three-bins'],
        how: 'Predicted first (which of three thoughts does the sentence guarantee?), named afterwards. "Not certain" gets its bin only after the class has seen thoughts that fit neither of the other two.' },
      { name: '"Not certain" means two pictures both fit', beats: ['two-pictures'],
        how: 'Two small drawings of the Major\'s shot, one a miss and one a hit that Muggs survived. If you can draw it both ways and the story still holds, the card is not certain.' },
      { name: 'A statement is not its turned-around form', beats: ['confess'],
        how: 'The story\'s arrow (bitten, so got candy) and the card\'s arrow (got candy, so bitten) point in opposite directions. The class sees them as two different claims; the later lesson on equivalent statements gives this a name.' },
      { name: 'Outside knowledge does not count', beats: ['your-turn', 'peg'],
        how: 'The stone card tempts anyone who knows the full story. The class argues from the passage alone, then returns to the dinner and sees the guests did the same thing: they supplied the rest themselves.' },
    ],
    examples: [
      { name: 'The dinner', beats: ['dinner', 'guest-thoughts', 'three-bins', 'peg'],
        onScreen: 'A host, two guests, a table and a kitchen door. The host says the spaghetti is on the table and Peg is serving the meatballs. Three thoughts become three tags in three bins.',
        predict: 'Which of three thoughts the sentence guarantees: there will be meatballs, Peg is a person, Peg is the host\'s wife.',
        reveal: 'Only the meatballs. The other two may well be true, but the sentence does not settle them. The kitchen door stays shut with a question mark: the lesson never says who Peg is.' },
      { name: 'Muggs the Airedale', beats: ['muggs', 'muggs-more', 'sort-muggs', 'two-pictures', 'confess'],
        onScreen: 'Four little pictures: a candy list reaching 40 or more names, a food bowl with a question mark over it, an old Major firing at the dog by the Seneca Hotel, and a visitor bitten near eleven candles (the last one half height). Then five cards to sort.',
        predict: 'Where each of five conclusions goes: Airedale, at least forty bitten, eleven when he died, the Major missed, everyone who got candy had been bitten.',
        reveal: 'True, true, false (almost eleven), not certain, not certain. The two hard cards are examined: a miss and a survived hit both fit the story, and the candy card turns the story around.' },
      { name: 'The trolls', beats: ['trolls', 'your-turn'],
        onScreen: 'Three pictures: a wizard reaches a small figure standing in a thornbush, three trolls quarrel as daylight spreads, and sacks with grumpy faces under a Bilbo who tells his story in two speech balloons. Four cards to sort.',
        predict: 'Where the four cards go, especially "Daylight turned the trolls into stone".',
        reveal: 'True, false, not certain, true. Quarrelling: the wizard\'s voice kept them at it. Could not hear: the dwarves heard it all, so false. Stone: the passage says only that the light made an end of them, so not certain. Told more than once: Bilbo told it twice.' },
    ],
    mistakes: [
      { wrong: '"Eleven" is marked true.', say: 'Point to the word "almost": almost eleven is not eleven, so the card is false.' },
      { wrong: 'The candy card ("everyone who got candy had been bitten") is marked true.', say: 'Ask whether Mother could have sent candy to a neighbor Muggs never bit. The story does not rule it out, so the card is not certain.' },
      { wrong: 'The stone card is marked true.', say: 'Ask where the passage says it. It says only that the light made an end of the trolls. Knowing the rest of the story is exactly the outside knowledge the lesson sets aside.' },
      { wrong: 'The student asks: if the candy card is not certain, how is "at least forty bitten" true?', say: 'The forty or more names are the people he bit; the card is about who else might have got candy.' },
      { wrong: '"Not certain" is read as "probably false".', say: 'It only means the passage does not decide. The Major could have missed or hit; the story fits both.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'dinner': 'A black stage. A table, a bowl, two guests, a host and a grey kitchen door draw on, then the host\'s sentence writes on above them.',
      'guest-thoughts': 'Two thought clouds rise over the guests. Three boxes appear below: There will be meatballs / Peg is a person / Peg is the host\'s wife. After the guess the right box has a blue frame beside the yellow pick, and grey question marks sit by the other two.',
      'three-bins': 'Three bins along the bottom. The three thoughts slide into them: meatballs into "true", the two Peg thoughts into the bin that is still blank. A new thought, "There are no meatballs tonight", drops into "false". Last, the blank bin is named "not certain".',
      'muggs': 'The dinner fades. One picture: Muggs the dog, a stack of candy boxes and a list whose names tick on while a gold counter climbs to 40+.',
      'muggs-more': 'Three more pictures, all in view at once. First, Muggs and a food bowl with a question mark over it. Then an old Major with a revolver, a puff of smoke, a hotel awning and a street sign. Last, a visitor in a suit, old Muggs biting at the door, and eleven candles, the last one half height, with "almost 11" in gold.',
      'sort-muggs': 'The four pictures shrink to a strip. Five cards are dealt one at a time above three bins. After the sort each right tag has a green check, a wrong tag stays yellow with a blue copy in the right bin, and the score reads "n of 5 match".',
      'two-pictures': 'The Major\'s card at the top. Two pictures below, each labelled "fits the story": a shot that goes wide while Muggs runs off, and a shot that grazes him, with the candles still counting to "almost 11".',
      'confess': 'The candy card in a frame. Above it, "bitten" with an arrow to "got candy" (the story says). Below it the same words, and the lower arrow swings round to point the other way (the card says).',
      'trolls': 'Three pictures: a wizard whose arm reaches a small figure in a thornbush, three quarrelling trolls fading as a sun and rays spread, and four sacks with grumpy faces with Bilbo above them and two speech balloons (he told it twice).',
      'your-turn': 'The three troll pictures shrink to a strip. Four cards are dealt above the same three bins. After the sort a green check marks each right tag and a red cross each wrong one, with the right bin shown in blue.',
      'peg': 'The dinner again, with the four thoughts sitting in their bins under the table. The kitchen door is shut, with a question mark in its window.',
      'teaser': 'A sign drawn on: "If we\'re out of cars," in teal, an arrow, then "we\'ll get you one from our competition." in gold. Below it a rental counter with a clerk, a key rack and a car.',
    },
    background: [
      'The three verdicts have names in logic: a conclusion is entailed by the premises, contradicted by them, or independent of them. The lesson says only "true", "false" and "not certain", and each time a student can check the verdict by trying to draw the situation two ways.',
      'The "two pictures" test is the idea of a counterexample: one situation where the passage holds and the conclusion fails settles that the conclusion is not guaranteed. Later lessons draw the same test with Euler diagrams.',
      'The candy card is the converse error. The story says "bitten, so got candy"; the card says "got candy, so bitten". The lesson on equivalent statements names it and shows that the converse of a true statement can be false.',
      'The Muggs passage comes from a humorist\'s memoir of growing up in Ohio (James Thurber, 1933); the trolls scene is from a fantasy novel (J. R. R. Tolkien, 1937). Both are retold here in new words and new drawings.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
