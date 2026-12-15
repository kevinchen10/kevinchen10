// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the restaurant's ledger writing on row by row:
// revenue (pink), explicit costs (periwinkle), depreciation, accounting profit, then the two implicit rows (lavender) and
// economic profit landing on −$2,000.
(function () {
  window.LESSON_SUMMARY = {
    key: '<span class="c-white">Economic profit</span> = <span class="c-white">accounting profit</span> − <span class="c-lav">implicit costs</span><br><span class="c-white">Accounting profit</span> = <span class="c-pink">TR</span> − <span class="c-peri">explicit costs</span> − <span class="c-white">depreciation</span>',
    keep: [
      '<span class="c-peri">Explicit costs</span> are paid in money; <span class="c-lav">implicit costs</span> are paid by giving something up.',
      'Economic profit takes off <span class="c-lav">implicit costs</span> too, so it is usually less than accounting profit.',
      'Zero economic profit is a normal profit: no other use would pay more.',
    ],
    hero: {
      viewBox: '0 0 470 310',
      svg: `<g data-a="rev" style="opacity:0"><text x="30" y="44" fill="#EE8FC6" font-size="22">Total revenue</text><text x="440" y="44" fill="#EE8FC6" text-anchor="end" font-size="22">$100,000</text></g>
        <g data-a="exp" style="opacity:0"><text x="30" y="80" fill="#8C93F5" font-size="22">Explicit costs</text><text x="440" y="80" fill="#8C93F5" text-anchor="end" font-size="22">$60,000</text></g>
        <g data-a="dep" style="opacity:0"><text x="30" y="116" fill="#FFFFFF" font-size="22">Depreciation</text><text x="440" y="116" fill="#FFFFFF" text-anchor="end" font-size="22">$5,000</text></g>
        <path data-a="ln1" pathLength="1" d="M30 138 H440" stroke="#888888" stroke-width="1.5" fill="none"/>
        <g data-a="acct" style="opacity:0"><text x="30" y="162" fill="#FFFFFF" font-size="22">Accounting profit</text><text x="440" y="162" fill="#FFFFFF" text-anchor="end" font-size="22">$35,000</text></g>
        <g data-a="int" style="opacity:0"><text x="30" y="204" fill="#C08CE8" font-size="22">Interest given up</text><text x="440" y="204" fill="#C08CE8" text-anchor="end" font-size="22">$3,000</text></g>
        <g data-a="chef" style="opacity:0"><text x="30" y="240" fill="#C08CE8" font-size="22">Chef pay given up</text><text x="440" y="240" fill="#C08CE8" text-anchor="end" font-size="22">$34,000</text></g>
        <path data-a="ln2" pathLength="1" d="M30 262 H440" stroke="#888888" stroke-width="1.5" fill="none"/>
        <g data-a="econ" style="opacity:0"><text x="30" y="286" fill="#FFFFFF" font-size="25">Economic profit</text><text x="440" y="286" fill="#FFFFFF" text-anchor="end" font-size="25">−$2,000</text></g>`,
      steps: [['rev', 'fade', 0, 320], ['exp', 'fade', 300, 320], ['dep', 'fade', 600, 320], ['ln1', 'draw', 810, 300], ['acct', 'fade', 930, 320], ['int', 'fade', 1230, 320], ['chef', 'fade', 1530, 320], ['ln2', 'draw', 1740, 300], ['econ', 'fade', 1860, 320]],
      end: 2400,
    },
    parts: [
      { title: 'What college costs', beat: 'crossroads', still: 'hook-guess' },
      { title: 'Accounting profit', beat: 'cafe', still: 'acct-name' },
      { title: 'Implicit costs', beat: 'opp-cost', still: 'sort-guess' },
      { title: 'Economic profit', beat: 'econ-guess', still: 'loss-means' },
      { title: 'Normal profit', beat: 'case2-guess', still: 'signals' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'College, answered', beat: 'resolve', still: 'resolve-why' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'What a year of college costs', opts: { bills: '$19,500: the three bills', all: '$54,500: bills plus pay given up', pay: '$35,000: the pay given up' }, right: 'all', see: 'resolve' },
      { beat: 'acct-guess', q: 'The accountant\'s profit', opts: { a35: '$35,000', a40: '$40,000', a45: '$45,000' }, right: 'a35' },
      { beat: 'econ-guess', q: 'Economic profit with a chef pay of $34,000', opts: { m2k: '−$2,000', p1k: '$1,000', p35k: '$35,000' }, right: 'm2k' },
      { beat: 'case2-guess', q: 'Economic profit with a chef pay of $30,000', opts: { p2: '$2,000', m2: '−$2,000', p6: '$6,000' }, right: 'p2' },
      { beat: 'normal-guess', q: 'Keep the restaurant open at zero economic profit?', opts: { stay: 'Keep it open: nothing pays more', close: 'Close it: it earns no profit', depends: 'Only if its accounting profit is $0' }, right: 'stay' },
      { beat: 'your-turn', q: 'Your turn: the T-shirt seller\'s two profits', opts: { c: 'Accounting $500, economic $484', e: 'Accounting $500, economic $500', a: 'Accounting $1,000, economic $500', d: 'Accounting $484, economic $500' }, right: 'c', see: 'your-turn-why' },
    ],
  };
})();
