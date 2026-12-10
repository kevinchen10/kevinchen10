// What a learner does in "The Saccheri Quadrilateral", for lessons/shared/check.mjs: the taps on each guess beat and the drags of
// the white dot C on the explore beat. The dot is dragged onto invisible markers the lesson places on the line of BC (data-spot),
// so the same action works at every stage size.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// drag a handle onto each spot in turn; Continue must stay locked until the last drag
const drags = (beat, handle, spots) => async (h) => {
  for (let k = 0; k < spots.length; k++) {
    await h.dragSel(`[data-handle="${handle}"]`, `[data-spot="${spots[k]}"]`);
    await h.page.waitForTimeout(400);
    if (k < spots.length - 1 && !(await h.locked())) h.problem(`${beat}: Continue opened before the last drag`);
  }
  if (await h.locked()) h.problem(`${beat}: Continue still locked after the drags`);
};

// the world box of the picture on stage: the quadrilateral (taller while BC is long), the book and timeline, the two lines with
// their perpendiculars, and the three small cases; nothing on the quote, the method words and the takeaway list
const QUAD = [[-4, -2.3], [4, 2.6]];
const TALL = [[-4, -2.3], [4, 4.0]];
const BOOK = [[-6, -3.1], [4.1, 2.8]];
const NASIR = [[-4.4, -2.6], [4.4, 2.3]];
const CASES = [[-4.7, -1.8], [4.7, 1.7]];
const BY = {
  quote: null, book: BOOK, goal: BOOK, method: null, takeaway: null, teaser: CASES, three: CASES,
  nasir: NASIR, 'nasir-fig': NASIR, 'your-turn': NASIR, 'your-turn-why': NASIR,
};
for (const id of ['unequal', 'unequal-q', 'explore101', 'thm101', 'why101-need', 'why101-idea', 'why101-step1', 'why101-step2', 'thm102', 'why102']) BY[id] = TALL;

export default {
  figure: (id) => (id in BY ? BY[id] : QUAD),
  act: {
    'hook-q': pick('equal', 'right'),
    idea99: pick('diag', 'par'),
    'sss-q': pick('sss', 'sas'),
    'unequal-q': pick('d', 'c'),
    explore101: { right: drags('explore101', 'C', ['long', 'short']) },
    'why101-idea': pick('e', 'diag'),
    'your-turn': pick('ab', 'cd'),
  },
};
