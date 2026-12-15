/* src/guide-render.js */
// Builds the teacher's guide from the lesson's beats plus a lesson-specific summary.
// GUIDE.render(root, lesson, summary): summary = {
//   overview: { source, bigIdea, time }, concepts: [{ name, beats: [id], how }],
//   examples: [{ name, beats: [id], onScreen, predict, reveal }], mistakes: [{ wrong, say }],
//   screens: { beatId: 'what is on screen' }, background: [paragraph] }
// Every string is escaped; $tex$ is typeset with KaTeX. A beat id that does not exist throws.
(function () {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // $...$ spans are typeset first (so a * inside math is never touched); *x* becomes italics only in the text between them
  function tex(s) {
    const parts = esc(s === undefined || s === null ? '' : s).split(/(\$[^$]+\$)/);
    return parts.map((p, i) => {
      if (i % 2 === 0) return p.replace(/\*([^*\s][^*]*)\*/g, '<i>$1</i>');
      const src = p.slice(1, -1).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
      try { return window.katex.renderToString(src, { throwOnError: false }); } catch (e) { return p; }
    }).join('');
  }
  function stepsLabel(nums) {
    return (nums.length === 1 ? 'Step ' : 'Steps ') + [...nums].sort((a, b) => a - b).join(', ');
  }
  function render(root, lesson, summary) {
    const beats = lesson.beats;
    const num = {};
    beats.forEach((b, i) => { num[b.id] = i + 1; });
    const stepsOf = (ids, where) => (ids || []).map((id) => {
      if (!num[id]) throw new Error(`guide: ${where} names a step that does not exist: ${id}`);
      return num[id];
    });
    const s = summary || {};
    const o = s.overview || {};
    const sec = (id, title, body) => `<section id="${id}"><h2>${esc(title)}</h2>${body}</section>`;
    const out = [];
    // a way back from the guide: to this lesson, or to the course at this lesson's chapter (on the site)
    const chap = /\/learn\/(\d\d)-[a-z0-9-]+\/[^/]*$/.exec(location.pathname);
    out.push(`<nav class="guide-back"><a href="index.html">\u2190 Back to the lesson</a>${chap ? ` <a href="../../index.html#/learn/geometry/${+chap[1]}">All lessons</a>` : ''}</nav>`);
    out.push(`<header><p class="kicker">Teacher's guide</p><h1>${esc(lesson.title)}</h1><p class="note">For the teacher. Not for projecting.</p></header>`);
    const q = window.LESSON_QUOTE;
    const quoteHtml = q && q.text ? `<blockquote id="quote" class="quote"><p>${tex(q.text)}</p><footer>${esc(window.Q ? window.Q.byline(q) : '\u2014 ' + q.who)}${q.source ? `<br><span class="src">Source: ${tex(q.source)}${q.attributed ? ' (the wording is traditional, not documented)' : ''}</span>` : ''}</footer></blockquote>` : '';
    out.push(sec('overview', 'Overview', `
      ${quoteHtml}
      ${o.source ? `<p><b>Source.</b> ${tex(o.source)}</p>` : ''}
      <p><b>Big idea.</b> ${tex(o.bigIdea)}</p>
      <p><b>Running time.</b> ${tex(o.time)}</p>`));
    out.push(sec('concepts', 'Concepts covered', `<ul class="list" id="concepts">${(s.concepts || []).map((c) => {
      const n = stepsOf(c.beats, `concept "${c.name}"`);
      return `<li><b>${tex(c.name)}</b> <span class="steps">${stepsLabel(n)}</span><br>${tex(c.how)}</li>`;
    }).join('')}</ul>`));
    out.push(sec('examples', 'Examples covered', `<ul class="list" id="examples">${(s.examples || []).map((x) => {
      const n = stepsOf(x.beats, `example "${x.name}"`);
      return `<li><b>${tex(x.name)}</b> <span class="steps">${stepsLabel(n)}</span>
        <dl><dt>On screen</dt><dd>${tex(x.onScreen)}</dd><dt>The class predicts</dt><dd>${tex(x.predict)}</dd><dt>The reveal shows</dt><dd>${tex(x.reveal)}</dd></dl></li>`;
    }).join('')}</ul>`));
    out.push(sec('mistakes', 'Where students go wrong', `<ul class="list" id="mistakes">${(s.mistakes || []).map((m) =>
      `<li><b>${tex(m.wrong)}</b><br>${tex(m.say)}</li>`).join('')}</ul>`));
    const g = (b, k) => (b.guide && b.guide[k]) || '';
    const rows = beats.map((b, i) => {
      const screen = (s.screens && s.screens[b.id]) || g(b, 'screen');
      return `<tr data-beat="${esc(b.id)}"><td class="n">${i + 1}</td><td>${tex(screen)}</td><td>${tex(g(b, 'teach'))}</td><td>${tex(g(b, 'learn'))}</td><td>${tex(g(b, 'ask'))}</td><td>${tex(g(b, 'answer'))}</td></tr>`;
    }).join('');
    out.push(sec('script', 'Step-by-step script', `<p class="note">An example, not a requirement. Say it in your own words.</p>
      <table id="script"><thead><tr><th>Step</th><th>On screen</th><th>Direction</th><th>Say</th><th>Ask</th><th>Answer</th></tr></thead><tbody>${rows}</tbody></table>`));
    out.push(`<section id="background"><h2>Background for the teacher</h2><p class="beyond">Beyond the lesson. Not shown to students.</p>${(s.background || []).map((p) => `<p>${tex(p)}</p>`).join('')}</section>`);
    root.innerHTML = out.join('\n');
  }
  window.GUIDE = { render };
})();

