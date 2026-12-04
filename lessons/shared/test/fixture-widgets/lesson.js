// One beat per widget: the browser tests jump to a beat with player.goTo(i) and drive the widget with real input.
// Handles are left on window.__t for the tests to inspect.
(function () {
  const { Text, Create, FadeIn } = E;
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });

  beat('opts', async (ctx) => {
    ctx.say('Which one is certain?', 'Tap one.');
    const w = W.options(ctx.scene, [{ id: 'a', text: 'The meatballs are good.' }, { id: 'b', text: 'A person is in the kitchen.' }, { id: 'c', text: 'His wife made them.' }], { markWrong: false });
    window.__t = { w };
    await ctx.play(w.show());
    await ctx.ask(w, { default: 'a' });
    ctx.say('Revealed.', 'Revealed.');
    await ctx.play(w.reveal('a'));
  });
  beat('opts-wrong', async (ctx) => {
    ctx.say('Which one?', 'Tap one.');
    const w = W.options(ctx.scene, [{ id: 'x', text: 'Yes, it makes sense to me.' }, { id: 'y', text: 'No, it contradicts what we believed.' }], { markWrong: true, place: 'top' });
    window.__t = { w };
    await ctx.play(w.show());
    await ctx.ask(w, { default: 'x' });
    await ctx.play(w.reveal('y'));
  });
  beat('sort', async (ctx) => {
    ctx.say('Sort the cards.', 'Place each card.');
    const w = W.sorter(ctx.scene, [
      { id: 'c1', text: 'Muggs was an Airedale.', tag: 'an Airedale' },
      { id: 'c2', text: 'The dog bit at least forty people.', tag: 'bit forty people' },
      { id: 'c3', text: 'Muggs was eleven when he died.', tag: 'eleven' },
      { id: 'c4', text: 'The Major missed the dog badly.', tag: 'the Major' },
    ], [{ id: 'true', text: 'true' }, { id: 'false', text: 'false' }, { id: 'unsure', text: 'not certain' }], { markWrong: true });
    window.__t = { w };
    await ctx.play(w.show());
    ctx.frameNow([0, 0, 10, 6], { insets: w.inset() });
    await ctx.ask(w, { default: { c1: 'true', c2: 'true', c3: 'false', c4: 'unsure' } });
    await ctx.play(w.reveal({ c1: 'true', c2: 'true', c3: 'false', c4: 'unsure' }));
  });
  beat('sort-euler', async (ctx) => {
    ctx.say('Where does each person live?', 'Place each card.');
    ctx.frameNow([-6, -5, 6, 5], { insets: { bottom: 100 } });
    const eu = LG.euler(ctx.scene, { circles: [{ id: 'us', label: 'United States', color: '#f0ac5f' }, { id: 'oz', label: 'the Ozarks', color: '#5cd0b3' }], layout: 'nested', R: 3.4 });
    await ctx.play(eu.show());
    const w = W.sorter(ctx.scene, [
      { id: 'p1', text: 'lives in the Ozarks', tag: 'Ozarks' }, { id: 'p2', text: 'lives in Ohio', tag: 'Ohio' }, { id: 'p3', text: 'lives in Canada', tag: 'Canada' },
    ], eu.regions());
    window.__t = { w, eu };
    await ctx.play(w.show());
    await ctx.ask(w, { default: { p1: 'oz', p2: 'us', p3: 'out' } });
    await ctx.play(w.reveal({ p1: 'oz', p2: 'us', p3: 'out' }));
  });
  beat('connect', async (ctx) => {
    ctx.say('Join the points.', 'Tap two points.');
    ctx.frameNow([0, 0, 10, 6]);
    const w = W.connect(ctx.scene, [
      { id: 'A', p: [1, 1], label: 'A' }, { id: 'B', p: [5, 5], label: 'B' }, { id: 'C', p: [9, 1.5], label: 'C' }, { id: 'D', p: [2, 5], label: 'D' },
    ], { allow: (a, b) => (a === 'A' && b === 'D' ? "That's a side." : true), need: 4 });
    window.__t = { w };
    w.on(() => ctx.poke());
    await ctx.explore({ done: () => w.count() >= 4 });
  });
  beat('connect-line', async (ctx) => {
    ctx.say('Lines.', 'Tap two points.');
    ctx.frameNow([0, 0, 10, 6]);
    const w = W.connect(ctx.scene, [{ id: 'P', p: [2, 2], label: 'P' }, { id: 'Q', p: [6, 3], label: 'Q' }, { id: 'R', p: [4, 5], label: 'R' }], { draw: 'line', clip: [0, 0, 10, 6] });
    window.__t = { w };
    await ctx.ask(w, { default: [['P', 'Q'], ['P', 'R'], ['Q', 'R']] });
  });
  beat('proof', async (ctx) => {
    ctx.say('A proof.', 'Read the proof.');
    const p = W.proof(ctx.scene, [
      { id: 'r1', s: '2x + 3 = 11', r: 'Given' },
      { id: 'r2', s: '2x = 8', r: 'Subtraction property of equality' },
      { id: 'r3', s: 'x = 4', r: 'Division property of equality' },
    ]);
    window.__t = { p };
    ctx.frameNow([0, 0, 10, 6], { insets: p.inset() });
    p.blank('r3', 'r');
    await ctx.play(p.show());
  });
  beat('nl-marker', async (ctx) => {
    ctx.say('Where is it?', 'Slide the marker.');
    ctx.frameNow([-1, -3, 11, 3]);
    const nl = NL.line(ctx.scene, { span: [0, 10], at: 0, unit: 1 });
    await ctx.play(nl.show());
    const m = nl.marker({ range: [0, 10], snap: 1 });
    window.__t = { nl, m };
    await ctx.ask(m, { default: 3 });
    await ctx.play(m.reveal(7, { tol: 0, markWrong: true }));
  });
  beat('nl-ruler', async (ctx) => {
    ctx.say('Slide the ruler.', 'Drag the ruler.');
    ctx.frameNow([-2, -3, 12, 3]);
    const nl = NL.line(ctx.scene, { look: 'ruler', span: [0, 8], at: 1, unit: 1, ticks: { every: 1, label: 1, minor: 0.5 } });
    await ctx.play(nl.show());
    const A = nl.point('A', { x: 3.5 }, { coord: true });
    const B = nl.point('B', { c: 6 }, { coord: true });
    await ctx.play(A.show(), B.show());
    const r = nl.ruler({ snap: 1, bounds: [-1, 3], onRelease: (st) => { window.__rel = (window.__rel || []).concat(st.at); } });
    window.__t = { nl, A, B, r };
    r.on(() => ctx.poke());
    await ctx.explore({ done: () => nl.state().at !== 1 });
  });
  beat('ifthen', async (ctx) => {
    ctx.say('A sentence.', 'Tap a part.');
    const it = LG.ifThen(ctx.scene, { a: 'you live in the Ozarks', b: 'you live in the United States', notA: 'you do *not* live in the Ozarks', notB: 'you do *not* live in the United States', colors: { a: '#5cd0b3', b: '#f0ac5f' } }, { at: [ctx.size.w / 2, 70] });
    window.__t = { it };
    await ctx.play(it.show());
    const w = it.askPart({ markWrong: true });
    window.__t.w = w;
    await ctx.ask(w, { default: 'a' });
    await ctx.play(w.reveal('b'));
  });
  beat('chain', async (ctx) => {
    ctx.say('A chain.', 'Order the chain.');
    const ch = LG.chain(ctx.scene, [
      { id: 'n1', text: 'The bed is too soft.', color: '#5cd0b3' }, { id: 'n2', text: 'The flowers are asleep.', color: '#f0ac5f' }, { id: 'n3', text: "They don't talk.", color: '#ee8fc6' },
    ], { layout: 'column' });
    window.__t = { ch };
    await ctx.play(ch.show());
    await ctx.wait(0.1);
  });
  beat('order', async (ctx) => {
    ctx.say('Put them in order.', 'Tap in order.');
    const ch = LG.chain(ctx.scene, [
      { id: 'n1', text: 'The bed is too soft.', color: '#5cd0b3' }, { id: 'n2', text: 'The flowers are asleep.', color: '#f0ac5f' }, { id: 'n3', text: "They don't talk.", color: '#ee8fc6' },
    ], { layout: 'row' });
    const w = ch.order({ scramble: ['n3', 'n1', 'n2'] });
    window.__t = { ch, w };
    await ctx.play(w.show());
    await ctx.ask(w, { default: ['n1', 'n2', 'n3'] });
    await ctx.play(w.reveal(['n1', 'n2', 'n3']));
  });
  beat('euler-choice', async (ctx) => {
    ctx.say('Where is the dot?', 'Tap the diagram.');
    ctx.frameNow([-6, -5, 6, 5]);
    const eu = LG.euler(ctx.scene, { circles: [{ id: 'c', label: 'C', color: '#f0ac5f' }, { id: 'b', label: 'B', color: '#5cd0b3' }, { id: 'a', label: 'A', color: '#ee8fc6' }], layout: 'nested3', R: 3.4 });
    await ctx.play(eu.show());
    const w = eu.regionChoice({ markWrong: true });
    window.__t = { eu, w };
    await ctx.ask(w, { default: 'a' });
    await ctx.play(w.reveal(['b']));
  });
  beat('truth', async (ctx) => {
    ctx.say('Lamps.', 'Watch.');
    ctx.frameNow([0, 0, 10, 6]);
    const t = LG.truth(ctx.scene, [3, 3], true);
    ctx.scene.add(t);
    const lab = Text('If it snows, it is cold.', { at: [5, 5], size: 20 });
    ctx.scene.add(lab);
    window.__t = { t, lab };
    await ctx.play(LG.highlight(lab, 'it is cold'));
  });
  beat('nl-bars', async (ctx) => {
    ctx.say('Bars.', 'Watch.');
    ctx.frameNow([-1, -3, 11, 4]);
    const nl = NL.line(ctx.scene, { span: [0, 10], at: 0, unit: 1, ticks: { every: 1, label: 2 } });
    await ctx.play(nl.show());
    const P = nl.point('P', { c: 2 }), Q = nl.point('Q', { c: 6 }, { nameSide: 'below', coord: true });
    await ctx.play(P.show(), Q.show());
    const bar = nl.bar(P, Q, { color: '#5cd0b3', label: (a, b) => `PQ = ${NL.fmt(b - a)}` });
    const brace = nl.brace(P, Q, { label: (a, b) => `${NL.fmt(b - a)}` });
    window.__t = { nl, P, Q, bar, brace };
    await ctx.play(bar.grow());
    await ctx.play(brace.show());
  });
  beat('opts-long', async (ctx) => {
    ctx.say('Which one?', 'Tap one.');
    const w = W.options(ctx.scene, [
      { id: 'a', text: 'If you go to the airport, you see the cabs lined up.' },
      { id: 'b', text: 'The cabs are lined up only when planes have landed.' },
      { id: 'c', text: 'Every cab driver waits at the airport all day long.' },
    ], { markWrong: true, layout: 'column' });
    window.__t = { w };
    await ctx.play(w.show());
    await ctx.ask(w, { default: 'a' });
    await ctx.play(w.reveal('b'));
  });
  beat('chain-long', async (ctx) => {
    ctx.say('A long chain.', 'Watch.');
    const ch = LG.chain(ctx.scene, [
      { id: 'n1', text: 'If you go to the airport, you see the cabs lined up.', color: '#5cd0b3' },
      { id: 'n2', text: 'If you see the cabs lined up, you know a plane has landed.', color: '#f0ac5f' },
      { id: 'n3', text: 'If a plane has landed, passengers are waiting for a ride.', color: '#ee8fc6' },
    ]);
    window.__t = { ch };
    await ctx.play(ch.show());
    await ctx.wait(0.1);
  });
  beat('order-long', async (ctx) => {
    ctx.say('Put them in order.', 'Tap in order.');
    const ch = LG.chain(ctx.scene, [
      { id: 'n1', text: 'If you go to the airport, you see the cabs lined up.', color: '#5cd0b3' },
      { id: 'n2', text: 'If you see the cabs lined up, you know a plane has landed.', color: '#f0ac5f' },
      { id: 'n3', text: 'If a plane has landed, passengers are waiting.', color: '#ee8fc6' },
    ], { layout: 'row' });
    const w = ch.order({ scramble: ['n3', 'n1', 'n2'] });
    window.__t = { ch, w };
    await ctx.play(w.show());
    await ctx.ask(w, { default: ['n1', 'n2', 'n3'] });
    await ctx.play(w.reveal(['n1', 'n2', 'n3']));
  });
  beat('sort-tex', async (ctx) => {
    ctx.say('Sort the pairs.', 'Place each card.');
    const w = W.sorter(ctx.scene, [
      { id: 't1', text: 'a \\to b,\\ b \\to c', tex: true },
      { id: 't2', text: 'a \\to c', tex: true },
    ], [{ id: 'yes', text: 'yes' }, { id: 'no', text: 'no' }], { markWrong: true });
    window.__t = { w };
    await ctx.play(w.show());
    ctx.frameNow([0, 0, 10, 6], { insets: w.inset() });
    await ctx.ask(w, { default: { t1: 'yes', t2: 'no' } });
    await ctx.play(w.reveal({ t1: 'yes', t2: 'yes' }));
  });
  beat('sort-same', async (ctx) => {
    ctx.say('Same circle.', 'Watch.');
    ctx.frameNow([-6, -5, 6, 5], { insets: { bottom: 100 } });
    const eu = LG.euler(ctx.scene, { circles: [{ id: 'first', label: 'first', color: '#f0ac5f' }, { id: 'second', label: 'second', color: '#5cd0b3' }], layout: 'same', R: 3.4 });
    await ctx.play(eu.show());
    const w = eu.regionChoice({ markWrong: true });
    window.__t = { eu, w };
    await ctx.ask(w, { default: 'first' });
    await ctx.play(w.reveal(['first']));
  });
  beat('ifthen-phone', async (ctx) => {
    ctx.say('A sentence.', 'Tap a part.');
    const it = LG.ifThen(ctx.scene, { a: 'you go to the airport', b: 'you see the cabs lined up', notA: 'you do *not* go to the airport', notB: 'you do *not* see the cabs lined up', colors: { a: '#5cd0b3', b: '#f0ac5f' } }, { at: [ctx.size.w / 2, 90] });
    window.__t = { it };
    await ctx.play(it.show());
    const w = it.askPart({ markWrong: true });
    window.__t.w = w;
    await ctx.ask(w, { default: 'a' });
    await ctx.play(w.reveal('b'));
  });
  beat('chain-collapse', async (ctx) => {
    ctx.say('Collapse.', 'Watch.');
    const ch = LG.chain(ctx.scene, [
      { id: 'n1', text: 'The bed is too soft.', color: '#5cd0b3' }, { id: 'n2', text: 'The flowers are asleep.', color: '#f0ac5f' },
      { id: 'n3', text: "They don't talk.", color: '#ee8fc6' }, { id: 'n4', text: 'The garden is quiet.', color: '#5cd0b3' },
    ], { layout: 'column' });
    window.__t = { ch };
    await ctx.play(ch.show());
    window.__before = ctx.scene.mobs.filter((m) => m.style.stroke === '#aaaaaa').length;
    await ctx.play(ch.collapse('n2', 'n3', '[1|The flowers sleep], so [2|they do not talk]'));
  });
  beat('order-fit', async (ctx) => {
    ctx.say('Put them in order.', 'Tap in order.');
    const ch = LG.chain(ctx.scene, [
      { id: 'n1', text: 'If you go to the airport, you see the cabs lined up.', color: '#5cd0b3' },
      { id: 'n2', text: 'If you see the cabs lined up, you know a plane has landed.', color: '#f0ac5f' },
      { id: 'n3', text: 'If a plane has landed, passengers are waiting for a ride.', color: '#ee8fc6' },
      { id: 'n4', text: 'If passengers are waiting, the cabs are in demand today.', color: '#5cd0b3' },
      { id: 'n5', text: 'If the cabs are in demand, the drivers earn more money.', color: '#f0ac5f' },
      { id: 'n6', text: 'If the drivers earn more, they are happy to be at work.', color: '#ee8fc6' },
    ]);
    const w = ch.order({ scramble: ['n4', 'n1', 'n6', 'n3', 'n5', 'n2'] });
    window.__t = { ch, w };
    await ctx.play(w.show());
    await ctx.ask(w, { default: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'] });
  });
  beat('ifthen-drop', async (ctx) => {
    ctx.say('A sentence.', 'Watch.');
    const it = LG.ifThen(ctx.scene, { a: 'you live in the Ozarks', b: 'you live in the United States', notA: 'you do *not* live in the Ozarks', notB: 'you do *not* live in the United States' }, { at: [ctx.size.w / 2, 70] });
    window.__t = { it };
    await ctx.play(it.show());
    await ctx.play(it.toSymbols());
    await ctx.play(it.contrapositive());
    await ctx.play(it.toWords());
  });
  beat('nl-reversed', async (ctx) => {
    ctx.say('Reversed.', 'Watch.');
    ctx.frameNow([-1, -3, 11, 3]);
    const nl = NL.line(ctx.scene, { span: [0, 10], at: 10, unit: 1, dir: -1 });
    window.__t = { nl };
    await ctx.play(nl.show());
  });
  window.LESSON = { title: 'Widgets Fixture', beats };
})();
