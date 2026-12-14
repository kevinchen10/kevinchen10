// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's twin: the sphere (radius r,
// lavender) cut a distance d (gold) above O in a teal circle of radius x, and beside it the cylinder of radius r and height 2r with
// two cones carved out, cut by the same plane in a teal ring between radii r and d. With r = 85 and d = 51, x = 68 and both slices
// have area 4624π, so the drawing is true to scale. Then the volumes (pink): the sphere's 4/3 pi r^3 and the carved solid's
// 2 pi r^3 - 2/3 pi r^3. "V" and "r" fly into the formula.
(function () {
  const sx = 120, cy = 165, R = 85, ry = 19, dY = 114, xr = 68, xry = 15;
  const ccx = 345, top = cy - R, bot = cy + R, L = ccx - R, Rt = ccx + R, hole = 51, hry = 11.4;
  const ell = (x, y, a, b) => `M${x - a} ${y} A${a} ${b} 0 1 1 ${x + a} ${y} A${a} ${b} 0 1 1 ${x - a} ${y} Z`;
  const it = (s, c, src) => `<tspan font-style="italic" fill="${c}"${src ? ` data-fly-src="${src}"` : ''}>${s}</tspan>`;
  const fv = (s, c, name) => `<span data-fly="${name}"><span class="${c}"><i>${s}</i></span></span>`;
  const tag = (s) => `<span class="c-gray" style="font-size:.6em">${s}</span>`;
  const third = (n) => `<span class="s-frac"><span>${n}</span><span>3</span></span>`;
  const r = '<span class="c-lav"><i>r</i></span>', d = '<span class="c-gold"><i>d</i></span>', x = '<span class="c-teal"><i>x</i></span>';
  const V = '<span class="c-pink"><i>V</i></span>', A = '<span class="c-peri"><i>α</i></span>';
  window.LESSON_SUMMARY = {
    key: `<span style="white-space:nowrap">${tag('volume')} ${fv('V', 'c-pink', 'V')} = ${third(4)}π${fv('r', 'c-lav', 'r')}<sup>3</sup></span> &nbsp;<span style="white-space:nowrap">${tag('surface area')} ${A} = 4π${r}<sup>2</sup></span>`,
    keep: [
      `A sphere is every point in space at one distance, its radius ${r}, from a center O. A plane a distance ${d} from O cuts it in a <span class="c-teal">circle</span> with ${x}<sup>2</sup> = ${r}<sup>2</sup> − ${d}<sup>2</sup>, so that slice has area π${r}<sup>2</sup> − π${d}<sup>2</sup>.`,
      `That is a <span class="c-teal">ring</span>’s area: the slice of a cylinder of radius ${r} and height 2${r} with two cones carved out. Equal slices at every level mean equal volumes, so the sphere holds 2π${r}<sup>3</sup> − ⅔π${r}<sup>3</sup>: ${V} = 4/3 π${r}<sup>3</sup>.`,
      `Tiny “pyramids” from the <span class="c-peri">surface</span> to O, each with altitude ${r}, add up to ⅓${A}${r} = 4/3 π${r}<sup>3</sup>, so ${A} = 4π${r}<sup>2</sup>. A sphere of radius 5 has surface area 100π and volume 500/3 π.`,
      `A cylinder, a sphere and a cone, all with radius ${r} and height 2${r}, hold 3 to 2 to 1. The ball of string 3 feet across holds 4.5π ≈ 14.1 cubic feet, about 733 pounds of string.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="plane" d="M10 138 L62 90 L462 90 L410 138 Z" fill="#FFFFFF" fill-opacity="0.05" stroke="#888888" stroke-width="1"/>
        <circle data-a="sfill" cx="${sx}" cy="${cy}" r="${R}" fill="#EE8FC6" fill-opacity="0.16" stroke="none"/>
        <path data-a="eqB" d="M${sx - R} ${cy} A${R} ${ry} 0 0 1 ${sx + R} ${cy}" stroke="#888888" stroke-width="1.3" stroke-dasharray="6 5" fill="none"/>
        <path data-a="eqF" pathLength="1" d="M${sx - R} ${cy} A${R} ${ry} 0 0 0 ${sx + R} ${cy}" stroke="#FFFFFF" stroke-width="1.6" fill="none"/>
        <path data-a="sph" pathLength="1" d="M${sx} ${cy - R} A${R} ${R} 0 1 0 ${sx} ${cy + R} A${R} ${R} 0 1 0 ${sx} ${cy - R}" stroke="#FFFFFF" stroke-width="2.4" fill="none"/>
        <path data-a="slice" d="${ell(sx, dY, xr, xry)}" fill="#5CD0B3" fill-opacity="0.3" stroke="#5CD0B3" stroke-width="2"/>
        <path data-a="d" pathLength="1" d="M${sx} ${cy} V${dY}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="x" pathLength="1" d="M${sx} ${dY} H${sx + xr}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${sx} ${dY + 10} H${sx + 10} V${dY}" stroke="#888888" stroke-width="1.3" fill="none"/>
        <path data-a="r" pathLength="1" d="M${sx} ${cy} L${sx + xr} ${dY}" stroke="#C08CE8" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle data-a="O" cx="${sx}" cy="${cy}" r="4.5" fill="#FFFFFF"/>
        <text data-a="O" x="${sx - 18}" y="${cy + 18}" fill="#FFFFFF" style="font-size:15px">O</text>
        <text data-a="dL" x="${sx - 16}" y="${cy - 18}" fill="#F0AC5F">${it('d', '#F0AC5F')}</text>
        <text data-a="xL" x="${sx + 20}" y="${dY + 19}" fill="#5CD0B3">${it('x', '#5CD0B3')}</text>
        <text data-a="rL" x="${sx + 40}" y="${cy - 14}" fill="#C08CE8">${it('r', '#C08CE8', 'r')}</text>
        <path data-a="cfill" d="M${L} ${top} L${ccx} ${cy} L${L} ${bot} Z M${Rt} ${top} L${ccx} ${cy} L${Rt} ${bot} Z" fill="#EE8FC6" fill-opacity="0.16" stroke="none"/>
        <path data-a="cbB" d="M${L} ${bot} A${R} ${ry} 0 0 1 ${Rt} ${bot}" stroke="#888888" stroke-width="1.3" stroke-dasharray="6 5" fill="none"/>
        <path data-a="cyl" pathLength="1" d="M${L} ${top} V${bot} A${R} ${ry} 0 0 0 ${Rt} ${bot} V${top}" stroke="#FFFFFF" stroke-width="2.4" fill="none"/>
        <path data-a="ctop" pathLength="1" d="${ell(ccx, top, R, ry)}" stroke="#FFFFFF" stroke-width="2.4" fill="none"/>
        <path data-a="cones" pathLength="1" d="M${L} ${top} L${Rt} ${bot} M${Rt} ${top} L${L} ${bot}" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path data-a="ring" d="${ell(ccx, dY, R, ry)} ${ell(ccx, dY, hole, hry)}" fill="#5CD0B3" fill-opacity="0.3" fill-rule="evenodd" stroke="#5CD0B3" stroke-width="2"/>
        <path data-a="ringR" pathLength="1" d="M${ccx} ${top} H${Rt}" stroke="#C08CE8" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="ringR" x="${ccx + 36}" y="${top - 26}" fill="#C08CE8">${it('r', '#C08CE8')}</text>
        <path data-a="hD" pathLength="1" d="M${ccx} ${dY} H${ccx + hole}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="hDL" x="${ccx + hole + 5}" y="${dY + 6}" fill="#F0AC5F">${it('d', '#F0AC5F')}</text>
        <path data-a="h2r" d="M${Rt + 12} ${top} V${bot}" stroke="#888888" stroke-width="1.3" fill="none"/>
        <text data-a="h2r" x="${Rt + 16}" y="${cy + 6}" fill="#888888" style="font-size:15px">2${it('r', '#C08CE8')}</text>
        <text data-a="eq" x="228" y="${dY + 7}" text-anchor="middle" fill="#5CD0B3" style="font-size:22px">=</text>
        <text data-a="sV" x="${sx}" y="294" text-anchor="middle" fill="#FFFFFF">${it('V', '#EE8FC6', 'V')} = ⁴⁄₃π${it('r', '#C08CE8')}³</text>
        <text data-a="cV" x="${ccx}" y="294" text-anchor="middle" fill="#FFFFFF">2π${it('r', '#C08CE8')}³ − ⅔π${it('r', '#C08CE8')}³</text>`,
      steps: [
        ['sph', 'draw', 0, 650], ['eqB', 'fade', 250, 350], ['eqF', 'draw', 250, 450], ['O', 'pop', 450, 300],
        ['plane', 'fade', 650, 400], ['slice', 'fade', 800, 400], ['d', 'draw', 850, 350], ['dL', 'fade', 1050, 250],
        ['x', 'draw', 1150, 350], ['xL', 'fade', 1350, 250], ['sq', 'fade', 1350, 200], ['r', 'draw', 1400, 400], ['rL', 'fade', 1650, 250],
        ['cyl', 'draw', 1300, 650], ['ctop', 'draw', 1500, 450], ['cbB', 'fade', 1500, 350], ['cones', 'draw', 1750, 500],
        ['ringR', 'fade', 1900, 300], ['h2r', 'fade', 1950, 300],
        ['ring', 'fade', 2150, 400], ['hD', 'draw', 2200, 350], ['hDL', 'fade', 2400, 250], ['eq', 'pop', 2400, 300],
        ['sfill', 'fade', 2500, 400], ['cfill', 'fade', 2500, 400], ['sV', 'fade', 2550, 350], ['cV', 'fade', 2600, 350],
      ],
      end: 2950,
    },
    parts: [
      { title: 'A ball of string 3 feet across', beat: 'ball' },
      { title: 'Every point r from O', beat: 'sphere-pts', still: 'sphere-def' },
      { title: 'One slice: a ring’s area', beat: 'vol-need', still: 'ring' },
      { title: 'The sphere’s twin', beat: 'twin-q', still: 'cav-apply' },
      { title: 'Cylinder minus two cones', beat: 'carved-vol', still: 'vol-thm' },
      { title: 'Pyramids to the center: 4πr²', beat: 'surface-need', still: 'tiny' },
      { title: 'Your turn: the cone of height 2r', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'The ball weighs about 733 pounds', beat: 'resolve', still: 'resolve-weight' },
    ],
    guesses: [
      { beat: 'weight-q', q: 'How heavy is the ball of string?', opts: { l70: 'About 70 pounds', l730: 'About 730 pounds', l7300: 'About 7,300 pounds' }, right: 'l730', see: 'resolve-weight' },
      { beat: 'x-q', q: 'Radius x of the slice', opts: { root: '√(r² − d²)', diff: 'r − d', sum: '√(r² + d²)' }, right: 'root' },
      { beat: 'twin-q', q: 'Which solid has ring slices?', opts: { carved: 'A cylinder with two cones carved out', cone: 'A single cone', cyl: 'A plain cylinder' }, right: 'carved' },
      { beat: 'tiny-q', q: 'Volume of one tiny “pyramid”', opts: { third: '⅓B₁r', whole: 'B₁r', half: '½B₁r' }, right: 'third' },
      { beat: 'r5-q', q: 'Surface area of a sphere, radius 5', opts: { a100: '100π', a20: '20π', a500: '500/3 π' }, right: 'a100' },
      { beat: 'your-turn', q: 'Your turn: cone vs. sphere volume', opts: { half: 'The cone holds half as much', third: 'The cone holds a third as much', same: 'They hold the same' }, right: 'half', see: 'your-turn-why' },
    ],
  };
})();
