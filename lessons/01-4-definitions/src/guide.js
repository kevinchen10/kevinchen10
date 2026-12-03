// Teacher's guide for "Definitions": the summary content lives here;
// the script table is read from window.LESSON, so it cannot drift from the lesson.
// Step numbers in the summary come from beat ids (GUIDE.render turns them into numbers).
(function () {
  const summary = {
    overview: {
      bigIdea: 'In geometry a word and its definition mean exactly the same thing, so a definition works in both directions and is written "a iff b". A true statement whose converse fails is not a definition. The lesson starts from a shouted "Duck!" that two friends hear in two ways, builds the both-ways idea from the duck definition, tests definitions by their converses, separates "if" from "only if", and ends by writing a definition as an iff.',
      time: 'About 12–14 minutes in teaching mode, with a minute or two for each guess and for the sorting step. Learning mode runs a little longer because the student reads the narration.',
    },
    concepts: [
      { name: 'Words with two meanings', beats: ['duck', 'resolve'],
        how: 'Three friends, one word, two reactions. Context usually sorts it out in conversation; the lesson comes back to the scene at the end and labels the two meanings.' },
      { name: 'A definition means exactly the word', beats: ['definition', 'flip-guess'],
        how: 'The class guesses whether the turned-around statement must be true, then sees the two circles slide together into one: word and definition are interchangeable.' },
      { name: 'Testing a definition by its converse', beats: ['new-year', 'test-defs'],
        how: 'A candidate definition passes only if its converse is also true. "January 1" passes, "a holiday" fails; four more candidates are sorted, and a spotted dog and a violin are the counterexamples.' },
      { name: '"If" versus "only if"', beats: ['birthday', 'your-turn'],
        how: '"a only if b" puts a inside b, and "a if b" puts b inside a. The class draws both before reading the lodge rule, so "only if" is seen as a one-way arrow, not a promise to admit.' },
      { name: 'Iff and the double arrow', beats: ['iff'],
        how: 'The two one-way circles merge into one circle, and the sentence "a if and only if b" shortens to "a iff b", and then to a ↔ b, which stays under the circle with a note that it means a → b and b → a. The duck definition is then written in the long form above it.' },
      { name: 'A defined word means its definition, nothing more or less', beats: ['confess'],
        how: 'A duck sits in its circle, then a goose walks in and meets all three parts of the definition. The honest reading: as zoology the definition is too loose, but a defined word means exactly its definition, no more and no less, which is why mathematical definitions are chosen so carefully.' },
    ],
    examples: [
      { name: '"Duck!" (two reactions)', beats: ['duck', 'definition', 'resolve'],
        onScreen: 'Three friends and a ball flying overhead. One shouts, one drops into a crouch, one scans the sky for a bird. At the end the two meanings are labeled and the definition card is written in iff form.',
        predict: 'Which meaning the shouter meant, and which the third friend heard.',
        reveal: 'The shouter meant the verb (get down); the friend who looked up heard the noun (a bird).' },
      { name: 'The duck definition (both ways)', beats: ['definition', 'flip-guess', 'iff', 'confess'],
        onScreen: 'The sentence "If an animal is a duck, then it is an aquatic bird with a flat bill and webbed feet", its dimmed converse, then one circle for both.',
        predict: 'Must the converse be true too?',
        reveal: 'Yes, for a definition. The circles coincide.' },
      { name: 'New Year\'s Day (one good, one not)', beats: ['new-year'],
        onScreen: 'Two statements with their converses and a truth lamp for each. A calendar page and a firework burst on a summer date.',
        predict: 'Which of "January 1" and "a holiday" gives a good definition.',
        reveal: '"January 1" works both ways; "a holiday" fails, because other days are holidays too.' },
      { name: 'Four definitions sorted', beats: ['test-defs'],
        onScreen: 'Four cards (dry ice, a skunk, a ukulele, an extraterrestrial) dealt one at a time above two bins.',
        predict: 'Is the converse of each true?',
        reveal: 'Dry ice and the extraterrestrial are good definitions. A spotted dog also has black and white fur, and a violin also has four strings.' },
      { name: 'Birthday presents', beats: ['birthday'],
        onScreen: 'A gift box and two sentences, "If it\'s your birthday, then you get presents" and "Only if it\'s your birthday do you get presents". Then two Euler diagrams.',
        predict: 'Do the two sentences mean the same?',
        reveal: 'No. No. The first puts birthday inside presents, the second presents inside birthday: they are converses.' },
      { name: 'The Chocolate Moose Lodge', beats: ['your-turn'],
        onScreen: 'A lodge door under a moose-head sign, the lodge rule written out, and Kermit holding a chocolate bar.',
        predict: 'Must the lodge let Kermit in?',
        reveal: 'No. Members are inside the chocolate lovers; being a chocolate lover does not make Kermit a member.' },
    ],
    mistakes: [
      { wrong: 'Reading "a only if b" as "if b, then a".', say: 'Draw it: a goes inside b. "Presents only if birthday" puts presents inside birthday.' },
      { wrong: 'Calling any true statement a definition ("New Year\'s Day is a holiday").', say: 'Ask for the converse. If it can fail, it is not a definition.' },
      { wrong: '"They must let Kermit in."', say: 'Members sit inside the chocolate lovers. Kermit is in the big circle; the rule does not say he is in the small one.' },
      { wrong: 'Objecting that the goose breaks the definition.', say: 'It does, as zoology. That is the point of the confession: a defined word means exactly its definition, so the definition must be chosen with care.' },
    ],
    // What is on screen at each step, keyed by beat id (a test checks that no step is left blank).
    screens: {
      'duck': 'Three friends on a ground line. The left one cups his hands and a speech balloon writes "Duck!". A ball arcs across the sky on a dashed path; the middle friend drops into a crouch while the right one shades his eyes and scans the sky.',
      'definition': 'The scene shrinks to the top. Below it a card writes on: "duck" in teal, "means exactly the same as" in grey, and the definition in gold.',
      'flip-guess': 'The sentence "If an animal is a duck, then it is an aquatic bird with a flat bill and webbed feet" and, dimmed, its converse beside a dashed question lamp. Two boxes below. After the guess the right box has a blue frame beside the yellow pick, and two circles, the duck and its definition, slide together into one.',
      'new-year': 'Two sentences with their converses. Under the first pair a filled lamp and "true both ways: a good definition". Under the second pair an empty lamp and "false: not a definition". On the right a calendar page and fireworks on a summer date.',
      'test-defs': 'Four cards dealt one at a time above two bins, "good definition" and "not a definition". After the sort each right tag has a green check, and a spotted dog and a violin draw on above the bins.',
      'birthday': 'A gift box between two sentences, one with "if" and one with "only if". Two boxes below. After the guess two Euler diagrams draw: birthday inside presents, and presents inside birthday, with a holiday gift in the gold ring of the first.',
      'iff': 'One diagram with the letters a and b. "a only if b" with a inside b; "a if b" with b inside a; "a if and only if b" with one circle, then "a iff b", then a ↔ b under the circle with the note "also written a iff b; it means a → b and b → a". The duck definition is written in the long form above.',
      'confess': 'The duck circle on the left with a duck drawn inside. A goose walks in on the right and three words write beside it, each followed by "yes". The goose then steps into the circle beside the duck.',
      'your-turn': 'The lodge rule along the top, a lodge door under a moose head, and Kermit with a chocolate bar. After the guess an Euler diagram: member inside crazy about chocolate, with Kermit in the gold ring and a dashed "member?" inside the small circle. A red cross marks a wrong pick.',
      'resolve': 'The three friends again. Over the crouching friend "duck (verb): get down", over the one looking up "duck (noun): a bird", and an arrow from the noun tag to the definition in iff form.',
      'teaser': 'A board writes "The culprit is color-blind." A judge behind a bench and two suspect cards, Mr. Black and Miss White.',
    },
    background: [
      'A logical definition is an abbreviation: the defined word can always be replaced by its definition, and the other way round. That is why the iff always holds.',
      '"a only if b" makes b a necessary condition for a. "a if b" makes b a sufficient condition. "a iff b" is necessary and sufficient.',
      'In the opening scene a ball flies overhead: one friend hears the verb and crouches, another hears the noun and looks for a bird.',
      'The opening quote is from a story in which a character claims a word means whatever he chooses. The lesson turns that around: in geometry the meaning is agreed in advance and is exactly the definition.',
    ],
  };
  window.GUIDE_SUMMARY = summary;
  const root = document.getElementById('guide');
  if (root && window.LESSON) window.GUIDE.render(root, window.LESSON, summary);
})();
