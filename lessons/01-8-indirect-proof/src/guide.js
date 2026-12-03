// Teacher's guide for "Indirect Proof": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'An indirect proof supposes the opposite of what it wants to prove and chains that supposition to a contradiction. The supposition must then be false, so the conclusion is true. The lesson starts with the old puzzle of the lady or the tiger: two doors, a sign on each, and a king who says one sign is true and one is false. Students guess, test each door against the signs, see the proof written out, meet the pattern beside a direct proof, and then use it on a bridge hand, a tailor and a football score.',
      time: 'About 14–16 minutes in teaching mode, with a minute or two for each guess. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Testing each case against a rule', beats: ['signs', 'door-guess', 'try-rooms'],
        how: 'The class guesses a door, then taps each door in turn: the signs light up as true or false, and the king’s rule rules out door A because both signs would be true.' },
      { name: 'The indirect-proof pattern: suppose, contradict, conclude', beats: ['suppose', 'bridge', 'your-turn'],
        how: 'The supposition is periwinkle, the contradiction a white zigzag and the conclusion gold, in the doors proof, the bridge hand and the football score.' },
      { name: 'Direct versus indirect', beats: ['pattern'],
        how: 'Two short chains side by side: a direct proof runs from a to b; an indirect proof runs from not b to a contradiction with a.' },
      { name: 'What to suppose: the opposite of the conclusion', beats: ['assume'],
        how: 'The tailor’s theorem has a hypothesis and a conclusion. The supposition denies the conclusion and keeps the hypothesis.' },
      { name: 'Why the method is fair', beats: ['confess'],
        how: 'The proof is shown again with its first line struck out: we assume it only to show that it cannot be true.' },
    ],
    examples: [
      { name: 'The lady or the tiger', beats: ['doors', 'signs', 'door-guess', 'try-rooms', 'suppose', 'resolve'],
        onScreen: 'A stone wall with two arched doors, a young man between them, a sign on each door, a rule above, and a lamp beside each sign. Later the proof written as a chain, and finally door B opens.',
        predict: 'Which door hides the lady?',
        reveal: 'Door B. If she were in A both signs would be true, but exactly one is.' },
      { name: 'The bridge hand', beats: ['bridge'],
        onScreen: 'A fan of 13 cards, the four suit symbols above four empty columns, and two answer boxes. After the guess three slots appear under each suit and the cards are dealt in.',
        predict: 'Must some suit have more than three cards?',
        reveal: 'Yes. At most three in each of four suits is 12 cards, and the hand has 13.' },
      { name: 'The tailor', beats: ['assume'],
        onScreen: 'A tailor with a tape measure, a coat and a pair of pants, and the theorem “If a tailor wants to make the coat last, he sews the pants first.”',
        predict: 'What is the first line of an indirect proof?',
        reveal: 'Suppose the tailor does not sew the pants first.' },
      { name: 'Bears and Packers', beats: ['your-turn'],
        onScreen: 'A scoreboard (half-time 7 to 6, final 18 to 13), a strip of the numbers 0 to 14 with the ones that 6s and 7s can make filled in, and a gap at 11.',
        predict: 'Who won?',
        reveal: 'The Packers. If the Bears had 18 they would need 11 in the second half, and 6s and 7s cannot make 11.' },
    ],
    mistakes: [
      { wrong: 'Supposing the opposite of the hypothesis instead of the conclusion (the tailor).', say: 'An indirect proof keeps the hypothesis. Only the conclusion is denied, so “he sews the pants first” becomes “he does not sew the pants first”.' },
      { wrong: 'Stopping at the contradiction without saying what it proves.', say: 'The contradiction shows the supposition is false. That is what gives the conclusion; finish with “so the lady is in room B”.' },
      { wrong: 'Thinking the method assumes the answer.', say: 'It assumes the opposite of the answer, only to show that this leads to the impossible.' },
      { wrong: 'Trusting the half-time lead in the football puzzle.', say: 'The half-time score says who was ahead then, not who won. Ask what each team would need in the second half and whether 6s and 7s can make it.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'doors': 'A ground line, a stone wall with two arched doors lettered A and B drawn on, and a young man who walks on and stops between them.',
      'signs': 'The wall moves down to make room. At the top the king’s rule, then a sign above each door, and a dashed “?” lamp under each sign.',
      'door-guess': 'The same scene. Each door can be tapped; the door you tap gets a yellow frame. Nothing is revealed yet.',
      'try-rooms': 'Tapping a door swings both doors open and shows a dashed lady behind the tapped one and a dashed tiger behind the other. The lamps turn white (true) or grey (false), and a line under the rule says “both true: breaks the rule” with a zigzag, or “one true, one false: fits” with a white tick.',
      'suppose': 'The stage clears. Three boxes write on in a chain: the supposition (periwinkle), then she is in A, then both signs are true. A white zigzag leads to the contradiction, the first box is struck out, and a gold box ends the chain.',
      'pattern': 'Two rows of boxes joined by arrows. Direct: a, dots, b. Indirect: not b (periwinkle), dots, a zigzag to “contradiction with a”, then “so b” in gold.',
      'bridge': 'A fan of 13 cards and four suit symbols above empty columns, with two answer boxes. After the guess the supposition writes on above in periwinkle; twelve dashed slots appear under the suits, twelve cards are dealt in and the 13th shakes; then the zigzag with “13 cards, but only 12 places” and the gold conclusion write on.',
      'confess': 'The proof chain again. A periwinkle frame glows around the first box and then the box is struck out.',
      'assume': 'The theorem “If a tailor wants to make the coat last, he sews the pants first” with its hypothesis in teal and conclusion in gold; a tailor, a coat and a pair of pants; two answer boxes. After the guess the supposition writes on in periwinkle, the conclusion pulses, and the kept hypothesis is written in teal.',
      'your-turn': 'A scoreboard with half-time 7 and 6 and the final “18 to 13”, a note about 6s and 7s, and two answer boxes. After the guess: the supposition, a strip of 0 to 14 with the makeable numbers filled and 11 dashed, the zigzag line, the conclusion, and the scoreboard filled in with 13 and 18 in blue.',
      'resolve': 'The wall and the two signs again, the learner’s door in yellow and door B with a blue frame (and a green tick if it was the learner’s choice). Door B swings open and the lady steps out. Sign A’s lamp is grey and sign B’s is white.',
      'teaser': 'An open dictionary: “sorprendere” defined by “meravigliare” on one page, “meravigliare” by “sorprendere” on the other, joined by two arrows that go round in a circle.',
    },
    background: [
      'Indirect proof is also called proof by contradiction, or reductio ad absurdum. The opening quote is Hardy’s praise of it.',
      'The bridge hand is an instance of the pigeonhole principle: 13 cards cannot be spread over four suits with at most three in each.',
      'The lady-or-tiger signs puzzle comes from a tradition of logic puzzles built on Frank Stockton’s 1882 story, which itself ends without saying which door the young man opened.',
      'A classic next example for curious students: the square root of 2 is not a fraction. Suppose it is, in lowest terms; both parts turn out to be even, a contradiction.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
