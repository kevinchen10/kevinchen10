// What a learner does in "Introduction to Market Structure", for lessons/shared/check.mjs: a right and a wrong pick on every
// guess beat (the opening question is held and judged at the end) and the two sorts, one tap per dealt card in the deal order.
// The world box (0, 0)-(10, 6) is the picture on stage in every beat that has a sketch or the grid; the two sorts and the
// takeaway are checked with the grid or nothing.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const sort = (right, wrong) => {
  const run = (bins) => async (h) => { for (const b of bins) { { const l = h.page.locator(`[data-bin="${b}"]`).first(); const bb = await l.boundingBox(); await l.click({ position: { x: 8, y: bb.height - 8 } }); } await h.page.waitForTimeout(250); } if (await h.locked()) h.problem('sort: Continue still locked after every card was placed'); };
  return { right: run(right), wrong: run(wrong) };
};
const B = (y0, y1) => [[0, y0], [10, y1]];
const BOX = B(0.2, 5.8), FLD = B(0.2, 5.6);
// the camera region of each beat (the world box the picture fills); null where only a table, a card or the sorter is on stage
const BOXES = { 'wheat-cereal-guess': B(-0.2, 4.7), thousands: FLD, 'price-taker': FLD, 'free-entry': FLD, resolve: FLD, teaser: FLD, diamonds: B(1.2, 5.2), barrier: B(0.1, 3.2),
  'gas-guess': B(0.4, 5.4), 'natural-monopoly': B(-0.1, 5.8), 'legal-barriers': B(0.5, 5.3), 'few-sellers': B(0.9, 5.0), 'market-power': B(0.2, 5.0), 'town-guess': B(0.3, 5.4),
  'count-misleads': B(0.3, 5.6), 'food-court': B(0.2, 5.0), 'food-guess': B(0.2, 5.0), 'your-turn': B(0.1, 4.1), 'cr-guess': B(0.1, 4.5) };
const NONE = ['quote', 'market-share', 'hhi-guess', 'sort-sellers'];
export default {
  figure: (id) => (NONE.includes(id) ? null : BOXES[id] || BOX),
  act: {
    'hook-guess': pick('no', 'stop'),
    'wheat-cereal-guess': pick('wheat', 'both'),
    'na-guess': pick('na', 'mono'),
    'gas-guess': pick('scale', 'patent'),
    'town-guess': pick('oli', 'pc'),
    'cr-guess': pick('c70', 'c95'),
    'hhi-guess': pick('h4450', 'h100'),
    'food-guess': pick('none', 'mono'),
    'sort-sellers': sort(['many', 'one', 'few', 'many', 'few', 'one'], ['many', 'one', 'few', 'many', 'many', 'one']),
    'sort-product': sort(['same', 'same', 'diff', 'diff', 'diff'], ['same', 'same', 'diff', 'same', 'diff']),
    'your-turn': pick('mc', 'mono'),
  },
};
