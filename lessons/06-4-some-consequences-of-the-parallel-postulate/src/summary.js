// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the opening's Earth (drawn wider than
// to scale, as in the lesson): the two parallel lines of sunlight ℓ₁ and ℓ₂, the teal 500 miles from Syene to Alexandria,
// the lavender transversal t from Alexandria through Earth's center, the gold ∠1 = 7.5° at Alexandria sliding down t onto
// ∠2 at the center (equal corresponding angles), then the teal 48 × 500 = 24,000 miles. "ℓ₁ ∥ ℓ₂", "∡1" and "∡2" fly into
// the Corresponding Angles Property.
(function () {
  const RAD = Math.PI / 180, O = [200, 250], R = 140, TOP = 46;
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const at = (h, r = R, c = O) => [c[0] + r * Math.cos(h * RAD), c[1] - r * Math.sin(h * RAD)];
  const S = at(90), A = at(110), u = [Math.cos(110 * RAD), -Math.sin(110 * RAD)];
  const along = (P, k) => [P[0] + k * u[0], P[1] + k * u[1]];
  const tA = along(O, -26), tB = along(A, 78), r = 34;
  const W = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
  // a chevron head at q pointing along (ux, uy)
  const head = (q, ux, uy) => { const b = [q[0] - 9 * ux, q[1] - 9 * uy], n = [-uy * 6, ux * 6]; return `M${f([b[0] + n[0], b[1] + n[1]])} L${f(q)} L${f([b[0] - n[0], b[1] - n[1]])}`; };
  const vHeads = (x, y0, y1) => `${head([x, y0], 0, -1)} ${head([x, y1], 0, 1)}`;
  const chevDown = (x, y) => `M${x - 6} ${y - 5} L${x} ${y + 3} L${x + 6} ${y - 5}`;
  // ∠1 (or ∠2): from straight up round to t's upward ray, about the origin
  const arc = `M0 ${-r} A${r} ${r} 0 0 0 ${(r * u[0]).toFixed(1)} ${(r * u[1]).toFixed(1)}`;
  const wedge = `M0 0 L0 ${-r} A${r} ${r} 0 0 0 ${(r * u[0]).toFixed(1)} ${(r * u[1]).toFixed(1)} Z`;
  const corner = (P, n) => `<g transform="translate(${f(P)})"><path data-a="fill${n}" d="${wedge}" fill="#F0AC5F" fill-opacity="0.22" stroke="none"/>` +
    `<path data-a="arc${n}" pathLength="1" d="${arc}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
  const m = (n) => `<tspan data-fly-src="m${n}">∡${n}</tspan>`;
  const sunC = [176, 24];
  const rays = Array.from({ length: 8 }, (_, i) => { const h = i * 45 + 22.5; return `M${f(at(h, 11, sunC))} L${f(at(h, 16, sunC))}`; }).join(' ');
  window.LESSON_SUMMARY = {
    key: `If <span data-fly="par">ℓ<sub>1</sub> ∥ ℓ<sub>2</sub></span>, then <span data-fly="m1"><span class="c-gold">∡1</span></span> = <span data-fly="m2"><span class="c-gold">∡2</span></span>`,
    keep: [
      'A converse needs its own proof. “Vertical angles are equal” is true, but its converse is false: two separate 40° angles are equal without being vertical angles.',
      'Parallel lines cut by a <span class="c-lav">transversal</span> make equal <span class="c-gold">corresponding angles</span>. The proof is indirect: if ∡1 ≠ ∡2, a line ℓ₃ through P with ∡3 = ∡2 would be a second parallel to ℓ₂, which the Parallel Postulate forbids.',
      'Corollaries follow: <span class="c-pink">alternate interior</span> angles are equal, <span class="c-peri">same-side interior</span> angles add to 180°, and a line ⊥ one of two parallels is ⊥ the other. In CHIN, (6x + 1) + (9x − 1) = 180, so x = 12.',
      'Eratosthenes treated sunlight as parallel, so ∠2 at Earth’s center equals ∠1 = <span class="c-gold">7.5°</span>, which is 1/48 of 360°. The Earth is about <span class="c-teal">48 × 500 = 24,000 miles</span> around.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="earth" pathLength="1" d="M${f(at(160))} A${R} ${R} 0 0 1 ${f(at(20))}" stroke="#FFFFFF" stroke-width="2" ${W}/>
        <text data-a="earthL" x="262" y="186" fill="#888888" style="font-size:13px">Earth</text>
        <circle data-a="sun" cx="${sunC[0]}" cy="${sunC[1]}" r="7" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="sun" d="${rays}" stroke="#FFFFFF" stroke-width="2" ${W}/>
        <path data-a="l1" pathLength="1" d="M${A[0].toFixed(1)} ${TOP} V${(A[1] + 24).toFixed(1)}" stroke="#FFFFFF" stroke-width="2.5" ${W}/>
        <path data-a="l2" pathLength="1" d="M${S[0]} ${TOP} V${O[1] + 14}" stroke="#FFFFFF" stroke-width="2.5" ${W}/>
        <path data-a="heads" d="${vHeads(A[0], TOP, A[1] + 24)} ${vHeads(S[0], TOP, O[1] + 14)}" stroke="#FFFFFF" stroke-width="2.5" ${W}/>
        <text data-a="heads" x="${(A[0] + 8).toFixed(1)}" y="62" fill="#FFFFFF" font-style="italic" style="font-size:16px">ℓ₁</text>
        <text data-a="heads" x="${S[0] + 8}" y="62" fill="#FFFFFF" font-style="italic" style="font-size:16px">ℓ₂</text>
        <path data-a="marks" d="${chevDown(A[0], 76)} ${chevDown(S[0], 76)}" stroke="#FFFFFF" stroke-width="2.5" ${W}/>
        <text data-a="par" x="236" y="34" fill="#FFFFFF" style="font-size:17px"><tspan data-fly-src="par">ℓ₁ ∥ ℓ₂</tspan></text>
        <text data-a="par" x="236" y="52" fill="#888888" style="font-size:13px">sunlight</text>
        <path data-a="miles" pathLength="1" d="M${f(S)} A${R} ${R} 0 0 0 ${f(A)}" stroke="#5CD0B3" stroke-width="4" ${W}/>
        <text data-a="milesL" x="${((A[0] + S[0]) / 2).toFixed(1)}" y="92" text-anchor="middle" fill="#5CD0B3" style="font-size:12px">500</text>
        <text data-a="milesL" x="${((A[0] + S[0]) / 2).toFixed(1)}" y="105" text-anchor="middle" fill="#5CD0B3" style="font-size:12px">miles</text>
        <circle data-a="cities" cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r="4.5" fill="#FFFFFF"/><circle data-a="cities" cx="${S[0]}" cy="${S[1]}" r="4.5" fill="#FFFFFF"/>
        <text data-a="cities" x="${(A[0] - 14).toFixed(1)}" y="${(A[1] - 3).toFixed(1)}" text-anchor="end" fill="#FFFFFF" style="font-size:14px">Alexandria</text>
        <text data-a="cities" x="${S[0] + 10}" y="${S[1] - 6}" fill="#FFFFFF" style="font-size:14px">Syene</text>
        <circle data-a="center" cx="${O[0]}" cy="${O[1]}" r="4.5" fill="#FFFFFF"/>
        <text data-a="center" x="${O[0] - 12}" y="${O[1] + 20}" text-anchor="end" fill="#888888" style="font-size:13px">Earth’s center</text>
        <path data-a="t" pathLength="1" d="M${f(tA)} L${f(tB)}" stroke="#C08CE8" stroke-width="2.5" ${W}/>
        <path data-a="tHead" d="${head(tB, u[0], u[1])} ${head(tA, -u[0], -u[1])}" stroke="#C08CE8" stroke-width="2.5" ${W}/>
        <text data-a="tHead" x="${(tB[0] - 14).toFixed(1)}" y="${(tB[1] + 14).toFixed(1)}" text-anchor="end" fill="#C08CE8" font-style="italic">t</text>
        ${corner(A, 1)}
        <text data-a="lab1" x="${(A[0] - 26).toFixed(1)}" y="${(A[1] - 40).toFixed(1)}" text-anchor="end" fill="#F0AC5F" style="font-size:15px">${m(1)} = 7.5°</text>
        <g data-a="slideOn"><g data-a="slide" data-from="${f(A)}" data-to="${O[0]} ${O[1]}" data-leave style="opacity:0"><path d="${wedge}" fill="#F0AC5F" fill-opacity="0.35" stroke="#F0AC5F" stroke-width="2"/></g></g>
        ${corner(O, 2)}
        <text data-a="lab2" x="${O[0] + 12}" y="${O[1] - 22}" fill="#F0AC5F" style="font-size:15px">${m(2)} = 7.5°</text>
        <text data-a="frac" x="455" y="262" text-anchor="end" fill="#888888" style="font-size:13px">7.5° is 1/48 of 360°</text>
        <text data-a="total" x="455" y="285" text-anchor="end" fill="#5CD0B3" style="font-size:16px">48 × 500 = 24,000 miles</text>`,
      steps: [['earth', 'draw', 0, 600], ['earthL', 'fade', 300, 300], ['sun', 'fade', 250, 300],
        ['l1', 'draw', 400, 450], ['l2', 'draw', 500, 500], ['heads', 'fade', 900, 250], ['marks', 'pop', 1000, 250], ['par', 'fade', 1050, 300],
        ['miles', 'draw', 1100, 300], ['milesL', 'fade', 1250, 250], ['cities', 'pop', 1150, 300], ['center', 'pop', 1350, 300],
        ['t', 'draw', 1450, 450], ['tHead', 'fade', 1850, 200],
        ['arc1', 'draw', 1900, 300], ['fill1', 'fade', 1900, 300], ['lab1', 'fade', 2000, 250],
        ['slideOn', 'fade', 2150, 80], ['slide', 'move', 2200, 500], ['arc2', 'draw', 2650, 200], ['fill2', 'fade', 2650, 250], ['lab2', 'fade', 2700, 250],
        ['frac', 'fade', 2750, 200], ['total', 'fade', 2800, 200]],
      end: 3000,
    },
    strip: [
      { svg: '<path d="M2 9 H60 M2 33 H60"/><path d="M36 3 L26 39" stroke="#C08CE8"/><path d="M41.3 9 A7 7 0 0 0 36.2 2.3" stroke="#F0AC5F"/><path d="M34.7 33 A7 7 0 0 0 29.6 26.3" stroke="#F0AC5F"/>', value: 'equal', label: 'corresponding angles', beat: 'property' },
      { svg: '<path d="M2 9 H60 M2 33 H60"/><path d="M36 3 L26 39" stroke="#C08CE8"/><path d="M27.3 9 A7 7 0 0 0 32.4 15.7" stroke="#EE8FC6"/><path d="M34.7 33 A7 7 0 0 0 29.6 26.3" stroke="#EE8FC6"/>', value: 'equal', label: 'alternate interior angles', beat: 'alt-name' },
      { svg: '<path d="M2 9 H60 M2 33 H60"/><path d="M36 3 L26 39" stroke="#C08CE8"/><path d="M41.3 9 A7 7 0 0 1 32.4 15.7" stroke="#8C93F5"/><path d="M34.7 33 A7 7 0 0 0 29.6 26.3" stroke="#8C93F5"/>', value: 'sum 180°', label: 'same-side interior angles', beat: 'same-side-name' },
      { svg: '<path d="M2 9 H60 M2 33 H60"/><path d="M31 3 V39" stroke="#C08CE8"/><path d="M25 9 V3 H31 M25 33 V27 H31" stroke="#F0AC5F" stroke-width="1.6"/>', value: '⊥ both', label: 'a line ⊥ one parallel', beat: 'perp-property' },
    ],
    parts: [
      { title: 'Sunlight and the angle at the center', beat: 'eratosthenes', still: 'transversal-t' },
      { title: 'A converse needs its own proof', beat: 'confess', still: 'converse-trap' },
      { title: 'Proof: two parallels through P', beat: 'setup-proof', still: 'l3-parallel' },
      { title: 'Alternate and same-side angles', beat: 'cor-setup', still: 'same-side-guess' },
      { title: 'Upright on one, upright on both', beat: 'turn-m', still: 'perp-turn' },
      { title: 'Tests and properties are converses', beat: 'tests-vs-properties' },
      { title: 'Your turn: find x in CHIN', beat: 'chin-setup', still: 'your-turn' },
      { title: '24,000 miles around', beat: 'to-scale', still: 'resolve' },
    ],
    guesses: [
      { beat: 'center-guess', q: 'Size of ∠2 at Earth’s center', opts: { d7: '7.5°', d82: '82.5°', d172: '172.5°' }, right: 'd7' },
      { beat: 'converse-trap', q: 'Equal angles must be vertical angles?', opts: { true: 'True', false: 'False' }, right: 'false' },
      { beat: 'which-rule', q: 'Rule broken by two parallels through P', opts: { pp: 'The Parallel Postulate', prot: 'The Protractor Postulate', ext: 'The Exterior Angle Theorem' }, right: 'pp' },
      { beat: 'alt-guess', q: 'Why ∡2 = ∡3 (alternate interior)', opts: { vert: '∠3 and ∠1 are vertical; ∡1 = ∡2', lp: '∠2 and ∠3 form a linear pair', look: 'They look the same size' }, right: 'vert' },
      { beat: 'same-side-guess', q: 'Same-side interior ∠3 and ∠4', opts: { supp: 'They add up to 180°', eq: 'They are equal', comp: 'They add up to 90°' }, right: 'supp' },
      { beat: 'your-turn', q: 'Your turn: x in CHIN', opts: { x12: 'x = 12', x23: 'x = 2/3', x6: 'x = 6', x18: 'x = 18' }, right: 'x12' },
      { beat: 'fraction', q: 'What part of 360° is 7.5°?', opts: { f24: '1/24', f36: '1/36', f48: '1/48', f75: '1/75' }, right: 'f48', see: 'resolve' },
    ],
  };
})();
