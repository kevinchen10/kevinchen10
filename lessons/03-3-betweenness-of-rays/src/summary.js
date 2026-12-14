// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the theorem's own figure: a half
// protractor centered at O, rays OA, OB, OC at the teal coordinates 0, 45, 105 (so 0 < 45 < 105 and OA-OB-OC), the two
// gold angles of 45° and 60° and the pink whole of 105°. The angle names in its sum fly into the theorem.
(function () {
  const O = [292, 258], R1 = 112, R2 = 138, L = 168, RAD = Math.PI / 180;
  const P = (r, deg) => [+(O[0] + r * Math.cos(deg * RAD)).toFixed(1), +(O[1] - r * Math.sin(deg * RAD)).toFixed(1)];
  const ticks = [], nums = [];
  for (let d = 0; d <= 180; d += 10) ticks.push(`M${P(R2 - (d % 30 ? 6 : 10), d)} L${P(R2, d)}`);
  for (let d = 30; d < 180; d += 30) nums.push(`<text x="${P(R2 - 20, d)[0]}" y="${P(R2 - 20, d)[1] + 4}" text-anchor="middle" fill="#888888" style="font-size:10px">${d}</text>`);
  const band = `M${O[0] - R2} ${O[1]} A${R2} ${R2} 0 0 1 ${O[0] + R2} ${O[1]} M${O[0] - R1} ${O[1]} A${R1} ${R1} 0 0 1 ${O[0] + R1} ${O[1]} M${O[0] - R2 - 10} ${O[1]} H${O[0] + R2 - 2}`;
  const ray = (deg) => {
    const tip = P(L, deg), h = (s) => [+(tip[0] + 10 * Math.cos((deg + 180 + s) * RAD)).toFixed(1), +(tip[1] - 10 * Math.sin((deg + 180 + s) * RAD)).toFixed(1)];
    return `M${O} L${tip} M${h(-32)} L${tip} L${h(32)}`;
  };
  const arc = (r, a, b) => `M${P(r, a)} A${r} ${r} 0 0 0 ${P(r, b)}`;
  const at = (r, deg, dx = 0, dy = 0) => { const p = P(r, deg); return `x="${p[0] + dx}" y="${p[1] + dy}"`; };
  const name = (t) => `<tspan font-style="italic">${t}</tspan>`;
  const nw = (t) => `<span style="white-space:nowrap">${t}</span>`;
  const ang = (n, c) => `<span class="${c}">∡<i>${n}</i></span>`;
  const teal = (t) => `<span class="c-teal">${t}</span>`;
  window.LESSON_SUMMARY = {
    key: `If <i>OA</i>‑<i>OB</i>‑<i>OC</i>, then ${nw(`<span data-fly="aob">${ang('AOB', 'c-gold')}</span> + <span data-fly="boc">${ang('BOC', 'c-gold')}</span> = <span data-fly="aoc">${ang('AOC', 'c-pink')}</span>`)}`,
    keep: [
      `Three rays from O in one half-turn get coordinates ${teal('<i>a</i>')}, ${teal('<i>b</i>')}, ${teal('<i>c</i>')} on one half protractor. OB is between OA and OC exactly when ${nw(teal('<i>a</i> &lt; <i>b</i> &lt; <i>c</i>'))} or ${nw(teal('<i>a</i> &gt; <i>b</i> &gt; <i>c</i>'))}: rays at ${teal('0')}, ${teal('45')}, ${teal('105')} put OB in the middle.`,
      `When one ray is between the other two, the two smaller angles add up to the whole: ${nw('<span class="c-gold">45°</span> + <span class="c-gold">60°</span> = <span class="c-pink">105°</span>')}. The proof turns each angle into a difference of coordinates (Protractor Postulate), adds, and substitutes.`,
      `A ray between an angle’s sides that splits it into two equal angles bisects it, and each half is ½ of the whole. With ER at ${teal('20')} and ED at ${teal('90')}, EX at ${teal('55')} makes two angles of <span class="c-gold">35°</span> in the <span class="c-pink">70°</span> angle.`,
      `Betweenness needs all three rays in one half-turn. At 8 a.m. the <span class="c-peri">date line</span> is not between the 3 p.m. and 10 p.m. rays; at 6 p.m. it is, with coordinates ${nw(teal('0 &lt; 45 &lt; 105'))}.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="band" pathLength="1" d="${band}" stroke="#888888" stroke-width="1.5" fill="none"/>
        <path data-a="ticks" d="${ticks.join(' ')}" stroke="#888888" stroke-width="1.2" fill="none"/>
        <g data-a="nums">${nums.join('')}</g>
        <path data-a="rayA" pathLength="1" d="${ray(0)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="rayB" pathLength="1" d="${ray(45)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path data-a="rayC" pathLength="1" d="${ray(105)}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle data-a="O" cx="${O[0]}" cy="${O[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="O" x="${O[0]}" y="${O[1] + 24}" text-anchor="middle" fill="#FFFFFF" font-style="italic">O</text>
        <text data-a="nA" ${at(L, 0, -6, 24)} text-anchor="middle" fill="#FFFFFF" font-style="italic">A</text>
        <text data-a="nB" ${at(L, 45, 4, 20)} text-anchor="start" fill="#FFFFFF" font-style="italic">B</text>
        <text data-a="nC" ${at(L, 105, -16, 6)} text-anchor="middle" fill="#FFFFFF" font-style="italic">C</text>
        <text data-a="cA" ${at(R2 + 14, 6, 0, 4)} text-anchor="middle" fill="#5CD0B3" style="font-size:14px">0</text>
        <text data-a="cB" ${at(R2 + 16, 51, 0, 4)} text-anchor="middle" fill="#5CD0B3" style="font-size:14px">45</text>
        <text data-a="cC" ${at(R2 + 16, 112, 0, 4)} text-anchor="middle" fill="#5CD0B3" style="font-size:14px">105</text>
        <text data-a="order" x="16" y="42" fill="#FFFFFF"><tspan fill="#5CD0B3">0 &lt; 45 &lt; 105</tspan>, so ${name('OA')}‑${name('OB')}‑${name('OC')}</text>
        <path data-a="gAB" pathLength="1" d="${arc(34, 0, 45)}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="gBC" pathLength="1" d="${arc(34, 45, 105)}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="mAB" ${at(54, 21, 2, 5)} text-anchor="middle" fill="#F0AC5F" style="font-size:13px">45°</text>
        <text data-a="mBC" ${at(52, 76, 0, 5)} text-anchor="middle" fill="#F0AC5F" style="font-size:13px">60°</text>
        <path data-a="pAC" pathLength="1" d="${arc(78, 0, 105)}" stroke="#EE8FC6" stroke-width="3" stroke-linecap="round" fill="none"/>
        <text data-a="sum" x="16" y="76" fill="#FFFFFF"><tspan fill="#F0AC5F" data-fly-src="aob">∡${name('AOB')}</tspan> + <tspan fill="#F0AC5F" data-fly-src="boc">∡${name('BOC')}</tspan> = <tspan fill="#EE8FC6" data-fly-src="aoc">∡${name('AOC')}</tspan></text>
        <text data-a="nsum" x="16" y="108" fill="#FFFFFF"><tspan fill="#F0AC5F">45°</tspan> + <tspan fill="#F0AC5F">60°</tspan> = <tspan fill="#EE8FC6">105°</tspan></text>`,
      steps: [['band', 'draw', 0, 700], ['ticks', 'fade', 300, 400], ['nums', 'fade', 450, 400], ['O', 'pop', 650, 300],
        ['rayA', 'draw', 800, 420], ['nA', 'fade', 1100, 250], ['cA', 'fade', 1150, 300],
        ['rayB', 'draw', 950, 420], ['nB', 'fade', 1250, 250], ['cB', 'fade', 1300, 300],
        ['rayC', 'draw', 1100, 420], ['nC', 'fade', 1400, 250], ['cC', 'fade', 1450, 300], ['order', 'fade', 1650, 400],
        ['gAB', 'draw', 1900, 350], ['mAB', 'fade', 2150, 250], ['gBC', 'draw', 2050, 400], ['mBC', 'fade', 2300, 250],
        ['pAC', 'draw', 2250, 450], ['sum', 'fade', 2450, 350], ['nsum', 'fade', 2600, 350]],
      end: 2950,
    },
    parts: [
      { title: 'Is the date line between?', beat: 'zones', still: 'hard' },
      { title: 'Between, by coordinates', beat: 'er-ed', still: 'inside' },
      { title: 'The definition: a < b < c', beat: 'three-rays', still: 'definition' },
      { title: 'Two parts make the whole', beat: 'angles', still: 'theorem' },
      { title: 'Proof in five steps', beat: 'proof-intro', still: 'proof-subst' },
      { title: 'Bisecting an angle', beat: 'bisect', still: 'halves' },
      { title: 'Your turn', beat: 'your-turn' },
      { title: 'Back to the date line', beat: 'resolve', still: 'six-pm-coords' },
    ],
    guesses: [
      { beat: 'hard', q: 'Date line between 3 p.m. and 10 p.m.?', opts: { yes: 'Yes', no: 'No' }, right: 'no', see: 'sweep' },
      { beat: 'proof', q: 'Rule that turns angles into numbers', opts: { prot: 'Protractor Postulate', ruler: 'Ruler Postulate', subst: 'Substitution' }, right: 'prot' },
    ],
  };
})();
