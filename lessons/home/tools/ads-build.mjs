// Helpers for the ads (docs/superpowers/specs/2026-12-13-ads-design.md), used by build-site.mjs and
// check-security.mjs. A policy is a list of directives, each [name, ...sources], as build-site.mjs writes them.
import crypto from 'node:crypto';

/* ---------- the config: lessons/home/site/ads.json ---------- */
const SLOT_NAMES = ['home', 'game', 'guide'];
// added later (the spec's extension): a missing key reads as null, so a config written before them still works
const LATER_SLOTS = ['gameRail', 'gameStrip', 'guideMid', 'guideRail'];
const ALL_SLOTS = [...SLOT_NAMES, ...LATER_SLOTS];
export function readAdsConfig(text) {
  const c = JSON.parse(text);
  const keys = (o, want, what, optional = []) => {
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error(`ads config: ${what} must be an object`);
    for (const k of Object.keys(o)) if (!want.includes(k) && !optional.includes(k)) throw new Error(`ads config: unknown key "${k}" in ${what}`);
    for (const k of want) if (!(k in o)) throw new Error(`ads config: ${what} needs "${k}"`);
  };
  keys(c, ['publisher', 'privacyEffective', 'slots'], 'the config');
  keys(c.slots, SLOT_NAMES, 'slots', LATER_SLOTS);
  const slots = Object.fromEntries(ALL_SLOTS.map(k => [k, k in c.slots ? c.slots[k] : null]));
  if (c.publisher !== null && !/^ca-pub-\d{16}$/.test(c.publisher)) throw new Error('ads config: publisher must be null or "ca-pub-" and 16 digits');
  for (const k of ALL_SLOTS) if (slots[k] !== null && !(typeof slots[k] === 'string' && /^\d+$/.test(slots[k]))) throw new Error(`ads config: slots.${k} must be null or digits`);
  const d = c.privacyEffective;
  if (d !== null && !(typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + 'T00:00:00Z')))) throw new Error('ads config: privacyEffective must be null or YYYY-MM-DD');
  if (c.publisher !== null && d === null) throw new Error('ads config: privacyEffective is needed once a publisher is set (the privacy page gets that date)');
  return { on: c.publisher !== null && ALL_SLOTS.some(k => slots[k] !== null), publisher: c.publisher, privacyEffective: d, slots };
}

export const adsTxt = cfg => cfg.on ? `google.com, ${cfg.publisher.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n` : null;

/* ---------- policies ---------- */
// Google's strict policy for AdSense, with the page's script hashes in place of a nonce (a static site
// has no server to make a nonce). No default-src: Google's frames, images and styles are not limited.
export function adPolicy(hashes) {
  const meta = [
    ['script-src', ...hashes, "'strict-dynamic'", "'unsafe-eval'", "'unsafe-inline'", 'https:'],
    ['object-src', "'none'"], ['base-uri', "'none'"], ['form-action', "'none'"],
  ];
  return { meta, header: [...meta, ['frame-ancestors', "'none'"]] };
}
// /learn/* when the guides carry ads: looser than every lesson and guide under it, so each page's own
// meta policy decides. No 'strict-dynamic' or hash here: either would block the lessons' <script src>.
export const LEARN_HEADER_ADS = [
  ['script-src', "'self'", "'unsafe-inline'", "'unsafe-eval'", 'https:'],
  ['object-src', "'none'"], ['base-uri', "'none'"], ['form-action', "'none'"], ['frame-ancestors', "'none'"],
];

const FETCH = new Set(['child-src', 'connect-src', 'font-src', 'frame-src', 'img-src', 'manifest-src', 'media-src', 'object-src',
  'script-src', 'script-src-elem', 'script-src-attr', 'style-src', 'style-src-elem', 'style-src-attr', 'worker-src', 'fenced-frame-src']);
