// Teacher's guide for "Equivalent Statements": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
(function () {
  const summary = {
    overview: {
      bigIdea: 'Swapping the halves of an if-then (the converse) or denying both halves (the inverse) can change what it says. Swapping and denying (the contrapositive) never does. Statements that draw the same Euler diagram are logically equivalent. The lesson starts at a mad tea party, where the Hatter says that "I see what I eat" and "I eat what I see" are not the same, and comes back to it at the end.',
      time: 'About 14–16 minutes in teaching mode, with a minute for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'The converse', beats: ['same-guess', 'dormouse', 'converse-guess', 'two-pictures'],
        how: 'The Dormouse\'s pair is rewritten as if-thens and the two halves are seen trading places before the word "converse" appears. A true statement can have a false converse: you are breathing right now and you are awake.' },
      { name: 'The contrapositive, found in the diagram first', beats: ['outside', 'contrapositive'],
        how: 'The class taps where a non-breather can be (outside both circles) and so finds "if I do not breathe, then I do not sleep" before it is named. Swap and deny both: the same diagram.' },
      { name: 'The inverse', beats: ['inverse'],
        how: 'Deny both halves without swapping. It fits the converse\'s diagram, not the original\'s.' },
      { name: 'Logical equivalence as "same picture"', beats: ['contrapositive', 'four'],
        how: 'Two statements that draw the same diagram are both true or both false. A statement goes with its contrapositive, the converse with the inverse.' },
      { name: 'A converse may be true without following', beats: ['confess'],
        how: 'For the Dormouse sleeping and breathing are the same moments, so his converse holds. That is a fact about him, not something the original statement gives.' },
      { name: 'Naming the relatives', beats: ['atlantis', 'your-turn'],
        how: 'Swap only is the converse, deny only is the inverse, swap and deny is the contrapositive. Only the contrapositive must be true when the original is.' },
    ],
    examples: [
      { name: 'The tea party', beats: ['tea-party', 'same-guess', 'resolve'],
        onScreen: 'A long table with a hatter, a hare, a sleeping dormouse and a girl. The Hatter\'s pair of sentences, later rewritten as if-thens.',
        predict: 'Whether "I see what I eat" and "I eat what I see" say the same thing.',
        reveal: 'They differ: you see the tea you drink, but you do not eat everything you see. They are converses of each other.' },
      { name: 'The Dormouse: sleeping and breathing', beats: ['dormouse', 'converse-guess', 'two-pictures', 'outside', 'contrapositive', 'inverse', 'four', 'confess'],
        onScreen: 'Two sentences, then two Euler diagrams (teal "I sleep", gold "I breathe") with the four related statements under them.',
        predict: 'Whether the converse is true, and where something that is not breathing can be.',
        reveal: 'The converse is false for ordinary people. A non-breather is outside both circles.' },
      { name: 'Atlantis and the snorkel', beats: ['atlantis'],
        onScreen: '"If you live in Atlantis, then you need a snorkel", a snorkel, and three cards to sort.',
        predict: 'Which card is the converse, the inverse and the contrapositive.',
        reveal: 'Swap only, deny only, swap and deny.' },
      { name: 'A temperature of more than 102 degrees', beats: ['your-turn'],
        onScreen: 'A sideways thermometer, the true statement about a fever and three candidate statements.',
        predict: 'Which of the three must be true.',
        reveal: 'The contrapositive. A temperature of 101 degrees is still a fever, which breaks the converse and the inverse.' },
    ],
    mistakes: [
      { wrong: 'Assuming the converse of a true statement is true.',
        say: 'Ask for something that breathes and is awake. It breaks the converse while the original stays true.' },
      { wrong: 'Choosing the inverse as the one that must be true (the temperature question).',
        say: 'It sounds like common sense, so say so. Then lower the thermometer to 101 degrees: still a fever, so the inverse fails.' },
      { wrong: 'Mixing up the inverse and the contrapositive.',
        say: 'Ask "did you swap?". The contrapositive swaps and denies; the inverse only denies.' },
      { wrong: 'Denying only one half when forming the contrapositive or inverse.',
        say: 'Both halves get "not". Read the result aloud against the diagram.' },
      { wrong: 'Reading "equivalent" as "true".',
        say: 'Equivalent statements are both true or both false. They can both be false.' },
    ],
    screens: {
      'tea-party': 'A long table draws on with a hatter, a hare, a sleeping dormouse and a girl, then two lines of talk write on above it.',
      'same-guess': 'The two sentences "I see what I eat" and "I eat what I see" with two answer boxes. After the tap a teacup (seen, then drunk) and a teapot (seen, never eaten) draw on.',
      'dormouse': 'The Dormouse\'s pair writes on, turns into two if-thens, and a teal and a gold arc cross between the lines. The word "converse" writes beside the second.',
      'converse-guess': 'The statement with a white "true" lamp and its converse with a dashed "?" lamp, and two answer boxes. After the tap the lamp turns grey "false" and a diagram appears with a dot, "you, now".',
      'two-pictures': 'Two Euler diagrams side by side: sleep inside breathe, and breathe inside sleep, each with its statement under it.',
      'outside': 'The first diagram stays bright, the second dims. "This creature is not breathing." The class taps a region; the outside is shaded blue and "not breathing → not sleeping" writes on.',
      'contrapositive': 'A copy of the statement swaps its halves and gets a "not" in each: the contrapositive, under the first diagram, with "logically equivalent".',
      'inverse': 'A copy of the original slides under the second diagram and gets a "not" in each half: the inverse, with "logically equivalent".',
      'four': 'Both diagrams with their two statements each, shrunk to letters, each pair in a bracket marked "logically equivalent".',
      'confess': 'The second diagram\'s two circles slide together into one while the Dormouse snores beside it.',
      'atlantis': 'The Atlantis statement and a snorkel. Three cards are dealt one at a time into three bins: converse, inverse, contrapositive.',
      'your-turn': 'A sideways thermometer at 103 degrees, the fever statement with a "true" lamp, three answer boxes. After the tap the mercury drops to 101 degrees and each box gets a lamp.',
      'resolve': 'The tea table again, with the Hatter\'s pair and Alice\'s pair written as if-thens, each with the word "converse" between.',
      'teaser': 'Three friends: one shouts "Duck!", one crouches, one looks up at a bird.',
    },
    background: [
      'The inverse is the contrapositive of the converse, which is why the converse and the inverse are equivalent. Equivalence means the same truth value in every possible case; the Euler diagram shows that as "the same picture".',
      'Later chapters prove many theorems by proving their contrapositives.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
