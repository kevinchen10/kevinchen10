// Teacher's guide for "Line Segments": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'A line segment is two endpoints and all the points between them, and its length is the distance between the endpoints. Its midpoint is the one point between the endpoints that makes two equal segments, so it cuts the segment into halves: the first theorem about segments.',
      time: 'About 12–15 minutes in teaching mode, with a minute or two for each prediction. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Segment versus line, set versus number', beats: ['endpoints', 'symbols'],
        how: 'One stroke of the net grows into a segment with two endpoints, and the line through its endpoints runs past both ends. Then the class sorts three symbols for J and O: a line, a segment (a set of points) and a number (its length).' },
      { name: 'The midpoint and its coordinate', beats: ['amy'],
        how: 'A is at 7 and Y at 15. The class taps where the midpoint goes, then finds AY = 8, AM = 4 and that M sits at 11, not at 4.' },
      { name: 'Bisectors: infinitely many', beats: ['bisectors'],
        how: 'One slanted line through M cuts the segment into equal parts. Turning it about M leaves a whole fan, so a segment has infinitely many bisectors.' },
      { name: 'The Midpoint Postulate: exactly one midpoint', beats: ['one-midpoint'],
        how: 'Many bisectors, but only one midpoint, which we assume. Halving the half again and again, with the camera zooming in, shows that each half has its own midpoint and that the halving never stops.' },
      { name: 'Theorem 2 and its proof', beats: ['theorem2'],
        how: 'A six-step proof that a midpoint cuts a segment into halves. Every step cites a definition, the Betweenness of Points Theorem or a property of equality, while the two gold halves lie end to end over the pink whole.' },
      { name: '"Between" in the definition of midpoint', beats: ['ina', 'confess'],
        how: 'I, N and A are not on one line, and IN = NA. N is the same distance from both, yet it is not the midpoint, because the definition says a midpoint is between the endpoints.' },
      { name: 'Trisecting a segment', beats: ['your-turn'],
        how: 'L is at 30 and A at 6, on a ruler that counts backwards. I and S cut LA into three equal parts. The class finds LA = 24, each third 8, and the coordinates 22 and 14.' },
    ],
    examples: [
      { name: 'The computer net (hook and resolve)', beats: ['net', 'endpoints', 'resolve'],
        onScreen: 'Rows of straight strokes bend where a bird is dark, until the bird shows in the changing spacing. One stroke is enlarged into segment AB. At the end every piece of the net gets its midpoint.',
        predict: 'What the whole picture is made of.',
        reveal: 'Only straight strokes with two endpoints: line segments, each with exactly one midpoint.' },
      { name: 'J and O, three symbols', beats: ['symbols'],
        onScreen: 'Three cards, a JO with arrows, a JO with a bar and a plain JO, to sort into the bins "a line", "a segment" and "a number". Afterward a tiny picture sits above each bin.',
        predict: 'Which symbol names which thing.',
        reveal: 'Arrows both ways: the line. A bar: the segment. No mark: the length, a number.' },
      { name: 'A-M-Y at 7 and 15', beats: ['amy', 'bisectors'],
        onScreen: 'A number line from 0 to 20 with A at 7, Y at 15 and a pink bar over AY. A grey marker waits at 10 for the tap.',
        predict: 'Where the midpoint M sits.',
        reveal: 'M is at 11; AY = 8 (pink), AM = MY = 4 (gold). Then a slanted line through M, and a fan of lines through M.' },
      { name: 'Repeated halving', beats: ['one-midpoint'],
        onScreen: 'The midpoint of AM appears at 9, then of the left half at 8, then 7.5, 7.25 and 7.125, each a small teal dot with its number, while the camera zooms in.',
        predict: 'How many midpoints a segment has.',
        reveal: 'Exactly one, and each half has its own midpoint, so the halving never has to stop.' },
      { name: 'I, N and A off one line', beats: ['ina', 'confess'],
        onScreen: 'Three points like a shallow tent, with equal tick marks on IN and NA. After the tap, segment IA draws in pink and its true midpoint appears in blue, well below N.',
        predict: 'Whether N is the midpoint of IA.',
        reveal: 'No. N is equally far from I and A but not on segment IA, so it is not between them.' },
      { name: 'L-I-S-A at 30 and 6', beats: ['your-turn'],
        onScreen: 'A number line numbered backwards, L at 30 on the left and A at 6 on the right, and a grey marker at 18.',
        predict: 'Where I goes, next to L.',
        reveal: 'I is at 22 and S at 14; LI = IS = SA = 8 (gold) and LA = 24 (pink).' },
    ],
    mistakes: [
      { wrong: 'Giving the half-length as the midpoint\'s coordinate (4 instead of 11).',
        say: 'Ask where the segment starts. A is at 7, so count 4 from there: 7 + 4 = 11. The same slip, 8 instead of 22, appears in the last problem: from L at 30 count down 8.' },
      { wrong: 'Calling any point that is equally far from both endpoints a midpoint (N in the tent).',
        say: 'Point to the word "between" in the definition. N is equally far, but it is not on the segment, so it is not between I and A.' },
      { wrong: 'Thinking a segment has only one bisector.',
        say: 'Turn the periwinkle line about M and ask whether it still cuts AY into equal parts. Any line through M does. Only the midpoint is unique.' },
      { wrong: 'Writing JO when they mean the segment, or a bar over JO when they mean its length.',
        say: 'No mark is a number, the length. A bar means the segment, a set of points, and arrows mean the whole line.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'net': 'Rows of straight white strokes draw on top to bottom, then each row bends where a bird is dark, so the bird shows in the changing spacing.',
      'endpoints': 'The net dims. One stroke lifts out and grows across the stage; its ends become the dots A and B. More and more points fill in between until they merge into the stroke, then a grey line with arrowheads runs past both ends. "AB" with a bar writes under the stroke and "AB" with arrows writes by the grey line.',
      'symbols': 'Dots J and O. Three bins, "a line", "a segment" and "a number", and a dealt card with a symbol on it. After the sort, a tiny picture appears above each bin: a line with arrowheads, a segment with two endpoints, a gold brace labeled "length".',
      'amy': 'A number line from 0 to 20 with A at 7 and Y at 15 in teal and a pink bar over AY. A grey marker waits at 10. After the tap, the blue M at 11 stands beside the yellow guess, gold halves AM = 4 and MY = 4 sit above, and a pink brace AY = 8 below.',
      'bisectors': 'The gold bars fade; AY and the blue M stay, and one periwinkle line crosses AY at a slant through M. Three boxes: 1, 2, Infinitely many. After the tap the line turns about M, leaving a fan of copies, and "bisector" writes on.',
      'one-midpoint': 'The fan fades and M flashes. A gold bar covers AM; the midpoints 9, 8, 7.5, 7.25 and 7.125 appear one after another as small teal dots with their numbers, the bar halving each time, as the camera zooms in.',
      'theorem2': 'A table of six statements with reasons beside a segment AC with its midpoint B. A pink bar AC and two gold bars AB and BC appear as the rows write; the gold halves then lift and lie end to end over the pink whole.',
      'ina': 'Points I and A on a level line and N high above the middle, joined by two white segments with equal tick marks. Two boxes: yes or no. After the tap, segment IA draws in pink and the real midpoint appears in blue, well below N.',
      'confess': 'The definition of midpoint writes on, with the word "between" underlined. Below it, three small pictures from this lesson (A, M, Y; the halving; A, B, C), every one on a straight line.',
      'your-turn': 'A number line counting backwards, L at 30 on the left and A at 6 on the right, with a pink bar over LA and the sentence "I and S trisect LA". A grey marker waits at 18. After the tap, the blue I at 22 and S at 14 appear, gold thirds LI, IS and SA = 8 sit above and a pink brace LA = 24 below.',
      'resolve': 'The net returns. A small blue dot pops in at the midpoint of every piece, from top to bottom, and the count of segments and midpoints writes at the top.',
      'teaser': '33 white dots in a loose loop; segments join them in order, P1 to P2 to P3 and on, and the drawing stops about halfway.',
    },
    background: [
      'With the Ruler Postulate the midpoint of a segment from a to c has coordinate (a + c)/2, so its existence and uniqueness could be proved. This course assumes them instead, which is simpler at this stage. Dividing a segment into any number of equal parts is easy with straightedge and compass (a later construction), unlike trisecting an angle, which Pierre Wantzel proved impossible in 1837.',
      'The net technique was developed by the Computer Technique Group in Tokyo (1966–1969), among the first computer artists. The opening quote is Blaise Pascal, in his essay on the geometrical spirit, saying that every geometer takes space to be divisible without end: every segment has a midpoint, and so does each half.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
