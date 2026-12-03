// Teacher's guide for "Euclid, the Surfer, and the Spotter": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'Euclid starts the *Elements* by building a triangle with three equal sides, and this lesson turns that triangle into an island with two puzzles. Measuring many spots suggests where to build, and even shows something surprising, but measuring can only suggest: to be sure we need reasoning, which Chapter 1 begins.',
      time: 'About 12–15 minutes in teaching mode, with a minute or two for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'The equilateral triangle and Euclid\'s construction', beats: ['euclid', 'where-circles', 'island'],
        how: 'The class sees a segment, predicts where two compass circles will cross, and watches the crossing and the two new sides form a triangle with three equal sides. The word "equilateral" appears only after the class has seen it.' },
      { name: 'Distance to a point, and distance to a line (the perpendicular)', beats: ['spotter', 'spotter-measure', 'surfer', 'surfer-measure'],
        how: 'The spotter\'s paths run to three corners, the surfer\'s run straight out to three beaches. The class compares them and sees that the shortest way to a line meets it square; the word "perpendicular" appears only after the right-angle marks have been seen.' },
      { name: 'Measuring many cases to form a conjecture', beats: ['spotter-guess', 'spotter-measure', 'spotter-reveal', 'surfer-guess', 'surfer-measure', 'confess'],
        how: 'The class predicts, drags the house, drops pins, and compares a handful of totals with the full map of about 2,000 spots. Each time, the guess stays on screen beside the measured truth.' },
      { name: 'Measuring is not proving', beats: ['confess', 'not-proof'],
        how: 'Every spot we measured gave 10.4 km for the surfer, but the island has infinitely many spots and we measured to a tenth of a kilometer. The class names the gap between "it looks true" and "we know it is true".' },
    ],
    examples: [
      { name: 'Euclid\'s first construction (Elements I.1)', beats: ['euclid', 'where-circles'],
        onScreen: 'A segment AB, then two circles centered at A and at B with radius AB, then the two new sides.',
        predict: 'Where the circles will meet above AB.',
        reveal: 'The circles cross at C, and CA, CB and AB are all the same length. Having students do this with a real compass makes a good follow-up at their desks.' },
      { name: 'The spotter (spots D and E)', beats: ['spotter', 'spotter-guess', 'spotter-measure', 'spotter-reveal'],
        onScreen: 'The island with three paths from a movable house to the corners, lengths and total shown live. Two measured spots, D (21.5 km) and E (22.5 km), are shown first.',
        predict: 'Where the house should go to need the least path.',
        reveal: 'A map of about 2,000 spots: the least path, about 20.8 km, is near the center. At the center the total is 20.78 km.' },
      { name: 'The surfer (spot D)', beats: ['surfer', 'surfer-guess', 'surfer-measure', 'confess'],
        onScreen: 'The same island with three perpendicular paths to the beaches. Spot D shows 1.5 + 2.8 + 6.1 = 10.4.',
        predict: 'Where the surfer should build, and what total to expect.',
        reveal: 'The map is one flat color: every spot gives 10.4 km. No guess is wrong, and that is the surprise.' },
      { name: 'The worst places, for the spotter and for the surfer', beats: ['your-turn'],
        onScreen: 'The spotter\'s map returns and the class taps the worst place. A last line returns to the surfer.',
        predict: 'Where the spotter\'s total is greatest.',
        reveal: 'The three corners, 24 km each. For the surfer there is no worst place: every spot is 10.4 km.' },
    ],
    mistakes: [
      { wrong: 'For the surfer, students say "the center again".',
        say: 'Say that it is a fair guess, since it worked for the spotter. Ask them to drag the house to an edge and read the total, then to the center and read it again. The totals match, so there is no best place to find.' },
      { wrong: 'For the spotter\'s worst place, students say "the middle of a beach" (far from the opposite corner).',
        say: 'Say that it is the most popular answer, and ask what happens at a corner: one path is zero, but the other two are 12 km each. The middle of a beach totals 22.4 km; a corner totals 24 km.' },
      { wrong: 'Students think the spotter\'s best place is just the point closest to one corner.',
        say: 'Ask what that does to the other two paths. Being close to one corner means being far from another.' },
      { wrong: 'Students think the flat map proves the surfer\'s total is always 10.4.',
        say: 'Praise the noticing, then ask whether a few thousand measured spots can cover every spot. This is the point of the step on measuring versus proving, and of Chapter 1.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'quote': 'A black stage. The quote writes on word by word, then the name of the person who said it, in grey.',
      'euclid': 'A black stage. Segment AB draws on, with A and B labeled.',
      'where-circles': 'Segment AB. After the tap and the check press, two circles around A and B draw on, cross at C (blue, beside the yellow tap), CA and CB join them, and the word "equilateral" appears.',
      'island': 'The triangle grows into an island, 12 km a side, ringed with grey sea contours and labeled "12 km".',
      'spotter': 'A small lookout figure appears at corner A, then B, then C.',
      'spotter-guess': 'The island with a spot the class taps. The next zone stays locked until a spot is chosen.',
      'spotter-measure': 'Spots D and E with three teal paths each and the sums 4.4 + 9.1 + 8.0 = 21.5 and 10.5 + 5.0 + 7.0 = 22.5. Then a draggable house with live path lengths, a total, and a counter "pins n of 3".',
      'spotter-reveal': 'A teal map of about 2,000 spots, darkest where the total is least. The lowest spot is marked blue next to the yellow guess, with "you / lowest measured" totals.',
      'surfer': 'The pins and map clear. A surfer figure appears and three paths run to the beaches with right-angle marks; the word "perpendicular" appears last.',
      'surfer-guess': 'The island again; the class taps a spot for the surfer. Any spot is accepted.',
      'surfer-measure': 'Spot D with gold paths and 1.5 + 2.8 + 6.1 = 10.4. Then a draggable house, live lengths, a total, and "pins n of 3".',
      'confess': 'A gold map in one flat color. Every pin reads 10.4 km. The score line reads "you: 10.4 km · every spot: 10.4 km".',
      'not-proof': 'One new pin at a spot nobody measured, with a question mark.',
      'your-turn': 'The spotter\'s map returns. The class taps the worst place; the three corners (24 km) light up blue, and an explanation appears.',
      'teaser': 'The island fades. "Chapter 1, Drawing Conclusions" writes on.',
    },
    background: [
      'Why the surfer\'s total never changes. Split the equilateral triangle into three triangles that meet at the house. Their areas add up to the area of the whole triangle, and each has one island side as its base and one surfer path as its height. Since the three bases are equal, the three heights always add up to the height of the whole triangle, here 6√3 ≈ 10.39 km, wherever the house is. This is Viviani\'s theorem. It needs areas, which come in Chapter 9, so the lesson only shows the pattern.',
      'Why the spotter\'s best place is the center. For a triangle whose angles are all less than 120 degrees, the point with the least total distance to the three corners is the one that sees every side at 120 degrees, the Fermat point. In an equilateral triangle that point is the center. The lesson only shows the measured result, about 20.78 km, and does not prove it.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