const HEADER_ONLY = new Set(['frame-ancestors', 'report-uri', 'report-to', 'sandbox', 'upgrade-insecure-requests', 'block-all-mixed-content']);
const isHashOrNonce = s => /^'(sha(256|384|512)-|nonce-)/.test(s);
// Does `header` admit everything `page` admits, so that with both enforced the page's own policy decides?
export function isLooser(header, page) {
  const H = Object.fromEntries(header.map(([k, ...v]) => [k, v]));
  const P = Object.fromEntries(page.map(([k, ...v]) => [k, v]));
  if ((H['script-src'] || []).some(s => isHashOrNonce(s) || s === "'strict-dynamic'")) return false;
  for (const [k, hs] of Object.entries(H)) {
    if (HEADER_ONLY.has(k)) continue;
    const ps = P[k] ?? (FETCH.has(k) ? P['default-src'] : undefined);
    if (ps === undefined) return false; // the page leaves k open; the header would close part of it
    const admits = s => hs.includes(s)
      || ((isHashOrNonce(s) || s === "'strict-dynamic'") && hs.includes("'unsafe-inline'"))
      || ((s === 'https:' || /^https:\/\//.test(s)) && hs.includes('https:'))
      || (s === "'none'");
    if (!ps.every(admits)) return false;
  }
  return true;
}

/* ---------- the loader ---------- */
// Under 'strict-dynamic' a page's own <script src> tags are blocked; only scripts that a trusted (hashed)
// script inserts may run. loaderize() takes the page's scripts out and puts one inline loader before
// </body> that inserts them in their original order (async = false keeps the order), with the ads script
// among them. With extractInline, the page's own inline scripts become files (ownPrefix + hash) loaded
// in their place; data blocks (type="application/json" and the like) stay where they are.
const isJsType = attrs => { const t = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1]; return !t || /^(module|text\/javascript|application\/javascript)$/i.test(t); };
const parseAttrs = attrs => Object.fromEntries([...attrs.matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].map(m => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '']));
export function loaderize(html, { extractInline = false, ownPrefix = '', adsSrc = null, adsAttrs = {}, adsBefore = null } = {}) {
  const list = [], files = [], cut = [];
  const re = /<!--|<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  for (let m; (m = re.exec(html));) {
    if (m[0] === '<!--') { const end = html.indexOf('-->', m.index + 4); re.lastIndex = end < 0 ? html.length : end + 3; continue; }
    const attrs = parseAttrs(m[1]);
    if ('src' in attrs) { list.push(attrs); cut.push([m.index, re.lastIndex]); continue; }
    if (!isJsType(m[1])) continue;
    if (!extractInline) throw new Error('loaderize: an inline script would run before the scripts the loader inserts; pass extractInline');
    const name = `${ownPrefix}${crypto.createHash('sha256').update(m[2], 'utf8').digest('hex').slice(0, 8)}.js`;
    if (!files.some(f => f.name === name)) files.push({ name, body: m[2] });
    list.push({ ...attrs, src: name });
    cut.push([m.index, re.lastIndex]);
  }
  if (adsSrc) {
    const ads = { ...adsAttrs, src: adsSrc };
    const at = adsBefore ? list.findIndex(a => a.src.split('?')[0] === adsBefore) : -1;
    if (adsBefore && at < 0) throw new Error(`loaderize: no script ${adsBefore} to put the ads before`);
    list.splice(at < 0 ? list.length : at, 0, ads);
  }
  let out = '';
  let from = 0;
  for (const [a, b] of cut) { out += html.slice(from, a); from = b; }
  out += html.slice(from);
  const body = out.lastIndexOf('</body>');
  if (body < 0) throw new Error('loaderize: the page has no </body>');
  const json = JSON.stringify(list).replace(/</g, '\\u003c');
  const loader = `<script>(function(){var L=${json},d=document;for(var i=0;i<L.length;i++){var a=L[i],s=d.createElement('script');for(var k in a)if(k!=='src')s.setAttribute(k,a[k]);s.async=false;s.src=a.src;d.body.appendChild(s);}})();</script>\n`;
  return { html: out.slice(0, body) + loader + out.slice(body), files };
}
