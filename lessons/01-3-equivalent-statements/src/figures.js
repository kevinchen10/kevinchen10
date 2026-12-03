// Line art for "Equivalent Statements": busts at the tea table, a teapot and cup, a sleeper, a thermometer's pieces,
// a snorkel and a crouching friend. All stroke-only drawings in a 100 x 100 box (y down), drawn on with Create.
(function (root) {
  // the head and shoulders of someone sitting at a table; the shoulders end at y = 92, the tabletop
  const head = (cx = 50, cy = 32, r = 13) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const shoulders = 'M44 44 L42 54 C28 58 20 70 18 92 M56 44 L58 54 C72 58 80 70 82 92';
  const bust = (extra = '') => `${head()} ${shoulders} ${extra}`;

  const GLY = {
    hatter: bust('M30 21 H70 M37 21 L39 1 H61 L63 21 M38 12 H62 M45 36 h0 M55 36 h0 M44 40 C48 43 52 43 56 40'),
    hare: bust('M42 20 C30 -8 46 -8 47 19 M58 20 C70 -8 54 -8 53 19 M44 40 C48 43 52 43 56 40'),
    alice: bust('M37 30 C32 46 36 56 41 58 M63 30 C68 46 64 56 59 58 M50 19 L43 14 V24 Z M50 19 L57 14 V24 Z M44 40 C48 43 52 43 56 40'),
    // a small sleeper slumped over the table: a mound, a head resting on it, two round ears, a closed eye
    dormouse: 'M14 92 C14 62 86 62 86 92 M20 62 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M22 48 a4.5 4.5 0 1 0 9 0 a4.5 4.5 0 1 0 -9 0 M34 50 a4.5 4.5 0 1 0 9 0 a4.5 4.5 0 1 0 -9 0 M24 63 h7 M16 63 L12 66',
    teapot: 'M22 58 C22 40 74 40 74 58 C74 72 66 78 48 78 C30 78 22 72 22 58 Z M74 52 C90 50 92 66 74 66 M22 54 L8 44 M40 40 L56 40 M48 40 L48 33',
    cup: 'M24 40 L72 40 L72 62 C72 80 24 80 24 62 Z M72 47 C90 47 90 66 72 66 M32 86 H64',
    // a snorkel: a mouthpiece, a long tube and a little valve on top
    snorkel: 'M14 88 C4 88 4 72 14 72 H30 C38 72 38 88 30 88 H14 Z M38 80 H60 C70 80 74 72 74 60 V16 M66 16 H82 M68 8 H80 L82 16 M66 16 L68 8',
    // a friend crouching with hands over the head
    crouch: 'M50 56 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M44 52 C38 46 46 42 56 44 M40 60 C42 76 46 86 56 88 H72 M66 66 C72 74 74 82 72 88 M36 88 H56',
    // a person with the head tipped back, looking up
    lookUp: 'M44 22 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M50 31 L46 58 M47 40 L34 52 M47 40 L58 50 M46 58 L38 88 M46 58 L56 88 M58 16 L66 10',
    // a person who shouts, one arm up
    shout: 'M40 22 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M46 31 L46 60 M46 38 L34 26 M46 38 L58 50 M46 60 L36 88 M46 60 L56 88 M58 22 L66 20',
    bird: 'M10 56 C24 38 38 40 50 56 C62 40 76 38 90 56',
  };

  // FIG = { GLY }: the line drawings (path strings in a 100 x 100 box) the lesson places with Glyph
  root.FIG = { GLY };
})(window);
