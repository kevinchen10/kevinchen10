// Tests for security-scope.mjs:  node --test lessons/home/tools/security-scope.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { computeScope, labelPage, readPublished, securityScope } from './security-scope.mjs';

const blob = s => { const b = Buffer.from(s); return crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex'); };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'secscope-'));
const write = (dir, files) => { for (const [rel, s] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), s); } return dir; };

const HEADERS = `# test
/*
  X-Content-Type-Options: nosniff
/
  Content-Security-Policy: default-src 'none'
/index.html
  Content-Security-Policy: default-src 'none'
/play/
  Content-Security-Policy: default-src 'none'; img-src 'self'
/play/index.html
  Content-Security-Policy: default-src 'none'; img-src 'self'
/learn/*
  Content-Security-Policy: default-src 'none'; script-src 'self'
/core/*
  Cache-Control: max-age=60
`;
// a small site: the home, the game (with its music fetched by a template literal), two lessons and a guide
const SITE = {
  '_headers': HEADERS,
  'index.html': '<html><head><link rel="stylesheet" href="turn.css"><script src="site.js"></script></head><body><a href="learn/a/">A</a></body></html>',
  '404.html': '<html><body>not here</body></html>',
  'site.js': 'console.log(1)',
  'turn.css': 'body{font:12px x} @font-face{src:url(fonts/F.woff2)}',
  'fonts/F.woff2': 'font',
  'play/index.html': '<html><script>const D=`music/ride/`;new Audio(`${D}1.mp3`)</script><a href="privacy.html">p</a></html>',
  'play/privacy.html': '<html><link rel="stylesheet" href="./assets/legal.css"></html>',
  'play/assets/legal.css': 'p{}',
  'play/music/ride/1.mp3': 'mp3-1',
  'play/music/ride/2.mp3': 'mp3-2',
  'learn/a/index.html': '<html><script src="../../core/shared/x.js"></script><a href="guide.html">g</a><a href="../b/">next</a></html>',
  'learn/a/guide.html': '<html><script src="../../core/shared/y.js"></script></html>',
  'learn/b/index.html': '<html><script src="../../core/shared/y.js"></script></html>',
  'core/shared/x.js': 'x',
  'core/shared/y.js': 'y',
  'vercel.json': '{}',
};
const published = files => ({ ref: 'test', files: new Map(Object.entries(files).map(([k, v]) => [k, blob(v)])), headers: files._headers ?? null });
const scopeOf = (now, before = SITE, opts = {}) => computeScope({ dist: write(tmp(), now), published: before === null ? null : published(before), ...opts });
const inScope = s => [...s.pages.keys()].sort();

test('an unchanged site: only the home and the 404 page are in, the rest skipped', () => {
  const s = scopeOf(SITE);
  assert.equal(s.everything, null);
  assert.deepEqual(inScope(s), ['404.html', 'index.html']);
  assert.deepEqual(s.pages.get('index.html').reasons, ['always']);
  assert.deepEqual(s.skipped.sort(), ['learn/a/guide.html', 'learn/a/index.html', 'learn/b/index.html', 'play/index.html', 'play/privacy.html']);
});

test('a changed page is in, as "changed"', () => {
  const s = scopeOf({ ...SITE, 'play/index.html': SITE['play/index.html'].replace('privacy', 'terms') });
  assert.deepEqual(inScope(s), ['404.html', 'index.html', 'play/index.html']);
  assert.deepEqual(s.pages.get('play/index.html').reasons, ['changed']);
});

test('a page that loads a changed script is in; a page that does not load it is skipped', () => {
  const s = scopeOf({ ...SITE, 'core/shared/x.js': 'x2' });
  assert.deepEqual(inScope(s), ['404.html', 'index.html', 'learn/a/index.html']);
  assert.deepEqual(s.pages.get('learn/a/index.html').reasons, ['loads changed core/shared/x.js']);
  assert.ok(s.skipped.includes('learn/b/index.html'));
});

test('a file gone since the published site: a page still loading it is in; one no page loads is only listed', () => {
  const now = { ...SITE }; delete now['core/shared/x.js'];
  const s = scopeOf(now, { ...SITE, 'core/old.js': 'old' });
  assert.deepEqual(s.pages.get('learn/a/index.html').reasons, ['loads changed core/shared/x.js (missing)']);
  assert.deepEqual(s.deleted, ['core/old.js']);
});

test('a changed font reached through a stylesheet, and music a script fetches from a directory it names, bring in their pages', () => {
  const s = scopeOf({ ...SITE, 'play/assets/legal.css': 'p{} @font-face{src:url(../../fonts/F.woff2)}', 'fonts/F.woff2': 'font2', 'play/music/ride/2.mp3': 'mp3-2b' });
  assert.deepEqual(s.pages.get('play/index.html').reasons, ['loads changed play/music/ride/2.mp3']);
  assert.deepEqual(s.pages.get('play/privacy.html').reasons, ['loads changed play/assets/legal.css', 'loads changed fonts/F.woff2']);
  assert.ok(s.pages.get('index.html').reasons.includes('loads changed fonts/F.woff2'));
});

