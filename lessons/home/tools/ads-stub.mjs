// Test helper for the browser checks (check-site, test-site-input, check-turn). With ads on (dist/ads-build.json says
// so), the home loads Google's ad script, which a test machine can't reach: the failed load shows as console errors and,
// in test-site-input, as a request to another origin. stubGoogle answers Google's ad hosts with an empty adsbygoogle
// queue, so the slots stay empty and the checks see the site as it runs on a real network, minus the ads themselves.
// check-ads.mjs has its own stub, which fills the slots.
import fs from 'node:fs';
import path from 'node:path';

export const GOOGLE = /^https:\/\/(pagead2\.googlesyndication\.com|googleads\.g\.doubleclick\.net|tpc\.googlesyndication\.com)\//;

/** True when the build in `dist` (the dist/quantl folder) has ads on. */
export function adsOn(dist) {
  try { return JSON.parse(fs.readFileSync(path.join(dist, '..', 'ads-build.json'), 'utf8')).on === true; } catch (e) { return false; }
}

/** Route Google's ad hosts in `ctx` to an empty stub; returns the list the requested URLs are pushed to. Register it
 *  after any catch-all route: Playwright runs the newest matching route first. */
export async function stubGoogle(ctx, seen = []) {
  await ctx.route(GOOGLE, r => {
    seen.push(r.request().url());
    const js = /\.js$/.test(new URL(r.request().url()).pathname);
    return r.fulfill(js
      ? { status: 200, contentType: 'text/javascript', body: 'window.adsbygoogle = window.adsbygoogle || [];' }
      : { status: 204, body: '' });
  });
  return seen;
}
