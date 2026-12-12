# Phones sideways: Learn and the lessons in landscape

## Intent

The site's pages are built for a wide screen. The lessons have a figure with a caption and controls beside it, and the Geometry timeline is a horizontal line that scrolls sideways. An upright phone squeezes all of that into a tall column. On phones, Learn, the timeline and every lesson should be used sideways, like on a laptop. The way in should be a moment people enjoy, not a "please rotate" notice.

There are two exceptions. The home screen and the daily game stay as they are, in either orientation.

## What the person sees

**Turning in from home (the main path).** On an upright phone, someone taps Learn on home. The Learn tap normally plays a pull-back-and-zoom move between views. Here the turn scene plays instead:

- The course line (Algebra 1 … Statistics) swings about Geometry so it stays level with the ground as the phone tilts.
- A protractor drawn on the phone reads the tilt from 0° up toward 90°, with a blue wedge, a "N°" label, and a right-angle mark at 90°.
- Caption: "Turn your phone sideways: the protractor measures it."
- At about 70° the browser turns the screen and Learn appears sideways. A quarter-protractor at Geometry finishes the reading from the angle at the turn up to 90°, shows the right-angle mark, and fades out after 2.4 s.

This is concept "Swing + protractor" in playground version 3 (artifact 7s9MSjqKLtfEvJLDV5NSYi, file `swingp` scene). The playground is the reference for the motion, colors and timings.

**Already sideways.** If the phone is already sideways when Learn is tapped, the usual pull-back-and-zoom move plays, unchanged.

**Upright on a Learn page or a lesson.** This covers opening a link to the Learn view, the timeline or a lesson while upright, and turning the phone back upright mid-lesson. The same turn scene covers the page as a card, without the home screen behind it.

