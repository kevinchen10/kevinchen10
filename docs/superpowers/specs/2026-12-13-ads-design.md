# Google ads on the home page, the daily game and the teacher's guides

## Intent

QuantL is free and will be hosted on Cloudflare Pages' free plan. The site should earn some money from
Google AdSense display ads without the ads touching the learning. Most visitors are high-school
students (a general-audience site, not one directed at children under 13); teachers read the guides.

## Goals

- One AdSense display ad in each of three places:
  1. **Home, chapter view** (`#/learn/geometry/<n>`): below the selected lesson's card, under a divider
     like the one above the card, with a small grey "Advertisement" label. Not on the landing view (the
     wordmark) or the course view.
  2. **Home, landing view, once today's game is finished**: under the "Daily Math Game" panel's six
     score rings, with the same label, only when all six rounds are scored (`status: 'done'` in
     `site.js`). Nothing in the game itself: it fills one screen and draws its results in a canvas, and
     it is copied in as built, so reshaping it from outside would break on the game's next update.
  3. **Teacher's guide**: after the guide's last section, with the same label. Hidden when printed.
- **Off until configured.** With no publisher ID in the config, the build emits no ad code, no ads.txt
  and today's security headers: the site is exactly as it is now.
- **Teaching mode loads no ads** on the home or the game: when `localStorage['lesson-mode']` is
  `'teach'`, no ad script is requested at all, and switching to Teach removes a shown slot. The guides
  show their ad in either mode (a teacher reads a guide at a desk, not on the projector).
- **The page never jumps.** Each slot reserves its height before the ad loads.
- **Google's script is requested only when a slot first appears** (home: the first chapter view of the
  visit; after the game: the landing view once today's game is done; guide: after load and idle). So Google's EEA/UK consent dialog can never
  cover a round of the game or the landing view.
- **One ad request per page load.** The home rebuilds its views on every move (`zoom.js` renders by
  `innerHTML`; `quantl.js` drops and re-renders views), and moving an ad's iframe reloads it. So the
  home's slot lives in its own layer outside the views, placed where the chapter view's card ends; it
  is shown in every chapter view and hidden in the others, keeping the same ad.
- **Only where it fits.** The home's laptop layout does not scroll (`#stage` is `overflow:hidden`).
  The slot shows only when the chapter view has room for it below the card (label, 40 px gap and
  ad); otherwise there is no ad in that layout. Never on a phone held sideways (375-460 px tall).
  Upright phones scroll, so the slot goes below the card there.

## Non-goals

- No ads on lesson pages, the legal pages, inside the game, or on the landing view before today's
  game is finished.
- No Auto ads, anchor (sticky) ads, full-screen (vignette) ads, video or sound.
- No analytics or tracking of our own.

## Anti-goals (a failure even if ads show)

- Any ad code, or any request to an ad host, on a lesson page.
- An ad close enough to "Start lesson", "Play today's game" or the game's buttons to invite misclicks
  (at least 40 px of clear space and the divider between them).
- Weaker script protection on lesson pages than today.
- The home or the game behaving differently with ads configured than without (beyond the slot).

## Constraints (found in recon)

- **AdSense code must sit in the page itself**, not in an iframe of our own: AdSense policy forbids ads
  in frames without Google's approval. So the three page types run Google's script directly.
