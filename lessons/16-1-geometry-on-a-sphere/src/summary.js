// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's two big pictures, drawn from
// true 3D points: on the left sphere, the gold line ℓ (the equator), the point P above it, and the teal line m through P, which
// crosses ℓ twice (one crossing in front, one behind), so m is no parallel; on the right sphere (tipped further, as the lesson
// tips it for triangles), the triangle with P at the pole of ℓ and A, B on ℓ 60° apart: right angles at A and B, a lavender 60°
// at P, and the sum 240°. "ℓ" and "m" fly into the key.
(function () {
  const GOLD = '#F0AC5F', TEAL = '#5CD0B3', LAV = '#C08CE8', GRAY = '#888888', WHITE = '#FFFFFF';
  const RAD = Math.PI / 180, R = 92;
  const ll = (lat, lon) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.sin(lat * RAD)];
  const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const n = Math.hypot(...a); return a.map((v) => v / n); };
  // a view of a unit sphere centered at (cx, cy), seen from `pitch` degrees above its equator: x right, y toward the viewer, z up
  const view = (cx, cy, pitch) => {
    const c = Math.cos(pitch * RAD), s = Math.sin(pitch * RAD);
    const pr = (p) => [+(cx + R * p[0]).toFixed(1), +(cy - R * (p[2] * c - p[1] * s)).toFixed(1)];
    const depth = (p) => p[1] * c + p[2] * s;
    // a great or small circle sampled by t, split into its front and back runs
    const runs = (f, n = 180) => {
      const front = [], back = [];
      let cur = null, side = null;
      for (let i = 0; i <= n; i++) {
        const p = f(i / n), sd = depth(p) >= 0;
        if (sd !== side) { if (cur && cur.length > 1) (side ? front : back).push(cur); cur = cur ? [cur[cur.length - 1]] : []; side = sd; }
        cur.push(pr(p));
      }
      if (cur && cur.length > 1) (side ? front : back).push(cur);
      const d = (rs) => rs.map((r) => `M${r.join(' L')}`).join(' ');
      return { front: d(front), back: d(back) };
    };
    return { pr, depth, runs };
  };
  // a great circle with unit normal n, started at the point u on it
  const great = (n, u) => { const v = cross(n, u); return (t) => add(u.map((x) => x * Math.cos(2 * Math.PI * t)), v, Math.sin(2 * Math.PI * t)); };

  // ---- the left sphere: ℓ, P and m
  const L = view(118, 148, 20), P = ll(52, 20), eq = [0, 0, 1];
  const ellR = L.runs((t) => ll(0, 360 * t - 90));
  const nM = unit(cross(P, ll(0, -50))), mR = L.runs(great(nM, unit(ll(0, -50))));
  const X1 = unit(cross(nM, eq)), X2 = X1.map((v) => -v);
  const [xF, xB] = L.depth(X1) > 0 ? [X1, X2] : [X2, X1];
  const pP = L.pr(P), pXF = L.pr(xF), pXB = L.pr(xB), pO = L.pr([0, 0, 0]);

  // ---- the right sphere: triangle ABP, P at the pole of ℓ
  const V = view(352, 152, 35), TOP = [0, 0, 1], A = ll(0, -30), B = ll(0, 30);
  const ellT = V.runs((t) => ll(0, 360 * t - 90));
  const arc = (f, n = 40) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(V.pr(f(i / n))); return `M${pts.join(' L')}`; };
  const sides = `${arc((t) => ll(90 - 90 * t, -30))} ${arc((t) => ll(90 - 90 * t, 30))}`;
  const base = arc((t) => ll(0, -30 + 60 * t));
  const fill = `${arc((t) => ll(90 - 90 * t, -30))} ${arc((t) => ll(0, -30 + 60 * t)).replace('M', 'L')} ${arc((t) => ll(90 * t, 30)).replace('M', 'L')} Z`;
  // a right-angle mark inside the triangle at a corner on ℓ: along ℓ toward the other corner, then up the side
  const mark = (Q, lonDir, k = 0.11) => {
    const along = unit(cross(TOP, Q)).map((v) => v * lonDir), up = TOP;
    return `M${V.pr(add(Q, along, k))} L${V.pr(add(add(Q, along, k), up, k))} L${V.pr(add(Q, up, k))}`;
  };
  const angP = arc((t) => ll(78, -30 + 60 * t), 20);
  const pTop = V.pr(TOP), pA = V.pr(A), pB = V.pr(B);

  const it = (s, c, src) => `<tspan font-style="italic" fill="${c}"${src ? ` data-fly-src="${src}"` : ''}>${s}</tspan>`;
  const ell = '<span class="c-gold"><i>ℓ</i></span>', m = '<span class="c-teal"><i>m</i></span>';
  const angle = (v) => `∠<i>${v}</i>`, aP = `<span class="c-lav">∠<i>P</i></span>`;
  const gc = '<span class="c-gold">great circles</span>', sc = '<span class="c-peri">small circle</span>';
  window.LESSON_SUMMARY = {
    key: `<span style="white-space:nowrap">Every line <span data-fly="m">${m}</span> through <i>P</i></span> <span style="white-space:nowrap">meets <span data-fly="ell">${ell}</span>: no parallels</span><br><span style="white-space:nowrap">${angle('A')} + ${angle('B')} + ${aP} &gt; 180°</span>`,
    keep: [
      `On a sphere the “lines” are ${gc}: the circles cut by a plane through the center O, as big as a circle on the sphere can be. A plane that misses O cuts a ${sc}, like <span class="c-peri"><i>k</i></span>, which is not a line.`,
      `Any two lines meet. Their planes both contain O, so they share a line through O, and it pierces the sphere on both. Through P there is no line parallel to ${ell}, so the Parallel Postulate fails: sphere geometry is non-Euclidean.`,
      'Two points lie on exactly one line, unless they are polar points, straight across the sphere from each other; then every plane through them cuts a line, so a polar pair counts as one point. A line has no endpoints but a finite length, 2π<i>r</i>.',
      `Triangle ABP has right angles at A and B and ${aP} = <span class="c-lav">60°</span>: its angles add to 240°, not 180°. Open ${aP} to 90° and one triangle has three right angles, 270°.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<circle data-a="sph1" cx="118" cy="148" r="${R}" stroke="${WHITE}" stroke-width="2.2" fill="none" pathLength="1" transform="rotate(-90 118 148)"/>
        <path data-a="ellB" d="${ellR.back}" stroke="${GRAY}" stroke-width="1.3" stroke-dasharray="5 4" fill="none"/>
        <path data-a="ell" pathLength="1" d="${ellR.front}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="ellL" x="${118 - R - 18}" y="152" fill="${GOLD}" style="font-size:20px">${it('ℓ', GOLD, 'ell')}</text>
        <circle data-a="O" cx="${pO[0]}" cy="${pO[1]}" r="3.5" fill="${WHITE}"/>
        <text data-a="O" x="${pO[0] - 15}" y="${pO[1] + 15}" fill="${WHITE}" style="font-size:14px">O</text>
        <circle data-a="P" cx="${pP[0]}" cy="${pP[1]}" r="4.5" fill="${WHITE}"/>
        <text data-a="P" x="${pP[0] + 2}" y="${pP[1] - 10}" fill="${WHITE}" style="font-size:15px">P</text>
        <path data-a="mB" d="${mR.back}" stroke="${TEAL}" stroke-width="1.3" stroke-dasharray="5 4" stroke-opacity="0.7" fill="none"/>
        <path data-a="m" pathLength="1" d="${mR.front}" stroke="${TEAL}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="mL" x="${pP[0] + 4}" y="${pP[1] + 30}" fill="${TEAL}" style="font-size:20px">${it('m', TEAL, 'm')}</text>
        <circle data-a="hit" cx="${pXF[0]}" cy="${pXF[1]}" r="5.5" fill="${WHITE}"/>
        <circle data-a="hit" cx="${pXB[0]}" cy="${pXB[1]}" r="4" fill="none" stroke="${WHITE}" stroke-width="1.5"/>
        <text data-a="hitL" x="118" y="290" text-anchor="middle" fill="${GRAY}" style="font-size:14px">every two lines meet</text>
        <circle data-a="sph2" cx="352" cy="152" r="${R}" stroke="${WHITE}" stroke-width="2.2" fill="none" pathLength="1" transform="rotate(-90 352 152)"/>
        <path data-a="ellB2" d="${ellT.back}" stroke="${GRAY}" stroke-width="1.3" stroke-dasharray="5 4" fill="none"/>
        <path data-a="ell2" pathLength="1" d="${ellT.front}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="tfill" d="${fill}" fill="${WHITE}" fill-opacity="0.08" stroke="none"/>
        <path data-a="base" pathLength="1" d="${base}" stroke="${WHITE}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path data-a="sides" pathLength="1" d="${sides}" stroke="${WHITE}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <circle data-a="tpts" cx="${pTop[0]}" cy="${pTop[1]}" r="4.5" fill="${WHITE}"/>
        <circle data-a="tpts" cx="${pA[0]}" cy="${pA[1]}" r="4" fill="${WHITE}"/><circle data-a="tpts" cx="${pB[0]}" cy="${pB[1]}" r="4" fill="${WHITE}"/>
        <text data-a="tpts" x="${pTop[0] + 9}" y="${pTop[1] - 7}" fill="${WHITE}" style="font-size:15px">P</text>
        <text data-a="tpts" x="${pA[0] - 14}" y="${pA[1] + 18}" fill="${WHITE}" style="font-size:15px">A</text>
        <text data-a="tpts" x="${pB[0] + 4}" y="${pB[1] + 18}" fill="${WHITE}" style="font-size:15px">B</text>
        <path data-a="rt" d="${mark(A, -1)} ${mark(B, 1)}" stroke="${WHITE}" stroke-width="1.6" fill="none"/>
        <text data-a="rtL" x="${pA[0] + 12}" y="${pA[1] - 12}" fill="${WHITE}" style="font-size:13px">90°</text>
        <text data-a="rtL" x="${pB[0] - 36}" y="${pB[1] - 12}" fill="${WHITE}" style="font-size:13px">90°</text>
        <path data-a="angP" pathLength="1" d="${angP}" stroke="${LAV}" stroke-width="2.6" fill="none"/>
        <text data-a="angPL" x="${pTop[0]}" y="${pTop[1] + 38}" text-anchor="middle" fill="${LAV}" style="font-size:13px">60°</text>
        <text data-a="sum" x="352" y="290" text-anchor="middle" fill="${WHITE}" style="font-size:15px">90° + 90° + <tspan fill="${LAV}">60°</tspan> = 240°</text>`,
      steps: [
        ['sph1', 'draw', 0, 550], ['ellB', 'fade', 250, 300], ['ell', 'draw', 250, 500], ['ellL', 'fade', 600, 250], ['O', 'pop', 650, 250],
        ['P', 'pop', 850, 250], ['m', 'draw', 1000, 600], ['mB', 'fade', 1150, 400], ['mL', 'fade', 1350, 250], ['hit', 'pop', 1550, 300],
        ['hitL', 'fade', 1700, 300],
        ['sph2', 'draw', 1150, 550], ['ellB2', 'fade', 1350, 300], ['ell2', 'draw', 1350, 450], ['base', 'draw', 1700, 350],
        ['sides', 'draw', 1850, 450], ['tfill', 'fade', 2000, 400], ['tpts', 'pop', 2050, 300], ['rt', 'fade', 2250, 250], ['rtL', 'fade', 2300, 250],
        ['angP', 'draw', 2400, 300], ['angPL', 'fade', 2450, 250], ['sum', 'fade', 2550, 350],
      ],
      end: 2900,
    },
    parts: [
      { title: 'A straight walk around the globe', beat: 'globe', still: 'straight-path' },
      { title: 'Great circles are the lines', beat: 'cut', still: 'great-def' },
      { title: 'Two points, one line?', beat: 'two-pts-q', still: 'polar-def' },
      { title: 'Every two lines meet', beat: 'parallel-def', still: 'meet-why' },
      { title: 'No parallels: non-Euclidean', beat: 'no-parallel' },
      { title: 'A line closes up: 2πr long', beat: 'finite' },
      { title: 'A triangle over 180°', beat: 'angle', still: 'tri' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'hook-q', q: 'Lines through P that never cross ℓ', opts: { none: 'None', one: 'Exactly one', many: 'More than one' }, right: 'none', see: 'no-parallel' },
      { beat: 'two-pts-q', q: 'Lines through both A and B', opts: { one: 'Exactly one', two: 'Two', none: 'None' }, right: 'one' },
      { beat: 'meet-idea', q: 'The point both planes must contain', opts: { o: 'The center O', p: 'The point P', none: 'Nothing; they could miss' }, right: 'o', see: 'meet-why' },
      { beat: 'between-q', q: 'Exactly one of A, B, C between?', opts: { yes: 'Yes, exactly one', no: 'No' }, right: 'no' },
      { beat: 'ext-q', q: 'Exterior ∠PBX against ∠A', opts: { big: '∠PBX is larger', eq: 'They are equal', small: '∠PBX is smaller' }, right: 'eq' },
      { beat: 'sum-q', q: 'Angle sum of triangle ABP', opts: { s180: '180°', s240: '240°', s150: 'Less than 180°' }, right: 's240' },
      { beat: 'your-turn', q: 'Most right angles in one triangle', opts: { one: 'Only one', two: 'Two, like this one', three: 'Three' }, right: 'three', see: 'your-turn-why' },
    ],
  };
})();
