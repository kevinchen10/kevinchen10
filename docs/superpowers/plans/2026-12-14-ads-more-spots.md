# More ad spots Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the approved ad spots: rails and a phone strip around the daily game, the home slot on the course
view, and a mid-guide slot plus a side rail on the teacher's guides.

**Architecture:** Same pieces as the first ads plan: `ads.json` read by `ads-build.mjs`, pages patched by
`build-site.mjs`, slots filled at run time by `lessons/home/site/ads.js`, checked by `check-ads.mjs` with the local
stand-in for Google's script and by `check-security.mjs`. The game gains a shell page that frames the unchanged game.

**Tech Stack:** Node build scripts, plain browser JS, Playwright checks.

**Spec:** `docs/superpowers/specs/2026-12-13-ads-design.md`, section "Extension (2026-12-14)".

## Global Constraints

- Ads off (no publisher, or a spot's slot `null`): that page is byte-identical to today's build.
- No ad code or ad host on any lesson page or legal page; none on the home or the game in Teach mode.
- Generic ads (`requestNonPersonalizedAds = 1`) everywhere except a guide in Teach mode.
- One request per slot per page load; every slot reserves its size before it loads; ≥ 40 px and a divider from any button.
- `_headers` ≤ 100 rules, ≤ 2,000 characters a line. US spelling.

## Review Focus

1. A student playing the game in the shell: keys, focus, the results screen, and the "Learn" link behave as when the game is alone.
2. Resizing across 1100 / 1600 px with the game open: rails appear or go without reloading an ad or restarting the game.
3. Switching to Teach on the home while on the course view removes the slot (same as chapter view).
4. A guide with few sections (one or two headings): the mid slot still lands between sections, never inside a list or table.
5. A direct visit to `/play/game.html` (old bookmarks, the frame itself) shows the game alone with no ads and no frame-in-frame.

---

### Task 1: Config and words

**Files:** Modify `lessons/home/tools/ads-build.mjs`, `lessons/home/tools/ads-build.test.mjs`,
`lessons/home/tools/fixtures/ads-test.json`, `lessons/home/tools/build-site.mjs` (privacy text), `lessons/home/site/ads.js` (notice text).

**Interfaces — Produces:** `readAdsConfig(text).slots` has keys `home, game, guide, gameRail, gameStrip, guideMid, guideRail` (missing → `null`).

- [ ] Test: `readAdsConfig` of the shipped config gives all seven keys `null`; the fixture (add the four keys with `'4444444444'`…`'7777777777'`) gives them; `{slots:{...,gameRail:'12a'}}` and an unknown key `anchor` still throw. Run `node --test lessons/home/tools/ads-build.test.mjs`: FAIL.
- [ ] Implement in `readAdsConfig`: `SLOT_NAMES` gains the four optional names, a missing key reads `null`. Tests PASS.
- [ ] Privacy text (ads on): short version "The home page, the daily game and the teacher's guides show ads from Google; the lessons never do." Section 4: "...The lessons never show ads, and neither the home page nor the game shows any while a device is in Teach mode." Notice: "QuantL now shows ads on the home page, the daily game and teacher’s guides." Effective date stays the config's `privacyEffective`.
- [ ] Commit "Ads: four more slots in the config; privacy and notice words for the game".

### Task 2: The course view

**Files:** Modify `lessons/home/site/ads.js` (`spot('chapter')`), `lessons/home/tools/check-ads.mjs`.

- [ ] Check (check-ads): at `#/learn` on 1366×768 and 390×844, one `.qa-slot[data-slot="chapter"]` shows below the "Open Geometry" button with ≥ 40 px gap and no overlap; moving `#/learn` → a chapter → `#/learn` keeps the same `<ins>` element and makes one ad request; Teach removes it. Run: FAIL (no slot on `#/learn`).
- [ ] Implement: `spot('chapter')` also answers on `route.view === 'learn'`, anchored on the bottom of the "Open Geometry" control's container, bounded by the view's column. Check PASS.
- [ ] Commit "Ads: the home slot on the course view".

### Task 3: The guides' middle slot and side rail

**Files:** Modify `lessons/home/tools/build-site.mjs` (guide injection), `lessons/home/site/ads.js` (guide branch), `lessons/home/tools/check-ads.mjs`.

- [ ] Check: on a guide at 1366 wide, `.qa-slot[data-slot="guideMid"]` sits directly before the `h2` nearest the middle of `#guide` by offsetTop, 728×90 (300×250 at 390 wide); `.qa-slot[data-slot="guideRail"]` shows 160×600 at 1400×900 and 300×600 at 1700×900, none at 1399, fixed beside the column without covering it; all three hidden in print; the Teach-mode personalization rule holds for all three. FAIL.
- [ ] Implement: `ads.js` places the mid slot at run time (the guide renders its sections in `#guide`), and a fixed rail element; no build change unless the rail needs a placeholder. PASS.
- [ ] Commit "Ads: a middle slot and a side rail on the teacher's guides".

### Task 4: The game shell

**Files:** Modify `lessons/home/tools/build-site.mjs` (write `play/index.html` shell + `play/game.html` when `gameRail` or `gameStrip` is set; the `_headers` rule for `/play/game.html`), `lessons/home/site/ads.js` (`PAGE === 'game'`), `lessons/home/tools/check-ads.mjs`, `lessons/home/tools/check-security.mjs`.

- [ ] Checks: rails at 1100×700 (160×600 each side) and 1600×900 (300×600), none at 1099×700 or 1100×659, frame filling the rest; on 390×844 the 320×50 strip on the start screen, 0 px during a round with the frame grown, back on results, one request in total; a full game run in the shell at 1366×768 and 390×844 reaches results; keys reach the game; "Learn" navigates the top window; Teach: frame fills the page and no ad request; `/play/game.html` alone has no ad code; no CSP violations in shell or frame; `_headers` gives `/play/game.html` `frame-ancestors 'self'` and `X-Frame-Options: SAMEORIGIN`, everything else unchanged. FAIL.
- [ ] Implement the shell (strict ad policy, hashed inline script, black page, frame `src="game.html"`), the game's leaving links to `target="_top"`, and the headers rule. PASS.
- [ ] `check-security.mjs` learns the shell and the framed game (shell: ad shape; game.html: today's game policy, frame-ancestors 'self').
- [ ] Commit "Ads: the daily game in a framed window with side rails and a phone strip".

### Task 5: Full run

- [ ] Ads off build: `dist/quantl` file-for-file as before. Full `check-security` with ads on and off, `check-ads`, `check-site`, `chrome.test`, `check-turn`. Update `SECURITY-HEADERS.md` and the "Ads" deploy notes for the four new ad units.
- [ ] Commit "Ads: docs and the full run for the extra spots".