- **Google supports only a "strict" Content-Security-Policy for AdSense** (its help page "Integrate
  the AdSense ad code with a Content Security Policy"): `object-src 'none'; script-src 'nonce-{random}'
  'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:; base-uri 'none'`, because its domains
  change. There is no `default-src`, so frames, images, styles and connections are unrestricted.
- **The site is static.** A nonce needs a server to make a new one per response; we have none.
- **Cloudflare Pages free plan**: `_headers` at most 100 rules and 2,000 characters per line; when two
  rules match one URL their values for the same header are joined with commas (two CSPs then both
  apply). Whether a placeholder rule like `/learn/:dir/guide.html` also governs the `.html`-stripped
  URL Pages redirects to could not be confirmed from here, so the design does not depend on it.
- With `'strict-dynamic'`, browsers ignore `'self'` and host sources, so a page's own
  `<script src="…">` tags are blocked unless a trusted script inserts them. The home loads 7 scripts by
  `src`; the guides load the shared `core/shared/*.js` files by `src`, interleaved with their own
  inline blocks.

## Approaches (for the script policy on the three ad page types)

1. **Hash-based strict CSP (chosen).** The static-site form of Google's strict policy (web.dev's
   "strict CSP" recipe for statically served pages): `'sha256-…'` hashes of the page's inline scripts
   take the place of the nonce, with `'strict-dynamic'`. One hashed inline loader inserts the page's
   scripts (ours, in their original order, then Google's). Stays fully static and free.
   *Cost if wrong:* Google's page names nonces, not hashes; if AdSense breaks under it, ads go blank
   (the learning is unaffected) and we move to approach 2.
2. **Nonce from a Cloudflare Pages Function.** Exactly Google's form, but every home, game and guide
   view becomes a Function request, which the free plan caps at 100,000 a day, and `_headers` does not
   apply to Function responses, so the headers move into code.
3. **A list of Google's domains.** Google says this is unsupported (its domains change, so ads break
   silently), and allowing `*.google.com` scripts is a known way around a CSP.

## Design

### Config

`lessons/home/site/ads.json`, committed (a publisher ID is public in every page that shows ads):

```json
{ "publisher": null, "slots": { "home": null, "game": null, "guide": null } }
```

`publisher` is `null` or `"ca-pub-"` followed by 16 digits; each slot is `null` or a digit string. The
build fails on anything else. `game` is the slot under the home's Daily Math Game panel. A slot with `null` is off; `publisher: null` turns everything off.

When the publisher is set, the build writes `ads.txt` at the site root:
`google.com, pub-<16 digits>, DIRECT, f08c47fec0942fa0`.

### Scripts on an ad page

- The page's `<script src>` tags (home: all 7; guides: the shared files) and, on the guides, its own
  inline blocks are loaded by one hashed inline loader, in their original order (`async = false`).
  A guide's own inline blocks become files beside it (`learn/<dir>/g-<hash>.js`) so the loader can
  load them in sequence. Each inserted tag keeps the original's attributes (`turn.js` reads its own
  `data-turn` through `document.currentScript`). The game's scripts are already inline and hashed, and stay as they are.
- When the slot first appears (see Goals), and only if (home, game) the mode is not Teach, the page
  inserts
  `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-…`
  (`async`, `crossorigin="anonymous"`), then pushes the slot.
- **Ads are generic (non-personalized) except a guide's in Teach mode.** The one exception is a
  teacher's guide opened while `localStorage['lesson-mode']` is `'teach'` (a teacher's browser): that
  ad may be personalized (Google still refuses for people it knows are under 18, and EEA/UK visitors
  are asked first). Everywhere else, before the first push the page sets
  `adsbygoogle.requestNonPersonalizedAds = 1` (the builder confirms Google's current form of this
  setting), so ads are chosen from the page's content, never from the visitor's browsing.
- Each slot is a fixed-size `<ins class="adsbygoogle">` with `data-ad-client` and `data-ad-slot`
  (no `data-ad-format="auto"`, no full-width responsive): 728×90 at 800 px wide and up, else 320×100
  (home, game) or 300×250 (guide). The wrapper reserves that height.

### Security policies

- **Ad pages' meta CSP** (home, game, guides when their slot is on): Google's strict policy with hashes
  for the nonce: `script-src <hashes> 'strict-dynamic' 'unsafe-eval' 'unsafe-inline' https:;
  object-src 'none'; base-uri 'none'; form-action 'none'`, and no `default-src`.
