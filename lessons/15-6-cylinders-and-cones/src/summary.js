// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's cylinder (radius 2, height 5,
// as in the volume beats): its teal bases, its periwinkle lateral surface, the radius r (lavender) and the altitude h (gold), then
// the cone on the same base with the same height (pink), which holds a third of it. "V", "r" and "h" fly into both formulas.
(function () {
  const cx = 170, top = 62, bot = 246, rx = 88, ry = 22, L = cx - rx, R = cx + rx;
  // the cone's sides touch the bottom rim where the lines from the vertex are tangent to it
  const ty = +(bot - (ry * ry) / (bot - top)).toFixed(1), tx = +(rx * Math.sqrt(1 - ((bot - ty) / ry) ** 2)).toFixed(1);
  const cL = [+(cx - tx).toFixed(1), ty], cR = [+(cx + tx).toFixed(1), ty];
  const ell = (y) => `M${L} ${y} A${rx} ${ry} 0 1 1 ${R} ${y} A${rx} ${ry} 0 1 1 ${L} ${y} Z`;
  const a = -20 * Math.PI / 180, rim = [+(cx + rx * Math.cos(a)).toFixed(1), +(top + ry * Math.sin(a)).toFixed(1)];
  const it = (s, c, src) => `<tspan font-style="italic" fill="${c}"${src ? ` data-fly-src="${src}"` : ''}>${s}</tspan>`;
  const fv = (s, c, name) => `<span data-fly="${name}"><span class="${c}"><i>${s}</i></span></span>`;
  const formula = (third) => `<span style="white-space:nowrap">${fv('V', 'c-pink', 'V')} = ${third}π${fv('r', 'c-lav', 'r')}<sup>2</sup>${fv('h', 'c-gold', 'h')}</span>`;
  const tag = (s) => `<span class="c-gray" style="font-size:.6em">${s}</span>`;
  const V = '<span class="c-pink"><i>V</i></span>', r = '<span class="c-lav"><i>r</i></span>', h = '<span class="c-gold"><i>h</i></span>';
  window.LESSON_SUMMARY = {
    key: `${tag('cylinder')} ${formula('')} &nbsp;${tag('cone')} ${formula('<span class="s-frac"><span>1</span><span>3</span></span>')}`,
    keep: [
      'A <span class="c-pink">cone</span> is a pyramid built on a circular <span class="c-teal">base</span>, and a cylinder is a prism built on one. Each is right when its axis is perpendicular to its base, and then the axis is the <span class="c-gold">altitude</span>.',
      `A cylinder holds ${V} = π${r}<sup>2</sup>${h}, the base’s area times the height; a cone with the same base and height holds a third of that, ⅓π${r}<sup>2</sup>${h}. Leaning changes neither: the leaning solid beside the upright cylinder with radius 3 and height 7 holds 63π too.`,
      `${r} is squared: twice the radius makes a cone 4 times as big, twice the height only 2 times, and both 8 times.`,
      `A right cylinder’s <span class="c-peri">lateral surface</span> unrolls into a rectangle 2π${r} long and ${h} tall: <span class="c-peri">lateral area</span> 2π${r}${h}, total area 2π${r}${h} + 2π${r}<sup>2</sup>. In the hourglass each cone is only 3 tall, so the space is 24π − 2 · 4π = 16π.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="bfill" d="${ell(bot)}" fill="#5CD0B3" fill-opacity="0.28" stroke="none"/>
        <path data-a="bback" d="M${L} ${bot} A${rx} ${ry} 0 0 1 ${R} ${bot}" stroke="#888888" stroke-width="1.5" stroke-dasharray="6 5" fill="none"/>
        <path data-a="side" d="M${L} ${top} V${bot} A${rx} ${ry} 0 0 0 ${R} ${bot} V${top} A${rx} ${ry} 0 0 1 ${L} ${top} Z" fill="#8C93F5" fill-opacity="0.16" stroke="none"/>
        <path data-a="bfront" pathLength="1" d="M${L} ${bot} A${rx} ${ry} 0 0 0 ${R} ${bot}" stroke="#FFFFFF" stroke-width="2.2" fill="none"/>
        <path data-a="walls" pathLength="1" d="M${L} ${bot} V${top} M${R} ${bot} V${top}" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" fill="none"/>
        <path data-a="tfill" d="${ell(top)}" fill="#5CD0B3" fill-opacity="0.28" stroke="none"/>
        <path data-a="trim" pathLength="1" d="${ell(top)}" stroke="#FFFFFF" stroke-width="2.2" fill="none"/>
        <path data-a="cfill" d="M${cx} ${top} L${cL.join(' ')} A${rx} ${ry} 0 0 0 ${cR.join(' ')} Z" fill="#EE8FC6" fill-opacity="0.38" stroke="none"/>
        <path data-a="cone" pathLength="1" d="M${cL.join(' ')} L${cx} ${top} L${cR.join(' ')}" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
        <path data-a="h" pathLength="1" d="M${cx} ${top} V${bot}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="hL" x="${cx - 10}" y="214" text-anchor="end" fill="#F0AC5F">${it('h', '#F0AC5F', 'h')} = 5</text>
        <path data-a="r" pathLength="1" d="M${cx} ${top} L${rim.join(' ')}" stroke="#C08CE8" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="rL" x="${rim[0] + 10}" y="${rim[1] - 8}" fill="#C08CE8">${it('r', '#C08CE8', 'r')} = 2</text>
        <circle data-a="vtx" cx="${cx}" cy="${top}" r="4.5" fill="#FFFFFF"/>
        <text data-a="cylT" x="286" y="108" fill="#888888" style="font-size:15px">cylinder</text>
        <text data-a="cylV" x="286" y="134" fill="#FFFFFF">${it('V', '#EE8FC6', 'V')} = π · 2² · 5 = 20π</text>
        <text data-a="coneT" x="286" y="180" fill="#888888" style="font-size:15px">cone inside it</text>
        <text data-a="coneV" x="286" y="206" fill="#FFFFFF">${it('V', '#EE8FC6')} = ⅓ · 20π</text>`,
      steps: [
        ['bfill', 'fade', 0, 450], ['bback', 'fade', 100, 350], ['bfront', 'draw', 0, 500],
        ['walls', 'draw', 400, 550], ['side', 'fade', 600, 450], ['tfill', 'fade', 800, 400], ['trim', 'draw', 800, 550],
        ['h', 'draw', 1250, 450], ['hL', 'fade', 1550, 300], ['r', 'draw', 1450, 350], ['rL', 'fade', 1700, 300],
        ['cylT', 'fade', 1800, 300], ['cylV', 'fade', 1850, 350],
        ['vtx', 'pop', 2100, 300], ['cone', 'draw', 2150, 550], ['cfill', 'fade', 2350, 400],
        ['coneT', 'fade', 2500, 300], ['coneV', 'fade', 2550, 350],
      ],
      end: 2950,
    },
    strip: [
      { svg: '<ellipse cx="31" cy="34" rx="14" ry="4" stroke="#5CD0B3"/><path d="M17 34 L31 5 L45 34"/><path d="M31 5 V34" stroke="#F0AC5F" stroke-width="1.5"/>', value: 'right cone', label: 'axis ⊥ base, axis = altitude', beat: 'right-q' },
      { svg: '<ellipse cx="22" cy="34" rx="14" ry="4" stroke="#5CD0B3"/><path d="M8 34 L48 5 L36 34"/><path d="M48 5 V34" stroke="#F0AC5F" stroke-width="1.5"/>', value: 'oblique cone', label: 'axis leans, altitude shorter', beat: 'cone-alt' },
      { svg: '<ellipse cx="31" cy="34" rx="12" ry="3.5" stroke="#5CD0B3"/><ellipse cx="31" cy="8" rx="12" ry="3.5" stroke="#5CD0B3"/><path d="M19 8 V34 M43 8 V34"/><path d="M31 8 V34" stroke="#F0AC5F" stroke-width="1.5"/>', value: 'right cylinder', label: 'axis ⊥ bases', beat: 'cyl-parts' },
      { svg: '<ellipse cx="22" cy="34" rx="12" ry="3.5" stroke="#5CD0B3"/><ellipse cx="40" cy="8" rx="12" ry="3.5" stroke="#5CD0B3"/><path d="M10 34 L28 8 M34 34 L52 8"/><path d="M40 8 V34" stroke="#F0AC5F" stroke-width="1.5"/>', value: 'oblique cylinder', label: 'leans, same volume', beat: 'oblique-q' },
    ],
    parts: [
      { title: 'Does the street meet the horizon?', beat: 'magritte', still: 'street-q' },
      { title: 'A cone: a pyramid on a circle', beat: 'circle-region', still: 'cone-parts' },
      { title: 'A cylinder: a prism on a circle', beat: 'cyl-recipe', still: 'cyl-parts' },
      { title: 'Cylinder volume πr²h', beat: 'vol-need', still: 'cyl-thm' },
      { title: 'A cone holds a third', beat: 'cone-sides', still: 'cone-thm' },
      { title: 'Double the radius, 4 times the volume', beat: 'double-q' },
      { title: 'Unrolled: lateral and total area', beat: 'wrap-need', still: 'total-area' },
      { title: 'Your turn: the hourglass', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'street-q', q: 'Do the street’s edges meet?', opts: { never: 'No, they never meet', far: 'Yes, far away at the horizon', roof: 'Yes, just like the roof’s sides' }, right: 'never', see: 'resolve' },
      { beat: 'right-q', q: 'Right cone: axis vs. altitude', opts: { same: 'They are the same segment', longer: 'The axis is longer', radius: 'The axis equals the radius' }, right: 'same' },
      { beat: 'sides-q', q: 'Prism with more and more sides', opts: { fills: 'It fills the cylinder more and more', same: 'It fills the same share', over: 'It grows past the cylinder' }, right: 'fills', see: 'many-sides' },
      { beat: 'oblique-q', q: 'Volume of the leaning solid', opts: { v63: '63π', v21: '21π', cant: 'Can’t tell: it leans' }, right: 'v63' },
      { beat: 'double-q', q: 'Double a cone’s radius: its volume', opts: { x4: 'It becomes 4 times as big', x2: 'It doubles', x8: 'It becomes 8 times as big' }, right: 'x4' },
      { beat: 'unroll-q', q: 'Lateral surface, flattened', opts: { rect: 'A rectangle', circle: 'A circle', para: 'A slanted parallelogram' }, right: 'rect' },
      { beat: 'your-turn', q: 'Your turn: space around the cones', opts: { v16: '16π cubic inches', v8: '8π cubic inches', v20: '20π cubic inches' }, right: 'v16', see: 'your-turn-why' },
    ],
  };
})();
