// Which lesson comes next, for the "Next lesson" card at the end of a lesson's summary (lessons/shared/src/summary.js
// reads data-next-href and data-next-title on #app). Lessons not ready are skipped; the last ready lesson has none.
export function nextLessons(course) {
  const ready = course.chapters.flatMap((c) => c.lessons).filter((l) => l.status === 'ready');
  const m = new Map();
  ready.forEach((l, i) => { if (i + 1 < ready.length) m.set(l.dir, { href: `../${ready[i + 1].dir}/`, title: ready[i + 1].title }); });
  return m;
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const nextAttrs = (n) => (n ? ` data-next-href="${esc(n.href)}" data-next-title="${esc(n.title)}"` : '');
