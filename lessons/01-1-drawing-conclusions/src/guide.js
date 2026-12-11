// Teacher's guide for "Drawing Conclusions": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'Taken literally, a passage makes every proposed conclusion true, false or not certain. Most everyday mistakes are not-certain conclusions treated as true: a dinner guest who feels sure who Peg is, a reader who "knows" how the trolls ended. The dinner opens the question (the guests are told what comes next, yet may be in for a surprise). The three verdicts are then built on conclusions drawn from the Muggs story, one bin at a time: at least forty bitten (true), eleven when he died (false), the Major missed (not certain, by the two-picture test). The candy card swaps the ends of the story’s arrow, the trolls passage is the one practice, and the dinner question is answered at the end.',
      time: 'About 15–18 minutes in teaching mode, with a minute or two for the guess and the sort. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Taking a passage as literally true', beats: ['literally', 'which-sure', 'your-turn', 'peg'],
        how: 'The word is defined as soon as the Muggs story is told (exactly what the words say, nothing more). From then on the story\'s key words stay on screen ("What the story says", later "What the passage says"), so the class argues only from that text, never from what they know elsewhere.' },
      { name: 'The three verdicts: true, false, not certain', beats: ['conclusion', 'which-sure', 'three-bins', 'false-bin', 'not-certain', 'takeaway'],
        how: 'A conclusion is defined at the dinner, as something you decide from what you were told. The class predicts which of three Muggs conclusions is guaranteed; then each bin gets its own step and its own reason: true (the words guarantee it: forty or more names), false (the words rule it out: almost eleven is not eleven), not certain (the words do not decide it either way: the Major\'s shot). The same wording returns in the closing list.' },
      { name: '"Not certain" means two pictures both fit', beats: ['missed-open', 'two-ways', 'miss', 'two-pictures', 'both-fit', 'not-certain'],
        how: 'First the problem: the story never says the Major missed, but never says he hit either, so neither bin fits. Then the question: could the whole story be told both ways? Only then two small drawings of the shot, labeled "card true" (a miss) and "card false" (a graze Muggs survived), each on its own step. The test is named, and the third bin gets its name.' },
      { name: 'Swapping the ends of an if-then makes a new claim', beats: ['candy-card', 'story-arrow', 'confess', 'candy-fits'],
        how: 'The candy card uses the story\'s own words, which makes it look true. The story is drawn as an arrow, "bitten → got candy", read "if bitten, then got candy". A copy of that line drops to the card\'s row and its two words trade places: "got candy → bitten". The class checks the card with the same two-picture idea: maybe only people Muggs bit got candy, maybe a friend he never bit got some too. The later lesson on equivalent statements gives this a name.' },
      { name: 'Outside knowledge does not count', beats: ['your-turn', 'peg'],
        how: 'The picture shows the trolls gone when the light spreads: daylight made an end of them. Nothing on screen says how. The stone card, answered at the your-turn step, is a guess the passage does not settle. Back at the dinner, a guest who feels sure who Peg is makes the same mistake.' },
    ],
    examples: [
      { name: 'The dinner', beats: ['dinner', 'conclusion', 'surprise', 'peg'],
        onScreen: 'A host, two guests and a table. The host says the spaghetti is on the table and Peg is serving the meatballs. Thought clouds with question marks rise over the guests.',
        predict: 'How guests who have been told what comes next could still be in for a surprise (the question is held until the end).',
        reveal: 'The words never say who Peg is. A guest sure of who Peg is has treated a not-certain conclusion as true, and may be surprised. A question mark rises beside the host\'s words.' },
      { name: 'Muggs the Airedale', beats: ['muggs', 'candy', 'poison', 'major', 'muggs-more', 'muggs-all', 'literally', 'which-sure', 'three-bins', 'false-bin', 'missed-open', 'two-ways', 'miss', 'two-pictures', 'both-fit', 'not-certain', 'candy-card', 'story-arrow', 'confess', 'candy-fits'],
        onScreen: 'Four little pictures, one per step: a candy list whose counter climbs to 40+, a food bowl with a question mark over it, an old Major firing at the dog by the Seneca Hotel, and a visitor bitten at the door with "almost 11" in purple. Then the story\'s key words (with "almost eleven" in purple), three conclusions to choose from, and three bins they drop into. The Major\'s card gets two pictures of its own, and the candy card gets two arrows.',
        predict: 'Which of three conclusions the story guarantees: the Major missed, the dog bit at least forty people, Muggs was eleven when he died.',
        reveal: 'At least forty (the list reached forty or more names). Eleven is false (almost eleven), the Major\'s miss is not certain (a miss and a graze both fit), and so is the candy card (the arrow with its ends swapped).' },
      { name: 'The trolls', beats: ['wizard', 'daylight', 'daylight-how', 'trolls', 'your-turn'],
        onScreen: 'Three pictures, one per step: a wizard reaches a small figure standing in a thornbush, three scowling trolls quarrel, zigzags between their heads, as daylight spreads (then they fade away), and sacks with grumpy faces under a Bilbo who tells his story in two speech balloons. Then a short list of what the passage says and four cards to sort.',
        predict: 'Where the four cards go, especially "Daylight turned the trolls into stone".',
        reveal: 'True, false, not certain, true. Quarreling: the wizard\'s voice kept them arguing. Could not hear: the dwarves heard the trolls plan, so false. Stone: the passage says only that daylight made an end of them, not how, so not certain. Told more than once: Bilbo told it twice.' },
    ],
    mistakes: [
      { wrong: '"Eleven when he died" is picked as guaranteed.', say: 'Point to the word "almost": almost eleven is not eleven, so the conclusion is false.' },
      { wrong: '"The Major missed" is picked as guaranteed, or marked false.', say: 'Ask where the story says he missed, or that he hit. It says only that he fired; a miss and a graze both fit, so the card is not certain.' },
      { wrong: 'The candy card ("everyone who got candy had been bitten") is called true.', say: 'Ask whether the writer\'s mother could have sent candy to a friend Muggs never bit. The story does not rule it out, so the card is not certain.' },
      { wrong: 'The stone card is marked true.', say: 'Ask where the passage says it. It says only that daylight made an end of the trolls, not how. Adding what you think happened is exactly the outside knowledge the lesson sets aside.' },
      { wrong: 'The student asks: if the candy card is not certain, how is "at least forty bitten" true?', say: 'The forty or more names are the people he bit; the card is about who else might have got candy.' },
      { wrong: '"Not certain" is read as "probably false".', say: 'It only means the passage does not decide. The Major could have missed or hit; the story fits both.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'dinner': 'A black stage. A table, a bowl, two guests and a host draw on, then the host\'s sentence writes on above them.',
      'conclusion': 'The camera lifts a little and two thought clouds rise over the guests, each with a gray question mark (they are wondering, not sure).',
      'surprise': 'The host\'s sentence pulses, then the two question marks in the thought clouds.',
      'muggs': 'The dinner fades. One picture frame: Muggs the dog, a boxy terrier, draws on.',
      'candy': 'In the same picture a stack of candy boxes draws on, and a list whose names tick on while a counter climbs to 40+.',
      'poison': 'The camera moves to a second picture: Muggs and a food bowl with a question mark over it.',
      'major': 'A third picture joins it: an old Major with a revolver, a puff of smoke, a hotel awning and a street sign reading "East Broad St." (two lines on a phone).',
      'muggs-more': 'A fourth picture: a visitor in a suit and old Muggs biting at the door; "almost 11" writes on in purple.',
      'muggs-all': 'All four pictures in one strip (a 2 x 2 grid on a phone); the small words inside them fade.',
      'literally': 'The pictures clear. A short list, "What the story says", writes on: an Airedale that bit people, candy for forty or more, the Major\'s shot, and "almost eleven" in purple.',
      'which-sure': 'Three boxes appear below the list: The Major missed when he fired / The dog bit at least forty people / Muggs was eleven when he died. After the guess (tap a box, then press the check arrow at right) the right box has a blue frame beside the yellow pick, and the candy line of the list pulses.',
      'three-bins': 'The boxes give way to their words. Three bins draw on along the bottom, labeled "true", "false" and a third left blank. At least forty drops into "true"; the other two wait in the blank bin. The forty tag pulses.',
      'false-bin': 'The "almost eleven" line (its purple words) pulses, and "Eleven when he died" moves into "false".',
      'missed-open': 'The Major\'s line of the list pulses, then his tag in the blank bin.',
      'two-ways': 'The list and bins clear. The Major\'s card ("The Major missed when he fired.") alone at the top, with room for a picture below it.',
      'miss': 'One picture below the card, labeled "card true": the shot goes wide while Muggs runs off; "almost 11" in purple.',
      'two-pictures': 'A second picture beside it, labeled "card false": the shot grazes Muggs, a bandage, and "almost 11" still in purple.',
      'both-fit': 'Both labels, "card true" and "card false", pulse in turn.',
      'not-certain': 'The list and the bins come back with the three tags in place. The blank bin is named "not certain", and the Major\'s tag in it pulses.',
      'candy-card': 'Everything clears. The candy card alone in a frame: "Everyone who got candy had been bitten."',
      'story-arrow': 'Above the card, under the gray words "the story says": "bitten" (periwinkle), an arrow, "got candy" (pink).',
      'confess': 'Below the card, under "the card says", a copy of the story\'s line drops down and its two words trade places: "got candy → bitten".',
      'candy-fits': 'The card\'s line pulses, then the card: the story fits both ways (only the bitten got candy, or a friend got some too).',
      'wizard': 'A picture frame: a wizard steps from behind a tree, his arm reaching a small figure standing in a thornbush.',
      'daylight': 'A second picture: three scowling trolls with angry zigzags between their heads (they are arguing); a sun and rays spread.',
      'daylight-how': 'The trolls fade out of the second picture as the light spreads: they are gone.',
      'trolls': 'A third picture: four sacks with grumpy faces, Bilbo above them and two speech balloons (he told it twice).',
      'your-turn': 'The pictures clear and a short list, "What the passage says", sits above the same three bins. Four cards are dealt one at a time. After the sort a green check marks each right tag and a red cross each wrong one, with the right bin shown in blue; the daylight line pulses.',
      'peg': 'The dinner again, thought clouds and all. The host\'s sentence pulses, and a white question mark rises beside his words: they never say who Peg is.',
      'takeaway': 'Six lines write on one after another: take the passage literally; true, false and not certain, each with its meaning; swapping the ends of an if-then makes a new claim; and the usual mistake.',
      'teaser': 'A print ad drawn on: its headline "If we\'re out of cars," in teal, an arrow, then "we\'ll get you one from our competition." in gold, with gray lines of small print below. A small gray "then" sits by the arrow.',
    },
    background: [
      'The three verdicts have names in logic: a conclusion is entailed by the premises, contradicted by them, or independent of them. The lesson says only "true", "false" and "not certain", and each time a student can check the verdict by trying to draw the situation two ways.',
      'The "two pictures" test is the idea of a counterexample: one situation where the passage holds and the conclusion fails settles that the conclusion is not guaranteed. Later lessons draw the same test with Euler diagrams.',
      'The candy card is the converse error. The story says "if bitten, then got candy"; the card says "if got candy, then bitten". The lesson on equivalent statements names it and shows that the converse of a true statement can be false.',
      'The Muggs passage comes from a humorist\'s memoir of growing up in Ohio (James Thurber, 1933); the trolls scene is from a fantasy novel (J. R. R. Tolkien, 1937). Both are retold here in new words and new drawings.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
