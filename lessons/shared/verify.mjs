// One command for a lesson agent: build, lint, tests, check, with a short summary instead of the raw output.
// Usage: node lessons/shared/verify.mjs lessons/<dir> [--brief <file>] [--vp=laptop125,phone360] [--skip=check,tests,lint] [--slow]
// check runs with --fast (animations 5 times faster, same screenshots); --slow runs it at normal speed.
// Each stage's full output goes to lessons/<dir>/shots/verify/<stage>.log (tests also write tests.tap). The summary prints
// one line per stage, then every failure (failing tests with their first assertion message; check problems, identical
// messages grouped across beats), then every lint and layout warning. Passes are never listed; nothing else is left out.
// Exit code 1 when any stage fails (lint fails only on banned text).
import { spawn } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintLesson, formatLint } from './lint.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (k, d) => { const a = argv.find((x) => x.startsWith(`--${k}=`)); if (a) return a.slice(k.length + 3); const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const valued = new Set(['--brief', '--vp', '--skip']);
const dirArg = argv.find((a, i) => !a.startsWith('--') && !valued.has(argv[i - 1]));
if (!dirArg) { console.error('usage: node lessons/shared/verify.mjs lessons/<dir> [--brief <file>] [--vp=laptop125,phone360] [--skip=check|tests|lint] [--slow]'); process.exit(2); }
const dir = resolve(dirArg);
if (!existsSync(dir)) { console.error(`no lesson folder ${dirArg}`); process.exit(2); }
const brief = arg('brief', null);
if (brief && !existsSync(brief)) { console.error(`no brief file ${brief}`); process.exit(2); }
const vp = arg('vp', 'laptop125,phone360');
const slow = argv.includes('--slow');
const skip = new Set(arg('skip', '').split(',').map((s) => s.trim()).filter(Boolean));
for (const s of skip) if (!['check', 'tests', 'lint'].includes(s)) { console.error(`--skip takes check, tests or lint, not ${s}`); process.exit(2); }
const logDir = join(dir, 'shots', 'verify');
mkdirSync(logDir, { recursive: true });
const rel = (p) => relative(process.cwd(), p) || '.';

const fmtTime = (ms) => { const s = ms / 1000; return s < 60 ? `${s.toFixed(1)}s` : `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, '0')}s`; };
function run(cmd, args, logName) {
  return new Promise((res) => {
    const t0 = Date.now();
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT; // when verify itself runs under node --test, the lesson's tests must still run as a top-level run
    const p = spawn(cmd, args, { cwd: process.cwd(), env });
    let out = '';
    const log = createWriteStream(join(logDir, logName)); // written as it comes, so a run cut short still leaves its log
    p.stdout.on('data', (d) => { out += d; log.write(d); });
    p.stderr.on('data', (d) => { out += d; log.write(d); });
    p.on('close', (code, signal) => {
      log.end();
      res({ code: code === null ? 1 : code, signal, out, ms: Date.now() - t0 });
    });
    p.on('error', (e) => { out += String(e); });
  });
}

const stages = []; // { name, status: 'ok'|'FAIL'|'skipped', ms, note }
const failures = []; // lines
const warnings = []; // lines
const stageLine = (s) => (`${s.name.padEnd(6)} ${s.status.padEnd(7)} ${s.ms != null ? fmtTime(s.ms).padStart(6) : '      '}${s.note ? '  ' + s.note : ''}`).trimEnd();
const done = (s) => { stages.push(s); console.log(stageLine(s)); };
const indent = (txt, n = 4) => txt.split('\n').map((l) => ' '.repeat(n) + l).join('\n');
const tail = (txt, n) => txt.trimEnd().split('\n').slice(-n).join('\n');

console.log(`verify ${basename(dir)} (full logs in ${rel(logDir)}/)`);

// ------------------------------------------------------------------ build
const b = await run('node', [join(here, 'build.mjs'), dir], 'build.log');
const built = b.code === 0;
done({ name: 'build', status: built ? 'ok' : 'FAIL', ms: b.ms });
if (!built) failures.push('build failed:', indent(tail(b.out, 12)));

// ------------------------------------------------------------------ lint
if (skip.has('lint')) done({ name: 'lint', status: 'skipped' });
else {
  const t0 = Date.now();
  try {
    const r = await lintLesson(dir, { brief });
    const lines = formatLint(r);
    writeFileSync(join(logDir, 'lint.log'), lines.join('\n') + '\n');
    done({ name: 'lint', status: r.errors ? 'FAIL' : 'ok', ms: Date.now() - t0, note: [r.errors && `${r.errors} error${r.errors > 1 ? 's' : ''}`, r.warnings && `${r.warnings} warning${r.warnings > 1 ? 's' : ''}`].filter(Boolean).join(', ') });
    if (r.errors) failures.push('lint errors:', ...formatLint({ ...r, flags: r.flags.filter((f) => f.level === 'error') }).slice(1).map((l) => '  ' + l));
    if (r.warnings) warnings.push(`lint warnings (${r.warnings}; judge each, see ${rel(join(logDir, 'lint.log'))}):`, ...formatLint({ ...r, flags: r.flags.filter((f) => f.level !== 'error') }).slice(1).map((l) => '  ' + l));
  } catch (e) {
    writeFileSync(join(logDir, 'lint.log'), String(e.stack || e) + '\n');
    done({ name: 'lint', status: 'FAIL', ms: Date.now() - t0, note: 'lint crashed' });
    failures.push('lint crashed:', indent(String(e.stack || e).split('\n').slice(0, 6).join('\n')));
  }
}

