// What a learner does in "The Protractor Postulate", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const readText = (h) => h.screenText();
// drag the protractor band from the top of the ring to a new heading (radius 3.6, between the spokes and the rim)
const turnTo = async (h, from, to, label, seen) => {
  await h.drag(from, to);
  await h.page.waitForTimeout(300);
  const t = (await readText(h)).replace(/\s+/g, '');
  for (const s of seen) if (!t.includes(s)) h.problem(`${label}: the screen lacks "${s}"`);
};

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    'how-high': {
      right: async (h) => h.tapWorld([-7.8, (await h.page.viewportSize()).width < 700 ? -6.5 : -4.2]),
      wrong: async (h) => h.tapWorld([-2, (await h.page.viewportSize()).width < 700 ? -6.5 : -4.2]),
    },
    aob: pick('d110', 'd160'),
    turn: {
      right: async (h) => {
        const count = async () => ((await readText(h)).match(/places (\d) of 3/) || [])[1];
        if ((await count()) !== '0') h.problem('turn: the counter does not start at 0');
        await turnTo(h, [0, 3.6], [-0.625, 3.545], 'first turn', ['150', '40']);
        if ((await count()) !== '1') h.problem('turn: counter after the first turn is ' + (await count()));
        if (!(await h.locked())) h.problem('turn: Continue opened after one turn');
        await turnTo(h, [0, 3.6], [1.231, 3.383], 'second turn', ['170', '60']);
        if ((await count()) !== '2') h.problem('turn: counter after the second turn is ' + (await count()));
        if (!(await h.locked())) h.problem('turn: Continue opened after two turns');
        await turnTo(h, [0, 3.6], [-1.521, 3.263], 'third turn', ['145', '35']);
        if ((await count()) !== '3') h.problem('turn: counter after the third turn is ' + (await count()));
        if (await h.locked()) h.problem('turn: Continue still locked after three turns');
      },
    },
    longer: pick('Y', 'X'),
    'your-turn': pick('m30', 'm5'),
  },
};
