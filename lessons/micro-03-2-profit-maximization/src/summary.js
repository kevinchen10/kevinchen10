// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the farm's graph from the end of the lesson:
// 50 px to a bushel, 8 px to a dollar, the gold MC swoosh, the pink MR = P line at $18, and E where they cross, over 5 bushels.
(function () {
  const O = [50, 270], mc = 'M55 158 C85 250 115 235 150 222 L400 62', E = [300, 126];
  window.LESSON_SUMMARY = {
    key: `<span class="c-pink">MR</span> = <span class="c-gold">MC</span><br><span style="font-size:.72em">Profit = <span class="c-pink">TR</span> − <span class="c-teal">TC</span></span>`,
    keep: [
      'Profit = <span class="c-pink">TR</span> − <span class="c-teal">TC</span>, and total revenue is price × quantity.',
      'Make one more unit while its <span class="c-pink">MR</span> is above its <span class="c-gold">MC</span>; stop where <span class="c-pink">MR</span> = <span class="c-gold">MC</span>.',
      'In the long run, stay in business only if the best output earns at least a normal profit.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="axes" pathLength="1" d="M${O[0]} 20 V${O[1]} H460" stroke="#888888" stroke-width="2" fill="none"/>
        <path data-a="mc" pathLength="1" d="${mc}" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="mcL" x="404" y="58" fill="#F0AC5F">MC</text>
        <path data-a="mr" pathLength="1" d="M${O[0]} ${E[1]} H450" stroke="#EE8FC6" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="mrL" x="446" y="116" text-anchor="end" fill="#EE8FC6">MR = P = $18</text>
        <path data-a="drop" pathLength="1" d="M${E[0]} ${E[1]} V${O[1]}" stroke="#888888" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
        <circle data-a="pt" cx="${E[0]}" cy="${E[1]}" r="6" fill="#FFFFFF"/>
        <text data-a="eL" x="${E[0] - 12}" y="${E[1] + 22}" text-anchor="end" fill="#FFFFFF">E</text>
        <text data-a="qL" x="${E[0]}" y="290" text-anchor="middle" fill="#888888">5 bushels</text>`,
      steps: [['axes', 'draw', 0, 600], ['mc', 'draw', 500, 900], ['mcL', 'fade', 1300, 300], ['mr', 'draw', 1500, 600], ['mrL', 'fade', 2000, 300],
        ['pt', 'pop', 2000, 300], ['eL', 'fade', 2200, 300], ['drop', 'draw', 2300, 400], ['qL', 'fade', 2600, 300]],
      end: 2950,
    },
    parts: [
      { title: 'The farm’s profit', beat: 'farm', still: 'profit-col' },
      { title: 'Thinking one more', beat: 'need-shortcut', still: 'mr' },
      { title: 'Marginal cost', beat: 'mc-guess', still: 'mc-arrows' },
      { title: 'The optimal output rule', beat: 'sixth-guess', still: 'no-exact' },
      { title: 'MR = MC on a graph', beat: 'mid-guess', still: 'mr-mc-explore' },
      { title: 'Stay in business?', beat: 'either-or' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'The farm’s rule', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'When should the farm stop growing?', opts: { all: 'Grow as many as it can sell', even: 'Stop once revenue covers cost', margin: 'Stop when one more costs over $18' }, right: 'margin', see: 'resolve' },
      { beat: 'max-guess', q: 'The farm’s best output', opts: { q2: '2 bushels', q5: '5 bushels', q7: '7 bushels' }, right: 'q5' },
      { beat: 'mc-guess', q: 'Cost of the 5th bushel', opts: { m16: '$16', m72: '$72', m18: '$18' }, right: 'm16' },
      { beat: 'sixth-guess', q: 'What the 6th bushel does to profit', opts: { down2: 'Profit falls by $2', up18: 'Profit rises by $18', up2: 'Profit rises by $2' }, right: 'down2' },
      { beat: 'mid-guess', q: 'Where the 6th bushel’s cost is plotted', opts: { half: 'Halfway, at 5½ bushels', at6: 'At 6 bushels', at5: 'At 5 bushels' }, right: 'half' },
      { beat: 'your-turn', q: 'Your turn: best output at $15', opts: { q2: '2 units', q3: '3 units', q4: '4 units', q5: '5 units' }, right: 'q3', see: 'your-turn-why' },
    ],
  };
})();
