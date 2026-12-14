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

## Extension (2026-12-14): more spots, and ads around the daily game

The owner asked for more ad spots and for the daily game to sit in a smaller window with black around it and side
banners. The proposals were mocked in `lessons/home/playground/ads.html` ("Proposed") and approved as shown. This
section overrides the goals and non-goals above where they differ ("no ads inside the game", "not on the course view").

### The spots

1. **The game, laptop: side rails.** The game sits in a framed window centered on black, with one ad rail on each
   side: 160×600 when the window is at least 1100 px wide and 660 px tall, 300×600 from 1600 px wide. Narrower or
   shorter: no rails, and the game fills the screen as today. The rails are requested once per page load, when the
   page opens (before a round starts), and stay through all six rounds; they never reload between rounds.
2. **The game, phone (under 760 px wide): a 320×50 strip above the game**, on the start screen and the results
   screen only. During the six rounds the strip folds away (its height goes to 0 and the game takes the space), so
   no ad sits near a button a student taps under time pressure. It is the same ad, shown again on the results
   screen, never a second request.
3. **Home, course view (`#/learn`)**: the home slot also shows under the "Open Geometry" button: 728×90 (phone
   320×100), under a divider with the "Advertisement" label, with the chapter view's rules (only where it fits on a
   laptop, below on an upright phone, never on a phone held sideways). It is the same layer and the same ad as the
   chapter view's slot: one request per load.
4. **Teacher's guide, middle**: a second slot before the section heading nearest the middle of the guide (by
   height), 728×90 (300×250 under 800 px), labeled, hidden in print.
5. **Teacher's guide, side rail** on wide screens: 300×600 at 1700 px wide and up, 160×600 from 1400 px, fixed
   beside the guide's column (it scrolls with nothing), hidden in print and below 1400 px.

Everything else stands: no ads on lessons or the legal pages; none on the home or the game in Teach mode (switching
to Teach removes them); generic ads everywhere except a guide in Teach mode, whose three slots follow the guide's
rule; each slot reserves its size before it loads; at least 40 px and a divider between an ad and any button.

### How the game gets its window (my call)

The game is another project's build, copied in as built, and it sizes itself to the viewport. Shrinking it from
outside (CSS on its root) would break on its next update. So `play/index.html` becomes a small shell page, built by
`build-site.mjs`, and the game moves to `play/game.html` unchanged except for what `build-site.mjs` already injects:

- The shell is black, holds the rails (laptop) or the strip (phone), and frames `game.html` in a same-origin
  `<iframe>` sized to the space left. The ads sit in the shell, a top-level page, never inside a frame (AdSense
  forbids ads in frames).
- The shell exists only when a game slot (`gameRail` or `gameStrip`) is on. With both off, `play/index.html` is the
  game exactly as today. In Teach mode the shell's iframe fills the screen and nothing else is on the page.
- The shell reads the game's progress (start, a round in play, results) from the same-origin frame and the
  `localStorage` the home's game panel already reads, to fold and unfold the phone strip.
- Links inside the game that leave it (the "Learn" link, the legal pages) open in the top window (`target="_top"`).
  The shell focuses the frame on load so keys go to the game.
- **Headers**: `play/game.html` alone gets `frame-ancestors 'self'` and `X-Frame-Options: SAMEORIGIN` (one new
  `_headers` rule); every other page keeps `'none'`/`DENY`. The shell gets the ad pages' strict policy; the
  framed game keeps its own policy, with no ad hosts.
- Old links to `/play/` keep working (they reach the shell). Direct links to `/play/game.html` show the game alone,
  with no ads.

### Config

`ads.json` gains four optional slots: `gameRail`, `gameStrip`, `guideMid`, `guideRail` (each `null` or a digit
string, `null` = off). The course view reuses `home`. A missing key reads as `null`; unknown keys still fail the
build. The owner creates the four extra ad units in AdSense.

### Words

The privacy page's sentence "The lessons and the game never show ads" becomes: the home page, the daily game and
the teacher's guides show ads from Google; the lessons never do; neither the home page nor the game shows any while
a device is in Teach mode. The short version changes to match, and the effective date moves. The ad notice
stays once per browser.

### Testing (in addition to the above)

- With the test IDs and the stand-in: rails at 1100×700 (160) and 1600×900 (300), none at 1099 wide or 659 tall;
  the strip on a 390-wide phone at start and results, folded (0 px, game resized) during a round; one ad request
  per slot per load on the game, across all six rounds; no CSP violation in the shell or the frame.
- The game plays the same in the frame: a full game run (start, six rounds, results) passes in the shell at a
  laptop and a phone size, keys reach the game, the "Learn" link leaves the frame.
- Course view: the slot shows under "Open Geometry" where it fits, the same element as the chapter view's.
- Guides: the mid slot sits before the middle heading; the rail appears at 1400 and 1700 px; both hidden in print;
  a guide with ads off is byte-identical to before.
- Off (no game slot): `dist/quantl` is file-for-file as before.

### Left to the builder

The exact frame margins at each size, the progress signal the shell reads from the game (whatever the game's
build exposes in its storage), and the strip's fold animation.
