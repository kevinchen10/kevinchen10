// Teacher's guide for "The Ruler Postulate": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'Put a ruler on a line and every point gets a number, its coordinate. The coordinates depend on where the ruler sits; the distance between two points, the absolute value of the difference of their coordinates, does not. The Ruler Postulate assumes that such a perfect numbering exists.',
      time: 'About 12–15 minutes in teaching mode, with a minute or two for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Coordinate', beats: ['mouth', 'slide', 'coordinate'],
        how: 'The class slides the ruler under the dog’s mouth and watches the two numbers change. The word "coordinate" appears only after they have seen the numbers move.' },
      { name: 'Distance as a difference', beats: ['how-wide', 'slide', 'coordinate'],
        how: 'The width of the mouth is not either number, and not their sum: it is the gap between them. The same gap, 3 inches, shows at every placement of the ruler.' },
      { name: 'Distance is never negative: absolute value', beats: ['backwards', 'absolute', 'your-turn'],
        how: 'On a ruler that runs backwards, subtracting in reading order gives −5. The class counts the gaps, gets 5, and sees that the absolute value takes care of the order.' },
      { name: 'Negative coordinates', beats: ['mantis', 'your-turn'],
        how: 'Points to the left of 0 have negative coordinates. Subtracting a negative adds, so 15 − (−15) = 30.' },
      { name: 'A point for every real number', beats: ['every-number'],
        how: 'Zooming in between 0 and 1 shows a point at 0.7 and another at 0.07, and between any two points there is always room for more.' },
      { name: 'The postulate is assumed, not measured', beats: ['confess', 'postulate'],
        how: 'A real ruler has ends and finitely many marks. Geometry assumes a perfect, endless ruler, and the postulate says what such a ruler does.' },
    ],
    examples: [
      { name: 'The dog’s mouth at 6 and 9, then 4 and 7', beats: ['mouth', 'how-wide', 'slide', 'coordinate', 'resolve'],
        onScreen: 'A girl, a scruffy dog with its mouth open, and a 12-inch ruler under the lips. A gold brace shows the width; the ruler slides and the teal coordinates change.',
        predict: 'How wide the mouth is, and what happens to the width when the ruler moves.',
        reveal: '3 inches, 9 − 6 = 3, and the same 3 at every placement: 7 − 4 = 3.' },
      { name: 'STINKBUG on a backwards ruler', beats: ['backwards', 'absolute'],
        onScreen: 'Eight letters on a line numbered from 13 down to 6. S is at 13, B at 8.',
        predict: 'The distance from S to B.',
        reveal: '5. Subtracting in reading order gives −5, which cannot be a distance; |13 − 8| = |8 − 13| = 5.' },
      { name: 'MANTIS with negative coordinates', beats: ['mantis'],
        onScreen: 'Six letters at −20, −7, 0, 7, 11 and 32, with braces over MA and AT that look equal.',
        predict: 'Whether MA equals AT.',
        reveal: 'MA = |−7 − (−20)| = 13 and AT = |7 − (−7)| = 14: close, but not equal.' },
      { name: '0.7 and 0.07', beats: ['every-number'],
        onScreen: 'The camera zooms into the stretch from 0 to 1, then into the stretch from 0 to 0.1.',
        predict: 'Whether there is a point at 0.07.',
        reveal: 'Yes: there is a point for every number, and 0.7 and 0.07 are |0.7 − 0.07| = 0.63 apart.' },
      { name: '15 and −15', beats: ['your-turn'],
        onScreen: 'A number line from −20 to 20 with two teal numbers, 15 and −15.',
        predict: 'How far apart the points are.',
        reveal: '|15 − (−15)| = 30: fifteen to reach 0, then fifteen more.' },
    ],
    mistakes: [
      { wrong: 'Giving a coordinate as the distance ("the mouth is 9 inches").',
        say: 'Say that 9 tells where one lip sits on this ruler, not how far apart the lips are. Ask what the width would be if the ruler slid: the 9 changes but the width does not.' },
      { wrong: 'Subtracting in reading order and getting a negative distance (8 − 13 = −5).',
        say: 'Ask the student to count the gaps between the points. A distance is a count of gaps, so it cannot be negative; the absolute value fixes the order.' },
      { wrong: 'Adding the coordinates (21 for S to B, or 15 for the dog’s mouth at 6 and 9).',
        say: 'Ask what the sum would mean when the ruler slides: it changes with the ruler. Only the difference stays put.' },
      { wrong: '15 − (−15) = 0, or "the points coincide".',
        say: 'Ask where 0 is. It is halfway: fifteen steps from −15 to 0, then fifteen more to 15. Subtracting a negative is adding.' },
      { wrong: 'Thinking the coordinates belong to the points, not to the placement of the ruler.',
        say: 'Slide the ruler and ask which numbers changed. The points stayed where they were; only the numbers moved.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'mouth': 'A girl and a dog draw on, and a 12-inch ruler runs under the dog’s open mouth. Two white dots sit at the lips, over 6 and 9, and those two numbers glow teal.',
      'how-wide': 'The dog fades to a thin outline; the lips are named A and B with teal coordinates. Three boxes: 3, 9 or 15 inches. After the guess, a gold brace reads 9 − 6 = 3 and the three inch gaps flash.',
      'slide': 'The ruler pulses once. Drag it: the teal coordinates and the gold brace "b − a = 3" follow it live. A counter reads "places 0 of 3".',
      'coordinate': 'The ruler glides to the placement with A at 4 and B at 7. "coordinate" writes in teal over the numbers, and the sums 9 − 6 = 3 and 7 − 4 = 3 stack at the side.',
      'backwards': 'Eight points spelling S T I N K B U G on a line numbered backwards from 13 to 6; S and B glow teal. Three boxes: −5, 5 or 21. After the guess, a gold brace reads 5, the five gaps flash, and 8 − 13 = −5 is struck out above 13 − 8 = 5.',
      'absolute': 'Under the points, |13 − 8| = |5| = 5 and |8 − 13| = |−5| = 5 write on, then the general form AB = |a − b| = |b − a| in teal and gold.',
      'mantis': 'Six points spelling MANTIS at −20, −7, 0, 7, 11 and 32, with two gold braces over MA and AT. Two boxes: yes or no. After the guess the braces read 13 and 14, the sums appear, and copies of the two gaps line up under each other.',
      'every-number': 'The camera zooms into the stretch from 0 to 1 (a teal point at 0.7), then into the stretch from 0 to 0.1 (a teal point at 0.07), then pulls back with a gold brace reading |0.7 − 0.07| = 0.63.',
      'confess': 'The 12-inch ruler from the start returns and its two white ends glow. Then it dims, and a second ruler grows under it: negative numbers write on to the left and its band runs off both edges, an endless ruler under one that ends.',
      'postulate': 'Four short lines write on, one by one, each with its picture on an endless line: point A with one teal number (4), a number with one point (B at 7), two points with one gold distance, and the distance as AB = |4 − 7| = 3 above the general AB = |a − b|.',
      'your-turn': 'A number line from −20 to 20 with two points at 15 and −15 (teal numbers). Three boxes: 0, 15 or 30. After the guess a gold brace reads |15 − (−15)| = 30 and splits at 0 into two braces of 15.',
      'resolve': 'The girl and the dog again; the ruler slides once more under the mouth, the numbers change, the brace stays 3. On her card: "mouth: 3 inches wide".',
      'teaser': 'Two students at a school desk; a speech balloon writes on: "I like answers that are opinions."',
    },
    background: [
      'The Ruler Postulate goes back to G. D. Birkhoff’s paper on a set of postulates for plane geometry based on scale and protractor (1932), and became standard in school geometry in the 1960s. It quietly brings all the real numbers into geometry, including irrational ones such as √2, so every distance has an exact value.',
      'Its first two parts say that the numbering is a one-to-one correspondence between the points of a line and the real numbers. The opening quote is Lord Kelvin’s claim that we know something once we can measure it and express it in numbers.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
