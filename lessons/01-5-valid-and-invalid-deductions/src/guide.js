// Teacher's guide for "Valid and Invalid Deductions": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'A deduction is valid when its conclusion is forced by its premises. Starting from "if a, then b", two patterns are valid (a, so b; and not b, so not a) and two are errors (b, so a: the converse error; not a, so not b: the inverse error). The lesson opens at a trial where the court has proved that whoever committed the crime is color-blind. The learner places each suspect in an Euler diagram, sees that Mr. Black\'s color blindness settles nothing while Miss White\'s lack of it clears her, then folds each argument into one if-then and meets all four patterns. It ends with a sorting round, a classroom argument to judge, and the two verdicts.',
      time: 'About 13–15 minutes in teaching mode, with a minute or two for each guess and for the sorting step. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Checking a deduction with an Euler diagram', beats: ['trial', 'black-guess', 'euler', 'place-black', 'place-white'],
        how: 'The fact "if guilty, then color-blind" becomes a small circle inside a big one. Each suspect is tapped into the diagram. Mr. Black can sit in two places, so no verdict is justified. Miss White can only sit outside both circles, so she is not guilty.' },
      { name: 'Folding an argument into one if-then', beats: ['two-arguments'],
        how: 'The second and third lines of each argument combine into one statement. Mr. Black\'s is the converse of the fact, which may be false. Miss White\'s is the contrapositive, which is equivalent to the fact.' },
      { name: 'The four patterns and the two named errors', beats: ['patterns', 'sort-args', 'your-turn'],
        how: 'Four small diagrams show a dot that is forced in the valid patterns and free to move in the two errors. The learner then sorts four everyday arguments and judges a fifth.' },
      { name: 'Invalid is not the same as false', beats: ['confess'],
        how: 'The lesson admits that an invalid argument can still have a true conclusion: Mr. Black might be guilty. The evidence simply cannot prove it.' },
    ],
    examples: [
      { name: 'The trial (two verdicts)', beats: ['trial', 'black-guess', 'place-black', 'place-white', 'resolve'],
        onScreen: 'A courtroom with a judge, a jury box and two suspect cards, and a board with the one fact the court has proved. Later each suspect is placed in the circles.',
        predict: 'Must the jury find Mr. Black guilty? Where does each suspect belong in the diagram?',
        reveal: 'Mr. Black: somewhere inside the color-blind circle, no verdict. Miss White: outside both circles, so not guilty.' },
      { name: 'The two arguments folded', beats: ['two-arguments'],
        onScreen: 'Two columns of three lines each. Lines two and three of each fold into one if-then, tagged "converse" and "contrapositive". Under "converse" a grey line says "may be false: not valid"; under "contrapositive" a white line says "equivalent: valid".',
        predict: 'Which argument rests on a statement equivalent to the fact?',
        reveal: 'Miss White\'s: the contrapositive is equivalent to the fact.' },
      { name: 'Four patterns of argument', beats: ['patterns'],
        onScreen: 'Four diagrams in a row (a two-by-two block on a phone), each with its pattern in symbols on two lines (the premises, then "so" and the conclusion), a white dot, and the word valid, converse error, inverse error, valid.',
        predict: 'Which pattern did the prosecutor use against Mr. Black?',
        reveal: 'a → b, b, therefore a: the converse error.' },
      { name: 'Leopard, moths, Eloise and the pencil (sorted)', beats: ['sort-args'],
        onScreen: 'Four cards, three lines each, dealt one at a time above three bins: valid, converse error, inverse error.',
        predict: 'Which pattern does each argument follow?',
        reveal: 'Leopard: converse error. Moths: inverse error. Eloise and the pencil: valid.' },
      { name: 'The classroom (judged)', beats: ['your-turn'],
        onScreen: 'A classroom with three pupils and a clock at ten to twelve, and the argument written along the top. After the guess, an Euler diagram with a dashed "this class?" marker outside the circles and a dashed "before lunch?" marker in the ring.',
        predict: 'Is the argument valid?',
        reveal: 'No: the inverse error. A class that is not boring can still lose attention.' },
    ],
    mistakes: [
      { wrong: 'The converse error: "Mr. Black is color-blind, so he is guilty" (the leopard).', say: 'Draw it. He is somewhere in the big circle, and the diagram allows two places. Turned around, a statement may be false.' },
      { wrong: 'The inverse error: "not boring, so they pay attention" (the moths, the classroom).', say: 'Denying the hypothesis does not deny the conclusion. A class can drift for other reasons, such as just before lunch.' },
      { wrong: '"Invalid means the conclusion is false."', say: 'Not so. Invalid means the argument does not force the conclusion. Mr. Black might still be guilty.' },
      { wrong: '"Valid means the conclusion is true."', say: 'Only if the premises are true. Validity is about the form: if the premises hold, the conclusion must hold.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'trial': 'A courtroom draws on: a judge behind a bench with a gavel, a jury box of four heads, and two suspect cards, Mr. Black and Miss White. A board along the top writes the fact: whoever committed the crime is color-blind.',
      'black-guess': 'The fact on its board and the two suspect cards. A gold stamp, "color-blind", lands on Mr. Black. Two boxes below: "Yes, he must be guilty." and "Not necessarily." After the guess the right box has a blue frame beside the yellow pick.',
      'euler': 'The fact as a sentence with "guilty" in teal and "color-blind" in gold. Two circles draw on: the gold color-blind circle, then the teal guilty circle inside it.',
      'place-black': 'The same diagram with Mr. Black\'s card beside it (above it on a phone), stamped "color-blind". A yellow dot marks the learner\'s tap. After the tap the circles tint blue and two dashed white "?" markers appear, one in each region.',
      'place-white': 'The same diagram with Miss White\'s card, stamped "not color-blind". After the tap the area outside the circles tints blue, Miss White\'s dot settles there, and the teal circle pulses once.',
      'two-arguments': 'Two columns, one for each suspect: the fact, then two more lines. The lines fold into one if-then each. Under Mr. Black\'s: "converse", then in grey "may be false: not valid". Under Miss White\'s: "contrapositive", then in white "equivalent: valid".',
      'patterns': 'Four small diagrams in a row, each with its pattern in symbols below (the premises on one line, "so" and the conclusion on the next) and a white dot. In the two errors the dot slides to a second place, leaving a dashed ring where it started. The words valid, converse error, inverse error and valid write on.',
      'confess': '"Invalid does not mean innocent." above Mr. Black\'s card and the diagram. Two dashed white markers, one in each region; the one inside the guilty circle gets a solid white dot.',
      'sort-args': 'Four argument cards dealt one at a time above three bins: valid, converse error, inverse error. After the sort each right tag has a green check, the count writes "4 of 4 match", and each argument\'s pattern in symbols writes above the bins.',
      'your-turn': 'The classroom argument written along the top, three pupils at desks and a wall clock at ten to twelve. Three boxes below. After the guess an Euler diagram: boring inside stop paying attention, a dashed "this class?" marker outside, and a dashed "before lunch?" marker in the ring. A red cross marks a wrong pick.',
      'resolve': 'The courtroom again. Under Miss White "not guilty: it follows" in white; under Mr. Black "no verdict from this evidence" in grey.',
      'teaser': 'Five tulips with tiny faces, the middle one taller. Two if-thens write above them: "too-soft bed → sleepy flowers" and "sleepy flowers → silent flowers", then a question mark.',
    },
    background: [
      'The valid patterns are traditionally called modus ponens (a → b, a, so b) and modus tollens (a → b, not b, so not a). The two errors are called affirming the consequent (the converse error) and denying the antecedent (the inverse error).',
      'Validity belongs to the form of an argument: every argument with a valid form is valid, whatever it is about. An Euler diagram tests a form by looking for a picture in which the premises hold and the conclusion fails.',
      'The four sorted arguments are about spots and a leopard, moths and flames, a forgetful Eloise and a borrowed pencil. The classroom argument is about a bored class just before lunch.',
      'The opening quote is an early dream of settling disputes by calculation. Checking the form of an argument is a small step in that direction.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
