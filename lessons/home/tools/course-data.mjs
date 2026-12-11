// Writes playground/course.js (window.COURSE) and playground/thumbs.js (window.THUMBS)
// from the lesson folders, shared/quotes.json and each lesson's built index.html.
// A lesson is 'ready' only once its folder holds a built index.html; a planned lesson whose
// folder has landed is listed once, from its folder (lessons/home/tools/build-site.mjs relies on both).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
const L = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const quotes = JSON.parse(fs.readFileSync(path.join(L, 'shared/quotes.json'), 'utf8'));
const CH = [
  { n: 0, title: 'Introduction', dirs: ['00-intro'] },
  { n: 1, title: 'The Nature of Deductive Reasoning' },
  { n: 2, title: 'Points, Lines, and Planes' },
  { n: 3, title: 'Rays and Angles', planned: [
    ['03-1-rays-and-angles', 'Rays and Angles'], ['03-2-the-protractor-postulate', 'The Protractor Postulate'],
    ['03-3-betweenness-of-rays', 'Betweenness of Rays'], ['03-4-complementary-and-supplementary-angles', 'Complementary and Supplementary Angles'],
    ['03-5-linear-pairs-and-vertical-angles', 'Linear Pairs and Vertical Angles'], ['03-6-parallel-and-perpendicular-lines', 'Parallel and Perpendicular Lines']] },
  { n: 4, title: 'Congruence' },
  { n: 5, title: 'Inequalities' },
  { n: 6, title: 'Parallel Lines' },
  { n: 7, title: 'Quadrilaterals' },
  { n: 8, title: 'Transformations' },
  { n: 9, title: 'Area' },
  { n: 10, title: 'Similarity' },
  { n: 11, title: 'The Right Triangle' },
  { n: 12, title: 'The Circle' },
  { n: 13, title: 'The Concurrence Theorems' },
  { n: 14, title: 'Regular Polygons and the Circle' },
  { n: 15, title: 'Geometric Solids' },
  { n: 16, title: 'Non-Euclidean Geometries' },
  { n: 17, title: 'Coordinate Geometry' },
];
const dirs = fs.readdirSync(L).filter(d => /^\d\d-\d+-|^00-intro$/.test(d)).sort();
const browser = await chromium.launch(); const page = await browser.newPage();
const thumbs = {}; const course = { chapters: [] };
for (const c of CH) {
  const ch = { n: c.n, title: c.title, lessons: [] };
  const mine = c.dirs || dirs.filter(d => d.startsWith(`${String(c.n).padStart(2, '0')}-`) && fs.existsSync(path.join(L, d, 'lesson.config.json')));
  for (const d of mine) {
    const title = JSON.parse(fs.readFileSync(path.join(L, d, 'lesson.config.json'), 'utf8')).title;
    let beats = null;
    const html = path.join(L, d, 'index.html');
    if (fs.existsSync(html)) {
      try { await page.goto('file://' + html); beats = (await page.evaluate(() => window.LESSON && window.LESSON.beats && window.LESSON.beats.length)) || null; }
      catch (e) { console.warn(`${d}: could not read its beats (${e.message}); listed as coming soon`); }
    }
    const shots = path.join(L, d, 'shots/learn/laptop125');
    const hook = fs.existsSync(shots) && fs.readdirSync(shots).find(f => f.startsWith('02-'));
    if (hook) {
      const out = execFileSync('python3', ['-I', '-c', `import sys,io,base64\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB')\nw,h=im.size\nim=im.crop((int(w*0.06),int(h*0.05),int(w*0.94),int(h*0.86))).resize((360,int(360*h*0.81/(w*0.88))))\nb=io.BytesIO(); im.save(b,'JPEG',quality=62); print(base64.b64encode(b.getvalue()).decode())`, path.join(shots, hook)]).toString().trim();
      thumbs[d] = 'data:image/jpeg;base64,' + out;
    }
    const q = quotes[d];
    ch.lessons.push({ dir: d, n: c.n === 0 ? 0 : Number(d.split('-')[1]), title, beats, status: beats ? 'ready' : 'coming', hook: hook ? hook.replace(/^02-|\.png$/g, '') : null,
      guide: fs.existsSync(path.join(L, d, 'guide.html')), quote: q ? { text: q.text, who: q.who } : null });
  }
  for (const [d, title] of (c.planned || [])) {
    if (mine.includes(d) || ch.lessons.some(l => l.n === Number(d.split('-')[1]))) continue; // it has landed
    const q = quotes[d];
    ch.lessons.push({ dir: d, n: Number(d.split('-')[1]), title, beats: null, status: 'coming', hook: null, guide: false, quote: q ? { text: q.text, who: q.who } : null });
  }
  ch.lessons.sort((a, b) => a.n - b.n);
  course.chapters.push(ch);
}
await browser.close();
const outDir = path.join(L, 'home/playground');
fs.writeFileSync(path.join(outDir, 'course.js'), 'window.COURSE = ' + JSON.stringify(course, null, 1) + ';\n');
fs.writeFileSync(path.join(outDir, 'thumbs.js'), 'window.THUMBS = ' + JSON.stringify(thumbs) + ';\n');
console.log(course.chapters.map(c => `${c.n}: ${c.lessons.map(l => l.beats ?? '-').join(' ')}`).join('\n'));
console.log('thumbs', Object.keys(thumbs).length, Math.round(fs.statSync(path.join(outDir, 'thumbs.js')).size / 1024) + ' KB');
