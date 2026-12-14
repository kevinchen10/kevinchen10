// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the Shortest Segment Theorem as the
// lesson draws it: the straight shore ℓ, the ship S, a gray slanted segment and white SB (4.39) reaching ℓ, then the gold
// perpendicular SA (3) with its square at A, △SAB shaded, the periwinkle ∠B, the angles 1 and 2 at A, and the goal rows
// "∡2 > ∡B" and "SB > SA" as the lesson writes them. "perpendicular segment" and "SB > SA" fly into the statement.
(function () {
  const RAD = Math.PI / 180, Y = 240, S = [200, 60], A = [200, Y], B = [392, Y], U = 60; // 60 px to a unit: SA = 3
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const W = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
  // the ship sits on S, as in the lesson: hull, mast and sail
  const k = S[1] - 6, x = S[0];
  const ship = `M${x - 18} ${k - 9} H${x + 18} L${x + 12} ${k} H${x - 12} Z M${x} ${k - 9} V${k - 36} M${x + 3} ${k - 35} V${k - 14} H${x + 17} Z`;
  // ∠B: from B toward A (heading 180°) round to B toward S
  const hS = 180 - Math.atan2(Y - S[1], B[0] - S[0]) / RAD, r = 34;
  const pt = (h) => [B[0] + r * Math.cos(h * RAD), B[1] - r * Math.sin(h * RAD)];
  const arcB = `M${f(pt(180))} A${r} ${r} 0 0 1 ${f(pt(hS))}`;
  const wedgeB = `M${f(B)} L${f(pt(180))} A${r} ${r} 0 0 1 ${f(pt(hS))} Z`;
  const sb = Math.hypot(B[0] - S[0], B[1] - S[1]) / U; // 4.39
  const chevL = (cx, cy) => `M${cx + 9} ${cy - 6} L${cx} ${cy} L${cx + 9} ${cy + 6}`, chevR = (cx, cy) => `M${cx - 9} ${cy - 6} L${cx} ${cy} L${cx - 9} ${cy + 6}`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-teal">distance</span> = the <span data-fly="perp"><span class="c-gold">perpendicular segment</span></span><br><span data-fly="sbsa"><i>SB</i> &gt; <span class="c-gold"><i>SA</i></span></span> for every other <i>B</i> on ℓ`,
    keep: [
      'From S to line ℓ, the <span class="c-gold">perpendicular segment SA</span> (<span class="c-teal">3</span>) is shorter than any slanted one, like SB (<span class="c-teal">4.39</span>). Why: the right angle at A is larger than <span class="c-peri">∠B</span>, and the longer side of △SAB lies across from it.',
      'So the distance from a point to a line is the length of its <span class="c-gold">perpendicular segment</span>. In right triangle COR, O is <span class="c-gold">ON</span> = <span class="c-teal">2.4</span> from line CR; OC and OR slant, so they are longer.',
      'Between two parallel lines, every <span class="c-gold">perpendicular segment</span> has the same length (<span class="c-teal">2.5</span>). The diagonal <span class="c-lav">AD</span> makes equal <span class="c-pink">alternate interior angles</span>, so △ABD ≅ △DCA by ASA and AB = CD.',
      'That length is the distance between the parallel lines. Line m, <span class="c-teal">2 cm</span> above ℓ, and line n, <span class="c-teal">3 cm</span> below it, are <span class="c-teal">5 cm</span> apart, not 1 cm.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="ell" pathLength="1" d="M15 ${Y} H455" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="ellH" d="${chevL(15, Y)} ${chevR(455, Y)}" stroke="#FFFFFF" stroke-width="2.5" ${W}/>
        <text data-a="ellH" x="455" y="${Y - 12}" text-anchor="end" fill="#FFFFFF" font-style="italic">ℓ</text>
        <path data-a="fill" d="M${f(S)} L${f(A)} L${f(B)} Z" fill="#FFFFFF" fill-opacity="0.08" stroke="none"/>
        <path data-a="ship" d="${ship}" stroke="#FFFFFF" stroke-width="2" ${W}/>
        <circle data-a="pS" cx="${S[0]}" cy="${S[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="pS" x="${S[0] - 12}" y="${S[1] + 8}" text-anchor="end" fill="#FFFFFF" font-style="italic">S</text>
        <path data-a="gray" pathLength="1" d="M${f(S)} L425 ${Y}" stroke="#888888" stroke-width="1.5" ${W}/>
        <path data-a="sb" pathLength="1" d="M${f(S)} L${f(B)}" stroke="#FFFFFF" stroke-width="2.5" ${W}/>
        <circle data-a="pB" cx="${B[0]}" cy="${B[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="pB" x="${B[0]}" y="${Y + 26}" text-anchor="middle" fill="#FFFFFF" font-style="italic">B</text>
        <text data-a="sbL" x="${(S[0] + B[0]) / 2 + 14}" y="${(S[1] + B[1]) / 2 - 12}" fill="#5CD0B3" font-size="17">${sb.toFixed(2)}</text>
        <path data-a="sa" pathLength="1" d="M${f(S)} L${f(A)}" stroke="#F0AC5F" stroke-width="3" ${W}/>
        <circle data-a="pA" cx="${A[0]}" cy="${A[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="pA" x="${A[0]}" y="${Y + 26}" text-anchor="middle" fill="#FFFFFF" font-style="italic">A</text>
        <path data-a="sq" d="M${A[0] + 14} ${Y} V${Y - 14} H${A[0]}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <text data-a="saL" x="${A[0] + 12}" y="155" fill="#5CD0B3" font-size="17">3</text>
        <text data-a="perpL" x="${A[0] - 14}" y="155" text-anchor="end" fill="#F0AC5F" font-size="16"><tspan data-fly-src="perp">perpendicular segment</tspan></text>
        <path data-a="wB" d="${wedgeB}" fill="#8C93F5" fill-opacity="0.18" stroke="none"/>
        <path data-a="arcB" pathLength="1" d="${arcB}" stroke="#8C93F5" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="n12" x="${A[0] - 18}" y="${Y - 10}" text-anchor="middle" fill="#FFFFFF" font-size="15">1</text>
        <text data-a="n12" x="${A[0] + 24}" y="${Y - 10}" text-anchor="middle" fill="#FFFFFF" font-size="15">2</text>
        <text data-a="row1" x="300" y="86" fill="#FFFFFF">∡2 &gt; <tspan fill="#8C93F5">∡B</tspan></text>
        <text data-a="row0" x="300" y="52" fill="#FFFFFF"><tspan data-fly-src="sbsa"><tspan font-style="italic">SB</tspan> &gt; <tspan fill="#F0AC5F" font-style="italic">SA</tspan></tspan></text>`,
      steps: [['ell', 'draw', 0, 500], ['ellH', 'fade', 400, 250], ['ship', 'fade', 300, 400], ['pS', 'pop', 450, 300],
        ['gray', 'draw', 700, 400], ['sb', 'draw', 950, 450], ['pB', 'pop', 1250, 250], ['sbL', 'fade', 1350, 300],
        ['sa', 'draw', 1550, 450], ['pA', 'pop', 1900, 250], ['sq', 'pop', 1950, 250], ['saL', 'fade', 2000, 300], ['perpL', 'fade', 2050, 350],
        ['fill', 'fade', 2300, 300], ['arcB', 'draw', 2300, 300], ['wB', 'fade', 2300, 300], ['n12', 'fade', 2350, 250],
        ['row1', 'fade', 2500, 300], ['row0', 'fade', 2700, 300]],
      end: 3000,
    },
    strip: [
      { svg: '<path d="M8 30 L54 12"/><circle cx="8" cy="30" r="3" fill="#FFFFFF" stroke="none"/><circle cx="54" cy="12" r="3" fill="#FFFFFF" stroke="none"/>', value: 'the segment', label: 'between two points', beat: 'shortest-idea' },
      { svg: '<path d="M2 36 H60"/><path d="M26 7 V36" stroke="#F0AC5F"/><path d="M32 36 V30 H26" stroke-width="1.6"/><circle cx="26" cy="7" r="3" fill="#FFFFFF" stroke="none"/>', value: 'the perpendicular', label: 'from a point to a line', beat: 'definition-point' },
      { svg: '<path d="M2 6 H60 M2 36 H60"/><path d="M18 6 V36 M44 6 V36" stroke="#F0AC5F"/>', value: 'any perpendicular', label: 'between parallel lines', beat: 'definition-lines' },
    ],
    parts: [
      { title: 'How far is the ship from shore?', beat: 'ship', still: 'how-far' },
      { title: 'The perpendicular is shortest', beat: 'straight-shore', still: 'name-perp' },
      { title: 'Why SB > SA: compare angles', beat: 'triangle-sab', still: 'shortest' },
      { title: 'Distance from a point to a line', beat: 'shortest-thm', still: 'definition-point' },
      { title: 'The surfer’s paths and △COR', beat: 'confess', still: 'cor-on' },
      { title: 'Parallel lines stay 2.5 apart', beat: 'two-lines', still: 'slide-gap' },
      { title: 'Why AB = CD: a diagonal and ASA', beat: 'why-gap', still: 'equal-sides' },
      { title: 'Your turn: lines m and n', beat: 'mn-setup', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'exterior-b', q: 'Exterior ∡1 compared with ∡B', opts: { gt: '∡1 is larger', eq: 'Equal', lt: '∡B is larger' }, right: 'gt' },
      { beat: 'asa', q: 'Why △ABD ≅ △DCA', opts: { sas: 'SAS (side, angle, side)', asa: 'ASA (angle, side, angle)', sss: 'SSS (three sides)' }, right: 'asa' },
      { beat: 'your-turn', q: 'Your turn: how far apart are m and n?', opts: { c1: '1 cm', c5: '5 cm', c6: '6 cm', c25: '2.5 cm' }, right: 'c5' },
    ],
  };
})();