- **Headers.** Home and game keep their exact rules, with the same policy plus `frame-ancestors 'none'`.
  The guides stay under the one shared `/learn/*` rule. A page enforces both its header and its meta,
  so the shared header only has to be **looser than every page under it**; each page's meta does the
  real work. With guide ads on, the `/learn/*` header becomes `script-src 'self' 'unsafe-inline'
  'unsafe-eval' https:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
  (no `'strict-dynamic'`, which would block the lessons' `src` scripts). A lesson's own meta, unchanged
  from today, still blocks every ad host, frame and image. No new header rules, no overlap.
- **Referrer** stays `same-origin` everywhere: Google's script reads the page address itself, so a
  looser referrer would gain nothing.
- **Permissions-Policy** stays site-wide as today, Google's frames included (no ad-interest topics, no
  storage access, no payment, no fullscreen). *My call:* less tracking of students, at some cost in ad
  revenue; the build refuses two rules setting the same header, so ad pages can't differ anyway.
- **Rules in today's tools that this changes:** `audit-dist.mjs` fails on resources from another origin
  (`external-resource`): allow Google's script on the three ad page types only. `build-site.mjs`
  requires every page under `/learn/*` to widen to one identical header: replace with "the header is
  looser than every page under it". `check-security.mjs` requires `default-src 'none'`,
  `upgrade-insecure-requests`, no `'unsafe-eval'` and no request to another origin on every page:
  keep all of these for lessons and the legal pages, with the strict ad shape for the three ad pages.
- `check-security.mjs` learns these policies: ad pages must have exactly the strict shape above, the
  `/learn/*` header must be looser than every page under it, lessons' metas must be unchanged, and no
  lesson may reference an ad host.

### Words

- **Privacy page** (`play/privacy.html`), when ads are on: the short version and section 4 rewritten to
  say that the home page and the teacher's guides show ads served by Google; that ads are chosen from
  the page's content, not from the visitor's browsing, except on a teacher's guide in Teach mode, where
  Google may personalize them (never for people it knows are under 18); that Google may use
  cookies to limit how often an ad repeats and to fight fraud; that visitors in the EEA, UK and Switzerland are asked for consent first; how to opt out
  (Google's ad settings) with a link to Google's page on how it uses information from sites that use
  its services; and that QuantL is meant for students 13 and up. Lessons carry no ads. Off: today's
  text. A new effective date. (Plain wording, not legal advice.) `play/` is the game's build output,
  copied as built, so the wording is patched in by `build-site.mjs` (as the "Learn" link is), not
  edited in place.
- **The notice the privacy page promises.** It says "For important changes, we will also show a notice
  in the game." Ads are such a change: the first visit after ads go on shows a one-line notice with a
  link to the privacy page, once per browser.
- `SECURITY-HEADERS.md` describes the ad pages' policy and why. The Security page (a disclosure
  policy, not a description of headers) is unchanged.

### What the site owner does (no code)

1. Point the Cloudflare Pages project at quantl.net (already owned).
2. Apply to AdSense with quantl.net. In AdSense: turn Auto ads off; block the sensitive categories
   (dating, gambling, alcohol and the rest); set up the EEA/UK consent message under Privacy & messaging;
   create three display ad units (home, game, guide).
3. Put the publisher ID and the three slot IDs in `ads.json`, rebuild and deploy.

## Testing

- **Off:** the build with today's `ads.json` produces the same `dist/quantl` as before this change
  (compare file by file). Full `check-security`, `check-site`, `chrome.test` and `check-turn` pass.
- **On (test IDs):** with `ca-pub-0000000000000000` and fake slot IDs, in a browser with requests to
  Google's hosts answered by a local stand-in for `adsbygoogle.js` (it inserts a nested script, an
  inline `<style>`, an iframe to an `https://` ad host and an image beacon, as the real one does):
  - no CSP violations on the home, the game or a guide; the stand-in's iframe fills each slot;
  - no ad request on any lesson page, or on the home and game in Teach;
  - nothing above a slot moves when it fills; the guide's slot is hidden in print;
  - the home's views, the game and a guide behave as with ads off (existing checks pass);
  - `_headers` stays within 100 rules and 2,000 characters.
- **After the owner's domain and AdSense approval** (outside this work): open the three pages on the
  real domain and confirm a real ad shows; if they stay blank under the hash-based policy, that is
  approach 2's trigger.

## Left to the builder

The exact slot styling (matching the site's grey and type), the stand-in script, where the game's
results screen is detected (the game is a built bundle: inject from `build-site.mjs`, as the "Learn"
link already is), and the loader's exact form.
