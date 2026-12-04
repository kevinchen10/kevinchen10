// Teacher's guide for "Arguments with Two Premises": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'Two if-thens chain when the conclusion of one is the hypothesis of the other: a → b and b → c give a → c, a syllogism. The argument is valid whatever the facts, because validity is about form; true premises guarantee a true conclusion. The lesson starts in a looking-glass garden where a Tiger-Lily explains why the flowers talk, shows with circles why her reasoning is forced, sorts pairs that chain from pairs that do not, and ends back in the garden.',
      time: 'About 14–16 minutes in teaching mode, with a minute or two for each guess and for the sorting step. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Premises and conclusion', beats: ['lily-argument', 'syllogism'],
        how: 'The Lily’s reasoning is written as two if-thens. The gold phrase that appears in both pulses, then the two premises and the conclusion are labeled.' },
      { name: 'Why the chain works, with circles', beats: ['follows-guess', 'combine'],
        how: 'The class first guesses whether the third if-then must hold. Two pictures then merge on their shared circle, and the middle circle is removed: teal inside gold inside pink puts teal inside pink.' },
      { name: 'Which pairs chain', beats: ['which-pairs', 'your-turn'],
        how: 'Four pairs of premises are sorted. Pairs that share a hypothesis or share a conclusion do not chain. The Captain Spaulding pair looks like it chains because both end with the same words.' },
      { name: 'Validity is about form, not facts', beats: ['whangamata', 'confess'],
        how: 'The Whangamata argument has the form a → b, b → c, so it is valid, even though its first premise is false.' },
      { name: 'A contrapositive can make a pair chain', beats: ['who-guess'],
        how: 'The first premise ends in knowing what’s what; the second ends in not knowing it. Swap the second for its contrapositive, which says the same thing (If you know what’s what, you’re sure of where’s where), and the pair chains. This is unlike Captain Spaulding, where both premises end in the same phrase and nothing follows.' },
      { name: 'The middle term must mean the same thing', beats: ['breadcrumbs'],
        how: 'The breadcrumbs and steak argument has a syllogism’s shape, but “nothing” is used in two senses, so the middle terms do not match.' },
    ],
    examples: [
      { name: 'The Tiger-Lily (soft beds)', beats: ['garden', 'lily-argument', 'follows-guess', 'combine', 'resolve'],
        onScreen: 'A flower bed with five talking flowers, one a tall lily, and a girl with her hand on the ground. The Lily’s argument as two if-thens, then three circles, then the garden again.',
        predict: 'Must “if the bed is too soft, the flowers don’t talk” be true when both premises are?',
        reveal: 'Yes. Teal sits inside gold and gold sits inside pink, so teal sits inside pink.' },
      { name: 'Four pairs of premises', beats: ['which-pairs', 'syllogism'],
        onScreen: 'Four cards, each a pair of arrows over the letters a, b and c, dealt one at a time above two bins.',
        predict: 'Which pairs chain?',
        reveal: 'a → b with b → c, and b → c with a → b, read in the other order. The pairs that share a letter at the same end do not chain.' },
      { name: 'Whangamata, Auckland, New Zealand', beats: ['whangamata', 'confess'],
        onScreen: 'Three nested outlines labeled Whangamata, Auckland and New Zealand, and the argument beside them. An atlas page then shows Whangamata outside Auckland.',
        predict: 'Is the argument valid?',
        reveal: 'Yes. The first premise is false, but the form guarantees the conclusion follows from the premises.' },
      { name: 'Who’s Who', beats: ['who-guess'],
        onScreen: 'Two premises: the first ends in knowing what’s what, the second in not knowing it; the second flips into its contrapositive and the pair then chains.',
        predict: 'Is there any conclusion?',
        reveal: 'Yes: if your name is in Who’s Who, then you are sure of where’s where.' },
      { name: 'Captain Spaulding and the cheetahs', beats: ['your-turn'],
        onScreen: 'A jungle edge with a pith helmet, a fan of cards and watching eyes, two premises, and then three circles that can sit apart or overlap.',
        predict: 'What follows from the two premises?',
        reveal: 'Nothing: both premises end in the same place, so neither leads into the other.' },
      { name: 'Breadcrumbs and a steak', beats: ['breadcrumbs'],
        onScreen: 'Three plates, the argument in three lines, and then the two premises rewritten as if-thens with a broken link between them.',
        predict: 'What went wrong?',
        reveal: '“Nothing” means an empty plate in one premise and no food at all in the other.' },
    ],
    mistakes: [
      { wrong: 'Chaining two premises that share a conclusion (Captain Spaulding) or a hypothesis (a → b with a → c).', say: 'Ask: does one end where the other begins? If not, draw the circles; they can sit apart.' },
      { wrong: 'Thinking a false premise makes the argument invalid.', say: 'Validity asks only whether the conclusion follows from the premises. Whangamata is not in Auckland, but the form is still a → b, b → c.' },
      { wrong: 'Missing that a contrapositive can be swapped in.', say: 'A statement and its contrapositive say the same thing, so either can be used to make the link.' },
      { wrong: 'Not noticing a middle term that changes meaning.', say: 'Rewrite the premises as if-thens. If the end of the first and the start of the second are not the same phrase, there is no chain.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'garden': 'A ground line, five tall flowers with small faces (the middle one a tall lily) and a girl kneeling with a hand on the ground. Four speech balloons write on one after another, each pointing at its speaker.',
      'lily-argument': 'The last balloon fades. Two sentences write on at the top, "If the bed is too soft, the flowers are asleep" and "If the flowers are asleep, they don’t talk"; the gold phrase in both pulses. The garden sits below.',
      'follows-guess': 'The garden fades. Under a rule a third sentence writes on: "So: if the bed is too soft, the flowers don’t talk." Two boxes below. After the guess the right box has a blue frame beside the yellow pick.',
      'combine': 'The two sentences sit small at the top. Two diagrams draw side by side, teal inside gold and gold inside pink, then merge into three nested circles. The gold circle fades to a dashed grey ring and goes, leaving teal inside pink.',
      'syllogism': 'The two premises, a rule and the conclusion write on with the labels "premise", "premise" and "conclusion". They turn into a → b, b → c and a → c, and the word "syllogism" writes under them.',
      'which-pairs': 'Four cards of paired arrows dealt one at a time above two bins, "chains" and "doesn’t chain". After the sort three small notes write on above the bins: the last pair turned around, and a grey ring on the shared letter of each pair that does not chain.',
      'whangamata': 'Three nested wobbly outlines labeled Whangamata (teal), Auckland (gold) and New Zealand (pink). Beside them (above on a phone) the two premises and the conclusion write on under a rule.',
      'confess': 'An atlas page frames the map. The Whangamata outline slides out of Auckland but stays inside New Zealand. A lamp beside each sentence: grey and hollow for the false first premise, white and filled for the other two. The word "valid" writes under the argument.',
      'who-guess': 'Two sentences that both end with "what’s what". Two boxes below. After the guess the second turns into its contrapositive with a turn arrow, an arrow links the two, and they collapse into one conclusion.',
      'your-turn': 'Two premises along the top, a jungle edge with watching eyes, a pith helmet and a fan of cards, and three boxes below. After the guess three circles: "can’t play cards" holding "jungle" and "too many cheetahs", which slide apart and overlap. A red cross marks a wrong pick.',
      'breadcrumbs': 'The argument in three lines, with a slice of bread, an empty plate and a steak below, and three boxes. After the guess the two premises are rewritten as if-thens with a broken link between them.',
      'resolve': 'The Lily’s argument as letters, "a → b, b → c, so a → c", with the word "valid". Below, a sleeping flower in a soft bed on the left and three talking flowers and the girl at a hard bed on the right.',
      'teaser': 'A wheelbarrow, a pulley, a wheel with a boot, dots, and a fan, joined by dotted ropes.',
    },
    background: [
      'This pattern is often called the hypothetical syllogism. The classical syllogism, in the form "all A are B, all B are C, so all A are C", was nicknamed Barbara by medieval logicians.',
      'A middle term used in two senses is called the fallacy of equivocation. The cheetahs in the Captain Spaulding problem are a pun on "cheaters".',
      'Captain Spaulding is the explorer in the Marx Brothers’ film Animal Crackers (1930).',
      'The atlas fact in the confession (Whangamata is a Coromandel town in the Waikato region) is ours, not part of the original problem.',
      'The opening quote is from Descartes’ Discourse on the Method (1637): geometers reach their hardest results through long chains of simple steps. Joining two conditionals that share a middle term is one link in such a chain.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
