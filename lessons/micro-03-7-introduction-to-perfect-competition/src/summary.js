// The lesson's summary content (lessons/shared/src/summary.js draws it). The hero is the farm's graph: 50 px to a bushel, 10 px to a
// dollar, the gold MC swoosh, the teal ATC, the pink price line at $18 with E where it meets MC, then the line slides down to C at $14.
(function () {
  window.LESSON_SUMMARY = {
    key: `<span class="c-pink">P</span> = <span class="c-pink">MR</span> = <span class="c-gold">MC</span><br><span style="font-size:.72em">Profit per unit = <span class="c-pink">P</span> − <span class="c-teal">ATC</span></span>`,
    keep: [
      'Many small sellers of identical goods, free to enter and exit, are price takers: demand is flat at the market price, so <span class="c-pink">P</span> = <span class="c-pink">MR</span>.',
      'It produces where <span class="c-pink">P</span> = <span class="c-gold">MC</span>, as <span class="c-gold">MC</span> rises through the price.',
      'It profits when <span class="c-pink">P</span> &gt; <span class="c-teal">ATC</span>; profit runs out at the bottom of <span class="c-teal">ATC</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="axes" pathLength="1" d="M50 20 V270 H455" stroke="#888888" stroke-width="2" fill="none"/>
        <path data-a="mc" pathLength="1" d="M75 110 C95 200 105 212 125 210 C145 208 160 196 175 190 L375 30" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="mcL" x="380" y="34" fill="#F0AC5F">MC</text>
        <path data-a="atc" pathLength="1" d="M115 30 C130 70 140 85 150 90 S190 120 200 123 S235 131 250 130 S285 127 300 126 S340 119 350 117 L405 103" stroke="#5CD0B3" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="atcL" x="408" y="106" fill="#5CD0B3">ATC</text>
        <g data-a="slide" data-from="0 0" data-to="0 40"><path data-a="price" pathLength="1" d="M50 90 H450" stroke="#EE8FC6" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text x="446" y="80" text-anchor="end" fill="#EE8FC6">P</text></g>
        <circle data-a="pt" cx="300" cy="90" r="6" fill="#FFFFFF"/>
        <text data-a="eL" x="288" y="76" text-anchor="end" fill="#FFFFFF">E</text>
        <circle data-a="cpt" cx="250" cy="130" r="6" fill="#FFFFFF"/>
        <text data-a="cL" x="250" y="152" text-anchor="middle" fill="#FFFFFF">C</text>`,
      steps: [['axes', 'draw', 0, 600], ['mc', 'draw', 500, 900], ['mcL', 'fade', 1300, 300], ['atc', 'draw', 900, 900], ['atcL', 'fade', 1700, 300],
        ['price', 'draw', 1500, 500], ['pt', 'pop', 2000, 300], ['eL', 'fade', 2100, 300], ['slide', 'move', 2300, 600], ['cpt', 'pop', 2900, 250], ['cL', 'fade', 2950, 250]],
      end: 3000,
    },
    parts: [
      { title: 'Many farms, one price', beat: 'farms', still: 'market-s' },
      { title: 'A flat demand line', beat: 'ask-19', still: 'three-names' },
      { title: 'P = MC', beat: 'cost-table', still: 'rises-through' },
      { title: 'Profit per bushel', beat: 'two-steps', still: 'per-unit' },
      { title: 'Where profit runs out', beat: 'price-drag', still: 'resolve' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-even' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'How low can the price fall before profit is gone?', opts: { p16: '$16 a bushel', p14: '$14 a bushel', p10: '$10 a bushel' }, right: 'p14', see: 'resolve' },
      { beat: 'ask-19', q: 'A farm asks $19 when the market price is $18', opts: { none: 'It sells no bushels at all', fewer: 'It sells a few bushels fewer', same: 'It sells just as many' }, right: 'none' },
      { beat: 'profit-guess', q: 'Profit on each bushel at $18', opts: { p4: '$4.00 a bushel', p360: '$3.60 a bushel', p18: '$18.00 a bushel' }, right: 'p360' },
    ],
  };
})();
