// Teacher's guide for "Properties of Equality": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'a = b means a and b name the same number. Everything we may do with an equation follows from that, and the properties of equality give each move a name, so every step of a solution has a reason anyone can check.',
      time: 'About 12–15 minutes in teaching mode, with a minute or two for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'a = b means the same number', beats: ['bars', 'same-number'],
        how: 'Both sides of 7 + x = 4(x − 2) are drawn as bars. The class drags x until the bars are the same length, so "equal" means one length, one number.' },
      { name: 'Reflexive, symmetric, transitive', beats: ['same-number', 'snails'],
        how: 'A bar beside a copy of itself, two bars named a and b whose names swap to b and a, and three stacked bars a, b, c; b fades and a slides down beside c. The names come after the pictures. The snails show the same three laws for a relation that is not about numbers.' },
      { name: 'Addition, subtraction, division: do the same to both sides', beats: ['which-property', 'solution'],
        how: 'Each step of the solution adds or removes the same piece from both bars, or cuts both into equal parts, so the bars stay equal (multiplication works the same way). The reason column names the move.' },
      { name: 'Substitution', beats: ['soda'],
        how: 'SO and OD are the same number, so one bar is laid over the other and SO takes OD’s place in the second fact.' },
      { name: 'Square roots, and the fine print', beats: ['squares', 'confess'],
        how: 'x² = 9 fits both 3 and −3, so "equal squares" does not mean "equal numbers". The property needs a = b ≥ 0, and the symbol √ names only the positive root. MT² = AL² ≥ 0, so MT = AL.' },
      { name: 'Equivalence relations', beats: ['snails', 'your-turn'],
        how: 'A relation that is reflexive, symmetric and transitive behaves like equals. "Is the same color as" does; "is older than" and "is a friend of" do not.' },
    ],
    examples: [
      { name: '7 + x = 4(x − 2) as two bars, then solved with reasons', beats: ['bars', 'which-property', 'solution', 'resolve'],
        onScreen: 'A teal bar 7 + x and a gold bar 4(x − 2) over a number line from 0 to 24, with an x-line under them. Then a table of six lines with a reason for each.',
        predict: 'For which x the bars are equal, and which property takes 7 = 3x − 8 to 15 = 3x.',
        reveal: 'x = 5: both bars are 12. Eight is added to each side (addition property); dividing by 3 gives 5 = x, and the symmetric property turns it into x = 5.' },
      { name: 'S, O, D, A with SO = OD and OD + DA = OA', beats: ['soda'],
        onScreen: 'Four points on a line, SO and OD marked equal, and the two facts and the claim written at the side.',
        predict: 'Which facts and which property give SO + DA = OA.',
        reveal: 'Facts 1 and 2 with the substitution property: SO takes OD’s place in OD + DA = OA.' },
      { name: 'x² = 9 and MT² = AL²', beats: ['squares', 'confess'],
        onScreen: 'The equation x² = 9, then 3 and −3 on a number line with an arc from each up to 9. Later the points M, T, A, L with bars MT and AL.',
        predict: 'Whether x must be 3 if x² = 9.',
        reveal: 'No: 3 and −3 both square to 9. For lengths the square roots property applies: MT = AL.' },
      { name: 'Three snails, and three relations', beats: ['snails', 'your-turn'],
        onScreen: 'Three snails on parallel tracks crawling at the same pace, with the three laws written beside them. Then a sorter with three cards.',
        predict: 'Which of "is the same color as", "is older than" and "is a friend of" act like equals.',
        reveal: '"Is the same color as" has all three properties; "is older than" is neither reflexive nor symmetric; a friend of a friend can be a stranger, so "is a friend of" is not transitive.' },
    ],
    mistakes: [
      { wrong: 'Naming the operation they can see instead of the one performed (calling "add 8" subtraction because of the "− 8").',
        say: 'Point at the bars: in this step both bars grow by an 8-piece. The reason is about what was done to both sides, not about the sign in the old line.' },
      { wrong: 'Taking x² = 9 to mean only x = 3.',
        say: 'Ask for (−3)². Both numbers square to 9, so taking square roots needs the fine print a = b ≥ 0 and the positive root.' },
      { wrong: 'Reading "=" as "becomes" or "gives" rather than "is the same number as".',
        say: 'Go back to the bars. At x = 5 the two bars are one length; the equals sign says so, in either direction, which is why symmetric and transitive hold.' },
      { wrong: 'Counting "is a friend of" as an equivalence relation because friendship goes both ways.',
        say: 'Symmetric is only one of the three. Draw A–B friends and B–C friends with A and C strangers: transitivity fails.' },
      { wrong: 'Thinking the last step, x = 5, is a different fact from 5 = x.',
        say: 'It is the same fact turned around. The symmetric property is the reason, and it is only there to put x first.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'opinion': 'Two students sit at a desk. Three speech balloons write on in turn: "Arithmetic is my worst subject.", "But it’s so precise!" and "That’s the trouble. I like subjects where my answer is as good as yours."',
      'bars': 'The equation 7 + x = 4(x − 2) with its left side teal and its right side gold. Under it a teal bar and a gold bar on a number line, and an x-line with a grey marker at 3 that turns yellow when dragged. Dragging the marker changes both bars. After the guess a blue 5 appears, both bars settle at 12 and an equals sign joins them.',
      'same-number': 'The two bars merge into one bar labeled 12. Then three small pictures write their laws in turn: a bar beside a copy of itself (a = a), two bars named a and b whose names swap to b and a (if a = b, then b = a), and three stacked bars a, b, c where b fades and a slides down beside c (if a = b and b = c, then a = c). The names reflexive, symmetric and transitive appear last.',
      'which-property': 'A statements-and-reasons table beside (or above) the bars. The first three lines write on; at line three both bars shrink by an x-piece. Line four, 15 = 3x, appears with its reason left blank and both bars grow by an 8-piece. Three boxes: addition, subtraction, symmetric. After the guess the blank fills in blue and the two 8-pieces flash.',
      'solution': 'Lines five and six write on: 5 = x (division) and x = 5 (symmetric). Both bars are cut into thirds and shrink to 5. The finished table stays and the bars end equal.',
      'soda': 'Four points S, O, D, A on a line with matching marks on SO and OD. At the side: Fact 1, SO = OD; Fact 2, OD + DA = OA; and the claim SO + DA = OA. Three boxes name a reason. After the guess the SO bar slides over OD and Fact 2 is rewritten with SO.',
      'squares': 'The equation x² = 9 at the top and two boxes, yes or no. After the guess a number line shows 3 and −3 in blue, with an arc from each rising to a 9.',
      'confess': 'The square roots property writes on with "≥ 0" underlined, then √9 = 3, not −3, which stays on screen. Then four points M, T, A, L with bars MT (teal) and AL (gold), the equation MT² = AL², and the conclusion MT = AL writing on beneath it.',
      'snails': 'Three snails on three parallel tracks crawl at the same pace. Three sentences write on, one at a time, each with its property name: reflexive, symmetric, transitive. "equivalence relation" writes last.',
      'your-turn': 'The words reflexive, symmetric, transitive across the top and a sorter with three cards and two bins. After the sorting: three stick figures with A–B and B–C joined and a grey "?" over A and C, and one figure with "older than myself?" struck through.',
      'resolve': 'The two students again, with a sheet of paper lying on the desk between them; "x = 5" in blue on it, glowing.',
      'teaser': 'A map of the United States drawn upside down, and three glowing city dots: San Francisco, Las Vegas and Santa Fe.',
    },
    background: [
      'An equivalence relation sorts things into classes (all the red things, all the blue things), which is why it behaves like equality. In the solution, the transitive step (7 + x = 4(x − 2) and 4(x − 2) = 4x − 8) is often done silently; naming it is the point.',
      'The property needs a = b ≥ 0 so the roots exist; √ names the non-negative one. The opening quote is Robert Recorde’s The Whetstone of Witte (1557), where the equals sign first appears: two parallel lines of one length, "because no two things can be more equal".',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
