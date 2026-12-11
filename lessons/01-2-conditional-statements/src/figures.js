// Drawings for "Conditional Statements": line-art glyphs (the people and tea things of the teaser).
// All new drawings, stroke only.
(function (root) {
  // ---- glyphs, 100 x 100 box, y down
  // a standing person at x (0..100), feet at y 88
  const person = (x = 50, stride = 12) => [
    `M${x} 18 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0`,
    `M${x} 26 L${x} 58`,
    `M${x} 34 L${x - 12} 48 M${x} 34 L${x + 12} 44`,
    `M${x} 58 L${x - stride} 86 M${x} 58 L${x + stride} 86`,
  ].join(' ');

  const GLY = {
    person: person(50, 12),
    cup: 'M28 40 L72 40 L72 62 C72 78 28 78 28 62 Z M72 46 C88 46 88 64 72 64',
    teapot: 'M24 58 C24 40 76 40 76 58 C76 72 68 78 50 78 C32 78 24 72 24 58 Z M76 52 C92 50 94 66 76 66 M24 54 L10 44 M42 40 L58 40 M50 40 L50 33',
  };

  root.FIG = { GLY };
})(window);
