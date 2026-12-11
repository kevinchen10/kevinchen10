// What a learner does in "The Geometries of Lobachevsky and Riemann", for lessons/shared/check.mjs: the taps on each guess beat
// and the drags of the white dot C on the sphere. The dot is dragged onto invisible markers the lesson places on C's line
// (data-spot), so the same action works at every stage size.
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

// the world box of the picture on stage: the house on posts, the quadrilateral, the three small cases, the midsegment figure,
// the sphere, the triangle BRI and the mountain tops; nothing on the quote, the cards of `contradict` and the takeaway list
const POSTS = [[-3, -2.3], [3, 3.6]];
const QUAD = [[-4, -2.3], [4, 2.6]];
const CASES = [[-4.7, -2.2], [4.7, 1.7]];
const MID = [[-4.2, -2.5], [3.6, 3.4]];
const SPHERE = [[-3.4, -3.4], [3.4, 3.4]];
const BRI = [[-3.8, -2.7], [3.8, 2.0]];
const PEAKS = [[-4.8, -2.4], [4.8, 2.6]];
const BY = { quote: null, contradict: null, 'contradict-more': null, takeaway: null, teaser: PEAKS, posts: POSTS, 'posts-q': POSTS, 'posts-resolve': POSTS,
  'three-cases': CASES, plan: CASES, 'which-q': CASES, riemann2: CASES, riemann3: CASES, 'your-turn': BRI, 'your-turn-why': BRI };
for (const id of ['th2-q', 'th2-idea', 'th2-build', 'th2-ends', 'th2-cong', 'th2-sacch', 'th2-bc', 'th2-fh', 'th2-sum', 'th2-de', 'th2-chain', 'th2-done']) BY[id] = MID;
for (const id of ['riemann', 'riemann-ext', 'sphere-model', 'sphere-sacch', 'table']) BY[id] = SPHERE;

export default {
  figure: (id) => (id in BY ? BY[id] : QUAD),
  act: {
    'posts-q': pick('depends', 'never'),
    'which-q': pick('obtuse', 'acute'),
    'th1-q': pick('longer', 'equal'),
    'th2-q': pick('less', 'half'),
    'sphere-sacch': { right: drags('sphere-sacch', 'C', ['low', 'high']) },
    'your-turn': pick('less', 'eq'),
  },
};
