// Tests for ads-build.mjs:  node --test lessons/home/tools/ads-build.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { readAdsConfig, adsTxt, adPolicy, LEARN_HEADER_ADS, isLooser, loaderize } from './ads-build.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const SHIPPED = fs.readFileSync(path.join(HERE, '../site/ads.json'), 'utf8');
const FIXTURE = fs.readFileSync(path.join(HERE, 'fixtures/ads-test.json'), 'utf8');
const text = dirs => dirs.map(d => d.join(' ')).join('; ');
const parse = s => s.split(';').map(d => d.trim().split(/\s+/)).filter(d => d[0]);
const LESSON_META = parse("default-src 'none'; script-src 'self' 'sha256-x'; style-src 'self' 'unsafe-inline'; style-src-elem 'self' 'sha256-y'; style-src-attr 'unsafe-inline'; font-src data:; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests");

test('readAdsConfig accepts the shipped config as off', () => {
  const c = readAdsConfig(SHIPPED);
  assert.equal(c.on, false);
  assert.equal(c.publisher, null);
  assert.deepEqual(c.slots, { home: null, game: null, guide: null, gameRail: null, gameStrip: null, guideMid: null, guideRail: null }, 'the four later slots read as null when missing');
});

test('readAdsConfig accepts the test fixture as on', () => {
  const c = readAdsConfig(FIXTURE);
  assert.equal(c.on, true);
  assert.equal(c.publisher, 'ca-pub-0000000000000000');
  assert.equal(c.privacyEffective, '2026-12-14');
  assert.deepEqual(c.slots, { home: '1111111111', game: '2222222222', guide: '3333333333', gameRail: '4444444444', gameStrip: '5555555555', guideMid: '6666666666', guideRail: '7777777777' });
});

test('readAdsConfig rejects bad values', () => {
  const base = JSON.parse(FIXTURE);
  const bad = [
    { ...base, publisher: 'ca-pub-123' },
    { ...base, slots: { ...base.slots, home: '12a' } },
    { ...base, privacyEffective: null },
    { ...base, privacyEffective: '12/14/2026' },
    { ...base, auto: true },
    { ...base, slots: { ...base.slots, anchor: '1' } },
    { ...base, slots: { ...base.slots, gameRail: '12a' } },
    { ...base, slots: { ...base.slots, guideMid: 6666 } },
  ];
  for (const b of bad) assert.throws(() => readAdsConfig(JSON.stringify(b)), undefined, JSON.stringify(b));
  assert.throws(() => readAdsConfig('{'));
});

test('adsTxt', () => {
  assert.equal(adsTxt(readAdsConfig(FIXTURE)), 'google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n');
  assert.equal(adsTxt(readAdsConfig(SHIPPED)), null);
});

test('adPolicy is Google\'s strict policy with hashes for the nonce', () => {
  const p = adPolicy(["'sha256-A'"]);
  const meta = "script-src 'sha256-A' 'strict-dynamic' 'unsafe-eval' 'unsafe-inline' https:; object-src 'none'; base-uri 'none'; form-action 'none'";
  assert.equal(text(p.meta), meta);
  assert.equal(text(p.header), meta + "; frame-ancestors 'none'");
  for (const d of [...p.meta, ...p.header]) assert.notEqual(d[0], 'default-src');
});

test('isLooser', () => {
  assert.equal(text(LEARN_HEADER_ADS), "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  assert.equal(isLooser(LEARN_HEADER_ADS, LESSON_META), true);
  assert.equal(isLooser(LEARN_HEADER_ADS, adPolicy(["'sha256-A'"]).meta), true);
  const withSd = LEARN_HEADER_ADS.map(d => d[0] === 'script-src' ? [...d, "'strict-dynamic'"] : d);
  assert.equal(isLooser(withSd, LESSON_META), false);
  const withHash = LEARN_HEADER_ADS.map(d => d[0] === 'script-src' ? [...d, "'sha256-x'"] : d);
  assert.equal(isLooser(withHash, LESSON_META), false);
  assert.equal(isLooser([...LEARN_HEADER_ADS, ['img-src', "'none'"]], [...LESSON_META, ['img-src', 'data:']]), false);
  // a header restricting what the page leaves open is not looser
  assert.equal(isLooser([['img-src', "'self'"]], adPolicy(["'sha256-A'"]).meta), false);
});

// run a loader in a fake document; returns the appended script elements
function runLoader(html) {
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(inline.length, 1, 'exactly one inline script');
  const appended = [];
  const document = {
    createElement: tag => ({ tag, attrs: {}, setAttribute(k, v) { this.attrs[k] = String(v); } }),
    body: { appendChild: n => appended.push(n) },
  };
  vm.runInNewContext(inline[0][1], { document });
  return { appended, index: inline[0].index };
}

test('loaderize: the home\'s file scripts, in order, then the ads', () => {
  const page = '<!doctype html><html><head></head><body><main id="stage"></main>\n<script src="a.js"></script>\n<script src="turn.js" data-turn="site"></script>\n<script src="site.js"></script>\n</body></html>';
  const out = loaderize(page, { extractInline: false, adsSrc: 'ads.js', adsAttrs: { 'data-page': 'home' }, adsBefore: 'site.js' });
  assert.ok(!/<script\b[^>]*\bsrc=/.test(out.html));
  assert.deepEqual(out.files, []);
  const { appended } = runLoader(out.html);
  assert.match(out.html, /<\/script>\s*<\/body>/);
  assert.deepEqual(appended.map(s => s.src), ['a.js', 'turn.js', 'ads.js', 'site.js']);
  assert.equal(appended[1].attrs['data-turn'], 'site');
  assert.equal(appended[2].attrs['data-page'], 'home');
  for (const s of appended) assert.equal(s.async, false);
});

test('loaderize: a guide\'s own inline scripts become files, data blocks stay', () => {
  const page = '<body><main id="guide"></main><script>window.Q=1</script><script src="../../core/shared/x.js"></script><script type="application/json">{}</script></body>';
  const out = loaderize(page, { extractInline: true, ownPrefix: 'g-', adsSrc: '../../ads.js', adsAttrs: { 'data-page': 'guide' } });
  assert.equal(out.files.length, 1);
  assert.match(out.files[0].name, /^g-[0-9a-f]{8}\.js$/);
  assert.equal(out.files[0].body, 'window.Q=1');
  assert.match(out.html, /<script type="application\/json">\{\}<\/script>/);
  const html = out.html.replace(/<script type="application\/json">\{\}<\/script>/, '');
  const { appended } = runLoader(html);
  assert.deepEqual(appended.map(s => s.src), [out.files[0].name, '../../core/shared/x.js', '../../ads.js']);
});

test('loaderize refuses an inline script it may not move', () => {
  assert.throws(() => loaderize('<body><script>x()</script><script src="a.js"></script></body>', { extractInline: false, adsSrc: 'ads.js', adsAttrs: {} }));
});
