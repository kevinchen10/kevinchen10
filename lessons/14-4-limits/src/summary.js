// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's row of mirror images:
// white rectangles, each half as tall as the one before (1, ½, ¼, ⅛, …), whose heights drop as white dots onto a number
// line, crowding toward the dashed limit mark at 0; under the line the teal gaps from 0 shrink row by row, and no dot ever
// reaches 0. "0" and "gap" fly into the statement.
(function () {
  const base = 140, X0 = 24, W1 = 72, H1 = 108, SPAN = 216; // the row: rectangle k is W1/2^(k-1) wide, H1/2^(k-1) tall
  const LY = 232, Z = 50, ONE = 430; // the number line: value 0 at x = 50, value 1 at x = 430
  const f = (v) => +v.toFixed(2);
  const rect = (k) => {
    const d = 2 ** (k - 1), w = W1 / d, h = H1 / d, x = X0 + SPAN * (1 - 1 / d);
    return { w, h, x, cx: x + w / 2, top: base - h, d: `M${f(x)} ${base} H${f(x + w)} V${f(base - h)} H${f(x)} Z` };
  };
  const R = Array.from({ length: 9 }, (_, i) => rect(i + 1));
  const at = (k) => f(Z + (ONE - Z) / 2 ** (k - 1)); // where term k sits on the line
  const grid = [];
  for (let x = 10; x <= 460; x += 20) grid.push(`M${x} 6 V294`);
  for (let y = 12; y <= 292; y += 20) grid.push(`M10 ${y} H460`);
  const rectPath = (name, k, width) => `<path data-a="${name}" pathLength="1" d="${R[k - 1].d}" stroke="#FFFFFF" stroke-width="${width}" stroke-linejoin="miter" fill="none"/>`;
  // dots 1 to 4 appear on the tops of their rectangles and drop: each is drawn where it lands (its resting place once the
  // intro is over) and moves from its rectangle; the outer group keeps it hidden until then
  const drop = (k) => `<g data-a="dIn"><g data-a="d${k}" data-from="${f(R[k - 1].cx - at(k))} ${f(R[k - 1].top - LY)}" data-to="0 0"><circle cx="${at(k)}" cy="${LY}" r="5" fill="#FFFFFF"/></g></g>`;
  const gapBar = (k) => `<path data-a="g${k}" pathLength="1" d="M${Z} ${LY + 15 + 9 * (k - 1)} H${at(k)}" stroke="#5CD0B3" stroke-width="4" fill="none"/>`;
  // “lim” with “n→∞” under it, as the lesson writes it
  const LIM = '<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1;margin-right:.12em"><span>lim</span><span style="font-size:.5em;margin-top:.15em"><i>n</i>→∞</span></span>';
  const lab = (t, x) => `<text x="${x}" y="160" text-anchor="middle" fill="#FFFFFF" font-size="14">${t}</text>`;
  window.LESSON_SUMMARY = {
    key: `${LIM} <span class="s-frac"><span>1</span><span>2<sup><i>n</i>−1</sup></span></span> = <span data-fly="lim"><span class="c-white">0</span></span><span class="c-gray">:</span> <span style="white-space:nowrap"><span data-fly="gap"><span class="c-teal">gap</span></span> &lt; <span class="c-gray">any target</span></span>`,
    keep: [
      'A <i>sequence</i> is a list of numbers in order, like the mirror heights 1, ½, ¼, ⅛, … Its terms are <i>a</i><sub>1</sub>, <i>a</i><sub>2</sub>, <i>a</i><sub>3</sub>, …, and here the nth term is <i>a<sub>n</sub></i> = 1/2<sup><i>n</i>−1</sup>, so the tenth is 1/2<sup>9</sup> = 1/512.',
      'A number <i>L</i> is the <i>limit</i> when, going far enough along, the <span class="c-teal">gap</span> between <i>L</i> and the terms gets smaller than <span class="c-gray">any target</span> we name. No height is ever 0 (half of a positive number is positive), yet 0 is their limit: a limit need not be reached.',
      'Not every limit is 0, and not every sequence has one: 0.3, 0.33, 0.333, … closes in on ⅓; <span style="white-space:nowrap">(5 − <i>n</i>)/(5<i>n</i>)</span> keeps decreasing yet has limit −0.2; 3, 6, 9, … grows without end and has no limit.',
      'For regular polygons with more and more sides, <i>N</i> = <i>n</i> sin(180°/<i>n</i>) settles down near 3.14 (3.1402 at 60 sides, 3.1416 at 540). Its limit is π.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${rectPath('r1', 1, 2.5)}${rectPath('r2', 2, 2.5)}${rectPath('r3', 3, 2)}${rectPath('r4', 4, 2)}
        ${[5, 6, 7, 8, 9].map((k) => rectPath('rsm', k, 1.2)).join('')}
        <g data-a="hl">${lab('1', R[0].cx)}${lab('½', R[1].cx)}${lab('¼', R[2].cx)}${lab('⅛', R[3].cx + 4)}</g>
        <text data-a="seq" x="362" y="76" text-anchor="middle" fill="#FFFFFF" font-size="19">1, ½, ¼, ⅛, …</text>
        <text data-a="seq2" x="362" y="100" text-anchor="middle" fill="#888888" font-size="13">each half the one before</text>
        <path data-a="axis" pathLength="1" d="M30 ${LY} H452" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <g data-a="ticks" fill="#888888" font-size="13" text-anchor="middle"><path d="M${at(2)} ${LY - 5} V${LY + 5} M${ONE} ${LY - 5} V${LY + 5}" stroke="#FFFFFF" stroke-width="1.5"/><text x="${at(2)}" y="${LY - 13}">½</text><text x="${ONE}" y="${LY - 13}">1</text></g>
        <path data-a="limM" d="M${Z} ${LY - 16} V${LY + 9}" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 3" fill="none"/>
        <text data-a="limL" x="${Z - 12}" y="${LY - 22}" fill="#FFFFFF" font-size="15">limit <tspan data-fly-src="lim">0</tspan></text>
        ${[1, 2, 3, 4].map(drop).join('')}
        ${[5, 6, 7, 8].map((k) => `<circle data-a="dsm" cx="${at(k)}" cy="${LY}" r="${k < 7 ? 4 : 3}" fill="#FFFFFF"/>`).join('')}
        ${[1, 2, 3, 4].map(gapBar).join('')}
        <text data-a="gapL" x="${ONE + 6}" y="${LY + 20}" fill="#5CD0B3" font-size="14"><tspan data-fly-src="gap">gap</tspan></text>
        <text data-a="note" x="452" y="292" text-anchor="end" fill="#888888" font-size="13">no term ever reaches 0</text>`,
      steps: [['grid', 'fade', 0, 400], ['r1', 'draw', 80, 420], ['r2', 'draw', 280, 360], ['r3', 'draw', 440, 300], ['r4', 'draw', 560, 260],
        ['rsm', 'draw', 660, 300], ['hl', 'fade', 700, 350], ['seq', 'fade', 850, 350], ['seq2', 'fade', 1000, 300],
        ['axis', 'draw', 1050, 450], ['ticks', 'fade', 1300, 250], ['limM', 'fade', 1350, 250], ['limL', 'fade', 1400, 300],
        ['dIn', 'fade', 1400, 150], ['d1', 'move', 1500, 550], ['d2', 'move', 1580, 500], ['d3', 'move', 1700, 450], ['d4', 'move', 1810, 420], ['dsm', 'pop', 2150, 300],
        ['g1', 'draw', 2050, 350], ['gapL', 'fade', 2250, 250], ['g2', 'draw', 2180, 300], ['g3', 'draw', 2300, 260], ['g4', 'draw', 2400, 220],
        ['note', 'fade', 2550, 300]],
      end: 2900,
    },
    parts: [
      { title: 'Mirrors inside mirrors', beat: 'mirrors', still: 'halves' },
      { title: 'The tenth and the hundredth', beat: 'tenth-q', still: 'hundredth' },
      { title: 'Sequences and the nth term', beat: 'sequence', still: 'nth' },
      { title: 'Closing in on 0, never reaching it', beat: 'approach', still: 'never-zero' },
      { title: 'What a limit is', beat: 'limit-def' },
      { title: 'Limit 0, limit ⅓, no limit', beat: 'ones', still: 'threes' },
      { title: 'Your turn: decreasing to −0.2', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Polygons close in on π', beat: 'back-to-n', still: 'pi-q' },
    ],
    guesses: [
      { beat: 'hook-q', q: 'If the images went on forever, the heights…', opts: { zero: 'Shrink until one has height 0', approach: 'Get ever closer to 0, never reaching it', stop: 'Stop shrinking at some small height' }, right: 'approach', see: 'resolve' },
      { beat: 'tenth-q', q: 'Height of the tenth rectangle', opts: { t1024: '1/1024', t512: '1/512', t20: '1/20' }, right: 't512' },
      { beat: 'ones', q: 'Limit of 1, ½, ⅓, ¼, …', opts: { l1: '1', none: 'It has no limit', l0: '0' }, right: 'l0' },
      { beat: 'grow', q: 'Does 3, 6, 9, 12, … have a limit?', opts: { none: 'No: the terms grow without end', l3: 'Yes: 3', l30: 'Yes: 30' }, right: 'none' },
      { beat: 'threes', q: 'Limit of 0.3, 0.33, 0.333, …', opts: { l0333: '0.333', third: '1/3', none: 'It has no limit' }, right: 'third' },
      { beat: 'your-turn', q: 'Your turn: limit of (5 − n)/(5n)', opts: { zero: '0', none: 'No limit: the terms keep decreasing', m02: '−0.2' }, right: 'm02', see: 'your-turn-why' },
      { beat: 'n-guess', q: 'Limit of N, to the nearest hundredth', opts: { p313: '3.13', p314: '3.14', p315: '3.15' }, right: 'p314' },
      { beat: 'pi-q', q: 'The Greek letter that names this limit', opts: { rho: 'ρ (rho)', alpha: 'α (alpha)', pi: 'π (pi)' }, right: 'pi' },
    ],
  };
})();
