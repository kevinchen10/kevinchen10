// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the plane's climb from the opening:
// run 15 across (gold), rise 12 up (pink), 20 px to a meter, the plane riding up the path; "rise" and "run" fly into the formula.
(function () {
  const x1 = '<i>x</i><sub>1</sub>', x2 = '<i>x</i><sub>2</sub>', y1 = '<i>y</i><sub>1</sub>', y2 = '<i>y</i><sub>2</sub>';
  const O = [60, 268], A = [360, 268], B = [360, 28], grid = [];
  for (let x = 20; x <= 440; x += 20) grid.push(`M${x} 8 V288`);
  for (let y = 8; y <= 288; y += 20) grid.push(`M20 ${y} H440`);
  window.LESSON_SUMMARY = {
    key: `<span class="c-teal"><i>m</i></span> = <span class="s-frac"><span data-fly="rise"><span class="c-pink">rise</span></span><span data-fly="run"><span class="c-gold">run</span></span></span> = <span class="s-frac"><span class="c-pink">${y2} − ${y1}</span><span class="c-gold">${x2} − ${x1}</span></span>`,
    keep: [
      'Slope is <span class="c-pink">rise</span> over <span class="c-gold">run</span>: how far a line goes up for each 1 it goes across. Any two points of the line give the same slope.',
      'Uphill lines have <span class="c-teal">positive</span> slopes, downhill lines <span class="c-teal">negative</span> ones, horizontal lines <span class="c-teal">0</span>.',
      'A vertical line has no slope: its <span class="c-gold">run</span> is 0, and nothing can be divided by 0.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="run" pathLength="1" d="M${O} L${A}" stroke="#F0AC5F" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="rise" pathLength="1" d="M${A} L${B}" stroke="#EE8FC6" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${A[0] - 14} ${A[1]} V${A[1] - 14} H${A[0]}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="hyp" pathLength="1" d="M${O} L${B}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <circle data-a="pts" cx="${O[0]}" cy="${O[1]}" r="5" fill="#FFFFFF"/><circle data-a="pts" cx="${B[0]}" cy="${B[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="runL" x="210" y="292" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="run">run</tspan> = 15</text>
        <text data-a="riseL" x="374" y="155" fill="#EE8FC6"><tspan data-fly-src="rise">rise</tspan> = 12</text>
        <text data-a="mL" x="176" y="118" text-anchor="middle" fill="#5CD0B3"><tspan font-style="italic">m</tspan> = 12/15 = 0.8</text>
        <g data-a="plane" data-from="${O[0]} ${O[1]}" data-to="${B[0]} ${B[1]}" data-rot="-38.66" data-leave style="opacity:0"><path d="M-22 0 L10 -3 Q20 -3 22 0 Q20 3 10 3 L-22 3 Z M-6 -1 L-14 -14 L-9 -14 L4 -1 Z M-20 0 L-24 -9 L-19 -9 L-14 0 Z" fill="#FFFFFF"/></g>`,
      steps: [['grid', 'fade', 0, 500], ['run', 'draw', 170, 520], ['runL', 'fade', 570, 300], ['rise', 'draw', 650, 460], ['riseL', 'fade', 1000, 300],
        ['sq', 'fade', 1050, 200], ['hyp', 'draw', 1130, 700], ['pts', 'pop', 1130, 300], ['plane', 'move', 1130, 1050], ['mL', 'fade', 1800, 400]],
      end: 2200,
    },
    strip: [
      { svg: '<path d="M6 36 L56 6"/>', value: 'positive', label: 'uphill', beat: 'sign' },
      { svg: '<path d="M6 6 L56 36"/>', value: 'negative', label: 'downhill', beat: 'sign' },
      { svg: '<path d="M4 21 H58"/>', value: '0', label: 'horizontal', beat: 'flat' },
      { svg: '<path d="M31 3 V39"/>', value: 'undefined', label: 'vertical', beat: 'vertical-guess' },
    ],
    parts: [
      { title: 'How steep is the climb?', beat: 'plane' },
      { title: 'Rise over run', beat: 'run-rise' },
      { title: 'Any two points, same slope', beat: 'two-points', still: 'why-same' },
      { title: 'Uphill and downhill', beat: 'ab-guess', still: 'sign' },
      { title: 'The formula', beat: 'p-names', still: 'formula' },
      { title: 'Flat and vertical lines', beat: 'flat', still: 'vertical-guess' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'steep-guess', q: 'The plane’s climb per meter forward', opts: { p08: '0.8 meter', p125: '1.25 meters', p3: '3 meters' }, right: 'p08', see: 'resolve' },
      { beat: 'ab-guess', q: 'Slope of AB', opts: { s34: '3/4', s43: '4/3', s3: '3', sm34: '−3/4' }, right: 's34' },
      { beat: 'cd-guess', q: 'Slope of CD', opts: { m25: '−2/5', p25: '2/5', m52: '−5/2' }, right: 'm25' },
      { beat: 'order', q: 'Swap P₁ and P₂: does m change?', opts: { same: 'No, m stays the same', flip: 'Yes, m changes sign' }, right: 'same' },
      { beat: 'flat', q: 'Slope of a horizontal line', opts: { zero: '0', one: '1', none: 'It has no slope' }, right: 'zero' },
      { beat: 'vertical-guess', q: 'Slope of a vertical line', opts: { undef: 'It doesn’t have one', zero: '0', big: 'A huge number, like 1000' }, right: 'undef' },
      { beat: 'your-turn', q: 'Your turn: slope of ST', opts: { m2: '−2', p2: '2', mhalf: '−1/2' }, right: 'm2', see: 'your-turn-why' },
    ],
  };
})();
