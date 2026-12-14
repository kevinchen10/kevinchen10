// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's 12-inch pizza, already
// cut: the white rim and crust ring, the gold radii (12 in) and the slice's lavender 60° angle, then gray radii that cut
// the rest into five more slices like it (60/360 = 1/6). The slice fills violet (its area α) and its crust lights up pink
// (its arc's length ℓ). On the right, the slice's share and its two answers, 24π and 4π. "m", "α" and "ℓ" fly into the key.
(function () {
  const C = [150, 165], R = 112, RING = 103;
  const pt = (deg, r = R) => [+(C[0] + r * Math.cos(deg * Math.PI / 180)).toFixed(1), +(C[1] - r * Math.sin(deg * Math.PI / 180)).toFixed(1)];
  const A = pt(60), B = pt(120), nA = pt(60, R + 17), nB = pt(120, R + 17);
  const a0 = pt(60, 24), a1 = pt(120, 24), angL = pt(90, 48), nO = pt(210, 24);
  const circ = (r) => `M${C[0]} ${C[1] - r} A${r} ${r} 0 1 0 ${C[0]} ${C[1] + r} A${r} ${r} 0 1 0 ${C[0]} ${C[1] - r}`;
  const grid = [];
  for (let x = 15; x <= 460; x += 20) grid.push(`M${x} 6 V294`);
  for (let y = 12; y <= 292; y += 20) grid.push(`M10 ${y} H460`);
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', LAV = '#C08CE8', PERI = '#8C93F5', GRAY = '#888888';
  const it = (t, color) => `<tspan fill="${color}" font-style="italic">${t}</tspan>`;
  const m = '<span class="c-lav"><i>m</i></span>', r = '<span class="c-gold"><i>r</i></span>';
  const al = '<span class="c-peri"><i>α</i></span>', ell = '<span class="c-pink">ℓ</span>';
  const share = (top) => `<span class="s-frac"><span>${top}</span><span>360</span></span>`;
  window.LESSON_SUMMARY = {
    key: `<span style="white-space:nowrap"><span data-fly="alpha">${al}</span> = ${share(`<span data-fly="m">${m}</span>`)}π${r}<sup>2</sup></span> <span class="c-gray">and</span> <span style="white-space:nowrap"><span data-fly="ell">${ell}</span> = ${share(m)}· 2π${r}</span>`,
    keep: [
      `A <span class="c-peri">sector</span> is the region cut off by an arc and the two radii to its ends, like a slice of pizza. A slice whose central angle is <span class="c-lav">60°</span> takes 60 of the 360 degrees around the center, so it is <span class="c-lav">60</span>/360 = 1/6 of the pizza.`,
      `Sector Area Theorem: ${al} = (${m}/360)π${r}². The pizza with radius <span class="c-gold">12</span> inches has area 144π, so the 60° slice has <span class="c-peri">24π ≈ 75.4</span> square inches and the 300° rest has <span class="c-peri">120π</span>.`,
      `An arc has two numbers: its measure ${m} in degrees and its length ${ell} in inches or feet. Arc Length Theorem: ${ell} = (${m}/360) · 2π${r}, so the slice’s crust is 1/6 of 24π, <span class="c-pink">4π ≈ 12.57</span> inches. A bigger radius makes ${ell} longer but leaves ${m} the same.`,
      `A dog on a 15-foot rope tied to a corner of a 12-by-10-foot shed reaches a 270° sector of radius 15, plus two 90° sectors where the rope bends around the shed’s corners (radius 3 and radius 5): 177.25π, about 557 square feet.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="fill" d="M${C} L${A} A${R} ${R} 0 0 0 ${B} Z" fill="${PERI}" fill-opacity="0.38" stroke="none"/>
        <path data-a="rim" pathLength="1" d="${circ(R)}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <path data-a="ring" d="${circ(RING)}" stroke="#FFFFFF" stroke-width="1" fill="none"/>
        <path data-a="div" pathLength="1" d="M${C} L${pt(180)}" stroke="${GRAY}" stroke-width="1.5" fill="none"/>
        <path data-a="div" pathLength="1" d="M${C} L${pt(240)}" stroke="${GRAY}" stroke-width="1.5" fill="none"/>
        <path data-a="div" pathLength="1" d="M${C} L${pt(300)}" stroke="${GRAY}" stroke-width="1.5" fill="none"/>
        <path data-a="rad" pathLength="1" d="M${C} L${pt(0)}" stroke="${GOLD}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <text data-a="radL" x="${C[0] + 72}" y="${C[1] - 8}" text-anchor="middle" fill="${GOLD}" font-size="14">12 in</text>
        <path data-a="radii" pathLength="1" d="M${A} L${C} L${B}" stroke="${GOLD}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="ang" pathLength="1" d="M${a0} A24 24 0 0 0 ${a1}" stroke="${LAV}" stroke-width="2.5" fill="none"/>
        <text data-a="angL" x="${angL[0]}" y="${angL[1] + 5}" text-anchor="middle" fill="${LAV}" font-size="14">60°</text>
        <path data-a="crust" pathLength="1" d="M${A} A${R} ${R} 0 0 0 ${B}" stroke="${PINK}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <circle data-a="O" cx="${C[0]}" cy="${C[1]}" r="4.5" fill="#FFFFFF"/>
        <text data-a="names" x="${nO[0]}" y="${nO[1] + 5}" text-anchor="middle" fill="#FFFFFF" font-size="16" font-style="italic">O</text>
        <text data-a="names" x="${nA[0] + 4}" y="${nA[1] + 4}" text-anchor="middle" fill="#FFFFFF" font-size="16" font-style="italic">A</text>
        <text data-a="names" x="${nB[0] - 4}" y="${nB[1] + 4}" text-anchor="middle" fill="#FFFFFF" font-size="16" font-style="italic">B</text>
        <text data-a="mL" x="${C[0]}" y="30" text-anchor="middle" fill="${LAV}" font-size="17"><tspan font-style="italic" data-fly-src="m">m</tspan> = 60°</text>
        <text data-a="share" x="375" y="66" text-anchor="middle" fill="#FFFFFF" font-size="20"><tspan fill="${LAV}">60</tspan>/360 = 1/6</text>
        <text data-a="shareN" x="375" y="88" text-anchor="middle" fill="${GRAY}" font-size="13">six slices fill the pizza</text>
        <text data-a="aF" x="375" y="146" text-anchor="middle" fill="#FFFFFF" font-size="20"><tspan fill="${PERI}" font-style="italic" data-fly-src="alpha">α</tspan> = 24π in²</text>
        <text data-a="aN" x="375" y="168" text-anchor="middle" fill="${GRAY}" font-size="13">1/6 of 144π ≈ 75.4</text>
        <text data-a="lF" x="375" y="222" text-anchor="middle" fill="#FFFFFF" font-size="20"><tspan fill="${PINK}" data-fly-src="ell">ℓ</tspan> = 4π in</text>
        <text data-a="lN" x="375" y="244" text-anchor="middle" fill="${GRAY}" font-size="13">1/6 of 24π ≈ 12.57</text>`,
      steps: [['grid', 'fade', 0, 400], ['rim', 'draw', 100, 650], ['ring', 'fade', 500, 300], ['O', 'pop', 650, 250],
        ['rad', 'draw', 700, 350], ['radL', 'fade', 950, 250], ['radii', 'draw', 1000, 450], ['ang', 'draw', 1300, 250], ['angL', 'fade', 1400, 250],
        ['names', 'fade', 1300, 300], ['mL', 'fade', 1550, 300], ['div', 'draw', 1650, 400], ['share', 'fade', 1900, 300], ['shareN', 'fade', 2000, 250],
        ['fill', 'fade', 2150, 400], ['aF', 'fade', 2250, 300], ['aN', 'fade', 2350, 250],
        ['crust', 'draw', 2450, 400], ['lF', 'fade', 2600, 300], ['lN', 'fade', 2700, 250]],
      end: 3000,
    },
    parts: [
      { title: 'A 60° slice of pizza', beat: 'pizza', still: 'slice' },
      { title: 'Sector, arc and its measure', beat: 'sector', still: 'arc-m' },
      { title: 'The slice’s area: 60/360 of 144π', beat: 'pizza-area', still: 'fraction' },
      { title: 'Any angle: the Sector Area Theorem', beat: 'any-angle', still: 'sector-theorem' },
      { title: 'The rest of the pizza: 300°', beat: 'rest', still: 'rest-q' },
      { title: 'The crust: 4π inches', beat: 'crust', still: 'crust-a' },
      { title: 'Measure or length: ℓ = (m/360) · 2πr', beat: 'm-vs-l', still: 'arc-theorem' },
      { title: 'Your turn: a dog tied to a shed', beat: 'bulldog', still: 'reach-corners' },
    ],
    guesses: [
      { beat: 'slice-q', q: 'The 60° slice’s share of the pizza', opts: { sixtieth: '1/60 of the pizza', sixth: '1/6 of the pizza', third: '1/3 of the pizza' }, right: 'sixth' },
      { beat: 'rest-q', q: 'Area of the rest of the pizza (300°)', opts: { a300: '300π in²', a120: '120π in²', a144: '144π in²' }, right: 'a120' },
      { beat: 'your-turn', q: 'Your turn: ground the dog can reach', opts: { a530: 'About 530 ft²', a557: 'About 557 ft²', a707: 'About 707 ft²' }, right: 'a557', see: 'your-turn-sum' },
    ],
  };
})();