// ------------------------------------------------------------------ tests
// TAP: a "not ok" line with a YAML block under it; suites that only failed because a child failed are left to the child.
function parseTap(tap) {
  const lines = tap.split('\n');
  const fails = [];
  const counts = {};
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)not ok \d+ - (.*?)(?:\s+#\s*(?:TODO|SKIP).*)?$/);
    const c = lines[i].match(/^# (tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) (\S+)/);
    if (c) counts[c[1]] = +c[2];
    if (!m) continue;
    const ind = m[1].length;
    const y = {};
    let j = i + 1;
    if (lines[j] && lines[j].trim() === '---') {
      j++;
      let key = null;
      for (; j < lines.length && lines[j].trim() !== '...'; j++) {
        const l = lines[j];
        const kv = l.match(/^\s*([A-Za-z_]+):\s?(.*)$/);
        const lead = l.length - l.trimStart().length;
        if (kv && lead <= ind + 2) { key = kv[1]; y[key] = kv[2] === '|-' || kv[2] === '|' || kv[2] === '>-' ? '' : kv[2].replace(/^'(.*)'$/, '$1').replace(/^"(.*)"$/, '$1'); }
        else if (key) y[key] += (y[key] ? '\n' : '') + l.trim();
      }
    }
    if (y.failureType === 'subtestsFailed') continue;
    fails.push({ name: m[2].replace(/\\#/g, '#'), type: y.failureType || '', error: (y.error || '').trim(), location: y.location || '' });
  }
  return { fails, counts };
}
const firstMessage = (err) => {
  const ls = err.split('\n').map((l) => l.trim()).filter(Boolean);
  if (!ls.length) return '(no message)';
  // an assertion diff: the headline and the first differing line ("1 !== 2", "+ actual - expected" lines)
  const head = ls[0].length > 220 ? ls[0].slice(0, 219) + '…' : ls[0];
  const diff = ls.slice(1).filter((l) => !/^\+ actual - expected/.test(l));
  const plus = diff.find((l) => /^\+\s/.test(l)), minus = diff.find((l) => /^-\s/.test(l));
  const detail = diff.find((l) => /!==|!=/.test(l)) || (plus || minus ? [plus && `actual ${plus.replace(/^\+\s*/, '')}`, minus && `expected ${minus.replace(/^-\s*/, '')}`].filter(Boolean).join(', ') : null);
  return detail && detail !== head ? `${head} ${detail.length > 160 ? detail.slice(0, 159) + '…' : detail}` : head;
};

let testFiles = [];
if (existsSync(join(dir, 'test'))) testFiles = readdirSync(join(dir, 'test')).filter((f) => f.endsWith('.test.mjs')).map((f) => join(dir, 'test', f));
if (skip.has('tests')) done({ name: 'tests', status: 'skipped' });
else if (!built) done({ name: 'tests', status: 'skipped', note: 'build failed' });
else if (!testFiles.length) { done({ name: 'tests', status: 'FAIL', note: 'no test files in test/' }); failures.push(`tests: no *.test.mjs files in ${rel(join(dir, 'test'))}`); }
else {
  const tapFile = join(logDir, 'tests.tap');
  const r = await run('node', ['--test', '--test-timeout=1200000', '--test-reporter=spec', '--test-reporter-destination=stdout', '--test-reporter=tap', `--test-reporter-destination=${tapFile}`, ...testFiles], 'tests.log');
  const { fails, counts } = existsSync(tapFile) ? parseTap(readFileSync(tapFile, 'utf8')) : { fails: [], counts: {} };
  const ok = r.code === 0 && !fails.length;
  const total = counts.tests != null ? counts.tests : '?';
  done({ name: 'tests', status: ok ? 'ok' : 'FAIL', ms: r.ms, note: ok ? `${counts.pass ?? total} passed` : `${fails.length} of ${total} failed` });
  if (!ok) {
    failures.push(`tests failed (${rel(join(logDir, 'tests.log'))}):`);
    const cancelled = fails.filter((f) => f.type === 'cancelledByParent');
    for (const f of fails.filter((x) => x.type !== 'cancelledByParent')) {
      const lm = f.location.match(/([^/\\]+):(\d+):\d+$/);
      const loc = lm ? ` [${lm[1]}:${lm[2]}]` : '';
      failures.push(`  ${f.name}${loc}: ${firstMessage(f.error)}`);
    }
    if (cancelled.length) failures.push(`  cancelled after a failure above: ${cancelled.map((f) => f.name).join('; ')}`);
    if (!fails.length) failures.push(`  node --test exited ${r.code} without a failing test in its report; last lines:`, indent(tail(r.out, 12)));
  }
}

// ------------------------------------------------------------------ check
// Problems read "NN-beat what: message" (or "NN-beat: message"); the same message on several beats is printed once.
function parseCheck(out) {
  const walks = [], problems = [], layout = [], other = [];
  let walk = null;
  for (const line of out.split('\n')) {
    if (!line.trim() || /^wrote /.test(line)) continue;
    let m;
    if ((m = line.match(/^layout warning: (\S+) (\S+): (.*)$/))) { layout.push({ beat: m[1], vp: m[2], what: m[3] }); continue; }
    if (/^layout warnings \(/.test(line)) continue;
    if ((m = line.match(/^(.+?): (ok|FAIL)(?: \((\d+) beats\))?$/))) { walk = { name: m[1], ok: m[2] === 'ok' }; walks.push(walk); continue; }
    if ((m = line.match(/^ {2}- (.*)$/))) {
      const p = m[1];
      const t = p.match(/^(\d{2}-\S+?)(?: ([^:]+))?: (.*)$/);
      problems.push(t ? { walk: walk && walk.name, beat: t[1], msg: t[3] } : { walk: walk && walk.name, beat: null, msg: p });
      continue;
    }
    other.push(line);
  }
  return { walks, problems, layout, other };
}
if (skip.has('check')) done({ name: 'check', status: 'skipped' });
else if (!built) done({ name: 'check', status: 'skipped', note: 'build failed' });
else {
  const r = await run('node', [join(here, 'check.mjs'), dir, `--vp=${vp}`, ...(slow ? [] : ['--fast'])], 'check.log');
  const c = parseCheck(r.out);
  const ok = r.code === 0 && !c.problems.length;
  done({ name: 'check', status: ok ? 'ok' : 'FAIL', ms: r.ms, note: `${c.walks.length} walks${c.problems.length ? `, ${c.problems.length} problems` : ''}${c.layout.length ? `, ${c.layout.length} layout warning${c.layout.length > 1 ? 's' : ''}` : ''}` });
  if (!ok) {
    failures.push(`check problems (${rel(join(logDir, 'check.log'))}; screenshots in ${rel(join(dir, 'shots'))}/<mode>/<vp>/):`);
    const groups = new Map();
    for (const p of c.problems) {
      if (!groups.has(p.msg)) groups.set(p.msg, { beats: [], walks: [] });
      const g = groups.get(p.msg);
      if (p.beat && !g.beats.includes(p.beat)) g.beats.push(p.beat);
      if (p.walk && !g.walks.includes(p.walk)) g.walks.push(p.walk);
    }
    for (const [msg, g] of groups) failures.push(`  ${msg}${g.beats.length ? ` (beat${g.beats.length > 1 ? 's' : ''} ${g.beats.join(', ')})` : ''} [${g.walks.join('; ')}]`);
    if (!c.problems.length) failures.push(`  check exited ${r.code} without a problem line; last lines:`, indent(tail(r.out, 15)));
    else if (c.other.length) failures.push('  other output:', ...c.other.slice(-10).map((l) => '    ' + l));
  }
  if (c.layout.length) {
    if (warnings.length) warnings.push('');
    warnings.push(`layout warnings (${c.layout.length}, learning mode; look at the screenshots, fix the real ones):`);
    const groups = new Map();
    for (const w of c.layout) {
      const key = w.what.replace(/ \(\d+% of [^)]*\)/, '');
      const pct = +((w.what.match(/\((\d+)% of/) || [])[1] || 0);
      if (!groups.has(key)) groups.set(key, { at: [], pct: 0 });
      const g = groups.get(key);
      const at = `${w.beat} ${w.vp}`;
      if (!g.at.includes(at)) g.at.push(at);
      g.pct = Math.max(g.pct, pct);
    }
    for (const [what, g] of groups) warnings.push(`  ${what}${g.pct ? ` (up to ${g.pct}%)` : ''}: ${g.at.join(', ')}`);
  }
}

const failed = stages.some((s) => s.status === 'FAIL');
const out = [...(failures.length ? ['', ...failures] : []), ...(warnings.length ? ['', ...warnings] : []), '', failed ? 'verify: FAIL' : 'verify: ok'];
for (const l of out) console.log(l);
writeFileSync(join(logDir, 'summary.log'), [`verify ${basename(dir)}`, ...stages.map(stageLine), ...out].join('\n') + '\n');
process.exit(failed ? 1 : 0);
