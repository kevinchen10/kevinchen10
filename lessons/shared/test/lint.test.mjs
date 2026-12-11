// lint.mjs: every rule fires on the fixture written to break it, and none fires on the clean copy of the same lesson.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { root } from './helpers.mjs';
import { lintLesson, ukSpellings, vagueDirection, sharedRuns, gramsOf, briefWords } from '../lint.mjs';

const fx = (n) => join(root, 'test', 'fixtures', n);
const brief = join(fx('lint-bad'), 'brief.txt');
const rule = (r, name) => r.flags.filter((f) => f.rule === name);

test('UK spellings are found, US spellings and look-alikes are not', () => {
  const words = (s) => ukSpellings(s).map((f) => f.word.toLowerCase());
  assert.deepEqual(words('colour grey centre metres litre labelled travelled modelling favour behaviour neighbours'),
    ['colour', 'favour', 'behaviour', 'neighbours', 'centre', 'metres', 'litre', 'labelled', 'travelled', 'modelling', 'grey']);
  assert.deepEqual(words('We realise, organised, recognising, organisation; analyse; practise daily.'), ['practise', 'realise', 'organised', 'recognising', 'organisation', 'analyse']);
  assert.deepEqual(words('rise wise advise exercise promise otherwise surprise raised noise precise revised clockwise crises analyses premises improvisation'), []);
  assert.deepEqual(words('color gray center meters labeled traveled modeling favor behavior realize analyze practice perimeter geometric'), []);
  assert.deepEqual(words('The quote is Blaise Pascal. $\\text{colour}$ is TeX.'), [], 'names inside a sentence and TeX are skipped');
});

test('vague directions are found; directions that name the object are not', () => {
  for (const s of ['Tap your answer.', 'Drag the marker.', 'Choose one.', 'Pick the right one.', 'Look again. Select an option.']) assert.ok(vagueDirection(s), s);
  for (const s of ['Tap 1, 2 or 3 posts below.', 'Drag the yellow marker on the number line.', 'Drag each card onto true or false.',
    'Tap one of the three boxes below.', 'Tap $\\angle 1$ or $\\angle 2$.', 'Two watchers follow a flying object.']) assert.equal(vagueDirection(s), null, s);
});

test('shared runs of 7+ words are found; formulas and common-word runs are ignored', () => {
  const g = gramsOf(briefWords('[header line]\nAn exterior angle of a polygon is an angle that forms a linear pair with one of the\nangles. If a b and b c then a c. It is one of the two that we can do now.'));
  assert.deepEqual(sharedRuns('Here: an exterior angle of a polygon is an angle that forms a pair.', g), ['an exterior angle of a polygon is an angle that forms a']);
  assert.deepEqual(sharedRuns('So if $a$ b and b c then a c holds.', g), []);
  assert.deepEqual(sharedRuns('it is one of the two that we can do now', g), []);
});

test('the bad fixture trips every rule, with the beat and the text', async () => {
  const r = await lintLesson(fx('lint-bad'), { brief });
  const ban = rule(r, 'banned text');
  assert.equal(r.errors, 2);
  assert.ok(ban.some((f) => f.where.startsWith('centre') && /page 12/.test(f.msg)));
  assert.ok(ban.some((f) => f.where.startsWith('guide overview.bigIdea') && /\x48arold/.test(f.msg)));
  const uk = rule(r, 'UK spelling').map((f) => `${f.where} ${f.msg.match(/^"([^"]+)"/)[1]}`);
  for (const w of ['hook colour', 'hook grey', 'hook labelled', 'centre centre', 'centre metres', 'centre realise', 'centre practise', 'guide screens.hook grey']) assert.ok(uk.includes(w), w);
  const vague = rule(r, 'vague direction');
  assert.deepEqual(vague.map((f) => f.where), ['guess', 'guess']);
  assert.ok(vague[0].msg.includes('Tap your answer') && vague[1].msg.includes('Drag the marker'));
  const copied = rule(r, 'copied wording');
  assert.equal(copied.length, 1);
  assert.equal(copied[0].where, 'quote-book');
  assert.match(copied[0].msg, /a door that is closed to the north wind opens to the south/);
  const given = rule(r, 'answer given away');
  assert.equal(given.length, 1);
  assert.equal(given[0].where, 'guess');
  assert.match(given[0].msg, /"The red door" already in the learn caption of hook \(2 beats before\)/);
});

test('the clean fixture trips nothing, even with the same brief', async () => {
  const r = await lintLesson(fx('lint-clean'), { brief });
  assert.deepEqual(r.flags, []);
});

test('the command prints one line per flag grouped by rule, and exits 1 only on banned text', () => {
  let out = '', code = 0;
  try { execFileSync('node', [join(root, 'lint.mjs'), fx('lint-bad'), '--brief', brief], { encoding: 'utf8' }); }
  catch (e) { out = e.stdout; code = e.status; }
  assert.equal(code, 1);
  const lines = out.trim().split('\n');
  assert.match(lines[0], /^lint lint-bad: 2 errors, \d+ warnings$/);
  for (const h of ['banned text (ERROR, 2):', 'vague direction (warning, 2):', 'copied wording (warning, 1):', 'answer given away (warning, 1):']) assert.ok(lines.includes(h), h);
  assert.ok(lines.filter((l) => !l.startsWith('  ')).every((l) => /^(lint |[a-zA-Z ]+ \((ERROR|warning), \d+\):$)/.test(l)));
  const clean = execFileSync('node', [join(root, 'lint.mjs'), fx('lint-clean')], { encoding: 'utf8' });
  assert.equal(clean.trim(), 'lint lint-clean: 0 errors, 0 warnings');
});
