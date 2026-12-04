// Teacher's guide for "Betweenness of Rays": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'One ray is between two others when all three lie in a half-turn and its coordinate is between theirs; then the two smaller angles add up to the whole (the Betweenness of Rays Theorem). A ray between the sides that makes two equal angles bisects the angle, and each half is half the angle.',
      time: 'About 12–15 minutes in teaching mode, with a minute or two for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Betweenness needs a half-rotation', beats: ['zones', 'hard', 'resolve'],
        how: 'The 24 time-zone rays are fixed and the date line’s ray turns with the Earth. At 8 a.m. it is plainly between the 5 a.m. and noon rays, but for 3 p.m. and 10 p.m. the answer depends on which way round you go. At the end, a half-turn sweeps round the pole: it never holds all three rays at 8 a.m., and it does at 6 p.m.' },
      { name: 'The definition by coordinates, in both directions', beats: ['inside', 'definition'],
        how: 'ER at 20 and ED at 90: ray EX is between them exactly when 20 < x < 90. Then the general definition for rays OA, OB, OC in a half-turn, with the protractor flipped to show that a > b > c is the same middle ray with the numbering reversed.' },
      { name: 'The Betweenness of Rays Theorem', beats: ['sum', 'jade'],
        how: 'Dragging EX to three places shows the two smaller angles adding up to the whole, and that when EX leaves the angle, a different ray is the one in the middle. The theorem then solves for x in (4x + 5) + (10x − 3) = 15x − 4.' },
      { name: 'Its proof, both cases', beats: ['proof', 'confess'],
        how: 'A four-row proof for a < b < c whose second reason (the Protractor Postulate) the class supplies. Then the protractor is flipped and the same steps run with a > b > c, so that the theorem holds both ways.' },
      { name: 'The bisector and the Angle Bisector Theorem', beats: ['bisect', 'your-turn'],
        how: 'A ray that cuts ∠RED into two equal angles sits halfway between 20 and 90, at 55, and each half is half of 70°. Then the roles are swapped: ED must bisect ∠REX, which puts EX at 160.' },
    ],
    examples: [
      { name: 'The time zones (hook and resolve)', beats: ['zones', 'hard', 'resolve'],
        onScreen: 'The Earth seen from above the North Pole with 24 grey rays and a periwinkle date-line ray that turns with it. Later a half disk sweeps round the pole and stops in three places.',
        predict: 'Whether the date line’s ray is between the 3 p.m. and 10 p.m. rays.',
        reveal: 'Not at 8 a.m., because no half-turn holds all three rays. At 6 p.m. it is, and its coordinate, 45, is in the middle of 0 and 105.' },
      { name: 'ER at 20, ED at 90 and EX anywhere', beats: ['inside', 'sum'],
        onScreen: 'A half protractor with two white rays and teal coordinates 20 and 90. A grey ray to drag, then a live line of angle measures: gold for the two smaller angles, pink for the whole.',
        predict: 'Where ray EX can be and still be between ER and ED.',
        reveal: 'At any coordinate x with 20 < x < 90; there the two gold angles add up to the pink one.' },
      { name: 'Three rays and a flipped protractor', beats: ['definition', 'confess'],
        onScreen: 'Rays OA, OB, OC at 0, 45 and 105, with a definition written on the left. The protractor then turns the other way round and the coordinates read 180, 135 and 75.',
        predict: 'Whether OB is still the middle ray after the flip.',
        reveal: 'Yes: the inequalities reverse, 180 > 135 > 75, and the same ray is in the middle.' },
      { name: 'JA, JD, JE with 4x + 5, 10x − 3 and 15x − 4', beats: ['jade'],
        onScreen: 'Three rays from J at 20°, 77° and 106°, with two gold arcs and a pink arc labelled by expressions in x.',
        predict: 'How big the whole angle AJE is.',
        reveal: 'x = 6, so the angles are 29°, 57° and the whole 86°.' },
      { name: 'The bisectors at 55 and at 160', beats: ['bisect', 'your-turn'],
        onScreen: 'The same half protractor with ER at 20 and ED at 90 and a grey guess ray waiting at 150.',
        predict: 'Where the ray goes that bisects ∠RED, and then where EX goes so that ED bisects ∠REX.',
        reveal: '55, with 35° on each side; then 160, with 70° on each side of ED.' },
    ],
    mistakes: [
      { wrong: 'Deciding “between” by eye around a full circle of rays.',
        say: 'Go back to the date line: round one way it is outside, round the other way inside. Only rays in one half-turn have coordinates to compare.' },
      { wrong: 'Taking half of the larger coordinate as the bisector (45 instead of 55).',
        say: 'The angle ∠RED starts at 20, not at 0. Halfway between 20 and 90 is (20 + 90) ÷ 2 = 55.' },
      { wrong: 'Bisecting the wrong angle (55 when ED must bisect ∠REX).',
        say: 'Ask which ray must be in the middle. Here it is ED, so there are 70° on each side of it: 90 + 70 = 160.' },
      { wrong: 'Stopping at x = 6 instead of finding the angle.',
        say: 'x is only a helper. Put it back: 15 · 6 − 4 = 86°, and check that 29 + 57 = 86.' },
      { wrong: 'Giving the Ruler Postulate as the reason for an angle measure.',
        say: 'The Ruler Postulate is about distances on a line. For an angle measure as a difference of coordinates, use the Protractor Postulate.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'zones': 'The Earth from above the North Pole draws on, with loose grey coastlines; 24 grey rays draw out of the pole round the full turn and four hour labels write on, with a small sun below the noon ray. The periwinkle date-line ray turns with the Earth and stops at 8 a.m.',
      'hard': 'The 5 a.m. and noon rays brighten with a white arc between them that contains the date line; they dim and the 3 p.m. and 10 p.m. rays brighten. Two boxes: Yes, No. After the tap a white arc from 3 p.m. to 10 p.m. the short way round leaves the date line outside, and a dashed arc the long way round contains it.',
      'inside': 'A half protractor with white rays ER and ED and teal readouts 20 and 90. A grey guess ray waits at 150. After the tap a blue wedge covers 20 to 90 and the inequality writes on the left in teal.',
      'definition': 'Three rays OA, OB, OC on the half protractor with teal coordinates 0, 45 and 105. The definition writes on the left with a < b < c or a > b > c, then the protractor turns the other way round: 180, 135 and 75, with the inequality reversed.',
      'sum': 'ER at 20, ED at 90 and a white ray EX with a handle at 50. Gold arcs for the two smaller angles, a pink arc for the whole, and a live line such as “30 + 40 = 70”. A counter reads “places 0 of 3”.',
      'proof': 'A table of four statements with reasons (the reason of step 2 is a dashed box) beside a small protractor with rays OA, OB, OC. Three boxes: Protractor Postulate, Ruler Postulate, Substitution. After the tap the blank fills in blue and the three angles light up in turn.',
      'confess': 'The first table gives way to a second one for a > b > c. The protractor turns the other way round, the measures stay, and the name “Betweenness of Rays Theorem” writes under the figure.',
      'jade': 'Rays JE, JD and JA from J with two gold arcs labelled (4x + 5)° and (10x − 3)° and a pink arc labelled (15x − 4)°. Three boxes: 6°, 57°, 86°. After the tap the equation solves on the left and the labels turn into 29°, 57° and 86°.',
      'bisect': 'The half protractor again with ER at 20 and ED at 90 and the grey guess ray at 150. After the tap a blue ray at 55 appears with two gold arcs of 35° and a pink arc of 70°, and the arithmetic writes on the left.',
      'your-turn': 'ER at 20 and ED at 90 again, no EX, and the grey guess ray at 150. After the tap the blue ray at 160 appears with gold arcs of 70° on both sides of ED and a pink arc of 140°.',
      'resolve': 'The time zones return with the 3 p.m., 10 p.m. and date-line labels, and the learner’s answer from before framed in blue. A white half disk sweeps round the pole and stops in three places; then the Earth turns until the date line reads 6 p.m., and the three coordinates 0, 45, 105 write beside their rays.',
      'teaser': 'Line art of a boxy early car on tall wheels, a house with a flat roof and a long ramp from the ground to the roof at 23°. “1902” writes beside it and the car drives up the ramp.',
    },
    background: [
      'Time zones are nominally 15° of longitude wide (360° ÷ 24). The International Date Line roughly follows the 180° meridian, bending around island groups. Standard time zones grew out of the 1884 International Meridian Conference, which fixed Greenwich as the prime meridian. The definition of betweenness for rays needs all three rays in one half-rotation, which is why at 8 a.m. none of the three rays is between the others.',
      'Follow-ups: SN bisects ∠ASD with measures (5x)° and (3x + 28)° gives x = 14 and the angles 70°, 70° and 140°. The clock puzzle: in one minute of time the minute hand turns 6° = 360′, and in one second the second hand turns 6° = 21,600″. The first mechanical clocks, in the fourteenth century, had only hour hands; minute hands came in the seventeenth century and second hands in the eighteenth.',
      'The Angle Bisector Theorem (each half is half the angle) is not proved here, because its proof is the midpoint proof again. Bisecting an angle with straightedge and compass is a later construction; trisecting an arbitrary angle that way is impossible (Pierre Wantzel, 1837).',
      'The opening quote is Gauss, in a letter to Bolyai, saying that words like “between” must first be based on clear concepts.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
