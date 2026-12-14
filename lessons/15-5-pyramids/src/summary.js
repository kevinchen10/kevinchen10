// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the Great Pyramid in its box from the
// opening and the end of the lesson: the square floor B (teal) first, then the box around it (gray) and its height h (gold),
// then the pyramid on the same floor with the same height (pink), which fills one third of the box. "V", "B" and "h" fly
// into the formula. The 3D points are the lesson's own (FIG.GREAT: a base 6 on a side, the vertex 3.8 above its center),
// drawn in a parallel view turned like the lesson's (yaw −30°, pitch 20°).
(function () {
  const RAD = Math.PI / 180, yaw = -30 * RAD, pitch = 20 * RAD, s = 36, cx = 196, cy = 232;
  const P = ([x, y, z]) => {
    const xr = x * Math.cos(yaw) - y * Math.sin(yaw), yr = x * Math.sin(yaw) + y * Math.cos(yaw);
    return [+(cx + s * xr).toFixed(1), +(cy - s * (z * Math.cos(pitch) + yr * Math.sin(pitch))).toFixed(1)];
  };
  const line = (q) => `M${q.map((p) => P(p).join(' ')).join(' L')}`;
  const H = 3.8;
  // the floor: A front left, Bf front, C right, D back (hidden behind the pyramid); the same corners up top
  const A = [-3, -3, 0], Bf = [3, -3, 0], C = [3, 3, 0], D = [-3, 3, 0], up = (p) => [p[0], p[1], H], V = [0, 0, H], O = [0, 0, 0];
  const box = [line([A, up(A), up(Bf), Bf]), line([up(A), up(D), up(C), up(Bf)]), line([up(C), C, Bf])].join(' ');
  const boxHidden = line([D, up(D)]);
  const rim = `${line([A, Bf, C, D])} Z`;
  const pyr = [line([A, V, C]), line([V, Bf])].join(' ');
  const pyrFill = `${line([A, Bf, C, V])} Z`;
  const hx = P([-3.35, -3.35, 0]), hy = P([-3.35, -3.35, H]), hMid = P([-3.35, -3.35, H / 2]);
  const bMid = P([0, -3, 0]), o = P(O), v = P(V);
  const Wt = 'stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none"';
  window.LESSON_SUMMARY = {
    key: '<span data-fly="V"><span class="c-pink"><i>V</i></span></span> = <span class="s-frac"><span>1</span><span>3</span></span><span data-fly="B"><span class="c-teal"><i>B</i></span></span><span data-fly="h"><span class="c-gold"><i>h</i></span></span>',
    keep: [
      'A pyramid joins every point of a polygonal region, its <span class="c-teal">base</span>, to one point P off its plane, the vertex. Its <span class="c-peri">lateral faces</span> are always triangles, whatever the base: a pyramid on a pentagon has 5 of them and 10 edges.',
      'The <span class="c-gold">altitude</span> drops from the vertex perpendicular to the base’s plane, and its length is the height <span class="c-gold"><i>h</i></span>, even when it lands outside the base. A regular pyramid has a regular base and equal lateral edges, and its altitude meets the base at its center.',
      'A prism splits into 3 pyramids of equal volume, so a pyramid holds a third of the prism with the same <span class="c-teal">base</span> and <span class="c-gold">height</span>: <span class="c-pink"><i>V</i></span> = ⅓<span class="c-teal"><i>B</i></span><span class="c-gold"><i>h</i></span>. The Great Pyramid fills one third of its box.',
      'On a square of side 16 with altitude <span class="c-gold">15</span>: <span class="c-pink"><i>V</i></span> = ⅓ · <span class="c-teal">256</span> · <span class="c-gold">15</span> = <span class="c-pink">1,280</span>. Each face is 17 high (15² + 8² = 17²), so the <span class="c-peri">lateral area</span> is 4 · ½ · 16 · 17 = <span class="c-peri">544</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="floor" d="${rim}" fill="#5CD0B3" fill-opacity="0.22" stroke="none"/>
        <path data-a="rim" pathLength="1" d="${rim}" stroke="#5CD0B3" stroke-width="3" stroke-linejoin="round" fill="none"/>
        <text data-a="BL" x="${bMid[0]}" y="${+(bMid[1] + 30).toFixed(1)}" text-anchor="middle" fill="#5CD0B3"><tspan font-style="italic" data-fly-src="B">B</tspan></text>
        <path data-a="boxH" d="${boxHidden}" stroke="#888888" stroke-width="1.5" stroke-dasharray="6 5" fill="none"/>
        <path data-a="box" pathLength="1" d="${box}" stroke="#888888" stroke-width="1.5" stroke-linejoin="round" fill="none"/>
        <path data-a="h" pathLength="1" d="M${hx.join(' ')} L${hy.join(' ')}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="hL" x="${hMid[0] - 10}" y="${hMid[1] + 6}" text-anchor="end" fill="#F0AC5F"><tspan font-style="italic" data-fly-src="h">h</tspan></text>
        <path data-a="pfill" d="${pyrFill}" fill="#EE8FC6" fill-opacity="0.32" stroke="none"/>
        <path data-a="pyrH" d="${line([V, D])}" stroke="#888888" stroke-width="1.5" stroke-dasharray="6 5" fill="none"/>
        <path data-a="pyr" pathLength="1" d="${pyr}" ${Wt}/>
        <path data-a="alt" d="M${v.join(' ')} L${o.join(' ')}" stroke="#F0AC5F" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/>
        <circle data-a="vtx" cx="${v[0]}" cy="${v[1]}" r="4.5" fill="#FFFFFF"/>
        <text data-a="third" x="462" y="50" text-anchor="end" fill="#EE8FC6"><tspan font-style="italic" data-fly-src="V">V</tspan> = ⅓ of the box</text>`,
      steps: [
        ['floor', 'fade', 0, 450], ['rim', 'draw', 0, 650], ['BL', 'fade', 450, 300],
        ['box', 'draw', 750, 750], ['boxH', 'fade', 1050, 300],
        ['h', 'draw', 1250, 500], ['hL', 'fade', 1550, 300],
        ['vtx', 'pop', 1800, 300], ['pyr', 'draw', 1850, 650], ['pyrH', 'fade', 2150, 300], ['pfill', 'fade', 2250, 400], ['alt', 'fade', 2350, 300],
        ['third', 'fade', 2500, 400],
      ],
      end: 2950,
    },
    strip: [
      { svg: '<path d="M8 33 L38 38 L54 26" stroke="#5CD0B3"/><path d="M8 33 L30 4 L38 38 M30 4 L54 26"/>', value: 'triangle', label: '3 lateral faces', beat: 'shapes' },
      { svg: '<path d="M6 31 L34 38 L56 29" stroke="#5CD0B3"/><path d="M6 31 L31 3 L34 38 M31 3 L56 29"/>', value: 'square', label: '4 lateral faces', beat: 'shapes' },
      { svg: '<path d="M7 29 L20 38 L44 38 L56 28" stroke="#5CD0B3"/><path d="M31 3 L7 29 M31 3 L20 38 M31 3 L44 38 M31 3 L56 28"/>', value: 'pentagon', label: '5 lateral faces', beat: 'shapes' },
    ],
    parts: [
      { title: 'The Great Pyramid in a box', beat: 'pyramid', still: 'box-q' },
      { title: 'Base, lateral faces, vertex', beat: 'shapes', still: 'lat-edges' },
      { title: 'Altitude and regular pyramids', beat: 'alt-def' },
      { title: 'Three pyramids fill a prism', beat: 'vol-need', still: 'equal' },
      { title: 'Leaning keeps the volume', beat: 'lean' },
      { title: 'Volume 1,280, lateral area 544', beat: 'example', still: 'lateral-total' },
      { title: 'Your turn: six pyramids in a cube', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the box: one third', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'box-q', q: 'Part of the box the pyramid fills', opts: { third: 'One third', half: 'One half', twothirds: 'Two thirds' }, right: 'third', see: 'resolve' },
      { beat: 'faces-q', q: 'Shape of each lateral face', opts: { tri: 'Always a triangle', para: 'A parallelogram', depends: 'It depends on the base' }, right: 'tri' },
      { beat: 'edges-q', q: 'Edges of a pyramid on a pentagon', opts: { e10: '10', e15: '15', e6: '6' }, right: 'e10' },
      { beat: 'center-q', q: 'Where a regular pyramid’s altitude lands', opts: { center: 'At the center of the base', corner: 'At a corner of the base', side: 'At the middle of one side' }, right: 'center' },
      { beat: 'cut-q', q: 'Pyramids it takes to fill the prism', opts: { p3: '3', p2: '2', p4: '4' }, right: 'p3' },
      { beat: 'example', q: 'Volume: square base 16, altitude 15', opts: { v1280: '1,280', v3840: '3,840', v80: '80' }, right: 'v1280' },
      { beat: 'slant-q', q: 'Length of PE', opts: { s17: '17', s23: '23', s15: '15' }, right: 's17' },
      { beat: 'your-turn', q: 'Your turn: one pyramid of the cube', opts: { v36: '36', v72: '72', v216: '216' }, right: 'v36', see: 'your-turn-why' },
    ],
  };
})();
