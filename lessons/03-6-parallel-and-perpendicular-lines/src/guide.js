// Teacher's guide for "Parallel and Perpendicular Lines": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'Two lines are parallel when they lie in one plane and never meet, and perpendicular when they form a right angle. Perpendicular lines form four right angles, and all right angles are equal. In space, two lines can be neither: that is the lesson of the cube. A drawing can also mislead, as the impossible cube and the crate show.',
      time: 'About 12–15 minutes in teaching mode, with a minute or two for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'A drawing can mislead', beats: ['cube', 'which', 'build', 'resolve'],
        how: 'An impossible cube is drawn with its edges cut where they cross. Three cubes differ only at the two crossings: two are real views, one mixes them. Then the question of a real crate that looks like it in a photograph, kept until the end.' },
      { name: 'Parallel needs one plane and no meeting', beats: ['parallel', 'parallel-count'],
        how: 'Edges DL and KT turn periwinkle and grow into whole lines with arrowheads that never meet, and the front face is shaded as the plane that holds both. Later the class counts the edges parallel to DL: KT, EB and RS, each with its shared plane shaded.' },
      { name: 'Perpendicular means forming a right angle', beats: ['perpendicular'],
        how: 'Edges DL and DK meet at D and form a right angle, marked with a white square. The word is introduced after the picture.' },
      { name: 'Four right angles; any two right angles are equal', beats: ['four-right'],
        how: 'Lines AB and CD cross at O with one right angle. The class predicts how many right angles there are, then the other three are argued with two linear pairs (180 − 90) and one vertical angle. All four measure 90°, so any two right angles are equal.' },
      { name: 'Facts about lines in a plane', beats: ['plane-cards'],
        how: 'Four statements about lines drawn on one sheet are sorted true or false. Two lines parallel to a third are parallel to each other, and a line perpendicular to one of two parallel lines is perpendicular to the other. Two lines perpendicular to a third are parallel, not perpendicular, and a line parallel to one of two perpendicular lines is perpendicular to the other.' },
      { name: 'Space is different from a plane', beats: ['confess', 'your-turn'],
        how: 'On the cube, DK and DB are both perpendicular to DL and to each other, so "two lines perpendicular to a third are parallel" fails off the page. Of the twelve edges, three are parallel to DL, four are perpendicular to it and four are neither.' },
    ],
    examples: [
      { name: 'The impossible cube and the crate (hook and resolve)', beats: ['cube', 'which', 'build', 'resolve'],
        onScreen: 'A cube drawn with two circled crossings and two hands holding it, three cubes that differ only at the crossings, then the same cube built from planks. At the end the view swings to the side: one plank is two pieces, one in front and one behind.',
        predict: 'Which of the three cubes cannot be real, and whether a real crate can look like the impossible one.',
        reveal: 'The third cube mixes a view from above with a view from below. The crate can be built: one plank is cut in two, front and back, and lines up from one spot only.' },
      { name: 'Edges DL, KT and DK', beats: ['parallel', 'perpendicular'],
        onScreen: 'A real cube with corner letters D, K, T, L on the front face and B, R, S, E behind it, hidden edges dashed. DL and KT become whole lines with the front face shaded, then DL and DK get a white square at D.',
        predict: 'What two things make lines parallel, and what makes them perpendicular.',
        reveal: 'Parallel: the same plane and no meeting. Perpendicular: they form a right angle.' },
      { name: 'AB ⊥ CD at O', beats: ['four-right'],
        onScreen: 'Two crossing lines with the corners A, B, C and D. One white square at AOC, three grey round arcs marked with question marks, and three boxes: 1, 2 and 4.',
        predict: 'How many right angles the two lines make.',
        reveal: 'Four. Two come from linear pairs with the first (180 − 90 = 90) and one from the vertical angle.' },
      { name: 'Four statements about lines in a plane', beats: ['plane-cards', 'confess'],
        onScreen: 'A tilted sheet of paper, the note "all the lines lie in one plane", four cards to sort into true and false, and afterwards two small drawings on the sheet. In the confession, the same card with the word "parallel" struck out above the cube.',
        predict: 'Which statements are true on one sheet.',
        reveal: 'Cards 1 and 3 are true. Two lines perpendicular to a third are parallel, and a line parallel to one of two perpendicular lines is perpendicular to the other. On the cube, "two lines perpendicular to a third are parallel" fails: DK and DB are both perpendicular to DL and to each other.' },
      { name: 'Edges parallel, perpendicular and neither to DL', beats: ['parallel-count', 'your-turn'],
        onScreen: 'The cube with DL thick and white. A box of numbers each time; the answers are painted onto the edges: three periwinkle, four gold and four pink.',
        predict: 'How many edges are parallel to DL, and how many are neither parallel nor perpendicular.',
        reveal: 'Three parallel (KT, EB, RS), four perpendicular (DK, DB, TL, LE) and four neither (BR, SE, KR, TS).' },
    ],
    mistakes: [
      { wrong: 'Calling two lines parallel just because they do not meet.',
        say: 'Ask for the plane. Edge DL and edge KR never meet, but no plane holds both, so they are not parallel. Parallel lines must lie in one plane.' },
      { wrong: 'Calling edges perpendicular because they look square to each other (BR, SE, KR, TS with DL).',
        say: 'Ask where they meet. Perpendicular lines must form a right angle, so they must meet. These four never touch DL, so they make no angle with it at all.' },
      { wrong: 'Saying two lines perpendicular to a third are perpendicular to each other.',
        say: 'Draw it on paper: two lines standing square on one level line both point straight up, so they never meet; they are parallel. Only off the page, on the cube, can they be perpendicular to each other.' },
      { wrong: 'Thinking one right angle at a crossing says nothing about the other three.',
        say: 'The other three are a linear pair with it or vertical to it. 180 − 90 = 90, and vertical angles are equal, so all four are 90°.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'cube': 'A cube with every edge solid and small breaks where edges cross, drawn on edge by edge. Two grey circles mark the crossings and two simple hands appear at its sides, holding it.',
      'which': 'Three cubes in a row (stacked on a phone), each in a grey frame, identical except at the two crossings. After the tap the first cube shades its nearer face, the second its other face, the third flickers and settles on neither, and a blue frame rings the third.',
      'build': 'The same cube built as a wooden crate of planks. Two boxes: Yes or No. After the tap the boxes fade away, the answer kept for the end.',
      'parallel': 'A real cube with corner letters and its hidden edges dashed. DL and KT turn periwinkle and grow into whole lines with arrowheads on both ends, the front face is shaded periwinkle, and "parallel" writes with DL ∥ KT beside it.',
      'perpendicular': 'KT turns white again; DL and DK turn gold and a white square marks the corner D. "perpendicular" writes with DL ⊥ DK beside it.',
      'four-right': 'Two crossing lines labeled A, B, C and D with a white square at AOC and three grey arcs with question marks. Three boxes: 1, 2, 4. After the tap each of the three turns into a white square marked 90°, with the reasons "linear pair" and "vertical", and "four right angles" writes at the top.',
      'parallel-count': 'The cube again with DL thick and white. Four boxes: 1, 2, 3, 4. After the tap KT, EB and RS turn periwinkle one at a time with a count at the top; the left face shades for EB and the slice through the cube for RS.',
      'plane-cards': 'A tilted sheet of paper with the note "all the lines lie in one plane". A card is dealt above the boxes "true" and "false". After the sort, two drawings appear on the sheet: two lines perpendicular to a third come out parallel, and a line parallel to one of two perpendicular lines is perpendicular to the other.',
      'confess': 'The cube with DL white and thick, DK and DB gold. Right-angle marks at D show DK with DL and DB with DL, fade, and a larger white mark between DK and DB remains. The card "Two lines perpendicular to a third line are parallel to each other." writes on top and a grey line strikes out "parallel".',
      'your-turn': 'The cube with DL white, three edges periwinkle, four gold with right-angle marks and four grey. Four boxes: 0, 2, 4, 6. After the tap the four grey edges turn pink one at a time; for KR, whole lines through DL and KR run past each other with the note "no plane holds both".',
      'resolve': 'The crate returns with the learner\'s answer framed. The view swings to the side: the plank KT turns out to be two pieces, one at the front and one at the back. Swinging back, the pieces line up and the crate looks impossible again; a blue frame marks Yes.',
      'teaser': 'A spiky star-shaped solid of 30 edges turns slowly while its 20 triangles light up one after another.',
    },
    background: [
      'The print is M. C. Escher\'s lithograph Belvedere (1958); the impossible cube is sometimes called the Escher cube. The crate is a real object that looks the same from one spot: the lesson shows one way to make such a crate, with one plank cut in two. Lines that neither meet nor are parallel are called skew lines. Many solid-geometry books also call two skew lines at a right angle "perpendicular"; by this course\'s definition perpendicular lines must meet.',
      'Euclid\'s twenty-third definition makes parallels straight lines in one plane that never meet however far they are extended. The opening quote is Bolyai\'s letter of 1823, written after he built a geometry in which, through a point off a line, more than one line never meets it. For the figure of AB and CD crossing at O, the two theorems are: given AB ⊥ CD, prove that the angles AOC, AOD, DOB and BOC are right angles; and given two right angles, prove that their measures are equal. The star-shaped solid in the teaser is the great icosahedron, found by Louis Poinsot in 1809; it has 20 triangular faces and 30 edges.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
