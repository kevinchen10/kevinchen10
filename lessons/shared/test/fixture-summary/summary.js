window.LESSON_SUMMARY = {
  key: '<i>m</i> = <span class="s-frac"><span data-fly="up"><span class="c-pink">up</span></span><span data-fly="across"><span class="c-gold">across</span></span></span>',
  keep: ['A line goes <span class="c-pink">up</span> as it goes <span class="c-gold">across</span>.', 'Any two points give the same ratio.'],
  hero: {
    viewBox: '0 0 300 200',
    svg: '<path data-a="run" pathLength="1" d="M20 180 H220" stroke="#F0AC5F" stroke-width="4" fill="none"/><path data-a="rise" pathLength="1" d="M220 180 V40" stroke="#EE8FC6" stroke-width="4" fill="none"/><circle data-a="dot" cx="220" cy="40" r="6" fill="#fff"/><g data-a="car" data-from="20 180" data-to="220 40" data-rot="-35" data-leave style="opacity:0"><rect x="-8" y="-4" width="16" height="8" fill="#fff"/></g><text data-a="lab" x="110" y="196" fill="#F0AC5F"><tspan data-fly-src="across">across</tspan></text><text data-a="lab" x="232" y="110" fill="#EE8FC6"><tspan data-fly-src="up">up</tspan></text>',
    steps: [['run', 'draw', 0, 400], ['rise', 'draw', 400, 400], ['dot', 'pop', 800, 300], ['car', 'move', 0, 900], ['lab', 'fade', 900, 300]],
    end: 1200,
  },
  strip: [{ svg: '<path d="M6 36 L56 6"/>', value: 'up', label: 'uphill', beat: 'three' }, { svg: '<path d="M6 6 L56 36"/>', value: 'down', label: 'downhill', beat: 'four' }],
  parts: [{ title: 'Part one', beat: 'one' }, { title: 'Pick a box', beat: 'two' }, { title: 'Part three', beat: 'three', still: 'four' }, { title: 'Part four', beat: 'four' }],
  guesses: [{ beat: 'two', q: 'Which straw frame keeps its shape when you push on a corner?', opts: { a: 'The triangle made of three straws', b: 'The square made of four straws' }, right: 'a' }],
};