test('a changed header rule brings in the pages it covers, and the pages that load files it covers', () => {
  const s = scopeOf({ ...SITE, '_headers': HEADERS.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'") });
  assert.equal(s.everything, null);
  assert.deepEqual(inScope(s), ['404.html', 'index.html', 'learn/a/guide.html', 'learn/a/index.html', 'learn/b/index.html']);
  assert.deepEqual(s.pages.get('learn/b/index.html').reasons, ['header rule changed: /learn/*']);
  const c = scopeOf({ ...SITE, '_headers': HEADERS.replace('max-age=60', 'max-age=61') });
  assert.deepEqual(inScope(c), ['404.html', 'index.html', 'learn/a/guide.html', 'learn/a/index.html', 'learn/b/index.html']);
  assert.deepEqual(c.pages.get('learn/a/index.html').reasons, ['header rule changed: /core/* (for core/shared/x.js)']);
});

test('a change to the global header rule, or a new rule matching a page, puts everything in', () => {
  const s = scopeOf({ ...SITE, '_headers': HEADERS.replace('nosniff', 'nosniff2') });
  assert.match(s.everything, /\/\*/);
  assert.equal(s.skipped.length, 0);
  assert.equal(s.pages.size, 7);
  const n = scopeOf({ ...SITE, '_headers': HEADERS + '/play/privacy.html\n  X-Test: 1\n' });
  assert.equal(n.everything, null);
  assert.deepEqual(n.pages.get('play/privacy.html').reasons, ['header rule changed: /play/privacy.html']);
});

test('a new page is in, as "new"; a new file it loads makes it "loads changed" too', () => {
  const s = scopeOf({ ...SITE, 'learn/c/index.html': '<script src="../../core/shared/z.js"></script>', 'core/shared/z.js': 'z' });
  assert.deepEqual(s.pages.get('learn/c/index.html').reasons, ['new', 'loads changed core/shared/z.js']);
  assert.ok(s.skipped.includes('learn/b/index.html'));
});

test('the home is always in, with its own reasons when it also changed', () => {
  assert.deepEqual(scopeOf({ ...SITE, 'site.js': 'console.log(2)' }).pages.get('index.html').reasons, ['always', 'loads changed site.js']);
});

test('no published tree, a changed file no page loads, or --all: everything is in', () => {
  const none = scopeOf(SITE, null);
  assert.match(none.everything, /can't read/);
  assert.equal(none.pages.size, 7);
  const orphan = scopeOf({ ...SITE, 'core/shared/orphan.js': 'o' });
  assert.match(orphan.everything, /core\/shared\/orphan\.js/);
  assert.equal(orphan.pages.size, 7);
  const all = scopeOf(SITE, SITE, { all: true });
  assert.match(all.everything, /--all/);
  // a config file no page loads is not an untraced change
  assert.equal(scopeOf({ ...SITE, 'vercel.json': '{"x":1}' }).everything, null);
});

test('a missing ref reads as no published tree; a real one reads its blob hashes and _headers', () => {
  const repo = tmp();
  const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
  git('init', '-q'); git('config', 'user.email', 't@t'); git('config', 'user.name', 't');
  assert.equal(readPublished(repo, 'origin/site-live'), null);
  write(repo, { '_headers': HEADERS, 'index.html': SITE['index.html'] });
  git('add', '.'); git('commit', '-qm', 'site');
  const p = readPublished(repo, 'HEAD');
  assert.equal(p.headers, HEADERS);
  assert.equal(p.files.get('index.html'), git('hash-object', path.join(repo, 'index.html')).trim());
  assert.equal(p.files.get('index.html'), blob(SITE['index.html']));
});

test('visit labels name their pages', () => {
  assert.equal(labelPage('home: views by click'), 'index.html');
  assert.equal(labelPage('home: "Try version 1" → play/v1/'), 'index.html');
  assert.equal(labelPage('game: play/ (How to play, a solve, a practice run given up)'), 'play/index.html');
  assert.equal(labelPage('game version 1: play/v1/?teasers (a teaser opened, with its music)'), 'play/v1/index.html');
  assert.equal(labelPage('game: play/game.html alone (the framed game, no ads)'), 'play/game.html');
  assert.equal(labelPage('game: play/privacy.html'), 'play/privacy.html');
  assert.equal(labelPage('lesson 01-1-drawing-conclusions'), 'learn/01-1-drawing-conclusions/index.html');
  assert.equal(labelPage('guide  01-1-drawing-conclusions'), 'learn/01-1-drawing-conclusions/guide.html');
  assert.equal(labelPage('something new'), null);
});

/* ---------- the run: skipping, and the record of passes ---------- */
function rig(now = SITE, extra = {}) {
  const root = tmp();
  const dist = write(path.join(root, 'quantl'), now);
  const tool = write(root, { 'check-security.mjs': '// v1' }) && path.join(root, 'check-security.mjs');
  const lines = [];
  const make = (args = []) => securityScope({ dist, args: new Set(args), published: published(SITE), tools: [tool], siteTools: [tool], stateFile: path.join(root, 'state.json'), log: s => lines.push(s), ...extra });
  return { root, dist, tool, lines, make };
}

test('the run skips pages out of scope, says so, and runs the ones in scope', () => {
  const r = rig({ ...SITE, 'core/shared/x.js': 'x2' });
  const s = r.make();
  assert.match(r.lines.join('\n'), /in scope \(3 of 7 pages, 4 skipped/);
  assert.match(r.lines.join('\n'), /learn\/a\/index\.html: loads changed core\/shared\/x\.js/);
  assert.equal(s.skip('meta', 'lesson a'), false);
  assert.equal(s.skip('meta', 'lesson b'), true);
  assert.equal(s.skip('meta', 'guide  a'), true);
  assert.equal(s.skip('meta', 'home: views by click'), false);
  assert.equal(s.skip('meta', 'something the tool does not know'), false);
  assert.match(r.lines.join('\n'), /skip\s+lesson b \(unchanged since the published site\)/);
  assert.equal(s.site(), true);
});

test('resume: a rerun skips visits that passed, redoes a failed one and one whose bytes changed, and always redoes the home', () => {
  const r = rig({ ...SITE, 'core/shared/x.js': 'x2', 'core/shared/y.js': 'y2' });
  let s = r.make();
  for (const l of ['lesson a', 'lesson b', 'guide  a', 'home: views by click']) assert.equal(s.skip('meta', l), false);
  s.done('meta', 'lesson a', true); s.done('meta', 'lesson b', false); s.done('meta', 'guide  a', true); s.done('meta', 'home: views by click', true);
  // a crash here; then a rerun on the same bytes, with learn/a/guide.html's script changed again
  write(r.dist, { 'core/shared/y.js': 'y3' });
  s = r.make();
  assert.match(r.lines.join('\n'), /resum/i);
  assert.equal(s.skip('meta', 'lesson a'), true, 'passed before, same bytes');
  assert.equal(s.skip('headers', 'lesson a'), false, 'not yet passed in this pass');
  assert.equal(s.skip('meta', 'lesson b'), false, 'failed before: never recorded');
  assert.equal(s.skip('meta', 'guide  a'), false, 'its script changed since it passed');
  assert.equal(s.skip('meta', 'home: views by click'), false, 'the home always runs');
  assert.match(r.lines.join('\n'), /skip\s+lesson a \(passed in an earlier run/);
  // --fresh ignores the record
  assert.equal(r.make(['--fresh']).skip('meta', 'lesson a'), false);
});

test('a page that passed, then fails, loses its record', () => {
  const r = rig({ ...SITE, 'core/shared/x.js': 'x2' });
  let s = r.make();
  s.done('meta', 'lesson a', true);
  s = r.make();
  s.done('meta', 'lesson a', false);   // say a run with --fresh: it failed this time
  assert.equal(r.make().skip('meta', 'lesson a'), false);
});

test('a change to check-security.mjs voids the record; so does a header rule change for the page', () => {
  const r = rig({ ...SITE, 'core/shared/x.js': 'x2' });
  r.make().done('meta', 'lesson a', true);
  assert.equal(r.make().skip('meta', 'lesson a'), true);
  fs.writeFileSync(r.tool, '// v2');
  const s = r.make();
  assert.match(r.lines.join('\n'), /record.*(void|ignored).*check-security\.mjs/i);
  assert.equal(s.skip('meta', 'lesson a'), false);
  s.done('meta', 'lesson a', true);
  assert.equal(r.make().skip('meta', 'lesson a'), true);
  write(r.dist, { '_headers': HEADERS.replace('max-age=60', 'max-age=62') });
  assert.equal(r.make().skip('meta', 'lesson a'), false);
});

test('check-site.mjs: run when anything is in scope, skipped on a rerun once it passed on the same bytes', () => {
  const r = rig();
  let s = r.make();
  assert.equal(s.site(), true);
  s.siteDone(true);
  s = r.make();
  assert.equal(s.site(), false);
  assert.match(r.lines.join('\n'), /check-site\.mjs.*passed in an earlier run/);
  write(r.dist, { 'site.js': 'console.log(3)' });
  assert.equal(r.make().site(), true);
});

test('--all visits everything and uses no record, but writes one that a run without --all resumes from', () => {
  const r = rig({ ...SITE, 'core/shared/y.js': 'y2' });
  let s = r.make(['--all']);
  assert.equal(s.skip('meta', 'lesson b'), false);
  s.done('meta', 'lesson b', true);
  s.siteDone(true);
  s = r.make(['--all']);
  assert.equal(s.skip('meta', 'lesson b'), false);
  assert.equal(s.site(), true);
  assert.match(r.lines.join('\n'), /record.*not used with --all/);
  s = r.make();
  assert.equal(s.skip('meta', 'lesson b'), true);
  assert.equal(s.site(), false);
  assert.equal(r.make(['--fresh']).skip('meta', 'lesson b'), false);
});
