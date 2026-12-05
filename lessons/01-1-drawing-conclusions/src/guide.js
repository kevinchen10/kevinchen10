// Teacher's guide for "Drawing Conclusions": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'Taken literally, a passage makes every proposed conclusion true, false or not certain. Most everyday mistakes are not-certain conclusions treated as true: a dinner guest who feels sure who Peg is, a reader who "knows" how the trolls ended. The lesson builds the three verdicts from a dinner sentence, one bin at a time, teaches the two-picture test (on the Major\'s card), has the learner sort the Muggs cards, then explains the turned-around arrow (on the candy card), practices all of it on a second story passage, and ends by naming the mistake.',
      time: 'About 15–18 minutes in teaching mode, with a minute or two for each sorting step. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Taking a passage as literally true', beats: ['literally', 'muggs-all', 'sort-muggs', 'your-turn'],
        how: 'The word is defined at the dinner (exactly what the words say, nothing more) and repeated before each sort. Each sort screen keeps the passage\'s key words on screen ("What the story says", "What the passage says"), so the class argues only from that text, never from what they know elsewhere.' },
      { name: 'The three verdicts: true, false, not certain', beats: ['conclusion', 'guest-thoughts', 'three-bins', 'false-bin', 'not-certain', 'takeaway'],
        how: 'A conclusion is defined first, as something you decide from what you were told. The class predicts which of three thoughts is guaranteed; then each bin gets its own step and its own reason: true (the words guarantee it), false (the words rule it out), not certain (the words do not decide it either way). The same wording returns in the closing list.' },
      { name: '"Not certain" means two pictures both fit', beats: ['miss', 'two-pictures', 'both-fit'],
        how: 'Two small drawings of the Major\'s shot, labeled "card true" (a miss) and "card false" (a scratch Muggs survived), each on its own step, before the sort. Then the test is named: if the story fits with the card true and with it false, the card is not certain.' },
      { name: 'A statement is not its turned-around form', beats: ['story-arrow', 'confess', 'candy-fits'],
        how: 'After the sort, the arrow is introduced and read as "if bitten, then got candy". Then the card\'s arrow swings round: if got candy, then bitten. The class sees them as two different claims, and checks the card with the same two-picture idea (a friend may have got candy too). The later lesson on equivalent statements gives this a name.' },
      { name: 'Outside knowledge does not count', beats: ['your-turn', 'peg'],
        how: 'The picture shows the trolls gone when the light spreads, and says nothing of how. The stone card, answered at the your-turn step,  is a guess the passage does not settle. Back at the dinner, a guest who feels sure who Peg is makes the same mistake.' },
    ],
    examples: [
      { name: 'The dinner', beats: ['dinner', 'conclusion', 'guest-thoughts', 'literally', 'three-bins', 'false-bin', 'not-certain', 'peg'],
        onScreen: 'A host, two guests, a table and a kitchen door. The host says the spaghetti is on the table and Peg is serving the meatballs. Thought clouds rise; three thoughts become three tags in three bins, and a fourth thought lands in "false".',
        predict: 'Which of three thoughts the sentence guarantees: there will be meatballs, Peg is a person, Peg is the host\'s wife.',
        reveal: 'Only the meatballs. The other two may well be true, but the sentence does not settle them. The kitchen door stays shut with a question mark: the lesson never says who Peg is.' },
      { name: 'Muggs the Airedale', beats: ['muggs', 'candy', 'poison', 'major', 'muggs-more', 'muggs-all', 'miss', 'two-pictures', 'both-fit', 'sort-muggs', 'story-arrow', 'confess', 'candy-fits'],
        onScreen: 'Four little pictures, one per step: a candy list reaching 40 or more names, a food bowl with a question mark over it, an old Major firing at the dog by the Seneca Hotel, and a visitor bitten near eleven candles (the last one half height). Then the two-picture test is taught on the Major\'s card, five cards come to sort beside a short list of what the story says, and afterwards the arrow is explained on the candy card.',
        predict: 'Where each of five conclusions goes: Airedale, at least forty bitten, eleven when he died, the Major missed, everyone who got candy had been bitten.',
        reveal: 'True, true, false (almost eleven), not certain, not certain. Feedback names the reason for the first card the student got wrong.' },
      { name: 'The trolls', beats: ['wizard', 'daylight', 'daylight-how', 'trolls', 'your-turn'],
        onScreen: 'Three pictures, one per step: a wizard reaches a small figure standing in a thornbush, three trolls quarrel as daylight spreads (then they fade away), and sacks with grumpy faces under a Bilbo who tells his story in two speech balloons. Then a short list of what the passage says and four cards to sort.',
        predict: 'Where the four cards go, especially "Daylight turned the trolls into stone".',
        reveal: 'True, false, not certain, true. Quarreling: the wizard\'s voice kept them arguing. Could not hear: the dwarves heard the trolls plan, so false. Stone: the passage says only that daylight made an end of them, not how, so not certain. Told more than once: Bilbo told it twice.' },
    ],
    mistakes: [
      { wrong: '"Eleven" is marked true.', say: 'Point to the word "almost": almost eleven is not eleven, so the card is false.' },
      { wrong: 'The candy card ("everyone who got candy had been bitten") is marked true.', say: 'Ask whether the writer\'s mother could have sent candy to a friend Muggs never bit. The story does not rule it out, so the card is not certain.' },
      { wrong: 'The stone card is marked true.', say: 'Ask where the passage says it. It says only that daylight made an end of the trolls, not how. Adding what you think happened is exactly the outside knowledge the lesson sets aside.' },
      { wrong: 'The student asks: if the candy card is not certain, how is "at least forty bitten" true?', say: 'The forty or more names are the people he bit; the card is about who else might have got candy.' },
      { wrong: '"Not certain" is read as "probably false".', say: 'It only means the passage does not decide. The Major could have missed or hit; the story fits both.' },
      { wrong: 'The poison is marked as a fact.', say: 'The writer only thinks someone tried. A guess inside a passage is still only a guess (the lesson shows it in the story but does not sort it).' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'dinner': 'A black stage. A table, a bowl, two guests, a host and a gray kitchen door draw on, then the host\'s sentence writes on above them.',
      'conclusion': 'The camera lifts a little and two thought clouds rise over the guests, each with a gray question mark (they are wondering, not sure).',
      'guest-thoughts': 'Three boxes appear below the scene: There will be meatballs / Peg is a person / Peg is the host\'s wife. After the guess (tap a box, then press the check arrow at right) the right box has a blue frame beside the yellow pick, and gray question marks sit by the other two; the caption explains the colors.',
      'literally': 'The host\'s sentence at the top pulses: these words, and nothing else, are what counts.',
      'three-bins': 'Three bins along the bottom, labeled "true", "false" and a third left blank. The three thoughts slide into them: meatballs into "true", the two Peg thoughts into the blank bin. The meatballs tag pulses.',
      'false-bin': 'A new thought, "There are no meatballs tonight", writes on and drops into "false".',
      'not-certain': 'The blank bin is named "not certain", and the two Peg thoughts in it pulse.',
      'muggs': 'The dinner fades. One picture frame: Muggs the dog, a boxy terrier, draws on.',
      'candy': 'In the same picture a stack of candy boxes draws on, and a list whose names tick on while a gold counter climbs to 40+.',
      'poison': 'The camera moves to a second picture: Muggs and a food bowl with a question mark over it.',
      'major': 'A third picture joins it: an old Major with a revolver, a puff of smoke, a hotel awning and a street sign.',
      'muggs-more': 'A fourth picture: a visitor in a suit, old Muggs biting at the door, and eleven candles, the last one half height, with "almost 11" in gold.',
      'muggs-all': 'All four pictures in one strip (a 2 x 2 grid on a phone); the small words inside them fade.',
      'sort-muggs': 'The pictures clear and a short list, "What the story says", takes their place above three bins. Five cards are dealt one at a time; after the sort each right tag has a green check and each wrong tag stays yellow with a blue copy in the right bin, and the score reads "n of 5 right".',
      'miss': 'The Major\'s card at the top. One picture below, labeled "card true": the shot goes wide while Muggs runs off.',
      'two-pictures': 'A second picture beside it, labeled "card false": the shot grazes Muggs, a bandage, and the candles still count to "almost 11".',
      'both-fit': 'Both labels, "card true" and "card false", pulse in turn.',
      'story-arrow': 'The candy card in a frame. Above it, "bitten" with an arrow to "got candy", under the gray words "the story says".',
      'confess': 'Below the card the same words appear under "the card says", and the lower arrow swings round to point the other way.',
      'candy-fits': 'The words of the card\'s turned-around arrow pulse: the story fits it both ways.',
      'wizard': 'A picture frame: a wizard steps from behind a tree, his arm reaching a small figure standing in a thornbush.',
      'daylight': 'A second picture: three quarreling trolls; a sun and rays spread.',
      'daylight-how': 'The trolls fade out of the second picture as the light spreads: they are gone.',
      'trolls': 'A third picture: four sacks with grumpy faces, Bilbo above them and two speech balloons (he told it twice).',
      'your-turn': 'The pictures clear and a short list, "What the passage says", sits above the same three bins. Four cards are dealt one at a time. After the sort a green check marks each right tag and a red cross each wrong one, with the right bin shown in blue.',
      'peg': 'The dinner again, with the four thoughts sitting in their bins under the table. The kitchen door is shut, with a question mark in its window: the words never say who Peg is.',
      'takeaway': 'Six lines write on one after another: take the passage literally; true, false and not certain, each with its meaning; a turned-around statement is a new claim; and the usual mistake.',
      'teaser': 'A sign drawn on: "If we\'re out of cars," in teal, an arrow, then "we\'ll get you one from our competition." in gold. A small gray "then" sits by the arrow. Below it a rental counter with a clerk, a key rack and a car.',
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