- The page underneath keeps its state. A lesson already rebuilds on rotation and keeps the student's guesses (`lessons/shared/src/player.js:505-514`).
- Turning sideways removes the card.
- The landing protractor plays only when arriving at the Learn view (its anchor is Geometry's dot there). On the course and chapter views and on lessons the card just fades away.

**"Can't turn? Keep it upright."** This is a small link under the caption, for rotation-locked phones and people lying down.

- Tapping it hides the card, and the page uses the upright layouts it already has: the lessons' narrow layout, and the timeline's vertical phone layout.
- The choice is remembered on that device.
- The choice clears the first time the phone is seen sideways. A phone that does turn has shown it can, so the card comes back next time it is held upright.
- The link never fades, even when the caption does, so a locked phone always has a way out.
- If the sensor reads about 80° or more for 1.5 s and the screen still hasn't turned, the caption comes back as "Rotation lock on? Switch it off, or keep it upright."

**A way home.** The card has a "‹ QuantL home" link in its top corner, so a mistaken Learn tap isn't a dead end.

**Motion.** The scene follows the tilt through the phone's motion sensor.

- iPhones ask permission once, inside the Learn tap.
- If the sensor isn't available, permission is refused, or the page was opened directly (no tap to ask from), the line swings on its own on a loop. The caption then reads "Turn your phone sideways." A tap on the card asks for permission where the phone allows asking.
- **Both directions.** A phone can be turned either way. Turned clockwise, the whole scene mirrors left to right: the swing, the protractor's half, and the side the landing protractor starts from. The line stays level with the ground either way. (The playground only handles one direction.)
- With reduced motion on, the card is still: the protractor shows 90° with the right-angle mark and the caption. No swing plays.

## Goals

- On phones, Learn, the course and chapter views (the timeline) and all 108 lesson pages are used sideways.
- The turn scene from the playground works on the real site, following the tilt.
- Every lesson and the timeline work at sideways phone sizes 844×390 and 812×375 (the smallest covered phone, an iPhone mini). Nothing is clipped, overlapping, or under the notch or home bar.
- Rotation-locked phones keep a working path: the existing upright layouts.

## Non-goals

- Home and the daily game don't change, in either orientation.
- Tablets, laptops and desktops don't change. "Phone" means a touch screen whose shorter side is at most 520 px (`(pointer: coarse)` and the smaller of `screen.width` and `screen.height` ≤ 520). This is the test the playground's real mode uses.
- **Small phones stay upright** (user's pick). A phone whose longer side is under 700 px, such as the iPhone SE at 667×375, gets no card anywhere. It keeps today's upright site, because the lessons switch to the wide layout at 700 px (`style.css:138`, `player.js:258` and the shared widgets), and below that the wide layout doesn't fit. So the card shows only when the phone is upright and the longer side of `screen` is at least 700 px. The lesson player and widgets keep their 700 px switch unchanged.
- No new layouts drawn for sideways phones. The lessons' existing wide layout (with its short-screen rule at `max-height: 560px`) is the sideways layout. It gets fixed where the new checks find problems.
- No orientation lock. The Screen Orientation lock doesn't work on iPhones and works on Android only in full screen.

## Anti-goals (it fails even if it technically works)

- A plain "please rotate your device" screen.
- A trap: someone who can't turn the phone gets stuck on the card.
- A lesson that loses the student's guesses when the card comes or goes.
- Anything that changes home or the game.
- Text over the figure, or controls under the notch, on a sideways iPhone.

## Constraints found in the code

- **The site's security headers block the motion sensor.** `Permissions-Policy` sets `accelerometer=()`, `gyroscope=()` and `magnetometer=()` (`lessons/home/tools/build-site.mjs:290`). With those, the browser never delivers tilt readings.
  - Fix: change `accelerometer` and `gyroscope` to `(self)`. That allows the site's own pages and still blocks any embedded frame. `magnetometer` stays blocked; the scene needs no compass.
  - `check-security.mjs:104` doesn't require those two to be blocked, so its rule stands as is. Add a check that they are `(self)` and never `*`.
- **The pages run edge to edge** (`viewport-fit=cover` in both `lessons/shared/src/page.html` and `lessons/home/site/index.html`).
  - Sideways, an iPhone's notch and rounded corners sit on the left or right edge.
  - The home app already reads the safe-area insets (`--sal`/`--sar` in `lessons/home/site/index.html:21`). The lesson stylesheet (`lessons/shared/src/style.css`) doesn't.
  - Lessons need left/right safe-area padding so controls and the caption stay clear.
- **Lesson pages are generated at site build.** Each one is `learn/<id>/index.html`, with a teacher's guide at `learn/<id>/guide.html`.
  - `build-site.mjs` already injects extra script and style into a built page (the game's Learn link, `build-site.mjs:100-135`).
  - Shared scripts are moved into one file (`build-site.mjs:169-190`).
  - Inline scripts are allowed by hash in the content security policy (`build-site.mjs:204`). Any new script must go through that path.
- **The Learn tap** is `zoom.js:510` (`ctx.go({ view: 'learn' }, …, { transition: 'through' })`). The routes are `#/learn`, `#/learn/geometry`, `#/learn/geometry/<n>`.
- **The timeline sideways.**
  - At 812–844 px wide the home container is wider than 640 px, so the timeline is already horizontal and scrolls sideways (commit 8d02945).
  - It has never been checked at 375–390 px tall. `check-zoom.mjs` checks the laptop, winlaptop, phone and board frames only.
- **Lesson checks** use `VIEWPORTS` in `lessons/shared/test/helpers.mjs`: laptop125, laptop150, phone 390×844 and phone360 360×740. No sideways phone size is checked.
- **Standing rules:** US spelling; black background; yellow for guesses, blue for truth, green and red only for right and wrong. Nothing visible may name the source textbook.

## Approaches

1. **(Picked) One shared turn module.** Write the card, the turn scene and the "keep upright" choice once, as one script and stylesheet. The home app uses it for the Learn tap and for its Learn, course and chapter views. The site build adds it to every lesson page. One copy of the scene; lesson sources stay as they are.
2. **Build the card into the lesson player and the home app separately.** Two copies of the scene, which will drift apart. This also changes the lesson pages for every use, not only the site.
3. **A CSS-only card** (`@media (orientation: portrait)` shows a picture). It can't follow the tilt or play the swing, so it loses the transition that was picked.
4. **Orientation lock.** Not possible on iPhones (see Non-goals).

## Decided

- The transition is Swing + protractor, following the tilt (user's pick from the playground).
- When upright: the turn-sideways card (user's pick).
- Rotation-locked phones: the "Can't turn? Keep it upright" link falls back to the existing upright layouts (user's pick, option 1).
- Phones under 700 px on their longer side stay upright with no card (user's pick).
- Covered pages: Learn, course, chapter and every lesson. Home and the daily game are excluded (user's scope).

## My calls (open to correction)

- **The teacher's guides stay upright** and get no card. They are long reading pages a teacher uses to prepare, and a column of text reads better upright.
- **The legal pages** (privacy, terms, security) get no card, for the same reason.
- **The "keep upright" choice is stored in `localStorage`,** with every read and write in try/catch. If storage is unavailable, the choice lasts until the page closes. It clears the first time the phone is seen sideways.
- **The landing protractor plays only on the Learn view.** Elsewhere the card fades.
- **The scene mirrors for a clockwise turn** (the playground only handles one direction).
- **For locked phones:** the keep-upright link never fades, and there is the rotation-lock hint at about 80°.
- **The card's other text:** the no-sensor caption, and a "‹ QuantL home" link on the card.
- **Teach and Learn modes behave the same.**
- **The screen turns at 70°.** In the real site the browser decides when the screen turns; the 70° is only the playground's stand-in. The landing protractor starts from whatever the sensor read at the moment the page turned.

## Left to the builder

- File names and where the module lives (under `lessons/home/site/` is the obvious place).
- How the module tells the home app's views apart from lesson pages.
- The exact fixes to lessons that fail at the sideways sizes.

## How it's checked

- Add `phoneSide` 844×390 and `phoneSideMini` 812×375 (touch, mobile) to `VIEWPORTS`, and run the lesson layout checks at both sizes across all lessons.
  - This may find enough broken lessons to be its own job. If more than about ten need changes, stop and report the list before fixing.
- Add the same two frames to `check-zoom.mjs`.
- Browser tests for the card:
  - It shows upright on a phone-sized touch screen.
  - It never shows on home, the game, guides, or a laptop-sized screen.
  - "Keep upright" hides it and is remembered, and turning sideways clears that.
  - A lesson's guesses survive the card coming and going.
  - The reduced-motion card is still.
- `check-security.mjs`: passes, including the new rule that `accelerometer` and `gyroscope` are `(self)`.
- Before publishing: screenshots of the Learn tap sequence at 0°, 45°, the turn and the landing.
