// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the Midpoint Theorem's figure from the
// stretch beat: segment AC of length 8, its midpoint B with matching tick marks (the given), then the gold parts AB = 4 and
// BC = 4 lifted above it, then the pink whole AC = 8 above them, and 4 = ½ · 8. "AB", "BC" and "AC" fly into the theorem.
(function () {
  const U = 40, Y = 214, x = (c) => 75 + c * U;                 // px per unit, the segment's height, a length's x
  const A = x(0), B = x(4), C = x(8), GOLD = 152, PINK = 96;     // the points, the heights of the gold and pink bars
  const pt = (px, name) => `<circle data-a="pts" cx="${px}" cy="${Y}" r="5.5" fill="#FFFFFF"/>
    <text data-a="names" x="${px}" y="${Y + 30}" text-anchor="middle" font-style="italic" fill="#FFFFFF">${name}</text>`;
  const tick = (p) => `M${p} ${Y - 10} V${Y + 10}`;
  const bar = (a, p, q, y, color) => `<path data-a="${a}" pathLength="1" d="M${p} ${y} H${q}" stroke="${color}" stroke-width="7" fill="none"/>`;
  const tag = (a, p, q, y, color, src, n) => `<text data-a="${a}" x="${(p + q) / 2}" y="${y - 13}" text-anchor="middle" fill="${color}" style="font-size:15px"><tspan data-fly-src="${src}" font-style="italic">${src}</tspan> = ${n}</text>`;
  const gold = (s) => `<span class="c-gold"><i>${s}</i></span>`, pink = (s) => `<span class="c-pink"><i>${s}</i></span>`;
  const bar1 = (s) => `<span style="text-decoration:overline">${s}</span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const half = '<span class="s-frac"><span>1</span><span>2</span></span>';
  window.LESSON_SUMMARY = {
    key: `If <i>B</i> is the midpoint of <span class="c-pink">${bar1('<i>AC</i>')}</span>, then ${nw(`<span data-fly="AB">${gold('AB')}</span> = <span data-fly="BC">${gold('BC')}</span> = ${half}<span data-fly="AC">${pink('AC')}</span>`)}`,
    keep: [
      `A line segment ${bar1('<i>AB</i>')} is its two endpoints and every point between them; the line through <i>A</i> and <i>B</i> runs on forever both ways. With no mark, <span class="c-pink"><i>AB</i></span> is a number: the segment’s length.`,
      `<i>M</i> is the midpoint of ${bar1('<i>AB</i>')} when <i>M</i> is between <i>A</i> and <i>B</i> and ${nw(`${gold('AM')} = ${gold('MB')}`)}. <i>N</i> had ${nw('<i>IN</i> = <i>NA</i>')} but was off segment <i>IA</i>, so it was not the midpoint.`,
      `Midpoint Postulate: every segment has one midpoint, and only one. For ${pink('AY')} from <span class="c-teal">7</span> to <span class="c-teal">15</span> it sits at <span class="c-teal">11</span>, yet <span class="c-peri">infinitely many lines</span> bisect it: every line through that point.`,
      `Midpoint Theorem: each <span class="c-gold">part</span> is half the <span class="c-pink">whole</span>. In your turn, <i>I</i> and <i>S</i> trisect ${pink('LA')} from <span class="c-teal">30</span> to <span class="c-teal">6</span>: ${nw('<span class="c-pink">24</span> ÷ 3 = <span class="c-gold">8</span>')}, so <i>I</i> is at <span class="c-teal">22</span> and <i>S</i> at <span class="c-teal">14</span>.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="seg" pathLength="1" d="M${A} ${Y} H${C}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        ${pt(A, 'A')}${pt(C, 'C')}
        <circle data-a="mid" cx="${B}" cy="${Y}" r="6" fill="#FFFFFF"/>
        <text data-a="midN" x="${B}" y="${Y + 30}" text-anchor="middle" font-style="italic" fill="#FFFFFF">B</text>
        <path data-a="ticks" d="${tick((A + B) / 2)}${tick((B + C) / 2)}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        ${bar('ab', A, B - 1, GOLD, '#F0AC5F')}${bar('bc', B + 1, C, GOLD, '#F0AC5F')}${bar('ac', A, C, PINK, '#EE8FC6')}
        ${tag('abL', A, B, GOLD, '#F0AC5F', 'AB', 4)}${tag('bcL', B, C, GOLD, '#F0AC5F', 'BC', 4)}${tag('acL', A, C, PINK, '#EE8FC6', 'AC', 8)}
        <text data-a="sum" x="${B}" y="286" text-anchor="middle"><tspan fill="#F0AC5F">4</tspan><tspan fill="#FFFFFF"> = ½ · </tspan><tspan fill="#EE8FC6">8</tspan></text>`,
      steps: [['seg', 'draw', 0, 600], ['pts', 'pop', 350, 300], ['names', 'fade', 500, 300], ['mid', 'pop', 850, 300], ['midN', 'fade', 950, 300],
        ['ticks', 'fade', 1100, 350], ['ab', 'draw', 1450, 400], ['abL', 'fade', 1650, 250], ['bc', 'draw', 1750, 400], ['bcL', 'fade', 1950, 250],
        ['ac', 'draw', 2150, 500], ['acL', 'fade', 2450, 250], ['sum', 'fade', 2600, 300]],
      end: 2950,
    },
    strip: [
      { svg: '<path d="M8 21 H54"/><circle cx="8" cy="21" r="3.5" fill="#FFFFFF" stroke="none"/><circle cx="54" cy="21" r="3.5" fill="#FFFFFF" stroke="none"/>', value: 'segment', label: 'a bar: stops at both ends', beat: 'endpoints' },
      { svg: '<path d="M4 21 H58 M10 15 L4 21 L10 27 M52 15 L58 21 L52 27"/>', value: 'line', label: 'arrows: runs on forever', beat: 'seg-line' },
      { svg: '<path d="M8 27 H54" stroke="#EE8FC6"/><path d="M8 13 V19 M54 13 V19" stroke="#EE8FC6"/>', value: 'length', label: 'no mark: a number', beat: 'length' },
    ],
    parts: [
      { title: 'One stroke of a net', beat: 'net', still: 'stroke' },
      { title: 'Segment, line and length', beat: 'endpoints', still: 'notation' },
      { title: 'Equal segments and the midpoint', beat: 'equal', still: 'midpoint' },
      { title: 'The midpoint of AY, at 11', beat: 'amy-line', still: 'amy' },
      { title: 'Many bisectors, one midpoint', beat: 'bisect', still: 'bisectors' },
      { title: 'Equal, but not between', beat: 'ina' },
      { title: 'The Midpoint Theorem, proved', beat: 'stretch', still: 'proof-6' },
      { title: 'Your turn: trisect LA', beat: 'lisa-line', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'bisectors', q: 'How many lines bisect AY?', opts: { one: '1', two: '2', many: 'Infinitely many' }, right: 'many' },
      { beat: 'midpoints', q: 'How many midpoints does AY have?', opts: { one: '1', two: '2', many: 'Infinitely many' }, right: 'one' },
      { beat: 'ina', q: 'IN = NA: is N the midpoint of IA?', opts: { yes: 'Yes.', no: 'No.' }, right: 'no', see: 'midpoint-def' },
      { beat: 'proof-idea', q: 'What ties AB and BC to AC?', opts: { btw: 'Betweenness of Points Theorem', post: 'Midpoint Postulate', refl: 'Reflexive property' }, right: 'btw', see: 'proof-3' },
    ],
  };
})();
