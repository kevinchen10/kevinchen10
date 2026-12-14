// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the grid of market types: its headers and rules
// draw, then the five cells fill in lesson order (perfect competition, monopoly, not applicable, oligopoly in both middle cells,
// monopolistic competition). The four market types are white: no palette color is spent on them.
(function () {
  const cell = (id, x0, y0, x1, y1, lines, o = {}) => {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, n = lines.length;
    const fill = o.na ? '' : `<rect x="${x0 + 3}" y="${y0 + 3}" width="${x1 - x0 - 6}" height="${y1 - y0 - 6}" fill="#FFFFFF" fill-opacity="0.1" stroke="none"/>`;
    const txt = lines.map((s, i) => `<text x="${cx}" y="${(cy + (i - (n - 1) / 2) * 17 + 5).toFixed(1)}" text-anchor="middle" fill="${o.na ? '#888888' : '#FFFFFF'}" font-size="${o.size || 14}">${s}</text>`).join('');
    return `<g data-a="${id}">${fill}${txt}</g>`;
  };
  window.LESSON_SUMMARY = {
    key: 'sellers (one, a few, many) × products (identical, differentiated)',
    keep: [
      'Two questions sort markets: how many sellers, and are the products identical?',
      'Perfect competition and monopoly are the extremes; oligopoly and monopolistic competition lie between.',
      'A barrier to entry keeps a monopoly alone; concentration ratios and the HHI measure how much a few firms hold.',
    ],
    hero: {
      viewBox: '0 0 470 290',
      svg: `<path data-a="rules" pathLength="1" d="M0 48 H470 M0 128 H470 M0 208 H470 M110 0 V288 M290 0 V288" stroke="#888888" stroke-width="1.6" fill="none"/>
        <g data-a="heads" fill="#FFFFFF" font-size="15" text-anchor="middle"><text x="200" y="30">identical</text><text x="380" y="30">differentiated</text><text x="55" y="93">one</text><text x="55" y="173">a few</text><text x="55" y="253">many</text></g>
        ${cell('pc', 110, 208, 290, 288, ['Perfect', 'competition'])}
        ${cell('mono', 110, 48, 290, 128, ['Monopoly'])}
        ${cell('na', 290, 48, 470, 128, ['not applicable'], { na: true })}
        ${cell('oli', 110, 128, 470, 208, ['Oligopoly'])}
        ${cell('mc', 290, 208, 470, 288, ['Monopolistic', 'competition'], { size: 13 })}`,
      steps: [['rules', 'draw', 0, 700], ['heads', 'fade', 500, 400], ['pc', 'fade', 900, 350], ['mono', 'fade', 1300, 350], ['na', 'fade', 1700, 350], ['oli', 'fade', 2100, 350], ['mc', 'fade', 2500, 350]],
      end: 2900,
    },
    parts: [
      { title: 'Two questions', beat: 'neighbors', still: 'grid' },
      { title: 'Perfect competition', beat: 'thousands', still: 'pc-cell' },
      { title: 'Monopoly', beat: 'diamonds', still: 'legal-barriers' },
      { title: 'Oligopoly', beat: 'few-sellers', still: 'hhi-guess' },
      { title: 'Monopolistic competition', beat: 'food-court', still: 'mc-name' },
      { title: 'Sorting markets', beat: 'sort-sellers', still: 'sort-product' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'Should one farm push its neighbor to grow less?', opts: { stop: 'Yes: push the neighbor to grow less', deal: 'Yes: both agree to grow less', no: 'No: leave the neighbor alone' }, right: 'no', see: 'resolve' },
      { beat: 'wheat-cereal-guess', q: 'Which market is perfectly competitive?', opts: { wheat: 'Wheat farming', cereal: 'Breakfast cereal making', both: 'Both' }, right: 'wheat' },
      { beat: 'na-guess', q: 'One seller, differentiated product', opts: { na: 'Nothing: it can’t happen', mono: 'Monopoly', pc: 'Perfect competition' }, right: 'na' },
      { beat: 'gas-guess', q: 'What keeps a second gas company out?', opts: { scale: 'Its lines cost a fortune to lay', patent: 'It holds a patent on gas', tech: 'It has better technology' }, right: 'scale' },
      { beat: 'town-guess', q: 'Two small grocery stores in a town', opts: { oli: 'An oligopoly', pc: 'Perfect competition', mono: 'A monopoly' }, right: 'oli' },
      { beat: 'cr-guess', q: 'Four-firm concentration ratio for 25, 20, 15, 10', opts: { c70: '70%', c25: '25%', c95: '95%' }, right: 'c70' },
      { beat: 'hhi-guess', q: 'HHI for shares 60, 25, 15', opts: { h4450: '4,450', h100: '100', h3600: '3,600' }, right: 'h4450' },
      { beat: 'food-guess', q: 'Market structure of the only Chinese food stand', opts: { none: 'None of these', mono: 'Monopoly', oli: 'Oligopoly', pc: 'Perfect competition' }, right: 'none' },
      { beat: 'your-turn', q: 'Your turn: many high-fashion designers', opts: { mc: 'Monopolistic competition', mono: 'Monopoly', oli: 'Oligopoly', pc: 'Perfect competition' }, right: 'mc', see: 'your-turn-why' },
    ],
  };
})();
