// Line-art glyphs as SVG path data in a 100×100 box (y down). Drawn with strokes, no fills.
(function (root) {
  const link = (x) => `M${x + 8} 42 h16 a8 8 0 0 1 0 16 h-16 a8 8 0 0 1 0 -16 Z`;
  root.GLYPH = {
    check: 'M16 54 L40 76 L84 26',
    cross: 'M26 26 L74 74 M74 26 L26 74',
    // A donkey seen from the side, facing right.
    donkey: [
      'M24 48 C24 40 34 38 46 39 L66 40 C72 40 74 44 74 50 L74 60 C74 64 70 66 64 66 L32 66 C26 66 24 62 24 56 Z',
      'M30 66 L29 86 M38 66 L38 86 M62 66 L62 86 M70 64 L71 86',
      'M68 42 L78 30 C80 27 84 26 87 28 L94 34 C96 36 95 39 92 40 L84 41 L75 48',
      'M80 28 L76 12 L83 26 M85 27 L88 11 L89 29',
      'M24 50 C18 52 16 58 17 66',
      'M88 32 L88.6 32.6',
    ].join(' '),
    // A small pile of food (straw) with a few stalks.
    food: 'M8 82 C18 64 36 56 50 56 C64 56 82 64 92 82 Z M30 70 L38 58 M46 64 L52 52 M60 66 L68 56 M40 76 L48 68 M64 76 L58 68',
    // A surveyor's tape measure: the case and a tape running out with ticks.
    tape: 'M14 34 h40 a8 8 0 0 1 8 8 v32 a8 8 0 0 1 -8 8 h-40 a8 8 0 0 1 -8 -8 v-32 a8 8 0 0 1 8 -8 Z M34 50 a8 8 0 1 0 0.01 0 M62 70 H94 V78 H62 M70 70 v4 M78 70 v4 M86 70 v4',
    // Three linked rings: a chain of steps.
    chain: [link(4), link(30), link(56)].join(' '),
    house: 'M18 86 V50 L50 22 L82 50 V86 Z M42 86 V64 H58 V86 M10 57 L50 22 L90 57',
    barn: 'M14 86 V46 L30 26 H70 L86 46 V86 Z M36 86 V58 H64 V86 M36 58 L64 86 M64 58 L36 86 M44 40 H56',
  };
})(window);
