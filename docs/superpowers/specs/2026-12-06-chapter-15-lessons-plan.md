# Chapter 15 lessons: plan (geometric solids)

Date: 2026-12-06. Status: plan for the build lanes. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner except the devices listed at the very end under "NOT IN THE BOOK (needs the owner's OK)", none of which is in the plan.

## 1. Scope

One lesson per lesson of the source's Chapter 15, in its order. The chapter leaves the flat page: how lines and planes sit in space; the rectangular solid and its diagonal; prisms; volume, Cavalieri's Principle and the volume of a prism; pyramids and the one-third; cylinders and cones as the round cousins of prisms and pyramids; the sphere's volume and surface area; and how areas and volumes of similar solids compare. The chapter summary and review is not a lesson.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `15-1-lines-and-planes-in-space` | Lines and Planes in Space | 1 + 32 |
| `15-2-rectangular-solids` | Rectangular Solids | 1 + 33 |
| `15-3-prisms` | Prisms | 1 + 29 |
| `15-4-the-volume-of-a-prism` | The Volume of a Prism | 1 + 29 |
| `15-5-pyramids` | Pyramids | 1 + 28 |
| `15-6-cylinders-and-cones` | Cylinders and Cones | 1 + 29 |
| `15-7-spheres` | Spheres | 1 + 29 |
| `15-8-similar-solids` | Similar Solids | 1 + 26 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Numbers we chose (coordinates, view angles, the shapes of figures whose drawings are lost) are listed with each lesson's *World* and in the Decisions. Brief lines are cited as `brief:N`, a line of `scratchpad/tools/briefs/<folder>.txt`.

**Gaps in the source copy, and what we did (details in section 5).**
- 15.1: the figure of the impossible staircase with its named planes and lines (problems on planes A–G and lines x, y, z) is lost and is not used. The figures for the problems on ℓ, m, n, o through P, on GE, and on WL and WR are lost; each is rebuilt only from what its problem states (D8).
- 15.2: the figure for "too long to fit as shown" is lost; we rebuild it as the skis leaning corner to corner across the closet's deep side wall, which is the reading the problem's hints (√5 and √10) support (D12). The "find x" figures, the cube-angle problems and the end of the square-and-cube puzzle are lost and not used.
- 15.3: the figures for "is it a prism?" and "complete the prism" are lost; the right-triangle prism problem lost its numbers. The hexagon-and-square pattern and Ollie and Alice survive whole and are used (D15).
- 15.4: two lines of the deck-of-cards passage are lost; the passage is completed only with what the next paragraph says (same base, same altitude, same volume) (D18). The volume problems lost their numbers; the telephone booth, the yard and foot conversions and the 10-by-20-by-15 box survive.
- 15.5: the volumes problems and the three rectangular pyramids lost their numbers; the six pyramids in a cube survive whole (D24).
- 15.6: the volume problems lost their numbers; the hourglass, the doubling problems and the flattened cylinder survive (D28). The rest of the cone frustum problem and the last problems are cut off.
- 15.7: the last lines of the surface-area argument are lost; the step is rebuilt only from what the text states (the pyramids' volumes add up to the sphere's; their bases make up its surface) (D33).
- 15.8: the cones and pyramids problems lost their ratios; the cans, the bones and Gulliver survive.
No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (already in `lessons/shared/quotes.json` under the eight folder names), the chapter review.

## 2. Rules every Chapter 15 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only in 15.7, the one lesson that takes back something it said (its "pyramids" on a curved surface are not really pyramids; D34); one **YOUR TURN** whose tempting wrong answer gets its own explanation beat; **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last) that states on screen what to keep; the **TEASER** (15.8's points to the next chapter). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat; the builder writes *Ask*/*Answer* from them, as Chapters 4–14 do (Ask = the beat's question, or for narration the question its caption answers; Answer = what the beat shows, with its reason; for guesses, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs, the right one first. A teach line after a reveal is *Teach after*.
- **Held guesses** (answered early, judged in the resolve beat; the Chapter 3 pattern: the pick lives in `S`/`ctx.store`, `ctx.ask` returns it on a rebuild, the resolve beat rebuilds the options, calls `setDraft(saved)`, `lock()`, then `reveal()`): every lesson's hook guess (`stairs-q`, `skis-q`, `edges-q`, `share-q`, `box-q`, `street-q`, `weight-q`, `food-q`; D3). At the held beat itself the yellow pick stays in its box and nothing is revealed; its after-caption says the guess is saved.
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray counter ("turns: 1 of 2"), and on a rebuild restore the explored state from `ctx.store` (`handle.setDraft(saved)` or `orbit.setDraft(saved)`, then `lock()`).
- Files per lesson, as in Chapters 5–14: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. Each `lesson.config.json` lists `"../shared/src/ch15.js"` first in both `scripts` and `guide.scripts`, the way Chapter 6 lessons load `ch6.js` (D41); `build.mjs` is not touched. A lesson test that builds in a temp folder links `shared` beside it, as `shared/test/ch6.test.mjs` does.

### 2.2 Notation and names

- **Space.** Points are white upright capitals (A, P, G). Lines are small italic letters (ℓ, m, n, k, q). Planes are named by a capital in a gray frame drawn in a corner of the plane's patch ("plane A"); a caption always says "plane A", never A alone, so a plane is never confused with a point. One letter, one meaning, in each lesson.
- **Letters (one meaning each, the whole chapter).** V the volume; B the area of a base; h the length of an altitude (the height); l, w, h a rectangular solid's dimensions; e a cube's edge; r a radius; α an area (the letter the course has used since the area lessons): α for a sphere's surface area. "Lateral area" and "total area" stay in words. 15.2 uses x and y for its two diagonals and 15.7 uses x and d for a slice's radius and its distance from the center (each only inside its lesson). 15.8 uses k for the ratio of corresponding dimensions.
- Segment $\overline{AB}$ and its length AB, angle ∠A and its measure ∡A, parallel ∥, perpendicular ⊥, triangle △, congruent ≅, similar ∼, as in Chapters 2–14. Products of letters carry no sign (`lwh`, `Bh`, `\pi r^2 h`); products with numbers use a raised dot (`3 \cdot 3 \cdot 7`); thirds as `\tfrac13`.
- Units in words in captions ("cubic feet", "square inches"); figure labels use "ft", "in", "cm", "ft³", "in³". "Cubic foot" and "ft³" are introduced in 15.4 `unit-cube`. Approximate values say "about" or end in "…".
- **Names.** Numbers never appear. Each statement gets one name, given where it first appears (the name in the caption, the statement on a `CH10.card`), and used unchanged afterward. Card texts are our wording and share no run of 7 words with the source:

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| Parallel line and plane (definition) | A line and a plane are parallel iff they do not meet. | 15.1 |
| Perpendicular line and plane (definition) | A line and a plane are perpendicular iff they meet, and the line is perpendicular to every line in the plane through the point where they meet. | 15.1 |
| Parallel planes (definition) | Two planes are parallel iff they do not meet. | 15.1 |
| Intersecting Planes Postulate | If two planes meet, the points they share make up a line. | 15.1 (D6) |
| Perpendicular planes (definition) | Two planes are perpendicular iff one of them contains a line perpendicular to the other. | 15.1 |
| Oblique (definition) | A line and a plane, or two planes, are oblique iff they meet but are not perpendicular. | 15.1 |
| Polyhedron (definition) | A polyhedron is a solid bounded by flat polygon pieces of planes that meet. The pieces are its faces; their sides are its edges and their corners its vertices. | 15.2 |
| Rectangular solid (definition) | A rectangular solid is a polyhedron with six faces, all rectangles. | 15.2 |
| Box Diagonal Theorem | A rectangular solid with dimensions l, w and h has diagonals of length $\sqrt{l^2 + w^2 + h^2}$. | 15.2 (D10) |
| Cube Diagonal Corollary | A cube with edge e has diagonals of length $e\sqrt{3}$. | 15.2 |
| Prism (definition) | Take two parallel planes, a polygon region R in one of them, and a line ℓ that crosses both planes but misses R. All the segments parallel to ℓ from a point of R to the other plane make up a prism. | 15.3 |
| Lateral area, total area (definitions) | The lateral area of a prism is the sum of its lateral faces' areas. Its total area adds the areas of its two bases. | 15.3 |
| Box Volume Postulate | A rectangular solid with dimensions l, w and h has volume V = lwh. | 15.4 (D19) |
| Altitude of a prism (definition) | An altitude of a prism is a segment from the plane of one base to the plane of the other, perpendicular to both. | 15.4 |
| Cavalieri's Principle | Take two solids and a plane. If every plane parallel to it that cuts one solid also cuts the other in a cross section of the same area, the two solids have equal volumes. | 15.4 (the source's name) |
| Prism Volume Postulate | Every prism has volume V = Bh: the area of a base times the length of the altitude. | 15.4 (D19) |
| Cube Volume Corollary | A cube with edge e has volume V = e³. | 15.4 |
| Pyramid (definition) | Take a plane, a polygon region R in it, and a point P off the plane. All the segments from P to a point of R make up a pyramid. | 15.5 |
| Altitude of a pyramid (definition) | The altitude of a pyramid is the segment from its vertex to the plane of its base, perpendicular to that plane. | 15.5 |
| Regular pyramid (definition) | A regular pyramid has a regular polygon for its base and lateral edges all of the same length. | 15.5 |
| Pyramid Volume Theorem | Every pyramid has volume V = ⅓Bh. | 15.5 |
| Cone (definition) | A pyramid's recipe with a circular region in place of the polygon: all the segments from a point P off the plane to a point of a circular region R make up a cone. | 15.6 |
| Cylinder (definition) | A prism's recipe with a circular region in place of the polygon. | 15.6 |
| Cylinder Volume Theorem | A cylinder with base radius r and altitude h has volume V = πr²h. | 15.6 |
| Cone Volume Theorem | A cone with base radius r and altitude h has volume V = ⅓πr²h. | 15.6 |
| Sphere (definition) | A sphere is the set of all points in space at a given distance, its radius, from a given point, its center. | 15.7 |
| Sphere Volume Theorem | A sphere with radius r has volume V = ⁴⁄₃πr³. | 15.7 |
| Sphere Area Theorem | A sphere with radius r has surface area α = 4πr². | 15.7 |
| Similar solids (definition, in a caption) | Solids are similar when they have the same shape. | 15.8 |
| Similar Solids Area Theorem | For two similar solids, the ratio of their surface areas is the square of the ratio of any two corresponding dimensions. | 15.8 |
| Similar Solids Volume Theorem | For two similar solids, the ratio of their volumes is the cube of the ratio of any two corresponding dimensions. | 15.8 |

- Words defined in a caption (no card): plane drawn as a parallelogram, "iff" recalled (15.1); face, edge, vertex, opposite vertices, diagonal of a rectangular solid, dimensions, cube (15.2); bases, lateral faces, lateral edges, right prism, oblique prism, triangular/pentagonal/hexagonal prism (15.3); volume, cubic foot, cross section (15.4); base, lateral faces, lateral edges and vertex of a pyramid (15.5); circular region, lateral surface, axis, right/oblique cone and cylinder (15.6); hemisphere (15.7).
- Earlier results keep the names earlier chapters give them and are recalled by their idea, never by a lesson number: plane and the three postulates about points, lines and planes (the lesson on points, lines and planes); parallel and perpendicular lines and "two lines perpendicular to a third need not be parallel in space" (the lesson on parallel and perpendicular lines); polygonal region and the Area Postulate; the Rectangle Area Postulate; the Triangle Area Theorem; the Equilateral Triangle Area Corollary; the Pythagorean Theorem; the square roots property ("the root that isn't negative"); "the root of a product is the product of the roots"; the Square Diagonal Corollary; translation (a slide); regular polygon and its center (the regular polygons lessons); the circle's area πr² and circumference 2πr (the lesson on the circumference and area of a circle); limit; similar polygons and the Area Ratio Theorem.

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF` (every edge, outline, point and name); muted `#888888` (hidden edges, drawn dashed `[6, 5]`; the ground and cutting planes; construction lines; ghost outlines; "?" marks; counters; "stand-in" notes); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗.

Chapter convention (one color per quantity; each lesson's table lists every use, and every reuse in a scene where the first quantity is absent):

| Color | Role in the chapter |
| --- | --- |
| gold `#F0AC5F` | **height**: the altitude and its length h; in 15.1, where nothing has a height yet, the **line perpendicular to a plane** (the role an altitude plays); in 15.7 the slice's distance d from the center |
| teal `#5CD0B3` | **bases**: a base face, its area B, and every **cross section** (cross sections of prisms and cylinders are copies of the base); in 15.2 (no bases yet) the bottom face's diagonal y; in 15.8 the ratio k |
| pink `#EE8FC6` | **volume** V: unit cubes, filled solids, cards; in 15.1 (no volume) the leaning line m; in 15.2 (no volume) the width w |
| periwinkle `#8C93F5` (captions say "violet") | **surface area**: lateral faces, the label, lateral and total area, a sphere's surface α; in 15.1 the second plane of a pair (a wall); in 15.2 (no area) the solid's diagonal x |
| lavender `#C08CE8` | **radius** r (15.6–15.8); in 15.1 the lines lying in a plane through the foot of a perpendicular; in 15.2 the length l |

Fills are 0.2 opacity unless a beat says otherwise; planes are 0.1. Vertex letters and points stay white in figures and in captions. The ground plane and every cutting plane are gray. Water, rock and string are drawn white and gray, never blue.

### 2.4 The four habits (how this chapter applies them)

- **(a) Need → idea → do.** Every construction or trick gets a *need* beat (what we want and why the obvious move falls short) and an *idea* beat (a guess or a short pause) before the steps, at most 3 added beats per trick. The tricks: 15.1 lines in the plane through the foot (for line ⊥ plane) and the one line q (for perpendicular planes); 15.2 the bottom face's diagonal AC; 15.3 sliding a polygon to build a prism; 15.4 the deck of cards, then Cavalieri's Principle; 15.5 the prism cut into three pyramids; 15.6 prisms and pyramids with many sides; 15.7 the cylinder with two cones carved out, and the tiny pyramids; 15.8 the eight copies of box A.
- **(b) Color-linked words.** Each lesson declares `root.LESSON.tint` (listed per lesson) and calls `ctx.tint` where a beat needs a local rule. At most 3 tinted symbols per caption (counted in the drafts). Never green or red. White points stay white.
- **(c) Equations morph.** Each rewriting step is its own beat: `CH10.eqs(...).replace(id, tex, { extra, key, runTime: 1.2 })` runs `TransformMatchingTex` in place; at most about 3 symbols change per step; symbols that come from another line or a figure label fly from it (`extra`, or `eqs.note` lines kept as sources). Each lesson lists its steps with where the symbols fly from. 15.1 has no equation.
- **(d) Live figures.** Every claim "for every …" gets one live figure: a dragged handle (`CH10.handle` riding a track that `CH15.space` projects from 3D), a turned view (`sp.orbit`), or a morph through the cases with the measures updating (`CH10.readout`). One live figure per claim; drags are clamped so the solid stays valid and on screen at every size.

### 2.5 Judging (as the pilot and Chapters 1–14)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Readouts (`CH10.readout`) show in both modes; they are measurements, never verdicts (no green, no red; a blue frame may mark "this one").

### 2.6 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; `CH10.card` names at most 48 characters, texts at most 240; `CH8.list` items within 3 lines at 360 px.
- Directions name the object and the action and describe a control by its look ("Drag the white dot at the top of ℓ", "Drag across the picture to turn it", "Tap one of the three boxes below").
- Captions are written here in Unicode for reading; the builder writes formulas in KaTeX (`$V = \tfrac13 Bh$`, `$\sqrt{l^2+w^2+h^2}$`, `$\alpha = 4\pi r^2$`).

### 2.7 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `CH10.eqs`, `CH10.readout`, `CH10.card`, `CH8.list`) return insets; every beat frames its figure with them (`ctx.frame(sp.region(pad), { insets })`).
- **3D figures** are drawn by `CH15.space` (section 4) in a parallel (orthographic) view: parallel edges stay parallel on screen, as in the source's drawings. Default view yaw −30°, pitch 20° (we look from the front, a little to the right and a little above); each *World* gives the view where it differs. Hidden edges are gray and dashed, as the course's cube in the lesson on parallel and perpendicular lines drew them. A beat whose view turns (an orbit, a `turnTo`) frames with `sp.region(pad, { anyView: true })`, so the camera never jumps while the solid turns.
- `CH10.eqs` sits beside the figure on a wide stage (`place: 'right'`) and above it on a narrow one (`'top'`, at most 4 lines; older lines fade). When a `CH10.readout` is also on stage, the readout takes `'top'` and the equations `'right'` on a wide stage; on a narrow stage the readout sits on top and the equations are hidden until it goes (each beat says which).
- Two solids side by side (15.4 `slide-plane`, 15.6 `oblique-q`, 15.7 `twin`, 15.8 `double`, `grow`, `your-turn`) stay side by side on every stage, because they must share one cutting plane or one ground; on a narrow stage the space's `scale` is the same and the camera simply frames a wider box. Each *World* gives the box.
- Handles on 3D figures are `CH10.handle`s riding a track that `CH15.space` projects (`sp.track`, `sp.onPlane`); every handle beat also places invisible `sp.spot` markers for the checker, so walkthrough drags use `h.dragSel('[data-handle="<id>"]', '[data-spot="<id>"]')` at every size.
- `check.config.mjs` `figure` is the beat's *World* box (projected) while a figure is on stage, else `null`.

### 2.8 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing; faces and regions fill after their outline is drawn.
- **Artwork and photographs are never redrawn** (D2): M. C. Escher's print (15.1), the brick cartoon (15.2, not used), the photograph of the Devil's Postpile (15.3), the photograph of the crammed telephone booth (15.4), the photograph of the Great Pyramid (15.5), René Magritte's painting (15.6), the photograph of Luke Roberts and his ball (15.7) and the Gulliver cartoon (15.8, not used) get stand-ins of our own, and a gray caption line names the original. No real person's likeness is drawn: the booth, the ball and the pyramid are drawn without people.
- Scenes the text describes are rebuilt from the text alone: the building's railing, edges, walls and floor (15.1), the skis and the broom closet (15.2), the match box and its label (15.3), the booth's unit cubes and the deck of cards (15.4), the prism cut into three pyramids (15.5), the hourglass (15.6), the ball of string, the slices and the carved cylinder (15.7), Gulliver beside a Lilliputian as two plain block figures (15.8, D38).
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- No proofs beyond what the source lesson does: 15.1 proves nothing (definitions and one assumption); 15.2 derives the Box Diagonal Theorem by the Pythagorean Theorem twice, as the source does, and states that the four diagonals are equal (the explore shows it, the formula explains it); 15.3 states that the bases are congruent and the lateral faces parallelograms without proof, as the source does; 15.4 assumes V = lwh, argues with the cards, states Cavalieri's Principle as a postulate and V = Bh as a postulate, as the source does; 15.5 builds the prism, cuts it into three pyramids and states that they have equal volumes without proof, as the source does; 15.6 states both volume theorems without proof, with the approximating prisms and pyramids as the reason, as the source does; 15.7 derives V = ⁴⁄₃πr³ by Cavalieri's Principle and gives the tiny-pyramid argument for 4πr², saying (the confession) that it is not a proof, as the source does; 15.8 shows both ratios for two boxes and states the theorems for all similar solids, as the source does.
- US spelling everywhere a person reads (color, gray, center, meter, labeled).

### 2.9 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, each with the brief line it comes from (`brief:N`), and what it leaves out.
- **Arc**: hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors and tint**, **World** (coordinates the builder cannot derive; 3D units with z up, x to the right, y away from the viewer at yaw 0; the view `{ yaw, pitch }` in degrees; `scale` in world units per 3D unit; `at` the world point where the 3D origin lands).
- **Habits**: (a) need → idea → do; (b) the tint list; (c) every equation rewrite shown with `TransformMatchingTex` (TMT), what moves and where symbols fly from (`extra`); (d) every live or morphing figure, what the learner moves and which measures update.
- **Beats**: number, id, kind (scene, reveal, card, pause, guess, explore) and marker. *Screen*, *Learn*, *Teach*; guess beats add *Do* (widget and ids), *Check* (right and wrong walkthrough actions) and *After*; explore beats add *Do* and *Done*.
- **Interactions** table for `check.config.mjs`, then the **Teacher's guide** (big idea and time, concepts and how covered, examples, where students go wrong, background for the teacher).
- Checker selectors: `W.options` `[data-opt="<id>"]`; `CH7.pick` `[data-pick="<id>"]`; handles `[data-handle="<id>"]` dragged to `[data-spot="<id>"]` with `h.dragSel`; the orbit's hit area `[data-orbit="<id>"]`.

---

## 3. The lessons

### 3.1 `15-1-lines-and-planes-in-space` — "Lines and Planes in Space"

**From the source (our words).**
- Opening scene (brief:33–46): a print by M. C. Escher shows a staircase on a building's roof that could exist only in the imagination: the people on the outside climb at every step and those on the inside descend at every step, yet they go around and around. The drawing shows many relations between lines and planes in space.
- The railing that a figure at the lower left leans on is parallel to the plane of the ground; a plane goes on forever, so we draw a rectangle seen at a slant that lies in it (brief:47–53). Definition: a line and a plane are parallel iff they do not meet (brief:56).
- The lines of the building's vertical edges are perpendicular to the ground's plane. A line and a plane form no angle, but the line makes right angles with the lines of the plane through the point where they meet, and the definition rests on that (brief:58–72).
- The walls facing us lie in parallel planes; definition of parallel planes (brief:74–78).
- The assumption that two planes that meet share a line; the floor and a wall lie in perpendicular planes, A and B, meeting in a line; a line drawn in plane A perpendicular to that line is perpendicular to plane B; definition of perpendicular planes (brief:80–91).
- Oblique: a line and a plane, or two planes, that meet without being perpendicular (brief:93–98).
- Problems used: lines ℓ and m meet plane A at P, lines n and o lie in plane A (brief:136–138, the questions at brief:105–116), rebuilt as our `foot-q`, `spin` and `lean` (D8); the statement "if two planes are perpendicular to a third plane, they are parallel to each other" (brief:180–182), the your turn.
- Not used: the figure naming the staircase's planes A–G and lines x, y, z (lost; brief:105–134); GE ⊥ plane B with UR, UL, UM (brief:117–125) and planes O and G (brief:127–145), both guide follow-ups with their answers; the other true-or-false statements (brief:155–193, guide follow-ups); the flat proofs at brief:150–200 (they belong to earlier chapters); the second print (brief:204–206), named in the guide only.

**Arc.** Hook: `stairs`, the impossible staircase, and the held guess `stairs-q` (could a real staircase climb at every step and still bring you back to where you started?), resolved in `resolve` and `resolve-climb` with the planes of the treads, which are parallel. Confession: none (D7). Your turn: `your-turn` (tempting "True", because on a flat page two lines perpendicular to a third are parallel), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, the skis and the broom closet.

**Colors and tint.** Points, the block, the railing, k and every edge white; the ground (plane A) and cutting patches gray 0.1; hidden parts gray dashed. Gold: a line perpendicular to a plane (ℓ, the block's vertical edges, q). Pink: the leaning line m. Lavender: lines lying in a plane through the foot of a perpendicular (n, o; in `q-perp` the vertical line through T). Periwinkle: walls (plane B, plane C, plane D), fill 0.12.
`tint: [['\\ell', GOLD], ['q', GOLD], ['m', PINK], ['n', LAV], ['o', LAV], ['plane B', PERI, 'text'], ['plane C', PERI, 'text']]`. `your-turn-why` adds `ctx.tint([['plane D', PERI, 'text']])`.

**World.** All solids drawn by `CH15.space` (section 4), z up; default view `{ yaw: -30, pitch: 20 }` unless given.
- Staircase stand-in (lesson-local 2D line art in `figures.js`, not `CH15.space`, which draws only possible solids), wide `[-7, -4, 7, 4.5]`, narrow `[-4.2, -6, 4.2, 6]` (drawn at 0.6 size): four flights of 4 steps along the sides of a diamond with corners (−5, 0), (0, 2.8), (5, 0), (0, −2.8); going clockwise every step's riser is drawn 0.3 above the last tread; at each corner the last tread of one flight is drawn at the same screen height as the first tread of the next, which is where the eye is fooled. The roof below is a gray diamond outline 0.8 lower. No people.
- Space (`space`): a white triangle (0, 0, 0), (3, 0, 0), (1, 2, 0) on a gray patch [−1, 4]×[−1, 3]; the view turns from `{ yaw: 0, pitch: 90 }` (straight down: a flat page) to the default.
- Block (`plane-drawn` … `parallel-def`, `edges`, `walls` … `hinge`): scale 0.55, at [0, −1.2]. Plane A (the ground): patch x∈[−7, 7], y∈[−5, 5], z = 0, its name tag "A" at the front-left corner. The block: box from (−4, −2.5, 0) to (4, 2.5, 4). The railing: segment (−6.5, −4, 1.2)–(−1, −4, 1.2) on gray posts at x = −6.5, −3.75, −1.
- Three lines (`meet-q`): plane A patch [−6, 6]×[−4, 4]; segments from x = −5 to x = 1: `level` y = −2.5, z = 1.5 throughout; `gentle` y = 0, z = 1.8 − 0.12(x + 5) (meets plane A at x = 10); `steep` y = 2.5, z = 2.4 − 0.4(x + 5) (meets plane A at x = 1). After the pick the lines extend to x = 12 and the camera frames the box x∈[−6, 12].
- Tilt (`tilt`): the same patch; a line through L (−5, 0, 1.5) and the handle R (1, 0, z), z∈[0.3, 2.7] on a vertical track, snapping to z = 1.5 within 0.08. It meets plane A at x = −5 + 9/(1.5 − z) for z < 1.5 (to the right), at the mirror point to the left for z > 1.5. The meeting point is a gray dot while it lies in the frame, otherwise a gray arrow at the frame's edge labeled "far to the right" or "far to the left".
- Foot (`edges` … `lean`): scale 0.6, at [0, −0.6]. Plane A patch [−4, 4]×[−3, 3]; P = (0, 0, 0). ℓ from P to (0, 0, 4), its part below the plane (to z = −1.2) gray dashed. n through P along (cos θ, sin θ, 0), from −3 to 3, start θ = 0; o through P along (0, 1, 0), from −3 to 3. Handle `n` at P + 3(cos θ, sin θ, 0) on a circle track in plane A. m from P along (sin 35°, 0, cos 35°), length 4. ∡(ℓ, n) = 90° for every θ; ∡(m, n) = arccos(sin 35° cos θ): 55° at θ = 0, 90° at θ = 90° and 270°, 125° at θ = 180°.
- Walls (`walls` … `walls-q`): the block; plane B is the front wall's plane (y = −2.5), plane C the back wall's (y = 2.5), each drawn as a patch 1.5 beyond the face on every side.
- Floor and wall (`meet-line` … `oblique-def`): plane A and plane B; k their common line (y = −2.5, z = 0), drawn white across the patch; T = (1.5, −2.5, 0); q in plane A through T along (0, 1, 0), length 3 each way; in plane B through T, the vertical line through T (lavender). Hinge: plane B turns about k; its up-direction u(φ) = (0, −cos φ, sin φ), φ∈[30°, 150°], upright at 90°; handle `wall` at T + 3u(φ) on an arc track, snapping to 90° within 3°.
- Your turn (`your-turn-why`): plane A, plane B (front wall) and plane D (the right wall's plane, x = 4), both periwinkle, meeting in the block's front-right vertical edge.
- Real loop (`resolve-climb`): 16 steps along the sides of the square [−3, 3]², 4 to a side, each rising 0.25 with a tread 1.5 long; the first tread's plane (z = 0) and the plane of the tread reached after one loop (z = 4) as gray patches [−4, 4]² .

**Habits.**
- (a) Perpendicular line and plane: need `no-angle` (a line and a plane form no angle), idea `foot-q` (use the lines through the foot), do `spin`. Perpendicular planes: need `perp-need`, idea `q-q` (one line q), do `q-perp`.
- (b) Tint list above; the most in one caption is 3 (`lean`: m, n, and ℓ).
- (c) None: this lesson has no equation (D9).
- (d) Live: `turn` (the block turns; the railing stays level from every side); `tilt` (one line tilts; its meeting point with plane A runs away and is gone when the line is level); `spin` (n turns around P; ∡(ℓ, n) stays 90°); `lean` (n turns; ∡(m, n) changes, 90° only for two positions); `hinge` (plane B leans; the label switches between perpendicular and oblique).

**Beats.**

**2. `stairs`** · scene · HOOK
- Screen: the staircase stand-in draws on, flight by flight; a small gray line under it: "A drawing standing in for M. C. Escher's print Ascending and Descending".
- Learn: "In a print by M. C. Escher, people walk a staircase around a rooftop. Those on the outside climb at every step, and still they come around again."
- Teach: "An impossible staircase, after a print."

**3. `stairs-q`** · guess (held)
- Screen: a white dot walks one loop clockwise, rising at each step, and stops where it began; a gray "?" sits on the first step.
- Learn: "Could a real staircase climb at every step and still bring you back to where you began? Pick one below. We will come back to it."
- Teach: "Pick: could such a staircase be built?"
- Do: `W.options` ids `no` "No, it cannot be built", `yes` "Yes, if it is built carefully", `round` "Only if the loop is round". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="no"]')`; wrong `clickSel('[data-opt="yes"]')`.
- After (any pick): "Your guess is saved. To settle it we need to see how lines and planes sit in space."
  - Teach after: "Guess saved; we return to it at the end."

**4. `space`** · reveal
- Screen: the staircase fades; a white triangle lies on a gray patch seen from straight above; the view turns down to the default slant, showing the patch as a flat piece of space.
- Learn: "Every figure until now lay in one plane, the page. Buildings and stairs live in space, where lines and planes can sit in new ways."
- Teach: "From the page into space."

**5. `plane-drawn`** · reveal
- Screen: the triangle leaves; the gray patch grows into the ground's patch of the block world, then its edges flash and a gray frame with "A" writes in its front-left corner.
- Learn: "A plane goes on forever, so we can't draw all of it. We draw a rectangle lying in it, seen at a slant, and name it: plane A."
- Teach: "A plane: drawn as a slanted rectangle."

**6. `building`** · scene
- Screen: the block draws on plane A (edges first, hidden edges gray dashed); then the railing and its posts.
- Learn: "Here is a plain block standing in for the building. In front of it runs a railing, like the one a figure leans on at the lower left."
- Teach: "A block and its railing on plane A."

**7. `turn`** · explore
- Screen: `sp.orbit` on the block world; a gray counter "turn: 0° of 60°".
- Learn: "Drag across the picture to turn the block. Watch the railing as you look from different sides."
- Teach: "Drag across the picture to turn it."
- Do: `sp.orbit({ id: 'block', yaw: [-75, 15], pitch: [10, 35] })`.
- Done: 60° of turning in all. Then `ctx.say`: "From every side, the railing runs level, the same height above the ground all along." with teach "The railing stays level."

**8. `meet-q`** · guess
- Screen: the view eases back; the block and railing fade; the three lines world draws: three white segments above plane A.
- Learn: "Imagine each line extended forever in both directions. Which one never meets plane A? Tap it."
- Teach: "Tap the line that never meets plane A."
- Do: `CH7.pick` items `level`, `gentle`, `steep` (each item's `mob` is its segment, `hit` widened to 18 px).
- Check: right `clickSel('[data-pick="level"]')`; wrong `clickSel('[data-pick="gentle"]')`.
- After: the camera pulls back; each line extends gray dashed both ways; `steep` meets plane A at a gray dot near the patch, `gentle` far to the right at x = 10 (the patch grows to show it); `level` runs on beside the plane; `level` framed blue.
  - right: "Yes. The steep line meets plane A close by and the gentle one far away. The level line keeps its height and never meets it."
  - gentle: "It looks almost level, but it sinks a little at every step, so far to the right it meets plane A. Only the level line never does."
  - steep: "The steep line meets plane A just past its end. The level line keeps its height forever and never meets it."
  - Teach after: "Only the level line never meets the plane."

**9. `tilt`** · explore
- Screen: the tilt world: one white line, its left end fixed, a white dot at its right end; `CH10.readout` top: "meets plane A: yes" or "never meets plane A".
- Learn: "Drag the white dot at the right end up and down to tilt the line. Where does it meet plane A? Make it never meet."
- Teach: "Drag the white dot at the line's right end."
- Do: `CH10.handle` id `R` on `sp.track` (vertical, z from 0.3 to 2.7, snap at 1.5); the meeting dot or edge arrow and the readout update live.
- Done: the handle has been below 1.2 or above 1.8, and then rests at the level snap. Then `ctx.say`: "Tilt it at all and it meets plane A somewhere. Level, it never does: then the line and the plane are parallel." with teach "Level: the line never meets the plane."

**10. `parallel-def`** · card
- Screen: `CH10.card` "Parallel line and plane (definition)" with its text; the level line and plane A stay beside it.
- Learn: "So, a definition: a line and a plane are parallel iff they do not meet. Iff means each half of the sentence brings the other."
- Teach: "Parallel line and plane: they never meet."

**11. `edges`** · scene
- Screen: the block returns; its four vertical edges draw gold and extend down to plane A, each meeting it at one point; then the foot world: the front-left edge's line becomes ℓ, standing on plane A at P.
- Learn: "Now the block's vertical edges. Each stands straight up from the ground. Here is one of them alone: line ℓ, meeting plane A at P."
- Teach: "ℓ stands on plane A at P."

**12. `no-angle`** · pause
- Screen: a gray angle arc tries to open between ℓ and plane A, wavers, and fades; a gray "?" by P.
- Learn: "We want to call ℓ perpendicular to plane A. But perpendicular means meeting at right angles, and a line and a plane make no angle."
- Teach: "A line and a plane form no angle."

**13. `foot-q`** · guess
- Screen: unchanged; P pulses.
- Learn: "An angle needs two lines. Which lines of plane A should ℓ make right angles with? Pick one below."
- Teach: "Pick which lines ℓ should be tested against."
- Do: `W.options` ids `foot` "The lines in plane A through P", `every` "Every line in plane A", `rim` "The sides of the drawn rectangle".
- Check: right `clickSel('[data-opt="foot"]')`; wrong `clickSel('[data-opt="every"]')`.
- After: n and o draw lavender through P; right-angle marks between ℓ and each; `foot` framed blue.
  - right: "Yes. A line of plane A through P meets ℓ, so they form an angle. Here, n and o each make a right angle with ℓ."
  - every: "A line of plane A that misses P never meets ℓ, so they form no angle at all. The lines through P, like n and o, do."
  - rim: "The rectangle is only our drawing of the plane; its sides could be anywhere. The lines through P, like n and o, are what count."
  - Teach after: "Test ℓ against lines through its foot P."

**14. `spin`** · explore
- Screen: o fades to gray; a white dot sits at n's end; `CH10.readout` top: "∡(ℓ, n) = 90°"; a gray counter "turn n: 0° of 180°".
- Learn: "Drag the white dot at the end of n around P to turn n in plane A. Watch the angle between ℓ and n."
- Teach: "Drag the white dot at n's end around P."
- Do: `CH10.handle` id `n` on `sp.track` (circle of radius 3 about P in plane A); n, its right-angle mark and the readout follow.
- Done: n turned through 180° in all. Then `ctx.say`: "Wherever n points, it makes a right angle with ℓ. That is what we want perpendicular to a plane to mean." with teach "ℓ makes right angles with every such line."

**15. `perp-def`** · card
- Screen: `CH10.card` "Perpendicular line and plane (definition)"; ℓ gets a small right-angle mark on the plane.
- Learn: "A line and a plane are perpendicular iff they meet and the line is perpendicular to every line in the plane through the meeting point."
- Teach: "Perpendicular: right angles with all lines through P."

**16. `lean`** · explore
- Screen: ℓ dims; m draws pink from P, leaning; the readout becomes "∡(m, n) = 55°" (n at θ = 0).
- Learn: "Line m also meets plane A at P, but leans. Drag n around again. Can you make m perpendicular to n? Is m perpendicular to plane A?"
- Teach: "Drag the white dot at n's end around P."
- Do: `CH10.handle` id `n` on the same circle track, snapping at θ = 90° and 270° within 4°; the readout shows ∡(m, n).
- Done: the readout has shown 90° (θ at a snap). Then `ctx.say`: "m is perpendicular to this one line n, yet makes 55° with others. Not every line through P: m is not perpendicular to plane A." with teach "Right angle with one line is not enough."

**17. `walls`** · scene
- Screen: back to the block world; the front wall's plane B and the back wall's plane C fill periwinkle, each drawn as a patch past the wall.
- Learn: "Next, two planes. The block's front wall lies in plane B and its back wall in plane C."
- Teach: "Plane B in front, plane C at the back."

**18. `walls-q`** · guess
- Screen: plane C fades back to an outline; plane B stays filled.
- Learn: "Extend each face of the block into a whole plane. Which face's plane never meets plane B? Pick one below."
- Teach: "Pick the face whose plane never meets plane B."
- Do: `W.options` ids `back` "The back wall", `roof` "The roof", `side` "The right side wall".
- Check: right `clickSel('[data-opt="back"]')`; wrong `clickSel('[data-opt="roof"]')`.
- After: the roof's plane and the side wall's plane draw as gray patches, each meeting plane B along a white line that flashes; plane C fills again and stays apart; `back` framed blue.
  - right: "Yes. The roof's plane and the side wall's plane each meet plane B along an edge. Plane C, at the back, never meets it."
  - roof: "The roof's plane meets plane B along the block's top front edge. Only the back wall's plane, C, never meets it."
  - side: "The side wall's plane meets plane B along the block's front corner edge. Only the back wall's plane, C, never meets it."
  - Teach after: "Plane C never meets plane B."

**19. `par-planes-def`** · card
- Screen: `CH10.card` "Parallel planes (definition)"; plane B and plane C beside it.
- Learn: "Two planes are parallel iff they do not meet, just like a line and a plane. Plane B and plane C are parallel."
- Teach: "Parallel planes: they never meet."

**20. `meet-line`** · reveal
- Screen: plane C fades; plane A and plane B grow to larger patches; the line where they meet draws white along the bottom of the front wall and is named k.
- Learn: "The floor's plane A and the front wall's plane B do meet. Where? All along the bottom of the wall: a line, k."
- Teach: "Plane A and plane B meet in line k."

**21. `assume`** · card
- Screen: `CH10.card` "Intersecting Planes Postulate"; k flashes.
- Learn: "We assume this is always so: if two planes meet, the points they share make up a line. Two planes can't meet in a single point."
- Teach: "Planes that meet share a line."

**22. `perp-need`** · pause
- Screen: plane B gets a gray "?" in its upper corner; a gray angle arc tries to open between the two planes and fades.
- Learn: "The wall stands straight up from the floor, and we want to call the planes perpendicular. But two planes form no angle either."
- Teach: "Two planes form no angle either."

**23. `q-q`** · guess
- Screen: T appears on k as a white dot.
- Learn: "Perhaps one line can show it. Through T, which line drawn in the floor's plane A should be perpendicular to plane B? Pick one."
- Teach: "Pick the line in plane A to test."
- Do: `W.options` ids `perp` "The line in plane A perpendicular to k", `along` "The line k itself", `slant` "A line in plane A at 45° to k".
- Check: right `clickSel('[data-opt="perp"]')`; wrong `clickSel('[data-opt="along"]')`.
- After: q draws gold through T, perpendicular to k, with a right-angle mark; `perp` framed blue.
  - right: "Yes: q, in the floor, perpendicular to k. Because the wall stands straight, q is perpendicular to the whole plane B."
  - along: "k lies in plane B itself, so it can't stand out of it. Try q: in the floor, through T, perpendicular to k."
  - slant: "A line at 45° to k runs into the wall at a slant. The one to use is q: in the floor, through T, perpendicular to k."
  - Teach after: "q: in plane A, perpendicular to k."

**24. `q-perp`** · reveal
- Screen: in plane B, the vertical line through T draws lavender; right-angle marks between q and k, then between q and the vertical line, flash in turn.
- Learn: "q makes right angles with k and with the wall's vertical line through T, as with every line of plane B through T. So q ⊥ plane B."
- Teach: "q is perpendicular to plane B."

**25. `perp-planes-def`** · card
- Screen: `CH10.card` "Perpendicular planes (definition)"; plane A, plane B and q beside it.
- Learn: "Two planes are perpendicular iff one of them contains a line perpendicular to the other. Plane A contains q, and q ⊥ plane B."
- Teach: "Perpendicular planes: one holds a line ⊥ the other."

**26. `hinge`** · explore
- Screen: a white dot at the top of plane B's patch; `CH10.readout` top: "angle at T: 90°", and under the figure the label "perpendicular".
- Learn: "Drag the white dot at the top of the wall to lean plane B toward you or away. When are plane A and plane B perpendicular?"
- Teach: "Drag the white dot at the top of plane B."
- Do: `CH10.handle` id `wall` on `sp.track` (arc about k, φ from 30° to 150°, snap at 90°); plane B, its vertical line (now leaning, still lavender) and the label update; the readout shows the angle between q and that line.
- Done: φ has been at least 20° away from 90°. Then `ctx.say`: "Leaning, plane B still meets plane A in k, but no line of the floor stands straight out of it. Only upright are they perpendicular." with teach "Upright: perpendicular. Leaning: not."

**27. `oblique-def`** · card
- Screen: plane B rests leaning; m from the foot world appears at the side, leaning on its small plane A; `CH10.card` "Oblique (definition)".
- Learn: "A leaning wall and a leaning line get one name. Oblique: they meet, but are not perpendicular. Plane B and plane A are oblique; so are m and plane A."
- Teach: "Oblique: meeting, not perpendicular."

**28. `your-turn`** · guess · YOUR TURN
- Screen: the figures clear; the statement in a gray box: "If two planes are perpendicular to a third plane, they are parallel to each other."
- Learn: "Your turn. Is the statement below true or false? Pick one."
- Teach: "Pick: true or false?"
- Do: `W.options` ids `true` "True", `false` "False"; `markWrong: true`.
- Check: right `clickSel('[data-opt="false"]')`; wrong `clickSel('[data-opt="true"]')`.
- After: the block returns with plane A, plane B (front wall) and plane D (right wall); both walls show a right-angle mark on the floor; their shared corner edge flashes white; `false` framed blue; ✓ or ✗.
  - right: "False. The front and side walls are both perpendicular to the floor, yet they meet along the corner. Not parallel."
  - true: "The front and side walls are both perpendicular to the floor, and they meet along the corner, so they are not parallel."
  - Teach after: "False: two walls on one floor can meet."

**29. `your-turn-why`** · reveal
- Screen: beside the block, a small flat drawing: two lines perpendicular to a third, parallel; then the block's corner again, the two walls flashing.
- Learn: "On a flat page, two lines perpendicular to a third are parallel. Space breaks this: the corner of any room has two walls on one floor."
- Teach: "Flat-page rules can fail in space."

**30. `resolve`** · reveal · HOOK RESOLVED
- Screen: the staircase stand-in returns with the saved pick in yellow beside it; each tread gets a short gray stroke through it, level, standing for its plane.
  - Learn (pick `no`): "You said no, and you were right. Each tread lies in a plane parallel to the ground, and each step up moves you to a higher one."
  - Learn (other picks): "It can't be built. Each tread lies in a plane parallel to the ground, and each step up moves you to a higher such plane."
- Teach: "Every tread lies in a level plane."

**31. `resolve-climb`** · reveal
- Screen: the real loop (`CH15.space`) draws; a white dot climbs all 16 steps; the first tread's plane and the plane of the tread it reaches draw as gray patches, one 4 units above the other, and the dot stops directly above its start; `no` framed blue, ✓ by a right pick.
- Learn: "Climb all the way around and you stand on a plane above your first one. Parallel planes never meet, so you can't be back at the start."
- Teach: "A real loop ends one level higher."

**32. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered: "Parallel: a line and a plane, or two planes, that never meet." / "Perpendicular to a plane: right angles with every line in it through the foot." / "Planes that meet share a line; perpendicular planes: one holds a line ⊥ the other." / "Oblique: meeting, not perpendicular."
- Learn: "Keep these: when lines and planes are parallel, perpendicular or oblique, and that planes that meet share a line."
- Teach: "Takeaway: parallel, perpendicular, oblique."

**33. `teaser`** · scene · TEASER
- Screen: the list fades; a tall thin box (a closet, 2 by 3 by 6) draws, and a pair of long skis tries to fit inside it, sticking out at the top.
- Learn: "Next: a pair of skis 6 feet 10 inches long and a closet 6 feet high. Do they fit? Space gives more room than you'd think."
- Teach: "Next: rectangular solids."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `stairs-q` | guess (held) | `W.options` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `turn` | explore | `sp.orbit` | `h.drag([-2, 0], [2, 0])` on `[data-orbit="block"]` (60°) | — |
| `meet-q` | guess | `CH7.pick` | `clickSel('[data-pick="level"]')` | `clickSel('[data-pick="gentle"]')` |
| `tilt` | explore | `CH10.handle` | `dragSel('[data-handle="R"]', '[data-spot="down"]')`, then to `[data-spot="level"]` | — |
| `foot-q` | guess | `W.options` | `clickSel('[data-opt="foot"]')` | `clickSel('[data-opt="every"]')` |
| `spin` | explore | `CH10.handle` | drag `[data-handle="n"]` to `[data-spot="n90"]`, then `[data-spot="n180"]` | — |
| `lean` | explore | `CH10.handle` | drag `[data-handle="n"]` to `[data-spot="n90"]` | — |
| `walls-q` | guess | `W.options` | `clickSel('[data-opt="back"]')` | `clickSel('[data-opt="roof"]')` |
| `q-q` | guess | `W.options` | `clickSel('[data-opt="perp"]')` | `clickSel('[data-opt="along"]')` |
| `hinge` | explore | `CH10.handle` | drag `[data-handle="wall"]` to `[data-spot="lean"]` (φ = 125°) | — |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="false"]')` | `clickSel('[data-opt="true"]')` |

**Teacher's guide.**
- Big idea and time: in space a line and a plane, or two planes, are parallel, perpendicular or oblique, and "perpendicular" is defined through the lines that do form angles; about 25 minutes.
- Concepts and how they are covered: drawing a plane (`plane-drawn`); line parallel to a plane (`meet-q`, `tilt`, `parallel-def`); line perpendicular to a plane, through the lines through its foot (`edges`…`perp-def`); one right angle is not enough (`lean`); parallel planes (`walls`…`par-planes-def`); the Intersecting Planes Postulate (`meet-line`, `assume`); perpendicular planes (`perp-need`…`perp-planes-def`); oblique (`hinge`, `oblique-def`); flat-page facts that fail in space (`your-turn`, `your-turn-why`).
- Examples: the impossible staircase; the block and its railing; the three lines over plane A; ℓ, m, n, o through P; the front and back walls; the floor, the front wall, k, T and q; the corner of the block with two walls on one floor; the real loop of 16 steps.
- Where students go wrong: calling a line perpendicular to a plane because it is perpendicular to one line in it (`lean`); thinking a line that looks level is parallel when it slopes slightly (`meet-q`); carrying flat-page facts into space, such as "two planes perpendicular to a third are parallel" or "lines in parallel planes are parallel" (skew lines, met in the lesson on parallel and perpendicular lines); thinking three planes always meet in a point.
- Background: M. C. Escher made the lithograph Ascending and Descending in 1960, after the impossible staircase that Lionel and Roger Penrose published in 1958; his print Belvedere (1958) shows another impossible building, whose pillars join the front of one floor to the back of the other. The Intersecting Planes Postulate is the last of the course's postulates about points, lines and planes; with it, two distinct planes are parallel or meet in exactly one line. A line is perpendicular to a plane as soon as it is perpendicular to two different lines of the plane through its foot, a theorem the lesson does not prove. Follow-ups with answers: if ℓ ⊥ n, does it follow that ℓ ⊥ plane A? (no: one line is not enough); if ℓ ⊥ plane A, is ℓ ⊥ o? (yes: o lies in plane A through P); can n and o both be perpendicular to ℓ? (yes); if m is not perpendicular to plane A, can m be perpendicular to o? (yes, as `lean` shows); what word names m and plane A? (oblique). True or false: if two planes meet, they meet in a line (true); if three planes meet, they meet in a single point (false: the pages of an open book share a line); a line that meets a plane not containing it meets it in exactly one point (true); a line that does not meet a plane is parallel to it (true); a plane containing a line perpendicular to another plane is perpendicular to it (true); two lines perpendicular to one plane are parallel (true); two planes parallel to a third are parallel to each other (true); two lines in parallel planes are parallel (false: they can be skew); a line perpendicular to one of two parallel planes is perpendicular to the other (true).

---

### 3.2 `15-2-rectangular-solids` — "Rectangular Solids"

**From the source (our words).**
- Approach (brief:5–19): solid geometry was once a whole second course; from here on, meanings of some words are taken for granted and results are made believable by informal reasons rather than proved.
- A brick is a good model of a polyhedron: flat faces shaped like polygons (brief:20–23). Definition: a polyhedron is a solid bounded by parts of planes that meet; the polygon regions are its faces, their sides its edges, their corners its vertices (brief:25–30).
- A brick is a rectangular solid, a polyhedron with six rectangular faces (brief:33–37). Faces that meet lie in perpendicular planes, opposite faces in parallel planes; it has eight vertices; two vertices not on one face are opposite (A and G, B and H); a segment joining opposite vertices is a diagonal; there are four, all of the same length; the lengths of the three edges at one vertex are the dimensions, length, width and height (brief:39–52).
- The diagonal's length by the Pythagorean Theorem twice: draw the base's diagonal; one leg stands perpendicular to the base's plane, so the triangle is right; x² = y² + h², y² = l² + w², so x² = l² + w² + h² and x = √(l² + w² + h²) (brief:53–78). For a cube with edge e: √(e² + e² + e²) = e√3 (brief:80–88).
- Problems used: how many faces, vertices and edges, and the vertex opposite a given one (brief:104–108, our `edges-q`, `opposite-q`); how many diagonals, and that they are equal (brief:126–134, our `four-q` and `stretch`); the cube with edge 5, its face diagonal CH and its diagonal BH (brief:116–126), the your turn; Dilcue's skis, 6 feet 10 inches long, and the broom closet 2 feet wide, 3 feet deep and 6 feet high, too long "as shown", with the hints √5 ≈ 2.24 and √10 ≈ 3.16, and whether another placement might fit (brief:140–161), the hook.
- Not used: the brick cartoon (artwork; not used, D2); the angle problems in a cube and the "find x" figures (figures lost; guide follow-ups where the text survives); the cross sections of a cube with edge 8 (brief:163–170, guide follow-up with answers); tracing hidden edges by hand (brief:119–123; the orbit shows them instead).

**Arc.** Hook: `skis`, the skis that don't fit leaning across the closet's side wall (D12), and the held guess `skis-q` (is there any way to fit them?), resolved in `resolve` and `resolve-fit` along the closet's diagonal, 7 feet. Confession: none (D7). Your turn: `your-turn`, the cube with edge 5 (tempting 5√2, the face diagonal CH), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, the rock columns.

**Colors and tint.** Edges, points, the closet and the skis white; hidden edges gray dashed; faces flashed light gray 0.15. Dimensions: l lavender, w pink, h gold. The bottom face's diagonal y teal; the solid's diagonal x periwinkle (and every diagonal of the solid: BH, CE, DF; the closet's diagonal; BH in the your turn). The cube's edge e white. CH in the your turn teal (it is a face's diagonal, like y), dashed because it lies on a back face.
`tint: [['l', LAV], ['w', PINK], ['h', GOLD], ['y', TEAL], ['x', PERI], ['AC', TEAL], ['AG', PERI], ['BH', PERI]]`; `your-turn-why` adds `ctx.tint([['CH', TEAL]])`.

**World.** Default view `{ yaw: -30, pitch: 20 }`.
- Closet (`skis`, `wall-q`, `resolve`…): scale 0.55, at [0, −1.8]; box from (0, 0, 0) to (2, 3, 6) (x wide 2, y deep 3, z high 6), its front face (y = 0) the open doorway. Skis as one white segment 4 px wide, 6.833 long. "As shown": from (0.1, 0, 0) toward (0.1, 3, 6) on the left wall; the wall's diagonal is √45 = 6.708, so the last 0.125 runs past the top back corner, drawn gray dashed with a gray "1½ in too long" label. Resolved: from (0, 0, 0) toward (2, 3, 6), length 6.833 of the diagonal's 7, a gray "2 in to spare".
- Brick (`brick`, `polyhedron`, `parts`): scale 0.5, box from (0, 0, 0) to (8, 4, 2.5).
- Box (`rect-solid` … `stretch`): scale 0.6, at [−1.2, −0.9]; A (0, 0, 0), B (l, 0, 0), C (l, w, 0), D (0, w, 0), E (0, 0, h), F (l, 0, h), G (l, w, h), H (0, w, h), with l = 4, w = 3, h = 2 to start (so AG = √29 ≈ 5.39). From the default view the faces through D (left, back, bottom) are hidden: AD, CD and DH dashed, D drawn gray. Diagonals inside the box are drawn solid in their color.
- Stretch handles (`stretch`): `l` at B on a track along the x-axis, l∈[3, 7]; `h` at E on a track along the z-axis, h∈[1, 5]; w stays 3 (D13). Spots: `l6` (B at l = 6) and `h4` (E at h = 4), giving AG = √61 ≈ 7.81.
- Cube (`cube` … `cube-cor`): the box morphs to l = w = h = 3.
- Your turn cube (`your-turn`, `your-turn-why`): scale 0.5; edge 5, lettered as the box (A at the origin, B (5, 0, 0), C (5, 5, 0), H (0, 5, 5)); BH from (5, 0, 0) to (0, 5, 5); CH from (5, 5, 0) to (0, 5, 5) on the back face.

**Habits.**
- (a) The diagonal's length: need `need` (AG lies in no face, so no flat triangle holds it), idea `idea` (is ∠ACG a right angle?), do `floor-diag`, `up`, `substitute`, `root`.
- (b) Tint list above; the most in one caption is 3 (`substitute`: x, y and h; `floor-diag`: y, l, w).
- (c) Steps, each its own beat, 1.2 s: `substitute`: "x² = y² + h²" → "x² = l² + w² + h²" (l² + w² fly from the line "y² = l² + w²" above, `extra: ['y-line']`; y² leaves). `root`: → "x = √(l² + w² + h²)" (the square leaves x and becomes the root sign over the right side). `cube`: "x = √(l² + w² + h²)" → "x = √(e² + e² + e²)" (l, w and h each become e; the e's fly from the cube's edge labels, `extra`). `cube-three`: → "x = √(3e²)". `cube-cor`: → "x = e√3" (the 3 stays under the root, e² leaves as e; root of a product). `your-turn-why`: "BH² = 5² + (5√2)²" → "BH² = 75" → shown as "BH = √75 = 5√3" in one replace (two symbols groups, D11). `resolve-fit`: "x = √(2² + 3² + 6²)" → "x = √49 = 7" (the three squares collapse into 49; the 2, 3 and 6 fly from the closet's labels when the line first writes).
- (d) Live: `turn` (the box turns; hidden edges switch as it turns); `stretch` (two handles change l and h; the four diagonals and √(l² + w² + h²) update and stay equal). The cube morph is a fixed morph (`cube`).

**Beats.**

**2. `skis`** · scene · HOOK
- Screen: the closet draws on (edges, then the doorway's outline in gray); the dimensions "2 ft", "3 ft", "6 ft" label its edges in white; a pair of skis, labeled "6 ft 10 in", slides in beside it.
- Learn: "Dilcue bought skis 6 feet 10 inches long and wants to keep them in a broom closet 2 feet wide, 3 feet deep and 6 feet high."
- Teach: "Skis and a broom closet."

**3. `wall-q`** · guess
- Screen: the skis tilt into the closet, corner to corner across the 3-by-6 left wall, and jam at the top back corner; the wall fills light gray.
- Learn: "Leaned corner to corner across the 3-foot by 6-foot side wall, they jam. How long is that wall's diagonal? Pick one below."
- Teach: "Pick the length of the wall's diagonal."
- Do: `W.options` ids `r45` "√45 ft, about 6.71 ft", `nine` "9 ft", `six` "6 ft".
- Check: right `clickSel('[data-opt="r45"]')`; wrong `clickSel('[data-opt="nine"]')`.
- After: the wall's right triangle draws (legs 3 and 6), its hypotenuse labeled "√45 ≈ 6.71 ft"; the skis' last bit past the corner turns gray dashed with "1½ in too long"; `r45` framed blue.
  - right: "Yes. By the Pythagorean Theorem the diagonal is √(3² + 6²) = √45, about 6.71 feet, or 6 feet 8½ inches: 1½ inches short."
  - nine: "3 + 6 adds the two sides, but the diagonal is a shortcut. By the Pythagorean Theorem it is √(3² + 6²) = √45, about 6.71 feet."
  - six: "6 feet is the height alone; the diagonal is longer. By the Pythagorean Theorem it is √(3² + 6²) = √45, about 6.71 feet."
  - Teach after: "√45 ≈ 6.71 ft: the skis are too long."

**4. `skis-q`** · guess (held)
- Screen: the skis slide back out of the closet and stand beside it.
- Learn: "Is there any way to fit the skis inside the closet with the door shut? Pick one below. We will come back to it at the end."
- Teach: "Pick: can the skis fit somehow?"
- Do: `W.options` ids `yes` "Yes, placed the right way", `no` "No, the closet is too small". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="yes"]')`; wrong `clickSel('[data-opt="no"]')`.
- After (any pick): "Your guess is saved. The closet is a solid, and to answer we need to know solids like it."
  - Teach after: "Guess saved; we return to it at the end."

**5. `informal`** · pause
- Screen: the closet fades to gray and shrinks to a corner.
- Learn: "From here on our reasons will be informal: we take some words' meanings for granted and make each result believable, not prove it."
- Teach: "From here on: informal reasons."

**6. `brick`** · scene
- Screen: a brick draws on (brick world): its edges, then its six faces flash light gray one by one.
- Learn: "Take a brick. Every face of it is flat, and every face is a polygon."
- Teach: "A brick: flat faces, each a polygon."

**7. `polyhedron`** · card
- Screen: `CH10.card` "Polyhedron (definition)"; the brick beside it.
- Learn: "A solid bounded by flat polygon pieces of planes that meet is a polyhedron. A brick is one."
- Teach: "Polyhedron: a solid with flat polygon faces."

**8. `parts`** · reveal
- Screen: one face fills light gray with the word "face"; one edge draws thick with "edge"; one corner gets a white dot with "vertex".
- Learn: "Its flat pieces are its faces. Where two faces meet is an edge, and where edges meet is a vertex."
- Teach: "Faces, edges, vertices."

**9. `rect-solid`** · card
- Screen: the brick morphs into the box (box world), vertices not yet named; `CH10.card` "Rectangular solid (definition)".
- Learn: "A brick's six faces are all rectangles. A polyhedron like that is a rectangular solid."
- Teach: "Rectangular solid: six rectangle faces."

**10. `turn`** · explore
- Screen: `sp.orbit` on the box; a gray counter "turn: 0° of 90°".
- Learn: "Drag across the picture to turn the box. Edges hidden behind it are drawn gray and dashed. Watch them change as it turns."
- Teach: "Drag across the picture to turn the box."
- Do: `sp.orbit({ id: 'box', yaw: [-120, 60], pitch: [5, 45] })`.
- Done: 90° of turning in all. Then `ctx.say`: "Which edges hide depends on where you stand. A solid box hides three faces from any one viewpoint." with teach "Hidden edges depend on the view."

**11. `faces-planes`** · reveal
- Screen: the view eases back; the front and back faces flash light gray together, then the front and right faces together, a right-angle mark at their shared edge.
- Learn: "Opposite faces, like front and back, lie in parallel planes. Faces that meet, like front and side, lie in perpendicular planes."
- Teach: "Opposite faces parallel; neighbors perpendicular."

**12. `edges-q`** · guess
- Screen: the box's edges dim to gray.
- Learn: "How many edges does a rectangular solid have? Pick one below."
- Teach: "Pick the number of edges."
- Do: `W.options` ids `e12` "12", `e8` "8", `e6` "6", `e24` "24".
- Check: right `clickSel('[data-opt="e12"]')`; wrong `clickSel('[data-opt="e8"]')`.
- After: the edges light white one by one, numbered 1 to 12 in gray (4 around the bottom, 4 around the top, 4 standing up); `e12` framed blue.
  - right: "Yes, 12: four around the bottom, four around the top, and four standing between them."
  - e8: "8 is the number of corners. Count the edges: four around the bottom, four around the top, four standing up. That is 12."
  - e6: "6 is the number of faces. Count the edges: four around the bottom, four around the top, four standing up. That is 12."
  - e24: "Each face has 4 edges, but each edge is shared by two faces, so 6 · 4 counts every edge twice. 24 ÷ 2 = 12."
  - Teach after: "12 edges, 8 vertices, 6 faces."

**13. `vertices`** · reveal
- Screen: the 8 vertices get white dots and names: A, B, C, D around the bottom, E, F, G, H above them (D gray, hidden).
- Learn: "Name the 8 vertices: A, B, C and D around the bottom, and E, F, G and H right above them."
- Teach: "Vertices A to H."

**14. `opposite-q`** · guess
- Screen: A pulses.
- Learn: "Two vertices that are not on the same face are opposite. Tap the vertex opposite A."
- Teach: "Tap the vertex opposite A."
- Do: `CH7.pick` items `B`…`H` (each item's `mob` is its dot, `hit` 22 px).
- Check: right `clickSel('[data-pick="G"]')`; wrong `clickSel('[data-pick="C"]')`.
- After: the three faces through A flash light gray in turn; G framed blue; the picked vertex stays yellow.
  - right: "Yes, G. Each of the three faces through A misses G, so A and G share no face."
  - B, D or E: "A and that vertex share an edge, so they lie on a face together. The vertex that shares no face with A is G."
  - C: "A and C both lie on the bottom face, ABCD. The vertex that shares no face with A is G."
  - F: "A and F both lie on the front face, ABFE. The vertex that shares no face with A is G."
  - H: "A and H both lie on the left face, ADHE. The vertex that shares no face with A is G."
  - Teach after: "A and G are opposite."

**15. `diagonal`** · reveal
- Screen: AG draws periwinkle through the inside of the box.
- Learn: "A segment joining opposite vertices is a diagonal of the solid. AG is one. It runs through the inside, not along a face."
- Teach: "AG: a diagonal of the solid."

**16. `four-q`** · guess
- Screen: AG stays; the other vertices pulse once.
- Learn: "How many diagonals does a rectangular solid have? Pick one below."
- Teach: "Pick the number of diagonals."
- Do: `W.options` ids `d4` "4", `d8` "8", `d12` "12".
- Check: right `clickSel('[data-opt="d4"]')`; wrong `clickSel('[data-opt="d8"]')`.
- After: BH, CE and DF draw periwinkle in turn, all crossing at the center of the box; `d4` framed blue.
  - right: "Yes, 4: AG, BH, CE and DF. Each vertex has one opposite vertex, and each diagonal joins two of them."
  - d8: "Each of the 8 vertices has one opposite, but each diagonal uses two of them: 8 ÷ 2 = 4. AG, BH, CE and DF."
  - d12: "12 is the number of edges. Each diagonal joins a pair of opposite vertices, and there are 4 pairs."
  - Teach after: "4 diagonals: AG, BH, CE, DF."

**17. `dims`** · reveal
- Screen: BH, CE and DF fade; at B the three edges BA, BC and BF thicken: BA lavender "l", BC pink "w", BF gold "h".
- Learn: "The three edges at one vertex give the solid's dimensions: its length l, width w and height h."
- Teach: "Dimensions: l, w, h."

**18. `need`** · pause
- Screen: AG flashes; each face it might lie on flashes light gray and fades.
- Learn: "How long is AG? On a flat figure we'd find a right triangle. But AG lies on no face; it cuts through the inside."
- Teach: "Goal: the length x of AG."

**19. `idea`** · guess
- Screen: AC draws teal across the bottom face; △ACG outlines in gray; a gray "?" at C.
- Learn: "Draw AC across the bottom. Is ∠ACG, at the bottom of edge CG, a right angle? Pick one below."
- Teach: "Pick: is ∠ACG a right angle?"
- Do: `W.options` ids `yes` "Yes: CG ⊥ the bottom's plane", `no` "No, it only looks like one", `cant` "Can't tell: AC is not an edge".
- Check: right `clickSel('[data-opt="yes"]')`; wrong `clickSel('[data-opt="cant"]')`.
- After: CG flashes gold with "h"; a right-angle mark at C between CG and AC; `yes` framed blue.
  - right: "Yes. CG stands perpendicular to the bottom's plane, so it makes a right angle with every line of that plane through C, AC too."
  - no: "It is a right angle: CG is perpendicular to the bottom's plane, so to every line of that plane through C, including AC."
  - cant: "AC needn't be an edge. CG is perpendicular to the bottom's plane, so to every line in it through C, AC too."
  - Teach after: "∠ACG is a right angle."

**20. `floor-diag`** · reveal
- Screen: the bottom face ABCD fills light gray; △ABC flashes with a right-angle mark at B; AC labeled "y"; `CH10.eqs` opens with "y² = l² + w²" (id `y-line`).
- Learn: "First, on the bottom face: △ABC has a right angle at B, so by the Pythagorean Theorem y² = l² + w²."
- Teach: "On the bottom: y² = l² + w²."

**21. `up`** · reveal
- Screen: △ACG fills light gray standing inside the box; AG labeled "x"; the line "x² = y² + h²" writes.
- Learn: "Now △ACG, standing inside the box, with its right angle at C. Its legs are y and h, so x² = y² + h²."
- Teach: "Inside: x² = y² + h²."

**22. `substitute`** · reveal
- Screen: TMT: "x² = y² + h²" → "x² = l² + w² + h²", with l² + w² flying from the first line.
- Learn: "y² is the same as l² + w², so put that in its place: x² = l² + w² + h²."
- Teach: "Substitute l² + w² for y²."

**23. `root`** · reveal
- Screen: TMT: → "x = √(l² + w² + h²)".
- Learn: "x is a length, so it is the root that isn't negative: x = √(l² + w² + h²)."
- Teach: "Take the square root."

**24. `theorem`** · card
- Screen: `CH10.card` "Box Diagonal Theorem"; the box and the line stay.
- Learn: "We get the Box Diagonal Theorem: a rectangular solid with dimensions l, w and h has diagonals √(l² + w² + h²) long."
- Teach: "Diagonal: √(l² + w² + h²)."

**25. `stretch`** · explore
- Screen: all four diagonals draw periwinkle; white dots at B and E; `CH10.readout` top: "AG = 5.39 · BH = 5.39 · CE = 5.39 · DF = 5.39" and "√(l² + w² + h²) = 5.39"; the equations hide on a narrow stage.
- Learn: "Drag the white dot at B to change the length, and the one at E to change the height. Watch all four diagonals."
- Teach: "Drag the white dots at B and E."
- Do: `CH10.handle` ids `l` and `h` on `sp.track`s (section World); the box, its labels and the readout update live.
- Done: both handles moved at least 1 unit from their start. Then `ctx.say`: "However the box is stretched, the four diagonals stay equal, and each equals √(l² + w² + h²)." with teach "All four diagonals are equal."

**26. `cube`** · reveal
- Screen: the handles leave; the box morphs into a cube (l = w = h = 3); its three edges at B read "e"; TMT: "x = √(l² + w² + h²)" → "x = √(e² + e² + e²)".
- Learn: "When all three dimensions are equal, the rectangular solid is a cube. Call its edge e. Then l, w and h are all e."
- Teach: "A cube: l, w and h are all e."

**27. `cube-three`** · reveal
- Screen: TMT: → "x = √(3e²)".
- Learn: "Three of e² make 3e², so x = √(3e²)."
- Teach: "Add: e² + e² + e² = 3e²."

**28. `cube-cor`** · card
- Screen: TMT: → "x = e√3"; then `CH10.card` "Cube Diagonal Corollary".
- Learn: "The root of a product is the product of the roots, and √(e²) = e. So a cube's diagonal is e√3: the Cube Diagonal Corollary."
- Teach: "A cube's diagonal: e√3."

**29. `your-turn`** · guess · YOUR TURN
- Screen: the stack clears; the your-turn cube draws with edge "5", vertices named, BH drawn periwinkle.
- Learn: "Your turn. This cube's edges are 5 long. How long is its diagonal BH? Pick one below."
- Teach: "Pick the length of BH."
- Do: `W.options` ids `r3` "5√3, about 8.66", `r2` "5√2, about 7.07", `f15` "15"; `markWrong: true`.
- Check: right `clickSel('[data-opt="r3"]')`; wrong `clickSel('[data-opt="r2"]')`.
- After: `r3` framed blue; ✓ or ✗.
  - right: "Yes. By the Cube Diagonal Corollary, BH = e√3 = 5√3, about 8.66."
  - r2: "5√2 is the diagonal of one face, like CH. BH crosses the inside of the cube, so it is longer: 5√3, about 8.66."
  - f15: "15 walks along three edges, B to C to D to H, say. The diagonal is a shortcut: 5√3, about 8.66."
  - Teach after: "BH = 5√3."

**30. `your-turn-why`** · reveal
- Screen: CH draws teal dashed on the back face, labeled "5√2"; △BCH outlines with a right-angle mark at C (BC ⊥ the back face's plane); `CH10.eqs` "BH² = 5² + (5√2)²", then TMT to "BH = √75 = 5√3".
- Learn: "5√2 is a trap: it is CH, across one face. BH is the hypotenuse of right △BCH: BH² = 25 + 50 = 75, so BH = 5√3."
- Teach: "A face diagonal is shorter than the solid's."

**31. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the closet with the saved pick in yellow; its dimensions relabel in color: "3 ft" lavender (its length, front to back), "2 ft" pink (its width), "6 ft" gold; the closet's diagonal from the bottom front left corner to the top back right corner draws periwinkle; `CH10.eqs` "x = √(2² + 3² + 6²)".
  - Learn (pick `yes`): "You said yes. Try the closet's own diagonal, from a bottom front corner to the opposite top back corner: x = √(2² + 3² + 6²)."
  - Learn (pick `no`): "Try the closet's own diagonal, from a bottom front corner to the opposite top back corner: x = √(2² + 3² + 6²)."
- Teach: "The closet's diagonal: √(2² + 3² + 6²)."

**32. `resolve-fit`** · reveal
- Screen: TMT: → "x = √49 = 7"; the skis turn from the wall into the diagonal and fit, a gray "2 in to spare" at the top; `yes` framed blue; ✓ by a right pick.
- Learn: "√(4 + 9 + 36) = √49 = 7 feet, and the skis are 6 feet 10 inches. Corner to corner through the middle, they fit with 2 inches to spare."
- Teach: "7 ft > 6 ft 10 in: they fit."

**33. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered: "A polyhedron has flat polygon faces; a rectangular solid has six rectangles." / "A diagonal joins opposite vertices; all four are equal." / "Box Diagonal Theorem: √(l² + w² + h²); a cube's: e√3."
- Learn: "Keep these: the parts of a rectangular solid, its four equal diagonals, and their length, found with the Pythagorean Theorem twice."
- Teach: "Takeaway: parts, diagonals, √(l² + w² + h²)."

**34. `teaser`** · scene · TEASER
- Screen: the list fades; three tall six-sided columns draw side by side (our line art); a gray line: "Standing in for a photograph of the Devil's Postpile".
- Learn: "Next: in the Sierra Nevada stand rock columns up to 60 feet tall, most with six sides. What kind of solid is each one?"
- Teach: "Next: prisms."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `wall-q` | guess | `W.options` | `clickSel('[data-opt="r45"]')` | `clickSel('[data-opt="nine"]')` |
| `skis-q` | guess (held) | `W.options` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `turn` | explore | `sp.orbit` | `h.drag([-3, 0], [3, 0])` on `[data-orbit="box"]` (90°) | — |
| `edges-q` | guess | `W.options` | `clickSel('[data-opt="e12"]')` | `clickSel('[data-opt="e8"]')` |
| `opposite-q` | guess | `CH7.pick` | `clickSel('[data-pick="G"]')` | `clickSel('[data-pick="C"]')` |
| `four-q` | guess | `W.options` | `clickSel('[data-opt="d4"]')` | `clickSel('[data-opt="d8"]')` |
| `idea` | guess | `W.options` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="cant"]')` |
| `stretch` | explore | `CH10.handle` ×2 | `dragSel('[data-handle="l"]', '[data-spot="l6"]')`, `dragSel('[data-handle="h"]', '[data-spot="h4"]')` | — |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="r3"]')` | `clickSel('[data-opt="r2"]')` |

**Teacher's guide.**
- Big idea and time: a rectangular solid's diagonal comes from the Pythagorean Theorem used twice, once on a face and once standing up inside; about 25 minutes.
- Concepts and how they are covered: polyhedron, face, edge, vertex (`brick`…`parts`); rectangular solid, its parallel and perpendicular faces (`rect-solid`…`faces-planes`); counting edges and vertices (`edges-q`, `vertices`); opposite vertices and diagonals (`opposite-q`…`four-q`); dimensions (`dims`); the Box Diagonal Theorem by two right triangles (`need`…`theorem`); the four diagonals are equal (`stretch`); cube and the Cube Diagonal Corollary (`cube`…`cube-cor`); face diagonal vs. solid diagonal (`your-turn`, `your-turn-why`).
- Examples: the skis and the closet (2, 3 and 6 feet; the wall's √45 ≈ 6.71 and the diagonal 7); the brick; the box ABCDEFGH with dimensions 4, 3 and 2 and its diagonal √29; the cube with edge 5 (CH = 5√2 ≈ 7.07, BH = 5√3 ≈ 8.66).
- Where students go wrong: using a face's diagonal for the solid's (`your-turn`); adding the dimensions instead of their squares; counting 8 edges or 8 diagonals (`edges-q`, `four-q`); doubting that ∠ACG is right because it doesn't look right in the slanted drawing; forgetting that √(3e²) = e√3.
- Background: through the first half of the twentieth century, many American high schools taught a full year of plane geometry and then a separate term of solid geometry. The four diagonals of a rectangular solid bisect one another and meet at its center (each pair forms a rectangle through the solid); they are perpendicular only in special cases. Follow-ups with answers: a cube has 6 faces, 8 vertices and 12 edges; a rectangular solid's diagonals are equal, bisect each other and meet in one point, but are generally not perpendicular. A cube with edge 8 has three cross sections that are regular polygons: an equilateral triangle through three vertices next to one corner (side 8√2, area 32√3 ≈ 55), a square parallel to a face (area 64), and a regular hexagon through the midpoints of six edges (side 4√2, area 48√3 ≈ 83).

---

### 3.3 `15-3-prisms` — "Prisms"

**From the source (our words).**
- Opening scene (brief:5–11): the Devil's Postpile in California's Sierra Nevada, tall rock columns, some 60 feet high, most of them six-sided; the top and bottom faces of a column lie in parallel planes and the edges joining their corners are parallel.
- Definition (brief:13–18): two parallel planes, a polygon region R in one, and a line ℓ that crosses both planes but misses R; all the segments parallel to ℓ from a point of R to the other plane make up a prism.
- Bases, lateral faces, lateral edges (brief:21–28): the bases are congruent ("it can be shown"), the lateral faces are parallelograms, lateral edges are where lateral faces meet. Prisms are named by their lateral edges (right or oblique to the bases) and their bases' shape: an oblique pentagonal prism, and a column is a right hexagonal prism (brief:29–41).
- A box of long fireplace matches shaped like a right hexagonal prism, with a label wrapped around its six lateral faces; lateral area and total area (brief:43–55).
- Problems used: the parts of a prism (brief:69–76); Ollie, who says that since a polygon has at least three sides a prism has at least four faces, and Alice, who says four walls don't make a prism (brief:87–100), the your turn; a cube is a prism (brief:104); the pattern of six squares and two regular hexagons that folds into a polyhedron, its bases, its kind, its lateral area, a hexagon's area from six equilateral triangles, and its total area (brief:115–120), our `pattern` … `total`; how many vertices, edges and faces a prism has (brief:80–85), the hook's question.
- Not used: the photograph of the Devil's Postpile (stand-in, D2); "is it a prism?" and "complete the prism" (figures lost, D15); the right-triangle prism problem (its numbers are lost, D15); the transparent views of a cube and of three prisms (brief:124–138; guide follow-up).

**Arc.** Hook: `postpile`, the rock columns, and the held guess `edges-q` (how many edges does one column have?), resolved in `resolve`. Confession: none (D7). Your turn: `your-turn`, the least number of faces a prism can have (tempting 4, Ollie's answer), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, the crammed telephone booth.

**Colors and tint.** Edges, points, ℓ and s white; planes A and B gray 0.1; hidden edges gray dashed. Teal: R and the bases (fill 0.25), base areas. Periwinkle: lateral faces (fill 0.2), the label, lateral area. Light gray flashes for whole faces being counted.
`tint: [['R', TEAL], ['bases', TEAL, 'text'], ['base', TEAL, 'text'], ['lateral faces', PERI, 'text'], ['lateral area', PERI, 'text'], ['6s^2', PERI], ['\\tfrac{3\\sqrt3}{2}s^2', TEAL]]`.

**World.** Default view `{ yaw: -30, pitch: 20 }`.
- Postpile stand-in (`postpile`, `teaser` of 15.2 reuses it): scale 0.5; three right hexagonal prisms, base radius 1, heights 6, 5.2 and 4.5, centers (−2.2, 0), (0, 0.6), (2.2, 0), turned 0°, 30°, 0°; the tallest labeled "60 ft" in gray. A gray line: "Standing in for a photograph of the Devil's Postpile".
- Column (`column`, `par-edges`, `resolve`): scale 0.55; a right hexagonal prism, base `ngon(6, 1.5)` at z = 0, height 6.
- Recipe (`recipe` … `name-q`): scale 0.6, at [0, −1]; plane A: z = 0, plane B: z = 4, patches [−4, 5]×[−3, 3]; R = `ngon(5, 1.6, 90)` centered (−1, 0, 0); ℓ through L0 = (2.5, −1.5, 0) and its crossing with plane B, T = (2.5 + a, −1.5 + b, 4), start (a, b) = (1.5, 0) (oblique, like the source's figure). Handle `top` at T rides plane B (`sp.onPlane`), clamped to the disk |(a, b)| ≤ 2, snapping to (0, 0) within 0.15. Spots `upright` (a, b) = (0, 0) and `lean` (a, b) = (1.5, 0.5). The prism is R swept by the vector T − L0.
- Right and oblique (`right-oblique`): two pentagonal prisms side by side, centers 4 apart, one with (a, b) = (0, 0), one with (1.5, 0).
- Cube as a prism (`cube-prism`): a cube of edge 3; its three pairs of opposite faces flash teal in turn.
- Matches (`matches`, `label-q`): scale 0.55; a right hexagonal prism, base `ngon(6, 1.2)`, height 7; the label a periwinkle band around the lateral faces from z = 2 to z = 5. No matches drawn inside (decoration).
- Pattern (`pattern` … `total`): six squares of side s = 1.5 in a strip from (0, 0) to (9, 1.5) in plane z = 0, and two regular hexagons of side 1.5 hinged to the top and bottom edges of the third square; seen from straight above (`{ yaw: 0, pitch: 90 }`) while flat; `sp.net` folds it into a right hexagonal prism lying on a lateral face while the view turns to the default.
- Your turn (`your-turn-why`): a triangular prism (base an equilateral triangle of side 2.5, height 3) beside a solid with four triangular faces (a triangular pyramid with the same base, vertex 3 above its center), 5 units apart.

**Habits.**
- (a) Building a prism by sliding: need `need` (one description for every solid like the column), idea `slide-q` (what does a sliding polygon sweep out?), do `recipe`. A hexagon's area: need and idea in `hex-split` (the source's hint: six equilateral triangles), do `hex-area`.
- (b) Tint list above; the most in one caption is 3 (`total`: lateral area, 6s², the bases).
- (c) Steps, each its own beat, 1.2 s: `hex-area`: "6 · (√3/4)s²" → "(3√3/2)s²" (the 6 and the 4 cancel to 3 over 2; the √3 and s² stay in place). `total`: "6s² + 2 · (3√3/2)s²" → "6s² + 3√3 s²" (the 2 and the halving cancel; the 6s² flies from the lateral line, `extra: ['lat-line']`, and the (3√3/2)s² from the hexagon line, `extra: ['hex-line']`, when the line first writes).
- (d) Live: `tilt` (the top of ℓ is dragged in plane B; the prism re-sweeps; its top stays a congruent copy of R and its lateral faces stay parallelograms). Morphs: the sweep in `recipe`; the label unwrapping in `label-q`; the pattern folding in `fold-q`.

**Beats.**

**2. `postpile`** · scene · HOOK
- Screen: the three columns rise from the ground one after another (each column's `sweep()` upward, staggered); the "60 ft" label and the stand-in line appear.
- Learn: "In California's Sierra Nevada stand the columns of the Devil's Postpile, some 60 feet tall. Most of them have six sides."
- Teach: "Rock columns, after a photograph."

**3. `edges-q`** · guess (held)
- Screen: the two shorter columns fade; the tallest moves to the center (column world).
- Learn: "How many edges does one six-sided column have? Pick one below. We will come back to it at the end."
- Teach: "Pick the number of edges of one column."
- Do: `W.options` ids `e18` "18", `e12` "12", `e6` "6", `e24` "24". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="e18"]')`; wrong `clickSel('[data-opt="e12"]')`.
- After (any pick): "Your guess is saved. First, let's see what kind of solid a column is."
  - Teach after: "Guess saved; we return to it at the end."

**4. `column`** · reveal
- Screen: the column's top and bottom faces fill light gray; two gray plane patches appear through them.
- Learn: "Its top and bottom are hexagons, and they lie in parallel planes."
- Teach: "Top and bottom: in parallel planes."

**5. `par-edges`** · reveal
- Screen: the six edges joining top to bottom flash white in turn.
- Learn: "The edges joining the top's corners to the bottom's corners are all parallel to one another."
- Teach: "The joining edges are parallel."

**6. `need`** · pause
- Screen: the column shrinks to the side; the recipe world's planes A and B draw gray, and R draws teal in plane A.
- Learn: "Solids like this come in many shapes: other polygons, leaning or upright. To name them all at once, we describe how one is made."
- Teach: "Goal: one recipe for all such solids."

**7. `slide-q`** · guess
- Screen: a copy of R lifts a little from plane A toward plane B and stops; a gray "?" between the planes.
- Learn: "Imagine sliding the region R straight from plane A to plane B. What does it sweep out on the way? Pick one below."
- Teach: "Pick what the sliding region sweeps out."
- Do: `W.options` ids `solid` "A solid like the column", `walls` "Only the walls around it", `copy` "Just a copy of R on top".
- Check: right `clickSel('[data-opt="solid"]')`; wrong `clickSel('[data-opt="copy"]')`.
- After: R slides up to plane B, sweeping out a pentagonal solid (`prism.sweep()`), every point of R tracing a segment; `solid` framed blue.
  - right: "Yes. Every point of R traces a segment on the way, and all those segments together fill a solid."
  - walls: "R's edge sweeps out the walls, but its inside points sweep out segments too, filling the solid between."
  - copy: "R does arrive on top as a copy, but every point traces a segment on the way, and those segments fill a solid."
  - Teach after: "The sliding region sweeps out a solid."

**8. `recipe`** · reveal
- Screen: the prism empties; ℓ draws white through L0 and T, crossing both planes beside R; a few segments parallel to ℓ draw from points of R to plane B, then the rest fill in (sweep along ℓ).
- Learn: "Slide R along a line ℓ that crosses both planes but misses R. Each point of R traces a segment parallel to ℓ, ending in plane B."
- Teach: "Slide R along ℓ to plane B."

**9. `prism-def`** · card
- Screen: `CH10.card` "Prism (definition)"; the swept solid beside it.
- Learn: "All those segments together make up a prism. The column is one, and so is this leaning solid."
- Teach: "Prism: R slid along ℓ."

**10. `tilt`** · explore
- Screen: a white dot at T where ℓ crosses plane B; `CH10.readout` top: "top base ≅ R".
- Learn: "Drag the white dot where ℓ crosses plane B. The prism leans with ℓ. Watch the top face and the side faces."
- Teach: "Drag the white dot where ℓ meets plane B."
- Do: `CH10.handle` id `top` on `sp.onPlane` (plane B, disk of radius 2, snap to upright); the prism re-sweeps live; the top face stays a teal copy of R; the readout line stays.
- Done: the dot has rested at upright and at a lean of at least 1. Then `ctx.say`: "However it leans, the top is R slid along ℓ, an exact copy, and each side face has two pairs of parallel sides." with teach "The top is always a copy of R."

**11. `bases`** · reveal
- Screen: the prism rests leaning (a, b) = (1.5, 0); its bottom and top fill teal and are named "bases".
- Learn: "The two faces in the parallel planes are the prism's bases. The top is R slid along ℓ, so the bases are congruent."
- Teach: "Bases: congruent, in parallel planes."

**12. `lateral-q`** · guess
- Screen: one side face fills light gray.
- Learn: "What shape is each of the other faces when the prism leans? Pick one below."
- Teach: "Pick the shape of a side face."
- Do: `W.options` ids `para` "A parallelogram", `rect` "A rectangle", `trap` "A trapezoid".
- Check: right `clickSel('[data-opt="para"]')`; wrong `clickSel('[data-opt="rect"]')`.
- After: the face's two slanted sides flash (both parallel to ℓ), then its top and bottom sides (one is the other slid along ℓ); all five side faces fill periwinkle and are named "lateral faces"; `para` framed blue.
  - right: "Yes. Its slanted sides are both parallel to ℓ, and its top side is its bottom side slid along ℓ: a parallelogram."
  - rect: "Upright, yes; leaning, its corners aren't right angles. Its slanted sides are parallel and so are its top and bottom: a parallelogram."
  - trap: "Both pairs are parallel: the slanted sides run along ℓ, and the top side is the bottom side slid along ℓ. A parallelogram."
  - Teach after: "Lateral faces: parallelograms."

**13. `lateral-edges`** · reveal
- Screen: the five edges where lateral faces meet thicken white, each parallel to ℓ.
- Learn: "The other faces are the lateral faces. The edges where two lateral faces meet are the lateral edges, all parallel to ℓ."
- Teach: "Lateral edges: parallel to ℓ."

**14. `right-oblique`** · reveal
- Screen: the right-and-oblique world: an upright pentagonal prism beside the leaning one; the upright one's lateral edge gets a right-angle mark at the base.
- Learn: "When the lateral edges are perpendicular to the bases' planes, the prism is a right prism. Otherwise it is an oblique prism."
- Teach: "Right prism or oblique prism."

**15. `name-q`** · guess
- Screen: the upright prism fades; the leaning pentagonal prism stays.
- Learn: "A prism is also named by its bases: triangular, pentagonal, hexagonal and so on. What is this prism's full name? Pick one."
- Teach: "Pick the prism's full name."
- Do: `W.options` ids `obl5` "An oblique pentagonal prism", `right5` "A right pentagonal prism", `obl6` "An oblique hexagonal prism".
- Check: right `clickSel('[data-opt="obl5"]')`; wrong `clickSel('[data-opt="obl6"]')`.
- After: a base's five sides count 1 to 5 in gray; a lateral edge flashes, leaning; `obl5` framed blue; then the column returns beside it, labeled "right hexagonal prism".
  - right: "Yes. Its lateral edges lean and its bases have five sides. The column, upright with six-sided bases, is a right hexagonal prism."
  - right5: "Its bases are pentagons, but its lateral edges lean: oblique, not right. The upright column is a right hexagonal prism."
  - obl6: "It leans, so it is oblique, but count a base's sides: five. An oblique pentagonal prism. The column has six."
  - Teach after: "An oblique pentagonal prism."

**16. `cube-prism`** · reveal
- Screen: the prisms fade; a cube draws; its top and bottom fill teal, then its front and back, then its left and right.
- Learn: "A cube is a prism too, in three ways: any two opposite faces can be its bases, and the four faces around them are lateral."
- Teach: "A cube is a prism."

**17. `matches`** · scene
- Screen: the cube fades; the match box draws (matches world) and its label wraps around its six lateral faces in periwinkle.
- Learn: "Long matches for a fireplace often come in a box shaped like a right hexagonal prism, with a label wrapped around its sides."
- Teach: "A match box: a right hexagonal prism."

**18. `label-q`** · guess
- Screen: the label's seam flashes.
- Learn: "Cut the label along its seam and lay it flat. What shape is it? Pick one below."
- Teach: "Pick the shape of the flattened label."
- Do: `W.options` ids `rect` "One long rectangle", `hex` "A hexagon", `six` "Six separate pieces".
- Check: right `clickSel('[data-opt="rect"]')`; wrong `clickSel('[data-opt="hex"]')`.
- After: the label unwraps (`sp.net`) into a flat strip of six rectangles side by side; `rect` framed blue.
  - right: "Yes. It is the six lateral faces side by side, all with the same height: one long rectangle."
  - hex: "The hexagons are the box's bases, and the label doesn't cover them. Laid flat, the six lateral faces make one long rectangle."
  - six: "The label is one piece; its six panels stay joined at their edges. Laid flat, they make one long rectangle."
  - Teach after: "The label: the lateral faces laid flat."

**19. `lateral-def`** · card
- Screen: `CH10.card` "Lateral area, total area (definitions)"; the flat label beside it, the box's two bases teal.
- Learn: "The label's area is the prism's lateral area, the sum of its lateral faces' areas. Add both bases and you get its total area."
- Teach: "Lateral area; total area adds the bases."

**20. `pattern`** · scene
- Screen: the box fades; the pattern draws flat, seen from above: six squares in a row, side s, and two regular hexagons.
- Learn: "This pattern is made of six squares, each with side s, and two regular hexagons. Cut out, it can be folded into a polyhedron."
- Teach: "Six squares and two hexagons."

**21. `fold-q`** · guess
- Screen: unchanged; the hexagons pulse.
- Learn: "What polyhedron does it fold into? Pick one below."
- Teach: "Pick the folded solid."
- Do: `W.options` ids `rhex` "A right hexagonal prism", `ohex` "An oblique hexagonal prism", `cube` "A cube".
- Check: right `clickSel('[data-opt="rhex"]')`; wrong `clickSel('[data-opt="cube"]')`.
- After: the pattern folds (`sp.net`, 2.4 s) while the view turns to the default: the squares wrap into the lateral faces, the hexagons swing in as the bases; `rhex` framed blue.
  - right: "Yes. The hexagons become the bases and the squares the lateral faces. Square faces meet the bases at right angles."
  - ohex: "Square faces have right angles, so the lateral edges stand perpendicular to the bases: a right hexagonal prism."
  - cube: "A cube has six square faces and nothing else. Here the hexagons become bases: a right hexagonal prism."
  - Teach after: "A right hexagonal prism."

**22. `lat-area`** · reveal
- Screen: the solid unfolds back to the flat pattern; the six squares fill periwinkle; `CH10.eqs` opens with "lateral area = 6s²" (id `lat-line`).
- Learn: "Its lateral faces are six squares, each with area s², so its lateral area is 6s²."
- Teach: "Lateral area: 6s²."

**23. `hex-split`** · reveal
- Screen: one hexagon fills teal; three gray lines through its center split it into six equilateral triangles, which flash in turn.
- Learn: "For the bases, use a regular hexagon's six equilateral triangles. Each has side s, so area (√3/4)s², as we found for equilateral triangles."
- Teach: "A hexagon: six equilateral triangles."

**24. `hex-area`** · reveal
- Screen: "6 · (√3/4)s²" writes (id `hex-line`), then TMT → "(3√3/2)s²".
- Learn: "Six of them: 6 · (√3/4)s². The 6 and the 4 cancel to 3 over 2, so each hexagon has area (3√3/2)s²."
- Teach: "One hexagon: (3√3/2)s²."

**25. `total`** · reveal
- Screen: both hexagons fill teal; "total area = 6s² + 2 · (3√3/2)s²" writes, its parts flying from the two lines above, then TMT → "6s² + 3√3 s²"; a gray line "≈ 11.2 s²".
- Learn: "The total area adds the two bases to the lateral area: 6s² + 2 · (3√3/2)s² = 6s² + 3√3 s², about 11.2 s²."
- Teach: "Total area: 6s² + 3√3 s²."

**26. `your-turn`** · guess · YOUR TURN
- Screen: the pattern and stack clear; two gray name tags: "Ollie: a polygon has at least 3 sides, so a prism has at least 4 faces." / "Alice: four walls don't make a prism."
- Learn: "Your turn. What is the least number of faces a prism can have? Pick one below."
- Teach: "Pick the least number of faces."
- Do: `W.options` ids `f5` "5", `f4` "4", `f6` "6"; `markWrong: true`.
- Check: right `clickSel('[data-opt="f5"]')`; wrong `clickSel('[data-opt="f4"]')`.
- After: the triangular prism draws (your-turn world); its two bases fill teal and its three lateral faces periwinkle, counted 1 to 5; `f5` framed blue; ✓ or ✗.
  - right: "Yes, 5. The fewest sides a base can have is 3, so there are 3 lateral faces, plus the 2 bases: 5. Alice is right."
  - f4: "That's Ollie's answer. A prism needs 2 bases, and triangles give 3 lateral faces: 2 + 3 = 5. Alice is right."
  - f6: "6 is a cube's count. With triangle bases, a prism has 3 lateral faces and 2 bases: 5."
  - Teach after: "At least 5 faces."

**27. `your-turn-why`** · reveal
- Screen: beside the prism, the solid with four triangular faces draws; its faces count 1 to 4; its slanted edges flash, meeting at the top.
- Learn: "Four triangles can close up a solid, but its edges meet at a point instead of running parallel. A prism needs two bases."
- Teach: "Four faces close a solid, not a prism."

**28. `resolve`** · reveal · HOOK RESOLVED
- Screen: the column returns with the saved pick in yellow; its edges light up and count in gray: 1–6 around the bottom base, 7–12 around the top base, 13–18 the lateral edges; `e18` framed blue; ✓ by a right pick.
  - Learn (pick `e18`): "You said 18, and it is 18. The column is a right hexagonal prism: 6 edges around each base and 6 lateral edges."
  - Learn (other picks): "It has 18. The column is a right hexagonal prism: 6 edges around each base and 6 lateral edges joining them."
- Teach: "6 + 6 + 6 = 18 edges."

**29. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered: "A prism: a polygon region slid along a line from one plane to a parallel plane." / "Bases congruent; lateral faces parallelograms; right or oblique, named by its bases." / "Lateral area: the lateral faces; total area adds both bases."
- Learn: "Keep these: how a prism is made, what its parts are and how it is named, and its lateral and total area."
- Teach: "Takeaway: prisms, their parts, their areas."

**30. `teaser`** · scene · TEASER
- Screen: the list fades; a tall box drawn as a booth outline (a right rectangular prism, 3 by 3 by 7) and a gray "22 people?" beside it; a gray line: "Standing in for a photograph of a crammed telephone booth".
- Learn: "Next: college students once squeezed 22 people into a telephone booth. How much space did each one get?"
- Teach: "Next: the volume of a prism."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `edges-q` | guess (held) | `W.options` | `clickSel('[data-opt="e18"]')` | `clickSel('[data-opt="e12"]')` |
| `slide-q` | guess | `W.options` | `clickSel('[data-opt="solid"]')` | `clickSel('[data-opt="copy"]')` |
| `tilt` | explore | `CH10.handle` (`sp.onPlane`) | `dragSel('[data-handle="top"]', '[data-spot="upright"]')`, then to `[data-spot="lean"]` | — |
| `lateral-q` | guess | `W.options` | `clickSel('[data-opt="para"]')` | `clickSel('[data-opt="rect"]')` |
| `name-q` | guess | `W.options` | `clickSel('[data-opt="obl5"]')` | `clickSel('[data-opt="obl6"]')` |
| `label-q` | guess | `W.options` | `clickSel('[data-opt="rect"]')` | `clickSel('[data-opt="hex"]')` |
| `fold-q` | guess | `W.options` | `clickSel('[data-opt="rhex"]')` | `clickSel('[data-opt="cube"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="f5"]')` | `clickSel('[data-opt="f4"]')` |

**Teacher's guide.**
- Big idea and time: a prism is a polygon region slid along a line from one plane to a parallel plane, so its bases are congruent and its lateral faces are parallelograms; about 25 minutes.
- Concepts and how they are covered: the column's parallel faces and edges (`column`, `par-edges`); the prism as a slid region (`need`…`prism-def`); bases congruent (`tilt`, `bases`); lateral faces and edges (`lateral-q`, `lateral-edges`); right and oblique; naming by the bases (`right-oblique`, `name-q`); a cube is a prism (`cube-prism`); lateral and total area (`matches`…`lateral-def`); the hexagonal pattern and its areas (`pattern`…`total`); the fewest faces (`your-turn`, `your-turn-why`); counting edges (`resolve`).
- Examples: the Devil's Postpile column (60 feet; 18 edges, 8 faces, 12 vertices); the oblique pentagonal prism; the cube; the match box and its label; the pattern of six squares and two hexagons (lateral area 6s², total 6s² + 3√3 s² ≈ 11.2 s²); the triangular prism with 5 faces.
- Where students go wrong: thinking lateral faces are always rectangles (true only for right prisms); naming a prism by its number of lateral faces in the wrong place; forgetting the bases in the total area, or adding only one; counting a prism's edges as only those of its bases; confusing a prism with a pyramid (Ollie's four faces).
- Background: the Devil's Postpile in California is a national monument; its columns formed as a lava flow cooled and cracked, and while many are six-sided, the columns show anything from three to seven sides. That a prism's bases are congruent follows because the top base is the image of the bottom under a translation along ℓ, which preserves distances. A prism whose bases have n sides has n lateral faces, n + 2 faces in all, 3n edges and 2n vertices. Follow-ups with answers: the least numbers of edges and vertices a prism can have are 9 and 6 (a triangular prism); in a transparent drawing of a cube, which edges a solid cube would hide depends on the point of view, and the same drawing can be read two ways (`turn` in the last lesson shows this).

---

### 3.4 `15-4-the-volume-of-a-prism` — "The Volume of a Prism"

**From the source (our words).**
- Opening scene (brief:5–11): a fad of the late 1950s, cramming as many people as possible into a small space; a photograph shows 22 college students crowded into a telephone booth. How much space did each get?
- Volume (brief:12–19): the measure of a region of space; assumed, like area, to be a positive number; counted in cubes 1 foot on each edge.
- The booth (brief:20–34): base a square 3 feet on a side, 7 feet high; a layer of 3 · 3 = 9 cubes, 7 layers: 63 cubic feet; each of the 22 people gets less than 3 cubic feet.
- Not every rectangular solid divides into whole cubes, yet multiplying the dimensions seems reasonable: assume V = lwh, or V = Bh with B = lw the area of a base; a rectangular solid is a right rectangular prism (brief:35–51).
- Definition: an altitude of a prism joins the planes of its bases, perpendicular to both (brief:54–56).
- The deck of cards (brief:58–64): an oblique rectangular prism made of cards; its volume is the sum of the cards'; pushed straight, the cards form a right rectangular prism with the same base area and the same altitude. The passage's end is lost (D18).
- Cavalieri's Principle, a postulate (brief:67–72); every cross section of a prism is congruent to its bases, so prisms with equal base areas and equal altitudes have equal volumes; the postulate V = Bh for every prism; the corollaries V = lwh and V = e³ (brief:74–98).
- Problems used: square and cubic feet in a square and a cubic yard (brief:104–111), our `yard-q`; square and cubic inches in a square and a cubic foot (brief:113–119), the your turn; two prisms whose bases lie in one plane, cut by parallel planes in cross sections of equal area (brief:123–127, 156–157), our `cav-q` (figure rebuilt from the statement, D18); the box 10 cm by 20 cm by 15 cm and how many 5-cm cubes it holds (brief:129–141), our `box-q`.
- Not used: the photograph (stand-in, D2); the prisms whose volumes are asked from lost figures, the garage, the swimming pool and the concrete steps (numbers partly lost; guide follow-ups where they survive: one step 8 in by 30 in, D18); the three cubes of edges 1, 2, 3 (lost figure); the postal "length plus girth" puzzle (brief:198–205, guide follow-up).

**Arc.** Hook: `booth`, the 22 people in a telephone booth, and the held guess `share-q` (how many 1-foot cubes of space did each one get?), resolved in `resolve`. Confession: none (D7). Your turn: `your-turn`, cubic inches in a cubic foot (tempting 144, the square inches), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, the Great Pyramid.

**Colors and tint.** Edges, points, l, w, e and lengths white; planes gray 0.1; hidden edges gray dashed. Pink: volume (unit cubes, filled solids, V). Teal: a base and its area B, every cross section. Gold: an altitude and its length h.
`tint: [['V', PINK], ['B', TEAL], ['h', GOLD], ['volume', PINK, 'text'], ['cubic feet', PINK, 'text'], ['cross section', TEAL, 'text'], ['cross sections', TEAL, 'text'], ['altitude', GOLD, 'text']]`.

**World.** Default view `{ yaw: -30, pitch: 20 }`.
- Booth (`booth`, `unit-cube`, `share-q`, `fill-q`, `layers`, `resolve`): scale 0.42, at [−0.6, −2.1]; box from (0, 0, 0) to (3, 3, 7), labeled "3 ft", "3 ft", "7 ft"; no door, no glass, no people. A gray line: "Standing in for a photograph of 22 students in a telephone booth". The unit cube: pink, from (4.5, 0, 0) to (5.5, 1, 1), each edge "1 ft". `sp.cubes` fills the booth 3 × 3 × 7, a layer at a time.
- Part cubes (`not-whole`, `box-post`, `bh`): scale 0.8; box from (0, 0, 0) to (2.5, 2, 1.5): 4 whole cubes, the rest pink at 0.1 as part cubes; V = 7.5.
- Oblique prism (`alt-q`, `alt-def`): scale 0.5; base the rectangle (0, 0, 0)–(4, 3, 0); top the same shifted by (2.5, 0, 5). Items: `edge` the lateral edge (4, 0, 0)–(6.5, 0, 5), length √31.25 ≈ 5.59; `alt` (4.5, 1.5, 5)–(4.5, 1.5, 0), length 5; `long` (2.5, 3, 5)–(4, 0, 0).
- Deck (`deck` … `push`): scale 0.5; 20 cards, each a slab 4 × 3 × 0.25; card i (0…19) from z = 0.25i, shifted by s·i/19 in x; s from 0 to 2.5, start 2.5. Handle `shear` at the top card's front right corner on a horizontal track; spots `straight` (s = 0) and `lean` (s = 1.5). B = 12, h = 5, each card 3, V = 60.
- Two prisms (`cross-section` … `cav-card`): scale 0.45; in plane z = 0, left: a right prism on the square (0, 0)–(3, 3), height 5; right, 2.5 units further: an oblique prism on the right triangle (5.5, 0), (8.5, 0), (5.5, 6), top shifted by (1.5, 0.5, 5). Both bases have area 9; both altitudes 5. The cutting plane z = c, c∈[0.2, 4.8], start 2.5, a gray patch spanning both; handle `cut` at the patch's right edge on a vertical track; spots `low` (c = 0.8) and `high` (c = 4.2).
- Cube (`cube-vol`): edge e = 3, scale 0.7.
- Box (`box-q`): scale 0.14; box 20 × 10 × 15 (cm; x, y, z), its faces ruled into 5-cm squares in gray; after the pick, `sp.cubes` fills it 4 × 2 × 3.
- Yard (`yard-q`): a 3-ft cube, ruled into 27 one-foot cubes.
- Your turn (`your-turn`, `your-turn-why`): a 1-ft cube at scale 3, its visible faces ruled into 12 × 12 squares; one bottom layer of 144 small cubes fills pink, then the layers stack.

**Habits.**
- (a) The oblique prism's volume: need `oblique-need`, idea `push-q` (push the cards straight), do `push`. Cavalieri's Principle: need `cav-need`, idea `cav-q`, do `slide-plane`.
- (b) Tint list above; the most in one caption is 3 (`bh`: V, B and h).
- (c) Steps, each its own beat, 1.2 s: `layers`: "V = 3 · 3 · 7" → "V = 63" (the product collapses; the 3, 3 and 7 fly from the booth's labels when the line first writes). `bh`: "V = lwh" → "V = Bh" (lw becomes B, flying from the line "B = lw" above, `extra: ['b-line']`). `cube-vol`: "V = lwh" → "V = e³" (l, w and h become one e with the exponent 3). `box-q` after: "V = 20 · 10 · 15" → "V = 3000" (cm³). `your-turn-why`: "12 · 12 · 12" → "1728". `resolve`: "63 ÷ 22" → "≈ 2.86" (the 63 flies from the booth's volume label).
- (d) Live: `push` (the deck leans and straightens; B, h and the cards' sum stay fixed); `slide-plane` (a cutting plane moves through two different prisms; both cross sections' areas update and stay equal). Morphs: the booth fills with cubes layer by layer (`fill-q`); the yard and the foot fill with small cubes.

**Beats.**

**2. `booth`** · scene · HOOK
- Screen: the booth draws on as a tall box with its labels "3 ft", "3 ft", "7 ft"; a gray "22 people" writes beside it; the stand-in line under it.
- Learn: "In the late 1950s, cramming was a fad: 22 college students once squeezed into a telephone booth 3 feet square and 7 feet high."
- Teach: "22 students in a telephone booth."

**3. `unit-cube`** · reveal
- Screen: the pink unit cube draws beside the booth, each edge "1 ft".
- Learn: "The amount of space a solid fills is its volume, a positive number. We count it in cubes 1 foot on each edge: cubic feet."
- Teach: "Volume: counted in cubic feet."

**4. `share-q`** · guess (held)
- Screen: unchanged; a gray "?" over the booth.
- Learn: "On average, how many cubic feet of the booth did each of the 22 get? Pick one below. We will come back to it at the end."
- Teach: "Pick each person's share of the booth."
- Do: `W.options` ids `lt3` "Fewer than 3 cubic feet", `nine` "About 9 cubic feet", `twenty` "About 20 cubic feet". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="lt3"]')`; wrong `clickSel('[data-opt="nine"]')`.
- After (any pick): "Your guess is saved. First we need the booth's volume."
  - Teach after: "Guess saved; we return to it at the end."

**5. `fill-q`** · guess
- Screen: the unit cube moves to the booth's floor corner.
- Learn: "How many 1-foot cubes would it take to fill the booth? Pick one below."
- Teach: "Pick how many cubes fill the booth."
- Do: `W.options` ids `c63` "63", `c21` "21", `c13` "13".
- Check: right `clickSel('[data-opt="c63"]')`; wrong `clickSel('[data-opt="c21"]')`.
- After: `sp.cubes` lays a floor layer of 9 cubes, then stacks layers to 7; a gray counter counts "9, 18, … 63"; `c63` framed blue.
  - right: "Yes. A layer of 3 · 3 = 9 cubes covers the floor, and 7 layers reach the ceiling: 63 cubes."
  - c21: "3 · 7 = 21 fills only one row up the wall. The floor takes 3 · 3 = 9 cubes, and 7 layers of 9 make 63."
  - c13: "3 + 3 + 7 adds the edges. The floor takes 3 · 3 = 9 cubes, and 7 layers of 9 make 63."
  - Teach after: "9 cubes a layer, 7 layers: 63."

**6. `layers`** · reveal
- Screen: `CH10.eqs` writes "V = 3 · 3 · 7" (the numbers fly from the booth's labels), then TMT → "V = 63"; the booth relabels "63 ft³".
- Learn: "So the booth's volume is V = 3 · 3 · 7 = 63 cubic feet: the floor's 9 times the 7 layers."
- Teach: "V = 3 · 3 · 7 = 63 cubic feet."

**7. `not-whole`** · pause
- Screen: the booth fades; the part-cubes box draws: 4 whole pink cubes and pale part cubes filling the rest; its labels "2.5", "2", "1.5".
- Learn: "Not every box splits into whole cubes. This one is 2.5 by 2 by 1.5 feet. Still, multiplying its dimensions seems the right idea."
- Teach: "Not every box holds whole cubes."

**8. `box-post`** · card
- Screen: the labels become l, w and h (h gold); `CH10.card` "Box Volume Postulate"; "7.5 ft³" writes in gray by the box.
- Learn: "We assume it always works: a rectangular solid with dimensions l, w and h has volume V = lwh. Here, 2.5 · 2 · 1.5 = 7.5."
- Teach: "Assume: V = lwh."

**9. `bh`** · reveal
- Screen: the bottom face fills teal, labeled B; `CH10.eqs` writes "B = lw" (id `b-line`) and "V = lwh"; TMT: "V = lwh" → "V = Bh".
- Learn: "lw is the area B of the base, so V = Bh: the base's area times the height."
- Teach: "lw is B, so V = Bh."

**10. `oblique-need`** · pause
- Screen: the box morphs into the oblique prism (oblique prism world), its base still teal.
- Learn: "A rectangular solid is a right rectangular prism, so V = Bh works for it. What about a prism that leans?"
- Teach: "Goal: the volume of a leaning prism."

**11. `alt-q`** · guess
- Screen: the three item segments draw white on the oblique prism.
- Learn: "First, its height. Which segment measures how high the leaning prism stands? Tap it."
- Teach: "Tap the segment that measures the height."
- Do: `CH7.pick` items `edge`, `alt`, `long` (each a segment, `hit` 18 px).
- Check: right `clickSel('[data-pick="alt"]')`; wrong `clickSel('[data-pick="edge"]')`.
- After: `alt` turns gold with right-angle marks at both ends, labeled "5"; `edge` labeled "≈ 5.59" in gray; `alt` framed blue.
  - right: "Yes. It runs straight from the top's plane to the base's plane, perpendicular to both. It is 5 long."
  - edge: "The lateral edge leans, so it is longer than the height: about 5.59. The height runs perpendicular to both bases' planes: 5."
  - long: "That segment leans even more. The height runs straight from the top's plane to the base's plane, perpendicular to both: 5."
  - Teach after: "The height is perpendicular to both bases."

**12. `alt-def`** · card
- Screen: `CH10.card` "Altitude of a prism (definition)"; the gold segment flashes.
- Learn: "A segment from one base's plane to the other's, perpendicular to both, is an altitude of the prism. Its length is the height h."
- Teach: "Altitude: perpendicular to both bases' planes."

**13. `deck`** · scene
- Screen: the oblique prism turns into a deck of 20 cards (deck world), leaning, each card a thin pink slab drawn in turn from the bottom.
- Learn: "Imagine the leaning prism built from a deck of 20 playing cards. Its volume is the sum of the cards' volumes."
- Teach: "A leaning deck of 20 cards."

**14. `push-q`** · guess
- Screen: a gray arrow by the top card points back over the base.
- Learn: "Push the cards straight, into a right rectangular prism. What happens to the volume? Pick one below."
- Teach: "Pick what happens to the volume."
- Do: `W.options` ids `same` "It stays the same", `less` "It gets smaller", `more` "It gets bigger".
- Check: right `clickSel('[data-opt="same"]')`; wrong `clickSel('[data-opt="less"]')`.
- After: the cards slide straight (s → 0); the base stays teal "B = 12", the altitude gold "h = 5"; `same` framed blue.
  - right: "Yes. The cards are the same cards, so the sum is the same. Pushed straight, the deck has the same base and height: V = Bh."
  - less: "Pushing straight makes it look smaller, but no card changes. Same cards, same base B, same height h: V = Bh = 60."
  - more: "No card grows; we only slid them. Same cards, same base B, same height h: V = Bh = 60."
  - Teach after: "Same cards, same volume: V = Bh."

**15. `push`** · explore
- Screen: a white dot on the top card's corner; `CH10.readout` top: "B = 12 · h = 5" and "20 cards · 3 = 60".
- Learn: "Drag the white dot on the top card to lean the deck any way you like. Watch the base, the height and the cards."
- Teach: "Drag the white dot on the top card."
- Do: `CH10.handle` id `shear` on `sp.track` (horizontal, s from 0 to 2.5); the deck leans live; the readout lines stay as they are.
- Done: the deck has been straight (s ≤ 0.1) and leaning (s ≥ 1.2). Then `ctx.say`: "Leaning or straight, the deck has the same cards, the same base and the same height. Its volume is Bh = 60 every time." with teach "Leaning doesn't change V = Bh."

**16. `cav-need`** · pause
- Screen: the deck fades; the two prisms world draws: a square-based right prism and a triangle-based leaning prism, side by side on one plane.
- Learn: "Pushing works for a deck of cards. Most solids aren't decks, so we need the deck's idea in a form that fits any two solids."
- Teach: "Goal: compare any two solids."

**17. `cross-section`** · reveal
- Screen: the gray cutting plane slides in at mid-height; where it cuts each prism a teal cross section fills; each is labeled with its area "9".
- Learn: "A plane cuts a solid in a cross section, like one card of a deck. Here, one plane cuts both prisms in cross sections of area 9."
- Teach: "A cross section: where a plane cuts a solid."

**18. `cav-q`** · guess
- Screen: unchanged.
- Learn: "Every plane parallel to the bases cuts these prisms in cross sections of equal area. What about their volumes? Pick one below."
- Teach: "Pick what equal cross sections tell us."
- Do: `W.options` ids `equal` "Their volumes are equal", `upright` "The upright one holds more", `cant` "We can't compare them".
- Check: right `clickSel('[data-opt="equal"]')`; wrong `clickSel('[data-opt="cant"]')`.
- After: both prisms split into 20 thin slabs (like the deck), matching slabs flashing in pairs; `equal` framed blue.
  - right: "Yes. Slice both into thin cards at the same heights. Each pair of cards matches in area, so the totals match too."
  - upright: "The upright one looks fuller, but slice both into thin cards: each pair matches in area, so the totals match."
  - cant: "Slice both into thin cards at the same heights. Each pair of cards matches in area, so the totals match too."
  - Teach after: "Equal slices, equal volumes."

**19. `slide-plane`** · explore
- Screen: the slabs merge back; a white dot on the cutting plane's right edge; `CH10.readout` top: "left: 9 · right: 9".
- Learn: "Drag the white dot to move the cutting plane up and down. Compare the two cross sections at every height."
- Teach: "Drag the white dot on the cutting plane."
- Do: `CH10.handle` id `cut` on `sp.track` (vertical, c from 0.2 to 4.8); both teal cross sections and the readout update live.
- Done: the plane has been below 1.2 and above 3.8. Then `ctx.say`: "At every height, the two cross sections have equal areas, so the two prisms have equal volumes." with teach "Equal at every height."

**20. `cav-card`** · card
- Screen: `CH10.card` "Cavalieri's Principle"; the two prisms beside it.
- Learn: "This is Cavalieri's Principle, which we assume: if every parallel plane cuts two solids in cross sections of equal area, their volumes are equal."
- Teach: "Cavalieri's Principle."

**21. `every-prism`** · reveal
- Screen: the leaning prism alone; the cutting plane moves through it, its cross section a teal copy of the base each time; then a box with the same base area 9 and height 5 appears beside it.
- Learn: "Every cross section of a prism is its base slid along: same area B. So any prism matches a box with base B and the same height h."
- Teach: "A prism's cross sections all equal B."

**22. `prism-card`** · card
- Screen: `CH10.card` "Prism Volume Postulate"; "V = Bh" stays in the stack.
- Learn: "So every prism has volume V = Bh: the area of a base times the height. We take this as a postulate."
- Teach: "Every prism: V = Bh."

**23. `cube-vol`** · card
- Screen: the cube draws (edge e); "V = lwh" writes, then TMT → "V = e³"; `CH10.card` "Cube Volume Corollary".
- Learn: "For a box, B = lw, so V = lwh again. For a cube, all three are e: V = e · e · e = e³, the Cube Volume Corollary."
- Teach: "A cube: V = e³."

**24. `box-q`** · guess
- Screen: the box world: a box 20 cm by 10 cm by 15 cm, its faces ruled in gray 5-cm squares.
- Learn: "A box is 10 cm by 20 cm by 15 cm. How many cubes 5 cm on each edge can it hold? Pick one below."
- Teach: "Pick how many 5-cm cubes fit."
- Do: `W.options` ids `n24` "24", `n600` "600", `n9` "9".
- Check: right `clickSel('[data-opt="n24"]')`; wrong `clickSel('[data-opt="n600"]')`.
- After: `sp.cubes` fills it 4 × 2 × 3; "V = 20 · 10 · 15" TMT → "V = 3000"; `n24` framed blue.
  - right: "Yes. 4 cubes fit along 20 cm, 2 along 10 and 3 along 15: 4 · 2 · 3 = 24. Or 3000 cm³ ÷ 125 cm³ = 24."
  - n600: "3000 ÷ 5 divides by an edge, not by a cube's volume. Each cube holds 5 · 5 · 5 = 125 cm³: 3000 ÷ 125 = 24."
  - n9: "2 + 4 + 3 adds the rows. Multiply them: 4 along, 2 across and 3 up make 4 · 2 · 3 = 24 cubes."
  - Teach after: "4 · 2 · 3 = 24 cubes."

**25. `yard-q`** · guess
- Screen: the box fades; a cube labeled "1 yd" on each edge, ruled into 3 × 3 squares on each visible face.
- Learn: "A yard is 3 feet. How many cubic feet are in one cubic yard? Pick one below."
- Teach: "Pick the cubic feet in a cubic yard."
- Do: `W.options` ids `f27` "27", `f9` "9", `f3` "3".
- Check: right `clickSel('[data-opt="f27"]')`; wrong `clickSel('[data-opt="f9"]')`.
- After: the cube fills with 27 small cubes, a layer of 9 at a time; `f27` framed blue.
  - right: "Yes. 3 · 3 = 9 cubes cover the bottom and 3 layers fill it: 27 cubic feet."
  - f9: "9 is the square feet in a square yard, one face. A cube has 3 layers of 9: 27 cubic feet."
  - f3: "3 is the feet along one edge. A cube is 3 along, 3 across and 3 up: 3 · 3 · 3 = 27 cubic feet."
  - Teach after: "A cubic yard: 27 cubic feet."

**26. `your-turn`** · guess · YOUR TURN
- Screen: the yard fades; a cube labeled "1 ft" on each edge, its visible faces ruled into 12 × 12 squares in gray.
- Learn: "Your turn. A foot is 12 inches. How many cubic inches are in one cubic foot? Pick one below."
- Teach: "Pick the cubic inches in a cubic foot."
- Do: `W.options` ids `i1728` "1,728", `i144` "144", `i12` "12"; `markWrong: true`.
- Check: right `clickSel('[data-opt="i1728"]')`; wrong `clickSel('[data-opt="i144"]')`.
- After: `i1728` framed blue; ✓ or ✗.
  - right: "Yes. 12 · 12 = 144 cubes cover the bottom, and 12 such layers fill it: 144 · 12 = 1,728."
  - i144: "144 is the square inches on one face. A cube is 12 layers of those 144: 1,728 cubic inches."
  - i12: "12 is the inches along one edge. A cube is 12 along, 12 across and 12 up: 1,728 cubic inches."
  - Teach after: "A cubic foot: 1,728 cubic inches."

**27. `your-turn-why`** · reveal
- Screen: one bottom layer of 144 small cubes fills pink and the label "144" writes; the layers stack to 12; "12 · 12 · 12" TMT → "1728".
- Learn: "144 is tempting because it is right for square inches. Volume has a third dimension, so multiply by 12 once more."
- Teach: "Volume: three dimensions, so cube the 12."

**28. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the booth, filled with its 63 cubes, the saved pick in yellow; "63 ÷ 22" writes, then TMT → "≈ 2.86"; three of the pink cubes outline in white with a gray "one person's share: less than 3 cubes"; `lt3` framed blue; ✓ by a right pick.
  - Learn (pick `lt3`): "You picked it. The booth holds 63 cubic feet, and 63 ÷ 22 is about 2.86: less than 3 cubic feet each."
  - Learn (other picks): "The booth holds 63 cubic feet, and 63 ÷ 22 is about 2.86: each person got less than 3 cubic feet."
- Teach: "63 ÷ 22 ≈ 2.86 cubic feet each."

**29. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered: "Volume counts cubes: a box holds lwh." / "Cavalieri's Principle: equal cross sections at every height, equal volumes." / "Every prism: V = Bh, base area times altitude; a cube: e³."
- Learn: "Keep these: volume counted in cubes, Cavalieri's Principle, and V = Bh for every prism, leaning or not."
- Teach: "Takeaway: V = Bh for every prism."

**30. `teaser`** · scene · TEASER
- Screen: the list fades; a square pyramid outline rises (our line art); a gray line: "Standing in for a photograph of the Great Pyramid".
- Learn: "Next: the Great Pyramid was built from more than 2 million stone blocks. How does its volume compare with a box around it?"
- Teach: "Next: pyramids."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `share-q` | guess (held) | `W.options` | `clickSel('[data-opt="lt3"]')` | `clickSel('[data-opt="nine"]')` |
| `fill-q` | guess | `W.options` | `clickSel('[data-opt="c63"]')` | `clickSel('[data-opt="c21"]')` |
| `alt-q` | guess | `CH7.pick` | `clickSel('[data-pick="alt"]')` | `clickSel('[data-pick="edge"]')` |
| `push-q` | guess | `W.options` | `clickSel('[data-opt="same"]')` | `clickSel('[data-opt="less"]')` |
| `push` | explore | `CH10.handle` | `dragSel('[data-handle="shear"]', '[data-spot="straight"]')`, then to `[data-spot="lean"]` | — |
| `cav-q` | guess | `W.options` | `clickSel('[data-opt="equal"]')` | `clickSel('[data-opt="cant"]')` |
| `slide-plane` | explore | `CH10.handle` | `dragSel('[data-handle="cut"]', '[data-spot="low"]')`, then to `[data-spot="high"]` | — |
| `box-q` | guess | `W.options` | `clickSel('[data-opt="n24"]')` | `clickSel('[data-opt="n600"]')` |
| `yard-q` | guess | `W.options` | `clickSel('[data-opt="f27"]')` | `clickSel('[data-opt="f9"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="i1728"]')` | `clickSel('[data-opt="i144"]')` |

**Teacher's guide.**
- Big idea and time: volume counts unit cubes; a box holds lwh, and Cavalieri's Principle carries V = Bh to every prism, leaning or not; about 30 minutes.
- Concepts and how they are covered: volume and the cubic foot (`unit-cube`); counting cubes in layers (`fill-q`, `layers`); the Box Volume Postulate and V = Bh (`not-whole`…`bh`); altitude of a prism (`alt-q`, `alt-def`); the deck of cards (`deck`…`push`); cross sections and Cavalieri's Principle (`cav-need`…`cav-card`); the Prism Volume Postulate (`every-prism`, `prism-card`); the Cube Volume Corollary (`cube-vol`); converting cubic units (`box-q`, `yard-q`, `your-turn`).
- Examples: the booth, 3 by 3 by 7 feet, 63 cubic feet, 22 people, about 2.86 each; the box 2.5 by 2 by 1.5 feet (7.5); the leaning prism with altitude 5 and lateral edge about 5.59; the deck of 20 cards (B = 12, h = 5, V = 60); the square and triangular prisms with equal cross sections of area 9; the box 10 by 20 by 15 cm (3000 cm³, 24 cubes of 5 cm); the cubic yard (27 cubic feet); the cubic foot (1,728 cubic inches).
- Where students go wrong: using a leaning prism's lateral edge as its height (`alt-q`); squaring instead of cubing in unit conversions (`yard-q`, `your-turn`); dividing a volume by an edge rather than by a cube's volume (`box-q`); thinking a leaning prism holds less than an upright one with the same base and height (`push-q`, `cav-q`).
- Background: Bonaventura Cavalieri (1598–1647), a student of Galileo, published his principle of "indivisibles" in 1635; it was later justified by integral calculus. The Chinese mathematicians Zu Chongzhi and his son Zu Geng used the same principle in the fifth century to find the volume of a sphere. Telephone-booth stuffing was a campus fad in 1959; the record claims vary. Follow-ups with answers: a square yard holds 9 square feet and a square foot 144 square inches; the box 10 by 20 by 15 cm has total area 2(200 + 150 + 300) = 1,300 cm²; a concrete step that is a right triangular prism with legs 8 in and 30 in has a base of area 120 in², so its volume is 120 times its width. The postal puzzle: a cube with edge e has length plus girth e + 4e = 5e ≤ 100 inches, so e ≤ 20 and the largest volume is 8,000 cubic inches.

---

### 3.5 `15-5-pyramids` — "Pyramids"

**From the source (our words).**
- Opening scene (brief:34–40): the Great Pyramid in Egypt, the largest geometric solid ever built, more than four thousand years old and the only one of the "seven wonders" still standing; one of about 80 Egyptian pyramids; as tall as a 40-story building; covering more than 13 acres; built of more than 2 million stone blocks of 2 to 150 tons each.
- Pyramids with bases of several shapes; the Egyptians always used squares (brief:41–43).
- Definition (brief:45–48): a plane A, a polygon region R in it and a point P off the plane; all the segments from P to points of R make up a pyramid. Base, lateral faces (always triangles), lateral edges meeting at the vertex (brief:53–60). The height is measured by the altitude, the perpendicular segment from the vertex to the base's plane (brief:61–66).
- Regular pyramid (brief:68–73): a regular polygon for a base and equal lateral edges; the Great Pyramid is one; its altitude meets the base at the base's center ("it can be proved", brief:75–76).
- The Great Pyramid holds more than 91,000,000 cubic feet of rock (brief:77–78). The volume: build a prism on the pyramid's base with the same altitude by adding two lateral edges parallel and equal to one of the pyramid's edges; the prism can be cut into three pyramids, one the original; "it can be shown" they have equal volumes, so each is one third of Bh; stated as a theorem without proof (brief:80–109).
- Problems used: the regular pentagonal pyramid with its altitude to the base's center (brief:117–136, our `center-q`); how many vertices, edges and faces (brief:146–150, our `edges-q`); a pyramid inside a prism with its vertex on the prism's upper base, and the space between (brief:179–195), the hook's question and `resolve-space`; the cube made of six identical pyramids, edge 6 (brief:179–197), the your turn; the regular pyramid with base edges 16 and altitude PO = 15, E the midpoint of DC, its lateral area and volume (brief:199–214, our `example`, `slant-q`, `lateral-area`).
- Not used: the photograph (stand-in, D2); the volume problems whose figures are lost and the three rectangular pyramids (numbers lost, D24); the two pyramids with equal cross sections (brief:162–173; the idea is used in `lean`, the question is a guide follow-up); the frustum (guide follow-up with answers); the old test question about gluing two pyramids (guide background).

**Arc.** Hook: `pyramid`, the Great Pyramid, and the held guess `box-q` (what fraction of a box with the same base and height does it fill?), resolved in `resolve` and `resolve-space`. Confession: none (D7; the lesson says plainly, as the source does, that the equal volumes of the three pieces are not proved here). Your turn: `your-turn`, one of six pyramids in a cube of edge 6 (tempting 72, which uses the cube's edge 6 as the height), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, the painting with the tower and the street.

**Colors and tint.** Edges, points and P white; planes gray 0.1; hidden edges gray dashed. Teal: R, the base, B and cross sections. Gold: the altitude and h (PO). Periwinkle: lateral faces and lateral area. Pink: volume; the three pieces of the prism fill pink at 0.15, 0.3 and 0.45 so they can be told apart. The slant segment PE and its length white.
`tint: [['B', TEAL], ['h', GOLD], ['V', PINK], ['PO', GOLD], ['base', TEAL, 'text'], ['altitude', GOLD, 'text'], ['lateral faces', PERI, 'text'], ['lateral area', PERI, 'text']]`.

**World.** Default view `{ yaw: -30, pitch: 20 }`. P is always a pyramid's vertex and O the center of a base (D25).
- Great Pyramid stand-in (`pyramid`, `box-q`, `resolve`, `resolve-space`): scale 0.5, at [0, −1.2]; square base [−3, 3]², vertex (0, 0, 3.8) (about the real proportions); the box with the same base and height drawn gray in `box-q`. No people, no sand, no sky. A gray line: "Standing in for a photograph of the Great Pyramid".
- Shapes (`shapes`): three right pyramids of height 2.6 on `ngon(3, 1.4)` at (−4, 0), `ngon(4, 1.556, 45)` at (0, 0), `ngon(5, 1.4)` at (4, 0).
- Recipe and parts (`recipe` … `edges-q`): scale 0.6; plane A patch [−3.5, 3.5]×[−3, 3]; R = `ngon(5, 1.8, 90)` at the origin; P = (0.8, 0.4, 3.6).
- Leaning altitude (`oblique-alt`): square base [−1.5, 1.5]², P = (3, 0, 3); the altitude from P to (3, 0, 0), outside the base; the base's plane extended there in gray.
- Regular (`regular`, `center-q`): base `ngon(5, 1.8, 90)`, O the origin, P = (0, 0, 3.4); equal tick marks on the five lateral edges.
- Prism and pieces (`prism-idea` … `third`): scale 0.75; J (0, 0, 0), K (3.2, 0, 0), L (1.2, 2.4, 0); P (0, 0, 3) above J; M (3.2, 0, 3), N (1.2, 2.4, 3) (KM and LN are the added edges, parallel and equal to JP). B = area of △JKL = 3.84, h = 3, the prism's volume 11.52, each piece 3.84. The pieces: P-JKL (vertex P, base JKL, the original), P-KLM (vertex P, base KLM), L-PMN (vertex L, base PMN). Exploded offsets: P-JKL (−1.4, −0.8, 0), P-KLM none, L-PMN (1.4, 0.8, 0.8).
- Lean (`lean`): square base [−1.5, 1.5]² (B = 9), h = 4, P = (a, b, 4) with handle `P` on `sp.onPlane` (z = 4), clamped to |(a, b)| ≤ 2.5; a fixed gray cutting plane at z = 2; the cross section there is the square of side 1.5 centered (a/2, b/2, 2), area 2.25. Spots `center` (0, 0) and `far` (2, 1).
- Example (`example` … `lateral-area`): scale 0.16; square base ABCD with sides 16, O at its center, P = (0, 0, 15); E the midpoint of DC; PO = 15 gold, OE = 8 white, PE = 17 white.
- Your turn (`your-turn`, `your-turn-why`): scale 0.45; a cube of edge 6; its center joined to its 8 corners in gray; the pyramid on the bottom face fills pink, the other five outlined.

**Habits.**
- (a) The pyramid's volume: need `vol-need`, idea `prism-idea` and `cut-q` (build a prism around it and cut the prism into pyramids), do `equal`, `third`.
- (b) Tint list above; the most in one caption is 3 (`third`: V, B, h).
- (c) Steps, each its own beat, 1.2 s: `third`: "V = Bh" → "V = ⅓Bh" (the ⅓ flies from the gray note "3 equal pyramids", `extra: ['three-note']`). `example` after: "V = ⅓ · 16² · 15" → "V = 1280". `slant-q` after: "PE² = 15² + 8²" → "PE = 17" (the 15 and 8 fly from the figure's labels when the line first writes). `lateral-area`: "4 · ½ · 16 · 17" → "544". `your-turn-why`: "⅓ · 6² · 3" → "36". `resolve-space`: "Bh − ⅓Bh" → "⅔Bh".
- (d) Live: `lean` (the vertex P slides in the plane at height h; the cross section at half height slides with it but keeps its area 2.25, and V = ⅓Bh = 12 stays). Morphs: the sweep that builds the pyramid in `recipe`; the prism falling apart into three pieces in `cut-q`.

**Beats.**

**2. `pyramid`** · scene · HOOK
- Screen: the pyramid stand-in draws on (base, then its four lateral edges rising to the vertex); gray notes write beside it one by one: "over 4,000 years old", "as tall as a 40-story building", "over 13 acres", "over 2 million stone blocks".
- Learn: "The Great Pyramid in Egypt, over 4,000 years old, is the largest geometric solid ever built: more than 2 million stone blocks."
- Teach: "The Great Pyramid, after a photograph."

**3. `box-q`** · guess (held)
- Screen: the notes fade; the gray box with the same square base and the same height draws around the pyramid.
- Learn: "Put the pyramid in a box with the same base and the same height. What fraction of the box does the pyramid fill? Pick one below."
- Teach: "Pick the fraction of the box it fills."
- Do: `W.options` ids `third` "One third", `half` "One half", `twothirds` "Two thirds". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="third"]')`; wrong `clickSel('[data-opt="half"]')`.
- After (any pick): "Your guess is saved. To answer it we need to know pyramids well."
  - Teach after: "Guess saved; we return to it at the end."

**4. `shapes`** · reveal
- Screen: the box and pyramid shrink away; the three pyramids of the shapes world draw, their bases filling teal.
- Learn: "The Egyptians always built on squares, but a pyramid can stand on any polygon: a triangle, a square, a pentagon and more."
- Teach: "Pyramids on different bases."

**5. `recipe`** · reveal
- Screen: plane A and R (teal) draw; P appears above the plane; segments from P to points of R draw a few at a time, then fill in (`pyramid.sweep()`).
- Learn: "Here is how one is made: a polygon region R in plane A and a point P off the plane. Join P to every point of R."
- Teach: "Join P to every point of R."

**6. `pyr-def`** · card
- Screen: `CH10.card` "Pyramid (definition)"; the swept pyramid beside it.
- Learn: "All those segments together make up a pyramid. A prism slides R; a pyramid gathers R to one point."
- Teach: "Pyramid: every point of R joined to P."

**7. `parts`** · reveal
- Screen: the base fills teal ("base"); the five side faces fill periwinkle in turn ("lateral faces"); the edges up to P thicken white ("lateral edges"); P is labeled "vertex".
- Learn: "R becomes the base. The other faces are lateral faces, and the edges where they meet are lateral edges, all meeting at the vertex P."
- Teach: "Base, lateral faces, lateral edges, vertex."

**8. `faces-q`** · guess
- Screen: the lateral faces return to outline.
- Learn: "The base can be any polygon. What shape is every lateral face? Pick one below."
- Teach: "Pick the shape of a lateral face."
- Do: `W.options` ids `tri` "Always a triangle", `para` "A parallelogram", `depends` "It depends on the base".
- Check: right `clickSel('[data-opt="tri"]')`; wrong `clickSel('[data-opt="para"]')`.
- After: one lateral face flashes: one side of the base and the two segments from its ends to P; `tri` framed blue.
  - right: "Yes. Each lateral face is one side of the base joined to the single point P: a triangle, whatever the base."
  - para: "That's a prism's lateral face. Here each one is a side of the base joined to the single point P: a triangle."
  - depends: "The base decides how many lateral faces there are, not their shape. Each is a side joined to P: a triangle."
  - Teach after: "Lateral faces: always triangles."

**9. `edges-q`** · guess
- Screen: the edges dim to gray.
- Learn: "This pyramid's base is a pentagon. How many edges does the pyramid have? Pick one below."
- Teach: "Pick the number of edges."
- Do: `W.options` ids `e10` "10", `e15` "15", `e6` "6".
- Check: right `clickSel('[data-opt="e10"]')`; wrong `clickSel('[data-opt="e15"]')`.
- After: the edges light white and count in gray: 1–5 around the base, 6–10 up to P; `e10` framed blue.
  - right: "Yes. 5 edges around the base and 5 lateral edges up to P: 10."
  - e15: "15 belongs to a pentagonal prism, which has a top base too. A pyramid has 5 around its base and 5 up to P: 10."
  - e6: "6 is the number of vertices: 5 on the base and P. Edges: 5 around the base and 5 up to P, 10 in all."
  - Teach after: "5 + 5 = 10 edges."

**10. `alt-def`** · card
- Screen: a gold segment drops from P straight down to plane A with a right-angle mark; `CH10.card` "Altitude of a pyramid (definition)".
- Learn: "Its height is measured by the altitude: the segment from the vertex to the base's plane, perpendicular to that plane. Its length is h."
- Teach: "Altitude: from P, perpendicular to the base."

**11. `oblique-alt`** · reveal
- Screen: the leaning-altitude world: a pyramid leaning far to one side; its altitude drops gold from P and lands outside the base, on the base's plane extended in gray.
- Learn: "When a pyramid leans far, its altitude may land outside the base. It still measures the height: P's distance from the base's plane."
- Teach: "The altitude can land outside the base."

**12. `regular`** · card
- Screen: the regular world: a pentagonal pyramid on a regular pentagon, equal ticks on its five lateral edges; `CH10.card` "Regular pyramid (definition)".
- Learn: "A pyramid whose base is a regular polygon and whose lateral edges are all equal is a regular pyramid. The Great Pyramid is one."
- Teach: "Regular pyramid: regular base, equal lateral edges."

**13. `center-q`** · guess
- Screen: a gray "?" on the base; the altitude from P draws gold but stops just above the base.
- Learn: "Where does a regular pyramid's altitude meet its base? Pick one below."
- Teach: "Pick where the altitude lands."
- Do: `W.options` ids `center` "At the center of the base", `corner` "At a corner of the base", `side` "At the middle of one side".
- Check: right `clickSel('[data-opt="center"]')`; wrong `clickSel('[data-opt="side"]')`.
- After: the altitude finishes at O, the base's center; gray radii from O to the five corners flash; `center` framed blue.
  - right: "Yes, at the center O of the base. It can be proved, though we won't do it here: the equal lateral edges keep P centered."
  - corner: "Then one lateral edge would be the altitude, shorter than the rest. With all of them equal, it lands at the center O."
  - side: "Then the lateral edges near that side would be shorter. With all of them equal, the altitude lands at the center O."
  - Teach after: "It meets the base at its center O."

**14. `vol-need`** · pause
- Screen: the Great Pyramid stand-in returns small at the side with a gray note "over 91,000,000 ft³ of rock".
- Learn: "The Great Pyramid holds over 91 million cubic feet of rock. How could anyone know? We need a formula for a pyramid's volume."
- Teach: "Goal: a pyramid's volume."

**15. `prism-idea`** · reveal
- Screen: the prism world: the pyramid P-JKL draws, its base JKL teal and its altitude JP gold; then KM and LN draw parallel and equal to JP; △PMN closes the top.
- Learn: "We know prisms. So build one around pyramid P-JKL: add edges KM and LN parallel and equal to JP, and join P, M and N."
- Teach: "Build a prism with the same base and height."

**16. `cut-q`** · guess
- Screen: the prism's faces fill light gray; the original pyramid fills pink 0.15.
- Learn: "Into how many pyramids can this prism be cut, with the original one of them? Pick one below."
- Teach: "Pick how many pyramids make the prism."
- Do: `W.options` ids `p3` "3", `p2` "2", `p4` "4".
- Check: right `clickSel('[data-opt="p3"]')`; wrong `clickSel('[data-opt="p2"]')`.
- After: the prism comes apart (exploded offsets) into P-JKL (pink 0.15), P-KLM (pink 0.3) and L-PMN (pink 0.45), each labeled; `p3` framed blue.
  - right: "Yes, three: the original P-JKL, then P-KLM, then L-PMN, whose base is the prism's top."
  - p2: "Cut off the original and what's left is not a pyramid: it has two quadrilateral faces. It splits again: three in all."
  - p4: "Three are enough: P-JKL, P-KLM and L-PMN fill the prism exactly, with nothing left over."
  - Teach after: "Three pyramids fill the prism."

**17. `equal`** · reveal
- Screen: the three pieces line up side by side; a gray note "3 equal pyramids" writes under them (id `three-note`).
- Learn: "It can be shown that these three pyramids have equal volumes; we won't prove it here. So each is one third of the prism."
- Teach: "The three have equal volumes."

**18. `third`** · reveal
- Screen: the pieces slide back together; `CH10.eqs` writes "V = Bh" (the prism), then TMT → "V = ⅓Bh" with ⅓ flying from the note.
- Learn: "The prism's volume is Bh, with B the base's area and h the height. The pyramid, one of three equal parts, has V = ⅓Bh."
- Teach: "Pyramid: one third of Bh."

**19. `thm`** · card
- Screen: `CH10.card` "Pyramid Volume Theorem".
- Learn: "This holds for every pyramid. We call it the Pyramid Volume Theorem, though we haven't proved it."
- Teach: "Every pyramid: V = ⅓Bh."

**20. `lean`** · explore
- Screen: the lean world: a square pyramid, a gray cutting plane at half its height with the teal cross section; a white dot at P; `CH10.readout` top: "cross section: 2.25 · V = ⅓Bh = 12".
- Learn: "Drag the white dot at P anywhere at the same height. Watch the cross section at half height, and the volume."
- Teach: "Drag the white dot at the vertex P."
- Do: `CH10.handle` id `P` on `sp.onPlane` (z = 4, disk of radius 2.5); the pyramid, its altitude and the cross section update live; the readout stays.
- Done: P has moved at least 2 from the center. Then `ctx.say`: "Leaning slides each cross section sideways without changing its area. By Cavalieri's Principle, the volume stays ⅓Bh." with teach "Leaning keeps V = ⅓Bh."

**21. `example`** · guess
- Screen: the example world: a regular pyramid on a square ABCD with sides 16, its altitude PO = 15 in gold.
- Learn: "This regular pyramid's base has sides 16 and its altitude PO is 15. What is its volume? Pick one below."
- Teach: "Pick the pyramid's volume."
- Do: `W.options` ids `v1280` "1,280", `v3840` "3,840", `v80` "80".
- Check: right `clickSel('[data-opt="v1280"]')`; wrong `clickSel('[data-opt="v3840"]')`.
- After: the base fills teal "B = 256"; "V = ⅓ · 16² · 15" TMT → "V = 1280"; `v1280` framed blue.
  - right: "Yes. B = 16² = 256, so V = ⅓ · 256 · 15 = 1,280."
  - v3840: "256 · 15 = 3,840 is the box with the same base and height. The pyramid is a third of it: 1,280."
  - v80: "⅓ · 16 · 15 uses a side, not the base's area. B = 16² = 256, so V = ⅓ · 256 · 15 = 1,280."
  - Teach after: "V = ⅓ · 256 · 15 = 1,280."

**22. `slant-q`** · guess
- Screen: E, the midpoint of DC, appears; PE draws white up the middle of a lateral face; OE draws white "8"; △POE outlines with a right-angle mark at O.
- Learn: "For its lateral area we need the height of a lateral face, PE. How long is PE? Pick one below."
- Teach: "Pick the length of PE."
- Do: `W.options` ids `s17` "17", `s23` "23", `s15` "15".
- Check: right `clickSel('[data-opt="s17"]')`; wrong `clickSel('[data-opt="s23"]')`.
- After: "PE² = 15² + 8²" TMT → "PE = 17"; `s17` framed blue.
  - right: "Yes. △POE is right-angled at O, so PE² = 15² + 8² = 289 and PE = 17."
  - s23: "15 + 8 adds the legs. △POE is right-angled at O, so PE² = 15² + 8² = 289 and PE = 17."
  - s15: "15 is PO, which stands straight up. PE slants, so it is longer: PE² = 15² + 8² = 289, PE = 17."
  - Teach after: "PE = 17."

**23. `lateral-area`** · reveal
- Screen: the four lateral faces fill periwinkle in turn; "4 · ½ · 16 · 17" writes, then TMT → "544".
- Learn: "Each lateral face is a triangle with base 16 and height 17, area ½ · 16 · 17 = 136. Four of them: a lateral area of 544."
- Teach: "Lateral area: 4 · 136 = 544."

**24. `your-turn`** · guess · YOUR TURN
- Screen: the stack clears; the your-turn cube draws with edge "6"; its center is joined to the corners; the bottom pyramid fills pink.
- Learn: "Your turn. This cube is made of six identical pyramids, each with a face of the cube as its base. What is one pyramid's volume?"
- Teach: "Pick one pyramid's volume."
- Do: `W.options` ids `v36` "36", `v72` "72", `v216` "216"; `markWrong: true`.
- Check: right `clickSel('[data-opt="v36"]')`; wrong `clickSel('[data-opt="v72"]')`.
- After: `v36` framed blue; ✓ or ✗.
  - right: "Yes. The cube's 216 shared by six pyramids is 36. Or: base 36, height 3, ⅓ · 36 · 3 = 36."
  - v72: "⅓ · 36 · 6 uses the cube's edge as the height. The vertex is at the center, only 3 above the base: ⅓ · 36 · 3 = 36."
  - v216: "216 is the whole cube. Six identical pyramids share it: 216 ÷ 6 = 36."
  - Teach after: "One pyramid: 36."

**25. `your-turn-why`** · reveal
- Screen: the pink pyramid's altitude draws gold from the cube's center down to the bottom face, labeled "3"; "⅓ · 6² · 3" TMT → "36"; beside it "216 ÷ 6 = 36" in gray.
- Learn: "The trap is the height. The six vertices meet at the cube's center, halfway up, so the height is 3, not 6. Both ways give 36."
- Teach: "Height 3, not 6: both ways give 36."

**26. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the Great Pyramid in its box, the saved pick in yellow; the pyramid fills pink; the box's base teal, its height gold; "V = ⅓Bh" writes beside "box: Bh".
  - Learn (pick `third`): "You said one third, and it is. The box holds Bh, and the pyramid, by the Pyramid Volume Theorem, ⅓Bh."
  - Learn (other picks): "It fills one third. The box holds Bh, and the pyramid, by the Pyramid Volume Theorem, holds ⅓Bh."
- Teach: "The pyramid fills one third of the box."

**27. `resolve-space`** · reveal
- Screen: the space between the pyramid and the box fills pale pink; "Bh − ⅓Bh" TMT → "⅔Bh"; `third` framed blue; ✓ by a right pick.
- Learn: "So the space around it, between the pyramid's walls and the box, holds ⅔Bh: twice as much rock as the pyramid itself."
- Teach: "The space around it: twice the pyramid."

**28. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered: "A pyramid: every point of a polygon region joined to one point off its plane." / "Lateral faces are triangles; a regular pyramid's altitude meets its base's center." / "Pyramid Volume Theorem: V = ⅓Bh, one third of the prism with its base and height."
- Learn: "Keep these: what a pyramid is, its parts, and that it holds one third of the prism with the same base and height."
- Teach: "Takeaway: pyramids, V = ⅓Bh."

**29. `teaser`** · scene · TEASER
- Screen: the list fades; a square pyramid's base gains sides (8, 16, 48) and rounds into a cone.
- Learn: "Next: in a painting by René Magritte, a tower's pointed roof looks almost the same as a street running off to the horizon."
- Teach: "Next: cylinders and cones."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `box-q` | guess (held) | `W.options` | `clickSel('[data-opt="third"]')` | `clickSel('[data-opt="half"]')` |
| `faces-q` | guess | `W.options` | `clickSel('[data-opt="tri"]')` | `clickSel('[data-opt="para"]')` |
| `edges-q` | guess | `W.options` | `clickSel('[data-opt="e10"]')` | `clickSel('[data-opt="e15"]')` |
| `center-q` | guess | `W.options` | `clickSel('[data-opt="center"]')` | `clickSel('[data-opt="side"]')` |
| `cut-q` | guess | `W.options` | `clickSel('[data-opt="p3"]')` | `clickSel('[data-opt="p2"]')` |
| `lean` | explore | `CH10.handle` (`sp.onPlane`) | `dragSel('[data-handle="P"]', '[data-spot="far"]')` | — |
| `example` | guess | `W.options` | `clickSel('[data-opt="v1280"]')` | `clickSel('[data-opt="v3840"]')` |
| `slant-q` | guess | `W.options` | `clickSel('[data-opt="s17"]')` | `clickSel('[data-opt="s23"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="v36"]')` | `clickSel('[data-opt="v72"]')` |

**Teacher's guide.**
- Big idea and time: a pyramid gathers a polygon region to one point, and it holds exactly one third of the prism with the same base and height; about 25 minutes.
- Concepts and how they are covered: the pyramid as a region joined to a point (`shapes`…`pyr-def`); base, lateral faces, lateral edges, vertex (`parts`…`edges-q`); altitude, even outside the base (`alt-def`, `oblique-alt`); regular pyramid and its altitude to the center (`regular`, `center-q`); the prism cut into three pyramids and the Pyramid Volume Theorem (`vol-need`…`thm`); leaning keeps the volume (`lean`); volume and lateral area of a regular pyramid (`example`…`lateral-area`); the height of a pyramid inside a cube (`your-turn`, `your-turn-why`); a pyramid in its box (`resolve`, `resolve-space`).
- Examples: the Great Pyramid (over 91,000,000 cubic feet); the triangular, square and pentagonal pyramids; the leaning pyramid with its altitude outside the base; the regular pentagonal pyramid; the prism JKL-PMN (B = 3.84, h = 3; each piece 3.84); the square pyramid with B = 9 and h = 4 (V = 12); the regular pyramid with base 16 and altitude 15 (V = 1,280; PE = 17; lateral area 544); the cube of edge 6 made of six pyramids (36 each).
- Where students go wrong: forgetting the ⅓ (`example`); measuring a leaning pyramid's height along a lateral edge; using a face's slant height PE as the altitude, or the reverse; taking the cube's edge as the height of the six pyramids (`your-turn`); counting a pyramid's edges as if it had a top base.
- Background: the Great Pyramid of Khufu (about 2560 BC) was about 481 feet tall on a base about 756 feet square; it has some 2.3 million blocks, and its volume is about 91 million cubic feet. An Egyptian papyrus of about 1850 BC (the Moscow Papyrus) already computes the volume of a frustum of a square pyramid. Eudoxus proved V = ⅓Bh in the fourth century BC by a limiting argument; in 1900 Max Dehn showed that no proof by cutting into finitely many pieces and rearranging can work for every pyramid, which is why the source says the three pieces' equality "can be shown" and does not show it. In October 1980 a high school student, Daniel Lowen, showed that the expected answer to a national test question was wrong: gluing a regular triangular pyramid onto a triangular face of a square pyramid with equal edges leaves 5 exposed faces, not 7, because two pairs of faces lie in the same planes. Follow-ups with answers: two pyramids whose bases lie in one plane and whose cross sections at every height have equal areas have equal volumes (Cavalieri's Principle) but need not have equal surface areas. The frustum: a triangular pyramid with altitude GC along a lateral edge, GF = 6, FC = 4 and base area 30 has volume ⅓ · 30 · 10 = 100; the small pyramid cut off at F has base area 30 · (6/10)² = 10.8 and volume ⅓ · 10.8 · 6 = 21.6; the frustum holds 100 − 21.6 = 78.4.

---

### 3.6 `15-6-cylinders-and-cones` — "Cylinders and Cones"

**From the source (our words).**
- Opening scene (brief:46–51): part of René Magritte's painting Euclidean Walks plays visual tricks; a tower's roof and a street running to the horizon look almost identical, yet the roof is a cone, a solid, while the street is a flat figure bounded by parallel lines.
- A cone is like a pyramid with a base bounded by a circle and one curved lateral surface instead of flat triangles (brief:53–56). A circular region is a circle with its interior; the cone's definition is the pyramid's with "circular" for "polygonal" (brief:57–67).
- Base, vertex and altitude as for pyramids; the axis joins the vertex to the base's center; right or oblique by the axis (brief:70–74).
- Cylinders are to prisms what cones are to pyramids; the cylinder's definition is the prism's with "circular" (brief:75–87); two flat bases and a curved lateral surface; the axis joins the bases' centers; right or oblique (brief:89–93).
- A cylinder is closely approximated by a prism and a cone by a pyramid, so their volume formulas carry over, stated without proof: V = πr²h for a cylinder and V = ⅓πr²h for a cone (brief:94–111).
- Problems used: the parts of a cone and what must be true of a right cone (brief:117–128, our `right-q`); solids A and B cut by planes parallel to plane C in cross sections of equal area, A a cylinder with altitude 7 and radius 3 (brief:129–133, our `oblique-q`, figure rebuilt, D28); what happens to a cone's volume when its altitude, its radius or both are doubled (brief:146–157, our `double-q` and `double`); the flattened lateral surface of a right cylinder, its lateral area and total area in terms of r and h (brief:161–183, our `unroll-q`…`total-area`); the hourglass of two identical cones in a right cylinder 6 inches tall with radius 2 inches, and the space between (brief:172–192), the your turn.
- Not used: the painting (stand-in, D2); the volume problems whose figures are lost (D28); the box of six cylinders (brief:185–186; its figure is lost; guide follow-up); the frustum of a cone (brief:195–198, cut off; guide follow-up).

**Arc.** Hook: `magritte`, the tower's roof and the street, and the held guess `street-q` (do the street's edges really meet at the horizon?), resolved in `resolve` and `resolve-roof`. Confession: none (D7; the source states both volume theorems without proof and the lesson says so). Your turn: `your-turn`, the space between the hourglass's cones and its cylinder (tempting 8π, which gives each cone the cylinder's full height), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, the ball of string.

**Colors and tint.** Edges, outlines, points, P, O and the axis white; planes gray 0.1; hidden parts gray dashed. Lavender: a radius and r. Gold: the altitude and h. Teal: a base, B and cross sections. Pink: volume. Periwinkle: the lateral surface and lateral area. The stand-in drawing is white and gray.
`tint: [['r', LAV], ['h', GOLD], ['V', PINK], ['B', TEAL], ['base', TEAL, 'text'], ['altitude', GOLD, 'text'], ['lateral surface', PERI, 'text'], ['lateral area', PERI, 'text']]`.

**World.** Default view `{ yaw: -30, pitch: 20 }`. Round solids are drawn by `CH15.space` as smooth outlines: the base circles as ellipses (back halves gray dashed) and the two outline segments where the curved surface turns away from view.
- Stand-in (lesson-local 2D line art), wide `[-7, -4, 8, 4.5]`: the tower, a rectangle (−5.2, −3)–(−3.6, 1) with a gray arc at its foot; its roof, the triangle (−5.6, 1), (−3.2, 1), (−4.4, 3.6); the horizon, a gray line y = 2.2 from x = −1 to 7.5; the street, the triangle (1, −3), (5.8, −3), (3.4, 2.2), the same shape as the roof at twice the size. Narrow `[-4.5, -8, 4.5, 8]`: the tower moved up by 4.5 and right by 4.4, the street moved down by 2 and left by 3.4. A gray line: "A drawing standing in for René Magritte's painting Euclidean Walks".
- Cone (`circle-region` … `oblique-cone`): scale 0.6; plane A patch [−3.5, 3.5]×[−3, 3]; R the circular region of radius 2 about O (the origin); P = (0, 0, 4) (right); the oblique cone's vertex (2.2, 0, 4).
- Cylinder (`cyl-recipe` … `cyl-parts`): r = 2, bases at z = 0 and z = 4.5; the oblique cylinder's top center (2, 0, 4.5).
- Many sides (`sides-q`, `many-sides`, `cyl-thm`): r = 2, h = 5; inside it the regular prism on `ngon(n, 2)`; `CH15.stepper` id `n`, values 4, 6, 8, 12, 24, 48, start 6. The prism's base area (n/2)·r²·sin(360°/n): 8, 10.39, 11.31, 12, 12.42, 12.53; πr² = 12.57; Bh: 40, 51.96, 56.57, 60, 62.12, 62.65; πr²h = 62.83.
- Cavalieri pair (`oblique-q`): scale 0.3; an upright cylinder with r = 3, h = 7 at x = −4.5, and beside it at x = 3 a leaning cylinder with r = 3 and h = 7, drawn as a stack of 28 thin disks whose top is shifted by (3, 0, 7); both stand on one gray plane.
- Cone with many sides (`cone-sides`): r = 2, h = 5; the regular pyramid on `ngon(n, 2)` inside; the same stepper; ⅓Bh: 13.33, 17.32, 18.86, 20, 20.71, 20.88; ⅓πr²h = 20.94.
- Doubling (`double-q`, `double`): a right cone, r = 1.5, h = 3 to start (V = 2.25π ≈ 7.07). Handle `r` at the base's rim point (r, 0, 0) on a track along the x-axis, r∈[1, 3.2], snapping to 1.5 and 3 within 0.08; handle `h` at the vertex on a track along the z-axis, h∈[2, 6.5], snapping to 3 and 6. Spots `r3`, `r15`, `h6`, `h3`.
- Unroll (`unroll-q` … `total-area`), lesson-local in `figures.js` (D29): a right cylinder with r = 1.5, h = 4, scale 0.5; a gray cut line down its front; its lateral surface opens into the flat rectangle 2π · 1.5 ≈ 9.42 wide and 4 tall, beside the two base disks.
- Hourglass (`your-turn`, `your-turn-why`): scale 0.45; a right cylinder with r = 2, h = 6; two cones, one on each base, their vertices meeting at the center (0, 0, 3); `sp.carve` draws the space between the cones and the cylinder.
- Resolve (`resolve`, `resolve-roof`): the stand-in; the street then as a long strip seen from straight above, the rectangle (1, −3)–(5.8, 9) cut by the frame; the roof as a `CH15.space` cone with r = 1.2, h = 2.6.

**Habits.**
- (a) The volumes: need `vol-need` (our formulas need polygon bases), idea `sides-q` (prisms and pyramids with more and more sides), do `many-sides`, `cyl-thm`, `cone-sides`, `cone-thm`.
- (b) Tint list above; the most in one caption is 3 (`cyl-thm`: B, r, h; `cone-thm`: V, r, h).
- (c) Steps, each its own beat, 1.2 s: `cyl-thm`: "V = Bh" → "V = πr²h" (B becomes πr², flying from the readout's "πr²", `extra: ['readout-pir2']`). `oblique-q` after: "V = π · 3² · 7" → "V = 63π". `cone-thm`: "V = ⅓Bh" → "V = ⅓πr²h" (the same flight). `lat-area`: "lateral area = 2πr · h" → "lateral area = 2πrh" (2πr flies from the flat rectangle's long side, h from its short side, when the line first writes). `total-area`: "2πrh + 2 · πr²" → "2πrh + 2πr²". `your-turn-why`: "24π − 2 · 4π" → "16π".
- (d) Live: `many-sides` (stepper: the prism's sides double toward a cylinder; B and Bh climb toward πr² and πr²h); `double` (two handles change r and h; the readout shows V and how many times the start it is). Morphs: the sweeps in `cone-recipe` and `cyl-recipe`; `cone-sides` (the same stepper, run by the beat: n 6 → 48); the unrolling in `unroll-q`.

**Beats.**

**2. `magritte`** · scene · HOOK
- Screen: the stand-in draws on: the tower and its pointed roof, then the horizon and the street; the roof's triangle and the street's triangle flash together; the stand-in line under it.
- Learn: "In a painting by René Magritte, a tower's pointed roof and a street running off to the horizon look almost exactly alike."
- Teach: "A tower and a street, after a painting."

**3. `street-q`** · guess (held)
- Screen: the street's two edges flash, meeting at the horizon; the roof's two sides flash, meeting at its tip.
- Learn: "The street's edges seem to meet at the horizon, as the roof's sides meet at its tip. Do they really meet? Pick one. We will return to it."
- Teach: "Pick: do the street's edges really meet?"
- Do: `W.options` ids `never` "No, they never meet", `far` "Yes, far away at the horizon", `roof` "Yes, just like the roof's sides". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="never"]')`; wrong `clickSel('[data-opt="far"]')`.
- After (any pick): "Your guess is saved. First, the roof: it is a new solid."
  - Teach after: "Guess saved; we return to it at the end."

**4. `circle-region`** · reveal
- Screen: the stand-in fades; plane A draws; a circle of radius 2 about O draws white, then its inside fills teal.
- Learn: "A circle together with its inside is a circular region. It plays the part a polygon region played for pyramids and prisms."
- Teach: "A circular region: a circle and its inside."

**5. `cone-recipe`** · reveal
- Screen: P appears above the plane; segments from P to points of the region draw a few at a time, then fill in (`cone.sweep()`): a cone.
- Learn: "Make a pyramid, but with a circular region R: join a point P off the plane to every point of R."
- Teach: "Join P to every point of a circular region."

**6. `cone-def`** · card
- Screen: `CH10.card` "Cone (definition)"; the cone beside it.
- Learn: "All those segments make up a cone. It is a pyramid with a round base."
- Teach: "Cone: a pyramid with a circular base."

**7. `cone-parts`** · reveal
- Screen: the base fills teal ("base"), P is labeled "vertex", the curved surface fills periwinkle ("lateral surface"), the altitude draws gold from P to the base's plane, and the segment PO draws white ("axis").
- Learn: "Base, vertex and altitude mean what they did for pyramids. The curved part is the lateral surface; PO, to the base's center, is the axis."
- Teach: "Base, vertex, lateral surface, altitude, axis."

**8. `right-q`** · guess
- Screen: the altitude and the axis lie on top of each other; a gray "?" by them.
- Learn: "A cone is right when its axis is perpendicular to its base. In a right cone, what is true of the axis and the altitude? Pick one."
- Teach: "Pick what's true in a right cone."
- Do: `W.options` ids `same` "They are the same segment", `longer` "The axis is longer", `radius` "The axis equals the radius".
- Check: right `clickSel('[data-opt="same"]')`; wrong `clickSel('[data-opt="longer"]')`.
- After: the axis and altitude flash as one segment with a right-angle mark at O; `same` framed blue.
  - right: "Yes. The axis runs from P to O perpendicular to the base, which is just what the altitude does: they coincide."
  - longer: "Only when the cone leans. In a right cone the axis is perpendicular to the base, so it is the altitude itself."
  - radius: "The axis's length is the cone's height, which needn't match the radius. In a right cone the axis is the altitude."
  - Teach after: "Right cone: the axis is the altitude."

**9. `oblique-cone`** · reveal
- Screen: P slides to (2.2, 0, 4); the cone leans; the axis PO leans white while the altitude drops gold to the plane beside it.
- Learn: "When the axis leans, the cone is oblique. Its axis and its altitude are then different segments."
- Teach: "Oblique cone: the axis leans."

**10. `cyl-recipe`** · reveal
- Screen: the cone fades; a second plane B draws above plane A; a line ℓ crosses both beside R; the region R slides along ℓ to plane B, sweeping out a solid.
- Learn: "Now make a prism the same way: slide the circular region R along a line ℓ that crosses both planes but misses R."
- Teach: "Slide a circular region along ℓ."

**11. `cyl-def`** · card
- Screen: `CH10.card` "Cylinder (definition)"; the swept solid beside it, upright.
- Learn: "The solid swept out is a cylinder: a prism with round bases. Cones are to pyramids what cylinders are to prisms."
- Teach: "Cylinder: a prism with circular bases."

**12. `cyl-parts`** · reveal
- Screen: its two bases fill teal, its curved surface periwinkle; the axis joins the bases' centers; then it leans to its oblique form and back.
- Learn: "It has two flat bases and a curved lateral surface. Its axis joins the bases' centers, and again it can be right or oblique."
- Teach: "Two bases, a lateral surface, an axis."

**13. `vol-need`** · pause
- Screen: the cylinder stands upright (many-sides world, r = 2, h = 5); a gray "V = ?" beside it.
- Learn: "How much does a cylinder hold? Our volume formulas, V = Bh and V = ⅓Bh, were for solids with polygon bases."
- Teach: "Goal: a cylinder's volume."

**14. `sides-q`** · guess
- Screen: a regular hexagonal prism draws white inside the cylinder, its corners touching the round edges.
- Learn: "Fit a prism with a regular polygon base inside the cylinder. As its base gets more and more sides, what happens? Pick one below."
- Teach: "Pick what happens as the sides increase."
- Do: `W.options` ids `fills` "It fills the cylinder more and more", `same` "It fills the same share", `over` "It grows past the cylinder".
- Check: right `clickSel('[data-opt="fills"]')`; wrong `clickSel('[data-opt="over"]')`.
- After: the gaps between the prism and the cylinder flash pale pink; `fills` framed blue.
  - right: "Yes. More sides leave smaller gaps. The prism closes in on the cylinder, just as polygons closed in on a circle."
  - same: "More sides leave smaller gaps, so the share grows. The prism closes in on the cylinder."
  - over: "Its corners stay on the cylinder's edges, so it stays inside. More sides just leave smaller gaps."
  - Teach after: "The prisms close in on the cylinder."

**15. `many-sides`** · explore
- Screen: `CH15.stepper` id `n` under the figure (◀ ▶ and the value "n = 6"); `CH10.readout` top: "B = 10.39 · πr² = 12.57" and "Bh = 51.96 · πr²h = 62.83"; the equations stay hidden.
- Learn: "Tap the arrows below the picture to give the prism more sides. Watch its base and its volume."
- Teach: "Tap the right arrow below the picture."
- Do: `CH15.stepper` id `n`, values 4, 6, 8, 12, 24, 48; each step morphs the prism (`setSides`, 0.6 s) and updates the readout.
- Done: n = 48 reached. Then `ctx.say`: "The prism's base closes in on πr², the circle's area, so its volume Bh closes in on πr²h." with teach "B → πr², so Bh → πr²h."

**16. `cyl-thm`** · card
- Screen: the stepper leaves; `CH10.eqs` writes "V = Bh", then TMT → "V = πr²h", πr² flying from the readout; `CH10.card` "Cylinder Volume Theorem".
- Learn: "So for a cylinder, B is πr²: V = πr²h. We state this without proof as the Cylinder Volume Theorem."
- Teach: "Cylinder: V = πr²h."

**17. `oblique-q`** · guess
- Screen: the Cavalieri pair: the upright cylinder (r = 3, h = 7) and the leaning stack of disks on one plane; a gray plane cuts both at mid-height in two teal circles of equal area.
- Learn: "Every plane parallel to the floor cuts these two solids in cross sections of equal area. The leaning one's volume? Pick one."
- Teach: "Pick the leaning solid's volume."
- Do: `W.options` ids `v63` "63π", `v21` "21π", `cant` "Can't tell: it leans".
- Check: right `clickSel('[data-opt="v63"]')`; wrong `clickSel('[data-opt="cant"]')`.
- After: "V = π · 3² · 7" TMT → "V = 63π"; the leaning stack's disks flash in pairs with the upright one's slices; `v63` framed blue.
  - right: "Yes. By Cavalieri's Principle the two have equal volumes, and the upright one holds π · 3² · 7 = 63π."
  - v21: "21π is a cone's third. These cross sections match a cylinder's at every height, so by Cavalieri's Principle, 63π."
  - cant: "Leaning doesn't matter: equal cross sections at every height mean equal volumes, by Cavalieri's Principle. 63π."
  - Teach after: "Equal slices: 63π for both."

**18. `cone-sides`** · reveal
- Screen: the pair fades; a cone with r = 2, h = 5 draws, a regular hexagonal pyramid inside it; the stepper runs by itself 6 → 12 → 24 → 48; the readout shows "⅓Bh = 17.32 · ⅓πr²h = 20.94", then 20.88.
- Learn: "The same works for cones. Pyramids with more and more sides close in on the cone, so ⅓Bh closes in on ⅓πr²h."
- Teach: "Pyramids close in on the cone."

**19. `cone-thm`** · card
- Screen: TMT: "V = ⅓Bh" → "V = ⅓πr²h"; `CH10.card` "Cone Volume Theorem".
- Learn: "So a cone holds V = ⅓πr²h, a third of the cylinder with its base and height: the Cone Volume Theorem, also stated without proof."
- Teach: "Cone: V = ⅓πr²h."

**20. `double-q`** · guess
- Screen: the doubling world: a right cone, r = 1.5 and h = 3, labeled.
- Learn: "Double the radius of a cone's base and keep its height. What happens to its volume? Pick one below."
- Teach: "Pick what doubling the radius does."
- Do: `W.options` ids `x4` "It becomes 4 times as big", `x2` "It doubles", `x8` "It becomes 8 times as big".
- Check: right `clickSel('[data-opt="x4"]')`; wrong `clickSel('[data-opt="x2"]')`.
- After: the base widens to r = 3; the readout shows "× the start: 4"; `x4` framed blue.
  - right: "Yes. The radius is squared in ⅓πr²h, so twice the radius gives 2² = 4 times the volume."
  - x2: "Doubling the height would do that. The radius is squared in ⅓πr²h, so twice the radius gives 2² = 4 times."
  - x8: "That needs the height doubled too. Here only r doubles, and r is squared: 2² = 4 times."
  - Teach after: "Twice the radius: 4 times the volume."

**21. `double`** · explore
- Screen: the cone returns to r = 1.5; white dots at the base's rim and at the vertex; `CH10.readout` top: "V = ⅓πr²h = 2.25π" and "× the start: 1".
- Learn: "Drag the white dot on the rim to change r and the one at the top to change h. Find what doubling the height does, and both."
- Teach: "Drag the white dots at the rim and the top."
- Do: `CH10.handle` ids `r` and `h` on `sp.track`s (section World); the cone and the readout update live.
- Done: the readout has shown at least two of ×2, ×4 and ×8. Then `ctx.say`: "Twice the height: 2 times. Twice the radius: 4 times. Both: 2 · 4 = 8 times the volume." with teach "h: ×2; r: ×4; both: ×8."

**22. `unroll-q`** · guess
- Screen: the unroll world: a right cylinder, its lateral surface periwinkle, a gray cut line down its front.
- Learn: "Cut the cylinder's lateral surface along the gray line and flatten it out. What shape is it? Pick one below."
- Teach: "Pick the flattened shape."
- Do: `W.options` ids `rect` "A rectangle", `circle` "A circle", `para` "A slanted parallelogram".
- Check: right `clickSel('[data-opt="rect"]')`; wrong `clickSel('[data-opt="circle"]')`.
- After: the surface opens and flattens into a rectangle beside the two base disks; its long side labeled "2πr" (the base's circumference) and its short side "h"; `rect` framed blue.
  - right: "Yes. Its height is h all the way around, and its length is the way around the base: the circumference 2πr."
  - circle: "The circles are the bases. The curved surface opens into a rectangle: h tall, and as long as the circumference 2πr."
  - para: "A right cylinder's cut runs straight up, perpendicular to the bases, so its corners are right angles: a rectangle."
  - Teach after: "A rectangle, 2πr by h."

**23. `lat-area`** · reveal
- Screen: "lateral area = 2πr · h" writes (2πr and h flying from the rectangle's labels), then TMT → "2πrh".
- Learn: "The area of the curved surface is a cylinder's lateral area, as for prisms. The rectangle's area is 2πr · h = 2πrh."
- Teach: "Lateral area: 2πrh."

**24. `total-area`** · reveal
- Screen: the two base disks fill teal; "2πrh + 2 · πr²" writes, then TMT → "2πrh + 2πr²".
- Learn: "Add the two round bases, each πr², for the total area: 2πrh + 2πr²."
- Teach: "Total area: 2πrh + 2πr²."

**25. `your-turn`** · guess · YOUR TURN
- Screen: the stack clears; the hourglass: a right cylinder 6 inches tall with radius 2 inches and two identical cones inside, their vertices meeting at the center; the cones pink, the space between pale pink.
- Learn: "Your turn. An hourglass is two identical cones in a right cylinder 6 inches tall, radius 2. What volume does the space between hold?"
- Teach: "Pick the volume of the space between."
- Do: `W.options` ids `v16` "16π cubic inches", `v8` "8π cubic inches", `v20` "20π cubic inches"; `markWrong: true`.
- Check: right `clickSel('[data-opt="v16"]')`; wrong `clickSel('[data-opt="v8"]')`.
- After: `v16` framed blue; ✓ or ✗.
  - right: "Yes. The cylinder holds π · 2² · 6 = 24π. Each cone is 3 tall: ⅓π · 2² · 3 = 4π. 24π − 8π = 16π."
  - v8: "Each cone is only 3 tall, half the cylinder, so each holds 4π, not 8π. 24π − 2 · 4π = 16π."
  - v20: "That takes away just one cone. There are two, each 4π: 24π − 8π = 16π."
  - Teach after: "24π − 8π = 16π."

**26. `your-turn-why`** · reveal
- Screen: one cone's altitude draws gold from its vertex to its base, labeled "3"; the cylinder's height "6" flashes beside it; "24π − 2 · 4π" TMT → "16π".
- Learn: "The trap is the cones' height: they meet in the middle, so each is 3 tall, not 6. Each holds 4π; the space between holds 16π."
- Teach: "Each cone is 3 tall, not 6."

**27. `resolve`** · reveal · HOOK RESOLVED
- Screen: the stand-in returns with the saved pick in yellow; the street's triangle morphs into a long strip seen from straight above, gray arrows marking the same width at three places; `never` framed blue; ✓ by a right pick.
  - Learn (pick `never`): "You said never, and that's right. Seen from above, the street is a flat strip between parallel lines, the same width all along."
  - Learn (other picks): "They never meet. Seen from above, the street is a flat strip between parallel lines, the same width all along."
- Teach: "The street's edges are parallel."

**28. `resolve-roof`** · reveal
- Screen: the street strip morphs back into the painting's triangle; the tower's roof becomes a `CH15.space` cone and turns a little (`sp.turnTo`), its segments from the rim running to the vertex.
- Learn: "They only look like they meet, as far things look small. The roof is truly a cone: every segment from its rim runs to one vertex."
- Teach: "The roof is a cone; the street is flat."

**29. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered: "A cone is a pyramid with a circular base; a cylinder is a prism with circular bases." / "Cylinder: V = πr²h; cone: V = ⅓πr²h, one third of the cylinder." / "A cylinder's lateral area: 2πrh; total area: 2πrh + 2πr²."
- Learn: "Keep these: cones and cylinders as round pyramids and prisms, their volumes, and the cylinder's areas."
- Teach: "Takeaway: πr²h and ⅓πr²h."

**30. `teaser`** · scene · TEASER
- Screen: the list fades; a ball draws (a circle with a gray equator), labeled "3 ft" across; a gray line: "Standing in for a photograph of Luke Roberts and his ball of string".
- Learn: "Next: at 81, a man began collecting string and wound it into a ball 3 feet across. How heavy would such a ball be?"
- Teach: "Next: spheres."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `street-q` | guess (held) | `W.options` | `clickSel('[data-opt="never"]')` | `clickSel('[data-opt="far"]')` |
| `right-q` | guess | `W.options` | `clickSel('[data-opt="same"]')` | `clickSel('[data-opt="longer"]')` |
| `sides-q` | guess | `W.options` | `clickSel('[data-opt="fills"]')` | `clickSel('[data-opt="over"]')` |
| `many-sides` | explore | `CH15.stepper` | `clickSel('[data-step="1"]')` four times (6 → 48) | — |
| `oblique-q` | guess | `W.options` | `clickSel('[data-opt="v63"]')` | `clickSel('[data-opt="cant"]')` |
| `double-q` | guess | `W.options` | `clickSel('[data-opt="x4"]')` | `clickSel('[data-opt="x2"]')` |
| `double` | explore | `CH10.handle` ×2 | `dragSel('[data-handle="r"]', '[data-spot="r3"]')`, then `dragSel('[data-handle="h"]', '[data-spot="h6"]')` | — |
| `unroll-q` | guess | `W.options` | `clickSel('[data-opt="rect"]')` | `clickSel('[data-opt="circle"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="v16"]')` | `clickSel('[data-opt="v8"]')` |

**Teacher's guide.**
- Big idea and time: cones and cylinders are pyramids and prisms with circular bases, and their volumes, ⅓πr²h and πr²h, come from polygon-based solids with more and more sides; about 30 minutes.
- Concepts and how they are covered: circular region (`circle-region`); cone and its parts, right and oblique (`cone-recipe`…`oblique-cone`); cylinder and its parts (`cyl-recipe`…`cyl-parts`); volumes by approximation (`vol-need`…`cone-thm`); Cavalieri's Principle for a leaning cylinder (`oblique-q`); how volume responds to doubling r or h (`double-q`, `double`); lateral and total area of a right cylinder (`unroll-q`…`total-area`); the hourglass (`your-turn`, `your-turn-why`); parallel lines that only seem to meet (`resolve`, `resolve-roof`).
- Examples: the tower's roof and the street; the cone with r = 2 and h = 4, right and leaning; the cylinder with r = 2 and h = 5 (πr²h ≈ 62.83) and its prisms with 4 to 48 sides; the cylinder with r = 3 and h = 7 and the leaning stack (63π); the cone with r = 1.5 and h = 3 (2.25π) doubled; the cylinder with r = 1.5 and h = 4 unrolled; the hourglass (24π, 4π each, 16π between).
- Where students go wrong: forgetting the ⅓ for cones; doubling the volume when the radius doubles (`double-q`); using the whole cylinder's height for each hourglass cone (`your-turn`); confusing a leaning cone's axis with its altitude; leaving the bases out of the total area, or counting one.
- Background: René Magritte painted Euclidean Walks (Les Promenades d'Euclide) in 1955; it hangs in the Minneapolis Institute of Art. Archimedes credits Democritus with finding that a cone is one third of the cylinder with the same base and height, and Eudoxus with proving it; it appears in Euclid's Elements, Book XII. Parallel lines that recede from the eye seem to meet at a vanishing point on the horizon, the basis of perspective drawing. Follow-ups with answers: a box holding six right cylinders of radius r and height h in two rows of three is 6r by 4r by h, so the cylinders fill 6πr²h ÷ 24r²h = π/4, about 79% of it. A frustum of a cone is the part between its base and a plane parallel to the base; its volume is the whole cone's minus the small cone cut off at the top.

---

### 3.7 `15-7-spheres` — "Spheres"

**From the source (our words).**
- Opening scene (brief:6–10): at 81, Luke Roberts began collecting string; a photograph shows him beside the result, a ball of string 3 feet in diameter. How heavy would it be? We need the volume of a sphere.
- Definition (brief:12–19): a sphere is the set of all points in space at a given distance (the radius) from a given point (the center); its volume means the volume of the sphere with its inside, and depends only on its radius, as a circle's area does.
- The volume by Cavalieri's Principle (brief:20–82): a plane at distance d from the center cuts the sphere in a circle of radius x; by the Pythagorean Theorem x² = r² − d², so the cross section's area is π(r² − d²) = πr² − πd², the area between two circles with radii r and d. A right cylinder of radius r and height 2r, resting on the same plane as the sphere, with two identical cones carved out that meet at its center, has the same cross sections, so the same volume: πr²(2r) − 2 · ⅓πr²(r) = 2πr³ − ⅔πr³ = ⁴⁄₃πr³.
- The surface area by an intuitive argument (brief:85–116): divide the surface into many tiny "polygons" and join their corners to the center, making "pyramids" whose altitudes all equal r; each holds ⅓Br; their volumes add up to the sphere's (the end of this passage is lost, D33). Polygons and pyramids like these cannot really exist, so the argument is not a proof; calculus gives the same result without approximations. Theorem: the surface area is 4πr².
- Problems used: the sphere of radius 5, its surface area 100π and volume ⁵⁰⁰⁄₃π (brief:127–141, our `r5-q`); a right cone whose base radius equals the sphere's radius and whose height equals the sphere's (brief:159–171), the your turn; the carved cylinder's volumes (brief:173–182, `carved-vol`); the ball of string, 3 feet across, at 0.03 pound per cubic inch (brief:199–209), the hook's numbers.
- Not used: the photograph (stand-in, D2); spheres with radii x and 2x and the doubling questions (brief:150, 131–135; the same idea was explored with cones, and it returns next lesson; guide follow-up); the hemisphere (brief:144–152), the plane cutting sphere O (brief:155–172), the earth (brief:183–194), the sphere in a cube (brief:183–209) and the old puzzle about a ball of wire (brief:213–222): guide follow-ups with answers.

**Arc.** Hook: `ball`, the ball of string 3 feet across, and the held guess `weight-q` (about how heavy is it?), resolved in `resolve` and `resolve-weight`. Confession: `confess` (D34): the "polygons" and "pyramids" used for the surface area do not exist, so the argument is not a proof. Your turn: `your-turn`, a cone with the sphere's radius and height compared with the sphere (tempting "one third", the cone's share of the cylinder), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, Gulliver among the Lilliputians.

**Colors and tint.** Outlines, points and O white; planes gray 0.1; back halves of round outlines gray dashed. Lavender: the radius r. Gold: the distance d from the center to a slice (the slice's height above the center). Teal: cross sections and their radius x. Pink: volume (the carved solid, the cones, the tiny pyramids). Periwinkle: the surface and its area α, and the tiny "polygons" B₁, B₂, … on it.
`tint: [['r', LAV], ['d', GOLD], ['x', TEAL], ['V', PINK], ['\\alpha', PERI], ['cross section', TEAL, 'text'], ['surface area', PERI, 'text']]`. `tiny` … `solve` add `ctx.tint([['B', PERI]])`.

**World.** Default view `{ yaw: -30, pitch: 20 }`. A sphere is drawn as its outline circle and an equator ellipse (front half white, back half gray dashed); a slice as an ellipse in its plane.
- Ball (`ball`, `weight-q`, `resolve`, `resolve-weight`): scale 1.3; a sphere of radius 1.5 (feet), "3 ft" across a diameter; no person, no string texture. A gray line: "Standing in for a photograph of Luke Roberts and his ball of string".
- Sphere (`sphere-pts` … `ring`): scale 0.8; O the origin, r = 2. `sphere-pts`: 60 white points at distance 2 from O (a Fibonacci spread), then the outline. Slice: the plane z = d, d = 1.2, so x = 1.6; the right triangle from O up to the slice's center (d, gold), across to the rim (x, teal) and back to O (r, lavender). Ring: beside the sphere, seen from above, circles of radii r = 2 and d = 1.2 about one center, the ring between them teal (area π(4 − 1.44) ≈ 8.04).
- Twin (`twin-q` … `four-thirds`): scale 0.6; the sphere with center (−3, 0, 2), r = 2, resting on the gray plane z = 0; the carved cylinder with axis x = 3, y = 0, radius 2, from z = 0 to 4; its two cones with bases at z = 0 and z = 4 and vertices at (3, 0, 2); `sp.carve` draws it (pink 0.25). The cutting plane z = c, c∈[0.1, 3.9], d = c − 2, start c = 3; the sphere's cross section has radius √(4 − d²), the carved solid's is the ring between radii 2 and |d|; both have area π(4 − d²). Handle `cut` at the plane's right edge on a vertical track; spots `low` (c = 0.6), `mid` (c = 2) and `high` (c = 3.4).
- Tiny pyramids (`tiny` … `solve`): scale 0.8; the sphere r = 2 with a gray mesh of 12 meridians and 5 parallels; the cell centered near (yaw 0°, 20° up) fills periwinkle and its "pyramid" to O fills pink 0.25 with white edges; the radius to the cell lavender "r"; then eight more cells and their pyramids fill in turn.
- Radius 5 (`r5-q`): scale 0.4; a sphere of radius 5 with its radius labeled.
- Your turn (`your-turn`, `your-turn-why`): scale 0.6; the sphere r = 1.5 resting on the gray plane at x = −2.2; beside it at x = 2.2 a right cone with base radius 1.5 and height 3; after the pick, a gray cylinder of radius 1.5 and height 3 outlines around each.

**Habits.**
- (a) The volume: need `vol-need`, idea `twin-q` (find a solid with the same cross sections), do `twin`, `cav-apply`, `carved-vol`. The surface area: need `surface-need`, idea `tiny` and `tiny-q` (cut it into pyramids with vertex O), do `sum`, `solve`.
- (b) Tint list above; the most in one caption is 3 (`x-q` after: x, r, d; `slice-area`: x, r, d).
- (c) Steps, each its own beat, 1.2 s: `x-q` after: "x² + d² = r²" → "x² = r² − d²" (d² crosses the equals sign). `slice-area`: "cross section = πx²" → "cross section = π(r² − d²)" (r² − d² flies from the line above, `extra: ['x-line']`). `ring`: → "πr² − πd²". `carved-vol`: "V = πr² · 2r − 2 · ⅓πr² · r" → "V = 2πr³ − ⅔πr³". `four-thirds`: → "V = ⁴⁄₃πr³". `sum`: "⅓B₁r + ⅓B₂r + ⅓B₃r + ⋯" → "⅓αr" (B₁, B₂, B₃, … gather into α, D33). `solve`: "⅓αr = ⁴⁄₃πr³" → "α = 4πr²" (the ⅓ and one r leave from the left, a 3 and an r from the right). `r5-q` after: "α = 4π · 5²" → "α = 100π". `your-turn-why`: "⅓πr² · 2r" → "⅔πr³". `resolve`: "V = ⁴⁄₃π(1.5)³" → "V = 4.5π ≈ 14.1". `resolve-weight`: "14.1 · 1728 · 0.03" → "≈ 733".
- (d) Live: `twin` (one cutting plane moves through the sphere and the carved cylinder; both cross sections and their areas update and stay equal). Morphs: the sphere's points gathering in `sphere-pts`; the tiny pyramids filling the sphere in `tiny`.

**Beats.**

**2. `ball`** · scene · HOOK
- Screen: the ball draws on (outline, then its equator), "3 ft" across; the stand-in line under it.
- Learn: "At 81, Luke Roberts began collecting string. He wound it all into one ball, 3 feet across."
- Teach: "A ball of string, after a photograph."

**3. `weight-q`** · guess (held)
- Screen: a gray note: "1 cubic inch of string: 0.03 lb".
- Learn: "Each cubic inch of string weighs 0.03 pound. About how heavy is the whole ball? Pick one below. We will come back to it."
- Teach: "Pick about how heavy the ball is."
- Do: `W.options` ids `l70` "About 70 pounds", `l730` "About 730 pounds", `l7300` "About 7,300 pounds". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="l730"]')`; wrong `clickSel('[data-opt="l70"]')`.
- After (any pick): "Your guess is saved. To weigh the ball we need its volume, and it is a sphere."
  - Teach after: "Guess saved; we return to it at the end."

**4. `sphere-pts`** · reveal
- Screen: the ball shrinks away; O appears; a lavender segment of length 2 from O sweeps around, leaving white points at its end one after another until 60 points outline a sphere; the outline draws.
- Learn: "Mark every point in space at the same distance from one point O. Together they make a round surface."
- Teach: "All points one distance from O."

**5. `sphere-def`** · card
- Screen: `CH10.card` "Sphere (definition)"; one radius stays lavender "r".
- Learn: "That surface is a sphere. The distance is its radius r and the point O its center. Its volume means the space inside it."
- Teach: "Sphere: center O, radius r."

**6. `vol-need`** · pause
- Screen: the sphere alone; a gray "V = ?" beside it.
- Learn: "A sphere has no flat base, so V = Bh can't help. Like a circle's area, its volume depends only on r. But how?"
- Teach: "Goal: the sphere's volume."

**7. `slice`** · reveal
- Screen: a gray plane cuts the sphere at height d above O; the cross section fills teal; the right triangle draws: d gold up from O, x teal across to the rim, r lavender back to O; a right-angle mark at the slice's center.
- Learn: "Cavalieri's Principle compares slices, so slice the sphere: a plane d above O cuts it in a circle. Call that circle's radius x."
- Teach: "A slice d above O: a circle of radius x."

**8. `x-q`** · guess
- Screen: unchanged; a gray "x = ?".
- Learn: "How long is x, in terms of r and d? Pick one below."
- Teach: "Pick the slice's radius x."
- Do: `W.options` ids `root` "√(r² − d²)", `diff` "r − d", `sum` "√(r² + d²)".
- Check: right `clickSel('[data-opt="root"]')`; wrong `clickSel('[data-opt="diff"]')`.
- After: `CH10.eqs` writes "x² + d² = r²" (id `x-line`), then TMT → "x² = r² − d²"; `root` framed blue.
  - right: "Yes. The triangle is right-angled, with hypotenuse r, so x² + d² = r² and x² = r² − d²."
  - diff: "r − d subtracts lengths, but the triangle is right-angled: x² + d² = r², so x = √(r² − d²)."
  - sum: "r is the hypotenuse, the longest side, so x is shorter than r: x² + d² = r², so x = √(r² − d²)."
  - Teach after: "x² = r² − d²."

**9. `slice-area`** · reveal
- Screen: the cross section flashes teal; "cross section = πx²" writes, then TMT → "π(r² − d²)".
- Learn: "The cross section is a circle with radius x, so its area is πx². Put r² − d² in place of x²: π(r² − d²)."
- Teach: "Cross section: π(r² − d²)."

**10. `ring`** · reveal
- Screen: TMT → "πr² − πd²"; beside the sphere, seen from above, the circles of radii r and d draw about one center and the ring between them fills teal.
- Learn: "Multiplied out, πr² − πd²: a circle of radius r with a circle of radius d taken away. It is the area of this ring."
- Teach: "The slice's area: a ring's area."

**11. `twin-q`** · guess
- Screen: the ring stays; a gray "?" beside it.
- Learn: "Which solid, cut at distance d from its middle, gives a ring between radii r and d? Pick one below."
- Teach: "Pick the solid with ring-shaped slices."
- Do: `W.options` ids `carved` "A cylinder with two cones carved out", `cone` "A single cone", `cyl` "A plain cylinder".
- Check: right `clickSel('[data-opt="carved"]')`; wrong `clickSel('[data-opt="cyl"]')`.
- After: the twin world: the sphere rests on the plane; beside it a cylinder of radius r and height 2r, its two cones carved out, their vertices meeting at its center; `carved` framed blue.
  - right: "Yes. A cylinder of radius r and height 2r with two cones carved out, meeting at its center: each slice is a ring."
  - cone: "A cone's slices are whole circles, not rings. Carve two cones out of a cylinder of radius r and height 2r instead."
  - cyl: "A plain cylinder's slices are whole circles of radius r. Carve two cones out of it, meeting at its center: rings."
  - Teach after: "A cylinder with two cones carved out."

**12. `twin`** · explore
- Screen: the gray cutting plane spans both solids at c = 3; the sphere's slice fills teal and the carved solid's ring fills teal; a white dot at the plane's right edge; `CH10.readout` top: "sphere: 9.42 · carved: 9.42" and "d = 1.00".
- Learn: "Drag the white dot to move the cutting plane up and down. Compare the two slices at every height."
- Teach: "Drag the white dot on the cutting plane."
- Do: `CH10.handle` id `cut` on `sp.track` (vertical, c from 0.1 to 3.9); both slices and the readout update live (each area π(4 − d²)).
- Done: the plane has been below 1 and above 3. Then `ctx.say`: "At every height the two slices have equal areas. Near the middle the ring's hole shrinks just as the sphere's slice widens." with teach "Equal slices at every height."

**13. `cav-apply`** · reveal
- Screen: the cone carved inside at height d is shown to have radius d (a gray 45° line from the cylinder's center to its rim); the ring's inner circle flashes with "d"; both solids flash together.
- Learn: "The carved cones widen exactly as fast as you move away from the center, so the hole's radius is d. By Cavalieri's Principle, equal volumes."
- Teach: "Equal slices, so equal volumes."

**14. `carved-vol`** · reveal
- Screen: the carved solid alone; the cylinder fills pink 0.15 "πr² · 2r", each cone pale gray "⅓πr² · r"; "V = πr² · 2r − 2 · ⅓πr² · r" writes, then TMT → "V = 2πr³ − ⅔πr³".
- Learn: "The carved solid is the cylinder, πr² · 2r, minus two cones, each ⅓πr² · r. That makes 2πr³ − ⅔πr³."
- Teach: "Cylinder minus two cones."

**15. `four-thirds`** · reveal
- Screen: TMT → "V = ⁴⁄₃πr³"; the sphere fills pink.
- Learn: "2πr³ is ⁶⁄₃πr³; take away ⅔πr³ and ⁴⁄₃πr³ is left. That is the carved solid's volume, so it is the sphere's too."
- Teach: "So the sphere holds ⁴⁄₃πr³."

**16. `vol-thm`** · card
- Screen: `CH10.card` "Sphere Volume Theorem".
- Learn: "The Sphere Volume Theorem: a sphere with radius r has volume V = ⁴⁄₃πr³."
- Teach: "V = ⁴⁄₃πr³."

**17. `surface-need`** · pause
- Screen: the tiny-pyramids world: the sphere r = 2 alone, its surface periwinkle; a gray "α = ?".
- Learn: "Now its surface area α. A curved surface has no flat pieces to measure and add. We need another way in."
- Teach: "Goal: the sphere's surface area α."

**18. `tiny`** · reveal
- Screen: the gray mesh draws over the sphere; one small cell fills periwinkle; its corners join to O with white segments, and the "pyramid" fills pink; the radius to the cell draws lavender "r"; eight more cells and their pyramids fill in turn.
- Learn: "Split the surface into tiny ‘polygons’ and join their corners to O. Each makes a ‘pyramid’ whose altitude is the radius r."
- Teach: "Tiny ‘pyramids’ with vertex O."

**19. `tiny-q`** · guess
- Screen: one tiny pyramid enlarges at the side; its base is labeled "B₁", its altitude "r".
- Learn: "One of these pyramids has base area B₁ and altitude r. What is its volume? Pick one below."
- Teach: "Pick the tiny pyramid's volume."
- Do: `W.options` ids `third` "⅓B₁r", `whole` "B₁r", `half` "½B₁r".
- Check: right `clickSel('[data-opt="third"]')`; wrong `clickSel('[data-opt="whole"]')`.
- After: `third` framed blue; the enlarged pyramid returns to its place.
  - right: "Yes. By the Pyramid Volume Theorem, a third of base times height: ⅓B₁r."
  - whole: "B₁r is the prism with that base and height. A pyramid holds a third of it: ⅓B₁r."
  - half: "A pyramid holds a third, not a half, of the prism with its base and height: ⅓B₁r."
  - Teach after: "Each holds ⅓Br."

**20. `sum`** · reveal
- Screen: the pyramids fill the whole sphere; "⅓B₁r + ⅓B₂r + ⅓B₃r + ⋯" writes, then TMT → "⅓αr", the periwinkle bases gathering into α.
- Learn: "Together the pyramids fill the sphere, and their bases cover its surface: B₁ + B₂ + B₃ + ⋯ = α. So their volumes add up to ⅓αr."
- Teach: "All the pyramids: ⅓αr."

**21. `solve`** · reveal
- Screen: "⅓αr = ⁴⁄₃πr³" writes (⁴⁄₃πr³ flying from the volume card's line), then TMT → "α = 4πr²".
- Learn: "That total is the sphere's volume, ⁴⁄₃πr³. Multiply both sides by 3 and divide by r: α = 4πr²."
- Teach: "⅓αr = ⁴⁄₃πr³, so α = 4πr²."

**22. `confess`** · pause · CONFESSION
- Screen: one tiny cell enlarges until its sides are visibly curved; the word "polygons" in quotes fades to gray.
- Learn: "I have to confess: those ‘polygons’ don't exist. No straight segment lies on a sphere, so neither do the pyramids. This is not a proof."
- Teach: "Confession: the argument is not a proof."

**23. `area-thm`** · card
- Screen: the cell shrinks back; `CH10.card` "Sphere Area Theorem".
- Learn: "Calculus gives the same answer with no approximations, so the result stands: the Sphere Area Theorem, α = 4πr²."
- Teach: "α = 4πr²."

**24. `r5-q`** · guess
- Screen: the radius-5 world: a sphere with its radius labeled "5".
- Learn: "A sphere has radius 5. What is its surface area? Pick one below."
- Teach: "Pick the surface area."
- Do: `W.options` ids `a100` "100π", `a20` "20π", `a500` "⁵⁰⁰⁄₃π".
- Check: right `clickSel('[data-opt="a100"]')`; wrong `clickSel('[data-opt="a20"]')`.
- After: "α = 4π · 5²" TMT → "α = 100π"; a gray line "V = ⁴⁄₃π · 5³ = ⁵⁰⁰⁄₃π"; `a100` framed blue.
  - right: "Yes. 4π · 5² = 100π. Its volume is ⁴⁄₃π · 5³ = ⁵⁰⁰⁄₃π."
  - a20: "4π · 5 forgets to square the radius. α = 4π · 5² = 100π."
  - a500: "⁵⁰⁰⁄₃π is its volume, ⁴⁄₃π · 5³. The area is 4π · 5² = 100π."
  - Teach after: "4π · 25 = 100π."

**25. `your-turn`** · guess · YOUR TURN
- Screen: the stack clears; the sphere of radius r on the plane, and beside it a right cone with base radius r and the same height, 2r.
- Learn: "Your turn. This cone's base radius is the sphere's radius, and its height is the sphere's height. How do their volumes compare?"
- Teach: "Pick how the cone compares with the sphere."
- Do: `W.options` ids `half` "The cone holds half the sphere", `third` "The cone holds a third of it", `same` "They hold the same"; `markWrong: true`.
- Check: right `clickSel('[data-opt="half"]')`; wrong `clickSel('[data-opt="third"]')`.
- After: `half` framed blue; ✓ or ✗.
  - right: "Yes. The cone holds ⅓πr² · 2r = ⅔πr³, and the sphere ⁴⁄₃πr³, twice as much."
  - third: "A third is the cone's share of the cylinder around it. The cone is ⅔πr³ and the sphere ⁴⁄₃πr³: a half."
  - same: "The cone holds ⅓πr² · 2r = ⅔πr³ and the sphere ⁴⁄₃πr³, twice as much. The cone holds half."
  - Teach after: "The cone holds half the sphere."

**26. `your-turn-why`** · reveal
- Screen: the gray cylinder of radius r and height 2r outlines around each solid; "⅓πr² · 2r" TMT → "⅔πr³"; a gray line under it: "cylinder 2πr³ : sphere ⁴⁄₃πr³ : cone ⅔πr³ = 3 : 2 : 1".
- Learn: "‘A third’ belongs to the cylinder. That cylinder holds 2πr³, the sphere ⁴⁄₃πr³, the cone ⅔πr³: they stand 3 to 2 to 1."
- Teach: "Cylinder : sphere : cone = 3 : 2 : 1."

**27. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the ball with the saved pick in yellow; its radius draws lavender "1.5 ft"; "V = ⁴⁄₃π(1.5)³" writes, then TMT → "V = 4.5π ≈ 14.1"; "ft³" beside it.
  - Learn (pick `l730`): "Now weigh it. The radius is 1.5 feet, so V = ⁴⁄₃π(1.5)³ = 4.5π, about 14.1 cubic feet. You picked about 730 pounds."
  - Learn (other picks): "Now weigh it. The radius is 1.5 feet, so V = ⁴⁄₃π(1.5)³ = 4.5π, about 14.1 cubic feet."
- Teach: "V = 4.5π ≈ 14.1 cubic feet."

**28. `resolve-weight`** · reveal
- Screen: "14.1 · 1728 · 0.03" writes, then TMT → "≈ 733"; "lb" beside it; `l730` framed blue; ✓ by a right pick.
- Learn: "Each cubic foot is 1,728 cubic inches, about 24,400 in all, and each weighs 0.03 pound: about 733 pounds of string."
- Teach: "About 733 pounds."

**29. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered: "A sphere: all points at distance r from a center." / "Sphere Volume Theorem: V = ⁴⁄₃πr³, by Cavalieri's Principle and a carved cylinder." / "Sphere Area Theorem: α = 4πr², by tiny pyramids, believable though not a proof."
- Learn: "Keep these: what a sphere is, its volume ⁴⁄₃πr³ from matching slices, and its surface area 4πr²."
- Teach: "Takeaway: ⁴⁄₃πr³ and 4πr²."

**30. `teaser`** · scene · TEASER
- Screen: the list fades; two plain block figures (a tall one and one twelve times shorter) stand side by side.
- Learn: "Next: Gulliver was 12 times as tall as the people of Lilliput. How much more food did their emperor decide he needed?"
- Teach: "Next: similar solids."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `weight-q` | guess (held) | `W.options` | `clickSel('[data-opt="l730"]')` | `clickSel('[data-opt="l70"]')` |
| `x-q` | guess | `W.options` | `clickSel('[data-opt="root"]')` | `clickSel('[data-opt="diff"]')` |
| `twin-q` | guess | `W.options` | `clickSel('[data-opt="carved"]')` | `clickSel('[data-opt="cyl"]')` |
| `twin` | explore | `CH10.handle` | `dragSel('[data-handle="cut"]', '[data-spot="low"]')`, then to `[data-spot="high"]` | — |
| `tiny-q` | guess | `W.options` | `clickSel('[data-opt="third"]')` | `clickSel('[data-opt="whole"]')` |
| `r5-q` | guess | `W.options` | `clickSel('[data-opt="a100"]')` | `clickSel('[data-opt="a20"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="half"]')` | `clickSel('[data-opt="third"]')` |

**Teacher's guide.**
- Big idea and time: a sphere's slices match those of a cylinder with two cones carved out, so it holds ⁴⁄₃πr³; cutting it into tiny "pyramids" then suggests its surface area 4πr²; about 30 minutes.
- Concepts and how they are covered: the sphere, its center and radius (`sphere-pts`, `sphere-def`); a slice's radius and area (`slice`…`ring`); the carved cylinder and Cavalieri's Principle (`twin-q`…`cav-apply`); the Sphere Volume Theorem (`carved-vol`…`vol-thm`); the tiny-pyramid argument and its limits (`surface-need`…`confess`); the Sphere Area Theorem (`area-thm`); using both formulas (`r5-q`); cone, sphere and cylinder compared (`your-turn`, `your-turn-why`); weighing the ball (`resolve`, `resolve-weight`).
- Examples: the ball of string (radius 1.5 ft, 4.5π ≈ 14.1 ft³ ≈ 24,400 in³, about 733 lb); the sphere with r = 2 sliced at d = 1.2 (x = 1.6); the sphere and the carved cylinder, slices of area π(4 − d²); the sphere of radius 5 (100π and ⁵⁰⁰⁄₃π); the cone, sphere and cylinder in the ratio 1 : 2 : 3.
- Where students go wrong: writing x = r − d for the slice's radius (`x-q`); forgetting to cube the radius, or to change cubic feet to cubic inches by 1,728 (`resolve-weight`); mixing up 4πr² and ⁴⁄₃πr³ (`r5-q`); thinking the tiny-pyramid argument is a proof (`confess`); expecting a cone to be a third of a sphere (`your-turn`).
- Background: Archimedes (about 287–212 BC) proved in On the Sphere and Cylinder that a sphere has two thirds of the volume and two thirds of the surface of the cylinder around it, and asked that a sphere in a cylinder be carved on his tomb; Cicero found the tomb by that carving in 75 BC. In fifth-century China, Zu Chongzhi and his son Zu Geng found the sphere's volume with the same principle Cavalieri later named. Follow-ups with answers: a hemisphere of radius r has volume ⅔πr³, a curved surface of 2πr² and a total surface of 3πr²; spheres with radii x and 2x have areas 4πx² and 16πx² (4 times) and volumes ⁴⁄₃πx³ and ³²⁄₃πx³ (8 times); with the earth's radius about 4,000 miles, its equator is about 25,000 miles, its area about 201,000,000 square miles and its volume about 268 billion cubic miles; a sphere inscribed in a cube of edge e has area πe² against the cube's 6e² and volume ⅙πe³ against e³, both ratios π/6; a plane meeting a sphere in more than one point meets it in a circle whose center is the foot M of the perpendicular from O (OA = OB as radii, △OMA ≅ △OMB by H.L., so MA = MB). In an old puzzle, a ball of wire 2 feet across, with wire one hundredth of an inch thick and no air space, holds ⁴⁄₃π · 12³ = 2,304π cubic inches; reading the wire as a cylinder of diameter 0.01 inch, its length is 2,304π ÷ (π · 0.005²) = 92,160,000 inches, about 1,455 miles, and π cancels, as the puzzle's author claimed.

---

### 3.8 `15-8-similar-solids` — "Similar Solids"

**From the source (our words).**
- Opening scene (brief:8–25): in Jonathan Swift's Gulliver's Travels, Gulliver reaches Lilliput, whose people are under six inches tall; the emperor allows him the food and drink of 1,728 Lilliputians, because his mathematicians, finding Gulliver twelve times as tall, reasoned from the likeness of their bodies that his held at least 1,728 of theirs.
- Similar solids have the same shape: all spheres are similar, but not all cylinders (brief:27–34). Similar polyhedra have similar corresponding faces, so all corresponding dimensions are proportional, as for two rectangular solids (brief:36–44). Two right cylinders or cones are similar if their altitudes have the same ratio as their bases' radii (brief:47–52).
- Volumes (brief:54–67): rectangular solids A and B, with B's dimensions twice A's: (2l)(2w)(2h) = 8lwh, so 2³ times; the same holds for other similar solids; Gulliver's volume, 12³ = 1,728 Lilliputians.
- Areas (brief:68–84): the emperor's tailors made Gulliver a suit; the surface area of B is 2(2l)(2w) + 2(2w)(2h) + 2(2l)(2h), four times A's 2(lw + wh + lh); the tailors needed 12² = 144 times their own cloth.
- Theorems (brief:86–92): the ratio of the surface areas of two similar solids is the square of the ratio of corresponding dimensions; the ratio of their volumes is its cube.
- Problems used: two similar solids, each dimension of the second 4 times the first's (brief:107–124), our `four-q`; two similar bones, the second three times as long, strength proportional to the cross section's area and weight to the volume, and which skeleton better supports its weight (brief:159–210), our `bones-q` and `heavy-q`; two similar dog food cans 8 and 12 inches tall, selling for 24¢ and 72¢, which is the better buy (brief:212–219), the your turn.
- Not used: the cartoon (brief:6, not used, D2); the similar cylinders with altitude ratio 3, the cubes, the similar pyramids, rectangular solids and cones (several figures lost; guide follow-ups where the numbers survive); the cans' metal and food costs (brief:222–234), the person 5 feet tall weighing 100 pounds (brief:222–231) and the clam (brief:247–252): guide follow-ups with answers. The company's name in the cans problem is not used.

**Arc.** Hook: `gulliver`, Gulliver among the Lilliputians, and the held guess `food-q` (food for how many Lilliputians?), resolved in `resolve` and `resolve-fill`. Confession: none (D7). Your turn: `your-turn`, the two cans (tempting "the large can", because the colossal can costs 3 times as much but is only 1.5 times as tall), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, great circles on a sphere (the next chapter).

**Colors and tint.** Edges, points, l and w white; planes and the ground gray 0.1; hidden edges gray dashed. Teal: the ratio k of corresponding dimensions (and a bone's cross section, a base). Pink: volume (copies of box A, filled solids). Periwinkle: surface area (faces, nets, cloth). Lavender: radius r; gold: height h (cans and cones).
`tint: [['k', TEAL], ['V', PINK], ['r', LAV], ['h', GOLD], ['volume', PINK, 'text'], ['volumes', PINK, 'text'], ['surface area', PERI, 'text'], ['surface areas', PERI, 'text']]`.

**World.** Default view `{ yaw: -30, pitch: 20 }`.
- Gulliver (`gulliver`, `food-q`, `resolve`, `resolve-fill`): scale 0.45, at [−1, −2]; on a gray ground patch, Gulliver as a plain block figure 6 units tall (legs two boxes 0.6 × 0.6 × 2.6, body a box 1.6 × 0.8 × 2.2, head a cube of 0.9, arms boxes 0.45 × 0.45 × 2.1 hanging at the sides), and at x = 3.5 the same figure scaled by 1/12 (0.5 tall); no faces or clothes (D38). A gray line: "Plain block figures: Gulliver and a Lilliputian". In `resolve-fill` Gulliver's body box (1.6 × 0.8 × 2.2) is shown filled by `sp.cubes` 12 × 12 × 12 with copies of the Lilliputian's body box, drawn as a fine pink grid.
- Spheres (`same-shape`): radii 1 and 2, centers 4 apart.
- Cylinders (`cyl-q`): a tall thin one (r = 0.8, h = 4) and a short wide one (r = 2, h = 1.5), 5 apart.
- Boxes (`similar-def` … `area-thm`): scale 0.55; box A (l, w, h) = (2, 1, 1.5) at the origin; box B = (4, 2, 3) at x = 4.5.
- Cones (`cones-sim`): right cones (r, h) = (1, 2) and (1.5, 3), and a gray third cone (1.5, 2) that is not similar to them.
- Grow (`grow`): box A fixed at the left; box kA at the right, k from `CH15.stepper` id `k`, values 1, 2, 3, 4, start 2; `sp.cubes` fills it with k³ copies of A (pink grid); a camera box that fits k = 4 is used for every k, so the view never jumps.
- Nets (`area-q`, `area-net`): seen from straight above; A's net (six faces, cross-shaped) at the left; B's net at the right, each face ruled in gray into 4 copies of A's matching face.
- Four times (`four-q`): box A and the box 4A.
- Bones (`bones-q`, `heavy-q`), lesson-local line art in `figures.js`: a bone drawn as a shaft (a cylinder of radius 0.25, length 2) with two knobs (two spheres of radius 0.35) at each end; the second bone the same at 3 times the size; a teal cross section across each shaft.
- Cans (`your-turn`, `your-turn-why`): scale 0.3; two right cylinders, heights 8 and 12, radii 3 and 4.5 (our numbers, D39), labeled "8 in", "12 in", "24¢", "72¢"; no labels or brand.
- Teaser: a sphere of radius 2 with two great circles (one the equator, one tilted 60°), meeting at two points.

**Habits.**
- (a) How volumes compare: need `double-need`, idea `double-q` (count copies of box A in box B), do `double`, `grow`. How areas compare: need `suit-need`, idea `area-q`, do `area-net`.
- (b) Tint list above; the most in one caption is 3 (`grow` say: k, volume, k³ counted as k; `your-turn` after: volume and the two ratios, none of them tinted symbols beyond k).
- (c) Steps, each its own beat, 1.2 s: `double`: "V = (2l)(2w)(2h)" → "V = 8lwh" (the three 2's gather into 8). `area-net`: "2(2l)(2w) + 2(2w)(2h) + 2(2l)(2h)" → "4 · 2(lw + wh + lh)" (each 2 · 2 gathers into one 4 in front, D11). `suit-q` after: "12²" → "144". `bones-q` after: "3²" → "9". `heavy-q` after: "3³" → "27". `your-turn-why`: "(12 ÷ 8)³" → "1.5³ = 3.375". `resolve`: "12³" → "1728".
- (d) Live: `grow` (stepper k = 1…4: box kA fills with k³ copies of A; the readout shows k, k² and k³). Morphs: box B filling with 8 copies in `double`; the nets unfolding in `area-q`; Gulliver filling with 1,728 small boxes in `resolve-fill`.

**Beats.**

**2. `gulliver`** · scene · HOOK
- Screen: the ground draws; Gulliver's block figure builds up box by box; the tiny Lilliputian appears at his feet; the gray line under them.
- Learn: "In Gulliver's Travels, Gulliver lands in Lilliput, where people are under six inches tall. He is 12 times as tall as they are."
- Teach: "Gulliver, 12 times as tall."

**3. `food-q`** · guess (held)
- Screen: a gray "food for ? Lilliputians" by Gulliver.
- Learn: "Lilliput's emperor ordered food for Gulliver. Food for how many Lilliputians? Pick one below. We will come back to it."
- Teach: "Pick how many Lilliputians' food he gets."
- Do: `W.options` ids `f12` "12", `f144` "144", `f1728` "1,728". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="f1728"]')`; wrong `clickSel('[data-opt="f12"]')`.
- After (any pick): "Your guess is saved. The emperor's mathematicians reasoned from the shape of the bodies. Let's see how."
  - Teach after: "Guess saved; we return to it at the end."

**4. `same-shape`** · reveal
- Screen: the figures fade; two spheres draw, radii 1 and 2; the smaller one grows onto the larger and fits it exactly.
- Learn: "Solids with the same shape, whatever their size, are similar. Any two spheres are similar: enlarge one and it fits the other."
- Teach: "Similar solids: the same shape."

**5. `cyl-q`** · guess
- Screen: the spheres fade; the tall thin cylinder and the short wide one draw.
- Learn: "Are any two cylinders similar, the way any two spheres are? Pick one below."
- Teach: "Pick: are all cylinders similar?"
- Do: `W.options` ids `no` "No, not always", `yes` "Yes, always".
- Check: right `clickSel('[data-opt="no"]')`; wrong `clickSel('[data-opt="yes"]')`.
- After: the thin one grows to the wide one's radius and becomes far too tall; `no` framed blue.
  - right: "Right. Enlarge the thin one to the wide one's radius and it is far too tall. They don't have the same shape."
  - yes: "Enlarge the thin one to the wide one's radius and it is far too tall. These two don't have the same shape."
  - Teach after: "Not all cylinders are similar."

**6. `similar-def`** · reveal
- Screen: the boxes world: box A, then box B beside it; their lengths, widths and heights label "2, 1, 1.5" and "4, 2, 3"; three fractions write: "4/2 = 2/1 = 3/1.5 = 2", the 2 in teal as k.
- Learn: "For boxes, the same shape means every dimension is multiplied by the same number, k. Here B's are A's times k = 2."
- Teach: "Similar boxes: every dimension times k."

**7. `faces-sim`** · reveal
- Screen: the front faces of A and B flash periwinkle together, then their tops, then their sides.
- Learn: "So each face of B is a face of A enlarged by k: corresponding faces of similar polyhedra are similar."
- Teach: "Corresponding faces are similar."

**8. `cones-sim`** · reveal
- Screen: the boxes shrink to the side; the cones world: two right cones, (r, h) = (1, 2) and (1.5, 3), and a gray third cone (1.5, 2).
- Learn: "Two right cones, or cylinders, are similar when their heights have the same ratio as their radii: 3/2 = 1.5/1. The gray one is not."
- Teach: "Cones: h and r in the same ratio."

**9. `double-need`** · pause
- Screen: the cones fade; boxes A and B return to the center.
- Learn: "Similar solids, different sizes. How do their volumes compare? Start simply: every dimension of box B is twice box A's."
- Teach: "Goal: compare the volumes."

**10. `double-q`** · guess
- Screen: a pink copy of A slides into B's corner and stops.
- Learn: "How many copies of box A fit exactly inside box B? Pick one below."
- Teach: "Pick how many copies of A fill B."
- Do: `W.options` ids `c8` "8", `c2` "2", `c4` "4".
- Check: right `clickSel('[data-opt="c8"]')`; wrong `clickSel('[data-opt="c2"]')`.
- After: `sp.cubes` fills B with copies of A: 2 along, 2 across, 2 up; `c8` framed blue.
  - right: "Yes, 8: two along its length, two across its width and two layers up."
  - c2: "Twice as long fits 2 copies along, but B is also twice as wide and twice as high: 2 · 2 · 2 = 8."
  - c4: "4 copies cover B's floor, two by two, but B is twice as high too: two layers of 4 make 8."
  - Teach after: "2 · 2 · 2 = 8 copies."

**11. `double`** · reveal
- Screen: `CH10.eqs` writes "V = (2l)(2w)(2h)", then TMT → "V = 8lwh".
- Learn: "In letters: B's volume is (2l)(2w)(2h) = 8lwh, 8 times A's volume lwh. And 8 is 2³."
- Teach: "Twice the dimensions: 2³ = 8 times the volume."

**12. `grow`** · explore
- Screen: box A at the left, box kA at the right filled with copies of A; `CH15.stepper` id `k` under the figure; `CH10.readout` top: "k = 2 · copies of A: 8".
- Learn: "Tap the arrows below the picture to change k, the number every dimension is multiplied by. Count the copies of A each time."
- Teach: "Tap the arrows below the picture."
- Do: `CH15.stepper` id `k`, values 1, 2, 3, 4; each step re-fills box kA (`sp.cubes`, 0.8 s) and updates the readout.
- Done: k = 3 and k = 4 both visited. Then `ctx.say`: "k = 3 holds 27 copies and k = 4 holds 64: always k · k · k = k³." with teach "k³ copies of A."

**13. `vol-thm`** · card
- Screen: `CH10.card` "Similar Solids Volume Theorem".
- Learn: "This holds for all similar solids: their volumes are in the ratio k³, the cube of the ratio of corresponding dimensions."
- Teach: "Volumes: ratio k³."

**14. `suit-need`** · pause
- Screen: the stepper leaves; boxes A and B (k = 2) stay; their faces fill periwinkle.
- Learn: "The emperor's tailors also made Gulliver a suit. Cloth covers a surface, so now compare the solids' surface areas."
- Teach: "Goal: compare the surface areas."

**15. `area-q`** · guess
- Screen: unchanged.
- Learn: "Box B's dimensions are twice box A's. How many times A's surface area is B's? Pick one below."
- Teach: "Pick how many times the surface area."
- Do: `W.options` ids `a4` "4 times", `a8` "8 times", `a2` "2 times".
- Check: right `clickSel('[data-opt="a4"]')`; wrong `clickSel('[data-opt="a8"]')`.
- After: both boxes unfold (`sp.net`) into flat nets side by side, seen from above; each face of B divides into 4 copies of A's face; `a4` framed blue.
  - right: "Yes. Each face of B is twice as long and twice as wide as A's, so it covers 4 of A's faces."
  - a8: "8 is for volume, three dimensions. A face has only two: twice as long and twice as wide, 2 · 2 = 4 times."
  - a2: "Each face is twice as long and also twice as wide, so it covers 2 · 2 = 4 of A's faces."
  - Teach after: "2 · 2 = 4 times the surface area."

**16. `area-net`** · reveal
- Screen: "2(2l)(2w) + 2(2w)(2h) + 2(2l)(2h)" writes beside B's net, then TMT → "4 · 2(lw + wh + lh)"; A's net is labeled "2(lw + wh + lh)".
- Learn: "In letters: B's surface area is 2(2l)(2w) + 2(2w)(2h) + 2(2l)(2h) = 4 · 2(lw + wh + lh), 4 times A's. And 4 is 2²."
- Teach: "Twice the dimensions: 2² = 4 times the area."

**17. `area-thm`** · card
- Screen: the nets fold back into boxes; `CH10.card` "Similar Solids Area Theorem".
- Learn: "For all similar solids, the surface areas are in the ratio k², the square of the ratio of corresponding dimensions."
- Teach: "Surface areas: ratio k²."

**18. `four-q`** · guess
- Screen: box A beside the box 4A, k = 4 in teal.
- Learn: "Each dimension of this solid is 4 times the first's. How many times the first's surface area is its surface area? Pick one."
- Teach: "Pick the surface area ratio for k = 4."
- Do: `W.options` ids `s16` "16", `s64` "64", `s4` "4".
- Check: right `clickSel('[data-opt="s16"]')`; wrong `clickSel('[data-opt="s64"]')`.
- After: `s16` framed blue; a gray line "volume: 4³ = 64".
  - right: "Yes. Surface areas go by k² = 4² = 16. The volumes go by k³ = 64."
  - s64: "64 = 4³ is the volume ratio. Surface areas go by the square: 4² = 16."
  - s4: "4 is the ratio of lengths. Surface areas go by its square: 4² = 16."
  - Teach after: "k = 4: areas 16, volumes 64."

**19. `suit-q`** · guess
- Screen: back to Gulliver and the Lilliputian; the Lilliputian's body box fills periwinkle.
- Learn: "Gulliver is 12 times as tall. How many times a Lilliputian's cloth did the tailors need for his suit? Pick one below."
- Teach: "Pick how many times the cloth."
- Do: `W.options` ids `c144` "144", `c12` "12", `c1728` "1,728".
- Check: right `clickSel('[data-opt="c144"]')`; wrong `clickSel('[data-opt="c1728"]')`.
- After: "12²" TMT → "144"; Gulliver's body box fills periwinkle; `c144` framed blue.
  - right: "Yes. Cloth covers surface area, which goes by k² = 12² = 144."
  - c12: "12 compares heights. Cloth covers area, which goes by the square: 12² = 144."
  - c1728: "1,728 is 12³, for volume. Cloth covers surface area, which goes by 12² = 144."
  - Teach after: "Cloth: 12² = 144 times."

**20. `bones-q`** · guess
- Screen: the bones world: two similar bones, the second 3 times as long; a teal cross section across each shaft.
- Learn: "These two bones are similar; the second is 3 times as long. A bone's strength goes with its cross section's area. How much stronger is it?"
- Teach: "Pick how many times as strong."
- Do: `W.options` ids `b9` "9 times", `b3` "3 times", `b27` "27 times".
- Check: right `clickSel('[data-opt="b9"]')`; wrong `clickSel('[data-opt="b3"]')`.
- After: the small cross section copies onto the big one 9 times (3 by 3); "3²" TMT → "9"; `b9` framed blue.
  - right: "Yes. A cross section is an area, so it goes by k² = 3² = 9."
  - b3: "3 compares lengths. The cross section is an area, which goes by the square: 3² = 9."
  - b27: "27 = 3³ is for volume. The cross section is an area: 3² = 9."
  - Teach after: "Strength: 3² = 9 times."

**21. `heavy-q`** · guess
- Screen: a gray note: "weight goes with volume".
- Learn: "The bones come from similar animals, and weight goes with volume, so the big one weighs 3³ = 27 times as much. Which skeleton copes better?"
- Teach: "Pick which skeleton bears its weight better."
- Do: `W.options` ids `small` "The smaller animal's", `big` "The bigger animal's", `same` "Both equally well".
- Check: right `clickSel('[data-opt="small"]')`; wrong `clickSel('[data-opt="same"]')`.
- After: gray labels by the bones: "strength 1, weight 1" and "strength 9, weight 27"; "3³" TMT → "27"; `small` framed blue.
  - right: "Yes. The big animal's bones are 9 times as strong but carry 27 times the weight: a third as much strength per pound."
  - big: "Its bones are stronger, 9 times, but they carry 27 times the weight. Per pound, the small one's are 3 times as strong."
  - same: "Strength grows by 9 but weight by 27. The bigger skeleton has only a third as much strength for each pound."
  - Teach after: "Weight outgrows strength: 27 against 9."

**22. `your-turn`** · guess · YOUR TURN
- Screen: the stack clears; the two similar cans, 8 in and 12 in tall, priced 24¢ and 72¢.
- Learn: "Your turn. A large can of dog food is 8 inches tall and sells for 24¢; a similar colossal can is 12 inches tall and sells for 72¢. Better buy?"
- Teach: "Pick the better buy."
- Do: `W.options` ids `colossal` "The colossal can", `large` "The large can", `same` "They're equally good"; `markWrong: true`.
- Check: right `clickSel('[data-opt="colossal"]')`; wrong `clickSel('[data-opt="large"]')`.
- After: `colossal` framed blue; ✓ or ✗.
  - right: "Yes. k = 12 ÷ 8 = 1.5, so the colossal can holds 1.5³ = 3.375 times the food, for 3 times the price."
  - large: "The price triples while the height grows only 1.5 times, but food fills a volume: 1.5³ = 3.375 times, for 3 times the price."
  - same: "Price ×3, but food ×1.5³ = 3.375. The colossal can gives more food per cent."
  - Teach after: "3.375 times the food for 3 times the price."

**23. `your-turn-why`** · reveal
- Screen: the large can's volume fills pink; "(12 ÷ 8)³" TMT → "1.5³ = 3.375"; three large cans and a pink sliver (0.375 of one) line up beside the colossal can.
- Learn: "Comparing heights, 1.5, makes 72¢ look steep. But dog food fills a volume, which goes by k³: 3.375 large cans for the price of 3."
- Teach: "Volume goes by k³, not k."

**24. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to Gulliver with the saved pick in yellow; "12³" writes, then TMT → "1728".
  - Learn (pick `f1728`): "You said 1,728, the emperor's number. Food fills a body's volume, and volumes go by k³ = 12³ = 1,728."
  - Learn (other picks): "The emperor ordered food for 1,728. Food fills a body's volume, and volumes go by k³ = 12³ = 1,728."
- Teach: "12³ = 1,728 Lilliputians' food."

**25. `resolve-fill`** · reveal
- Screen: Gulliver's body box fills with a 12 × 12 × 12 grid of tiny pink boxes, each a copy of the Lilliputian's body box, layer by layer; `f1728` framed blue; ✓ by a right pick.
- Learn: "Twelve along, twelve across, twelve up: 1,728 Lilliputian-sized pieces fit in Gulliver, as the mathematicians reasoned."
- Teach: "12 · 12 · 12 = 1,728 pieces."

**26. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered: "Similar solids have the same shape: corresponding dimensions in one ratio k." / "Similar Solids Area Theorem: surface areas in the ratio k²." / "Similar Solids Volume Theorem: volumes in the ratio k³."
- Learn: "Keep these: similar solids have proportional dimensions, their surface areas go by k², and their volumes by k³."
- Teach: "Takeaway: lengths k, areas k², volumes k³."

**27. `teaser`** · scene · TEASER
- Screen: the list fades; a sphere draws with two great circles, the equator and a tilted one, which meet at two points that pulse.
- Learn: "Next: on a sphere, the straightest paths are great circles, and any two of them meet. What becomes of parallel lines there?"
- Teach: "Next: geometry on a sphere."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `food-q` | guess (held) | `W.options` | `clickSel('[data-opt="f1728"]')` | `clickSel('[data-opt="f12"]')` |
| `cyl-q` | guess | `W.options` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `double-q` | guess | `W.options` | `clickSel('[data-opt="c8"]')` | `clickSel('[data-opt="c2"]')` |
| `grow` | explore | `CH15.stepper` | `clickSel('[data-step="1"]')` twice (2 → 4) | — |
| `area-q` | guess | `W.options` | `clickSel('[data-opt="a4"]')` | `clickSel('[data-opt="a8"]')` |
| `four-q` | guess | `W.options` | `clickSel('[data-opt="s16"]')` | `clickSel('[data-opt="s64"]')` |
| `suit-q` | guess | `W.options` | `clickSel('[data-opt="c144"]')` | `clickSel('[data-opt="c1728"]')` |
| `bones-q` | guess | `W.options` | `clickSel('[data-opt="b9"]')` | `clickSel('[data-opt="b3"]')` |
| `heavy-q` | guess | `W.options` | `clickSel('[data-opt="small"]')` | `clickSel('[data-opt="same"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="colossal"]')` | `clickSel('[data-opt="large"]')` |

**Teacher's guide.**
- Big idea and time: when every length of a solid is multiplied by k, its surface area is multiplied by k² and its volume by k³; about 25 minutes.
- Concepts and how they are covered: similar solids, spheres always, cylinders not always (`same-shape`, `cyl-q`); proportional dimensions and similar faces (`similar-def`, `faces-sim`); similar cones and cylinders (`cones-sim`); volumes and k³ (`double-need`…`vol-thm`); surface areas and k² (`suit-need`…`area-thm`); applying both (`four-q`…`heavy-q`); a better buy (`your-turn`, `your-turn-why`); Gulliver's food (`resolve`, `resolve-fill`).
- Examples: Gulliver, 12 times as tall (food 1,728, cloth 144); spheres of radii 1 and 2; the thin and wide cylinders; boxes 2 by 1 by 1.5 and 4 by 2 by 3; cones (1, 2) and (1.5, 3); k = 1 to 4 (1, 8, 27, 64 copies); k = 4 (16 and 64); bones 3 times as long (9 times as strong, 27 times as heavy); cans 8 and 12 inches (3.375 times the food for 3 times the price).
- Where students go wrong: using k for areas or volumes (`area-q`, `your-turn`); using k³ for areas (`suit-q`, `four-q`); thinking any two cylinders, cones or boxes are similar (`cyl-q`); forgetting that a ratio of 1.5 cubed is 3.375, not 4.5.
- Background: Jonathan Swift published Gulliver's Travels in 1726; the passage on the 1,728 Lilliputians is in Part I, Chapter 3. Galileo explained in Two New Sciences (1638) why giants could not keep human proportions: bone strength grows like k² while weight grows like k³, so large animals need thicker bones; J. B. S. Haldane's essay "On Being the Right Size" (1926) made the same point. Follow-ups with answers: two similar cylinders with altitudes in the ratio 3 have areas in the ratio 9 and volumes in the ratio 27; the cans' walls have the same thickness, so if the large can's metal is worth 4¢ the colossal's is worth 4 · 2.25 = 9¢, and if the large can's food costs 8¢ to make the colossal's costs 8 · 3.375 = 27¢; a person similar in shape to someone 5 feet tall who weighs 100 pounds would weigh 100 · 1.2³ ≈ 173 pounds at 6 feet and 100 · 1.4³ ≈ 274 pounds at 7 feet; a clam 2.4 inches long weighing 1 ounce, scaled to 4 feet (k = 20), would weigh 20³ = 8,000 ounces, 500 pounds; a solid with area 135 similar to one with dimensions in the ratio 3 to 5 has area 135 · (5/3)² = 375.

---

## 4. Shared widgets needed

These parts are used by two or more Chapter 15 lessons and do not exist in shared code yet. They live in one new file, `lessons/shared/src/ch15.js`, exposing one global, `window.CH15`. Shared code today draws only flat figures; nothing projects 3D points, hides back edges or builds solids.

| Part | Used by |
| --- | --- |
| Pure helpers (`v3`, `view`, `faceNormal`, `facing`, `hiddenEdges`, `ngon`, `polyArea`, `ngonArea`, `cutZ`, `cutArea`, `diag`, `vol`, `area`) | all eight |
| `CH15.space` core: the view, `at`, `region`, `setView`, `turnTo`, `point`, `seg`, `line`, `plane`, `poly`, `right`, `arc`, `label`, `dim`, `circle3` | all eight |
| `sp.polyhedron`, `sp.box`, `sp.prism`, `sp.pyramid` (back edges gray dashed; `items` for `CH7.pick`) | 15-1, 15-2, 15-3, 15-4, 15-5, 15-8 |
| `sp.cylinder`, `sp.cone` (smooth outlines; `setSides` for the prisms and pyramids inside) | 15-6, 15-7, 15-8 |
| `sp.sphere` | 15-6 `teaser`, 15-7, 15-8 |
| `sweep()` on prisms, pyramids, cylinders and cones | 15-3, 15-5, 15-6 |
| `sp.track`, `sp.onPlane`, `sp.spot` (3D tracks for `CH10.handle`; spots for the checker) | 15-1, 15-2, 15-3, 15-4, 15-5, 15-6, 15-7 |
| `sp.orbit` (drag to turn the view) | 15-1 `turn`, 15-2 `turn` |
| `sp.slicer` (a cutting plane and the cross sections it makes) | 15-4 `cross-section`…`every-prism`; 15-5 `lean`; 15-7 `slice`, `twin` |
| `sp.cubes` (a box filled with a grid of copies) | 15-4 `fill-q`, `not-whole`, `box-q`, `yard-q`, `your-turn`; 15-8 `double-q`, `grow`, `resolve-fill` |
| `sp.stack` (a solid as thin slabs that lean) | 15-4 `deck`, `push-q`, `push`; 15-6 `oblique-q` |
| `sp.carve` (a cylinder with two cones carved out) | 15-6 `your-turn`, `your-turn-why`; 15-7 `twin-q`…`carved-vol` |
| `sp.net` (unfold and fold a polyhedron's faces) | 15-3 `label-q`, `fold-q`, `lat-area`; 15-8 `area-q`, `area-net` |
| `CH15.stepper` (a HUD ◀ value ▶ control over listed values) | 15-6 `many-sides`, `cone-sides`; 15-8 `grow` |

### 4.1 File, global and loading

- `lessons/shared/src/ch15.js`: one IIFE, like `ch6.js` and `ch10.js`. In the browser it sets `window.CH15`; in Node (`typeof module !== 'undefined'`) it exports only the pure helpers of §4.3, for unit tests.
- It depends on `E`, `W`, `KEY` and `CH10` (all loaded before it by the shared build) and on no other chapter's file. It reads `CH10` only when a widget is made, never at load.
- Loading: each Chapter 15 lesson lists `"../shared/src/ch15.js"` first in its `lesson.config.json`, in both `scripts` and `guide.scripts`, the way Chapter 6 lessons load `ch6.js`. `lessons/shared/build.mjs` is not changed.

### 4.2 Contract (every part)

- **Coordinates.** A 3D point is `[x, y, z]`, z up; at yaw 0, x points right and y away from the viewer. A world point is `[x, y]`, y up, as in every lesson. Angles are degrees. A 3D point argument may be an array or a function returning one; mobs built from function points re-read them every frame, as `CH10` does in 2D.
- **Projection.** Orthographic (parallel lines stay parallel), as §4.3 `view` defines. Every mob that a space draws is built from `sp.at(p3)` function points, so `setView`, `turnTo` and `orbit` re-project everything on the next frame.
- **Animation.** Every method that animates returns an `E.Anim` (or `E.AnimGroup`) whose `finish()` sets the exact final state, even when it was never played (instant replay, rebuilds). Every animated method has an instant twin, named in its entry.
- **Objects.** Every object has `mobs`, `show({ runTime = 1, lag = 0.08 })` → Anim (strokes `Create`d, fills faded in after their outline, staggered with `LaggedStart`, quintic easing), `hide({ runTime = 0.5 })` → Anim, `set(style)` (instant), `flash()` → Anim (`Indicate`), `region(pad)` → `[x0, y0, x1, y1]` (world, projected) and `destroy()`. HUD objects (`stepper`) have `inset()` → `{ top | bottom }` px instead of `region`.
- **Colors.** Hex strings. Defaults: lines and points white `#FFFFFF`; planes, hidden edges, construction and cutting planes gray `#888888`; the slicer's cross sections teal `#5CD0B3` and the fills of `cubes`, `stack` and `carve` pink `#EE8FC6`, the chapter's roles (§2.3). Hidden edges are gray, width 1.5, dash `'6 5'`. Lessons pass every quantity color (§2.3 roles). Nothing in `CH15` ever defaults to guess yellow, truth blue, right green or wrong red. Point names are white.
- **Drawing order.** Plane patches z 1; back faces' fills z 2; hidden edges z 3; front fills z 4; front edges z 6; added segments z 7; points z 8; labels z 9. Within one space, separate solids are re-sorted on every view change by the depth of their centroids (nearer drawn later); solids in this chapter never pass through each other.
- **Segments inside solids** (diagonals, altitudes, axes) are drawn solid in their own color; `behind: true` draws a segment dashed in its own color (a segment on a back face, or the part of a line below a plane). There is no automatic clipping of added segments by faces.
- **Labels and HUD text** accept `$…$` KaTeX and go through the lesson's tint list (`ctx.tint`).
- **Rebuilds.** Widgets are made fresh by each beat's `run`; what an explore must keep goes through `ctx.store` and is restored with the widget's `setDraft`, then `lock()`.

### 4.3 Pure helpers (Node and browser; unit-tested)

| Function | Returns | Test values (to 6 places unless exact) |
| --- | --- | --- |
| `CH15.v3.add(a, b)`, `sub`, `scale(a, k)`, `dot`, `cross`, `len`, `norm`, `lerp(a, b, t)`, `mid`, `dist` | 3-vector arithmetic | `cross([1, 0, 0], [0, 1, 0])` = `[0, 0, 1]`; `len([2, 3, 6])` = 7; `lerp([0, 0, 0], [2, 4, 6], 0.25)` = `[0.5, 1, 1.5]` |
| `CH15.view({ yaw = -30, pitch = 20, scale = 1, at = [0, 0] })` | `{ yaw, pitch, scale, at, project(p3), depth(p3), toViewer(), unproject(xy, origin3, u3, v3) }`. With x′ = x cos yaw − y sin yaw and y′ = x sin yaw + y cos yaw: `project` = at + scale · [x′, z cos pitch + y′ sin pitch]; `depth` = z sin pitch − y′ cos pitch (larger is nearer the viewer); `toViewer` = [−sin yaw cos pitch, −cos yaw cos pitch, sin pitch]; `unproject` returns the 3D point of the plane origin3 + a·u3 + b·v3 whose projection is xy (throws when the plane is seen edge-on, |det| < 1e-6) | default view: `project([1, 0, 0])` = `[0.866025, -0.171010]`, `project([0, 1, 0])` = `[0.5, 0.296198]`, `project([0, 0, 1])` = `[0, 0.939693]`, `project([2, 3, 6])` = `[3.232051, 6.184730]`; `depth([1, 0, 0])` = 0.469846, `depth([0, 1, 0])` = −0.813798, `depth([0, 0, 1])` = 0.342020; `toViewer()` = `[0.469846, -0.813798, 0.342020]`. `{ yaw: 0, pitch: 0 }`: `project([1, 2, 3])` = `[1, 3]`, `depth` −2. `{ yaw: 0, pitch: 90 }`: `project([1, 2, 3])` = `[1, 2]`, `depth` 3. `{ scale: 0.5, at: [1, -2] }`: `project([2, 3, 6])` = `[2.616025, 1.092365]`. `unproject(project([2, 3, 0]), [0, 0, 0], [1, 0, 0], [0, 1, 0])` = `[2, 3, 0]` (1e-9) |
| `CH15.faceNormal(pts3)` | the unit normal of a planar polygon by Newell's method, pointing toward the side from which its points run counterclockwise | `faceNormal([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]])` = `[0, 0, 1]` |
| `CH15.facing(view, pts3)` | true when `faceNormal(pts3) · view.toViewer() > 1e-9` | unit cube, default view: the faces x = 1, y = 0 and z = 1 (listed counterclockwise from outside) are facing; x = 0, y = 1 and z = 0 are not |
| `CH15.hiddenEdges(V, F, view)` | for a convex polyhedron (`V` 3D points, `F` faces as index arrays, counterclockwise from outside): the edges `[i, j]` (i < j) both of whose faces are not facing | unit cube, default view: exactly the three edges at the vertex (0, 1, 0) |
| `CH15.ngon(n, r, rot = 90, c = [0, 0, 0])` | the n vertices of the regular polygon in the plane z = c[2], center c, radius r, vertex 0 at angle `rot`, counterclockwise | `ngon(4, 1)` = `[[0, 1, 0], [-1, 0, 0], [0, -1, 0], [1, 0, 0]]` (1e-12); `ngon(6, 1.5)[1]` = `[-1.299038, 0.75, 0]` |
| `CH15.polyArea(pts3)` | the area of a planar polygon | `polyArea(ngon(6, 1))` = 2.598076; `polyArea([[5.5, 0, 0], [8.5, 0, 0], [5.5, 6, 0]])` = 9; the triangle (0, 0, 0), (3.2, 0, 0), (1.2, 2.4, 0) = 3.84 |
| `CH15.ngonArea(n, r)` | (n/2) r² sin(360°/n) | `(6, 2)` = 10.392305; `(12, 2)` = 12 (1e-12); `(48, 2)` = 12.530514 |
| `CH15.cutZ(V, edges, z)` | the cross section of a convex polyhedron by the plane at height z: the points where its edges cross the plane, ordered counterclockwise seen from above (`[]` when the plane misses it) | the unit cube at z = 0.5: 4 points |
| `CH15.cutArea(V, edges, z)` | `polyArea(cutZ(…))` | unit cube at 0.5: 1; the pyramid on the square [−1.5, 1.5]² with vertex (2, 1, 4), at z = 2: 2.25 (centroid (1, 0.5, 2)); the prism on (5.5, 0), (8.5, 0), (5.5, 6) shifted by (1.5, 0.5, 5), at z = 2.5: 9; the pyramid on the square of side 16 with vertex (0, 0, 15), at z = 7.5: 64 |
| `CH15.diag(l, w, h)` | √(l² + w² + h²) | `(2, 3, 6)` = 7; `(4, 3, 2)` = 5.385165; `(5, 5, 5)` = 8.660254 |
| `CH15.vol.box(l, w, h)`, `.prism(B, h)`, `.pyramid(B, h)`, `.cylinder(r, h)`, `.cone(r, h)`, `.sphere(r)` | lwh, Bh, ⅓Bh, πr²h, ⅓πr²h, ⁴⁄₃πr³ | `box(3, 3, 7)` = 63; `prism(12, 5)` = 60; `pyramid(256, 15)` = 1280; `cylinder(2, 6)` = 75.398224; `cone(2, 3)` = 12.566371; `sphere(1.5)` = 14.137167; `sphere(1)` = 4.188790 |
| `CH15.area.box(l, w, h)`, `.cylinderLateral(r, h)`, `.cylinderTotal(r, h)`, `.sphere(r)` | 2(lw + wh + lh), 2πrh, 2πrh + 2πr², 4πr² | `box(2, 1, 1.5)` = 13; `box(4, 2, 3)` = 52; `cylinderLateral(1.5, 4)` = 37.699112; `cylinderTotal(2, 6)` = 100.530965; `sphere(5)` = 314.159265 |

Numbers on screen are formatted with `CH10.num`; `CH15` adds no formatter.

### 4.4 `CH15.space(scene, opts)`: a 3D drawing space

`opts`: `{ yaw = -30, pitch = 20, scale = 1, at = [0, 0] }`. Returns `sp`.

**View.**
- `sp.view()` → the current pure `view` object; `sp.setView({ yaw, pitch, scale, at })` (instant; any subset); `sp.turnTo({ yaw, pitch }, { runTime = 1.2 })` → Anim (quintic easing; every mob re-projects each frame).
- `sp.at(p3)` → a function point `() => [x, y]` (world), re-reading the view and `p3`.
- `sp.depth(p3)` → number.
- `sp.region(pad = 0.5, { anyView = false })` → the world box of everything drawn in the space, as projected now. With `anyView`, the box that holds the projection of the bounding sphere of every 3D point drawn, so it is the same for every yaw and pitch: beats that turn the view frame with it and the camera never moves.

**Drawing primitives.** Each returns an object with the §4.2 members and is drawn on as soon as `show()` plays (a primitive is not on stage until shown or `place()`d; `place()` puts it on stage instantly).
- `sp.point(p3, { name = null, color = '#FFFFFF', dir = 'auto', size = 5 })` → `{ dot: E.Dot, label, p() }`: a dot with an optional upright name; `dir` in degrees or `'auto'` (away from the centroid of every point drawn).
- `sp.seg(a3, b3, { color = '#FFFFFF', width = 2, dash = null, behind = false, label = null, labelSide = 'auto' })` → `{ mob: E.PathMob, … }`. `mob` is an ordinary two-point PathMob (its points re-read the view), so it can be a `CH7.pick` item as is. `label` is KaTeX drawn at the midpoint, offset away from the solid it belongs to.
- `sp.line(a3, b3, { from = -10, to = 10, … })`: the segment from a + from·(b − a) to a + to·(b − a); otherwise as `seg`.
- `sp.plane({ origin, u, v, a: [a0, a1], b: [b0, b1] }, { name = null, fill = '#888888', fillOpacity = 0.1, stroke = '#888888', width = 1 })` → a patch, the parallelogram origin + a·u + b·v. `name` writes a gray-framed capital in the corner a0, b0 ("A"). `setPatch({ a, b })` (instant) grows or shrinks it; `toPatch({ a, b }, { runTime = 0.8 })` → Anim.
- `sp.poly(pts3, { color = '#FFFFFF', width = 2, fill = null, fillOpacity = 0.2, dash = null })` → a planar polygon. `setPts(pts3)` (instant).
- `sp.right(vertex3, dir1, dir2, { size = 0.3, color = '#FFFFFF' })`: a right-angle mark, the small square with sides `size` along the two directions, in their plane.
- `sp.arc(vertex3, dir1, dir2, { r = 0.5, color = '#FFFFFF', label = null })`: an angle arc in the plane of the two directions; `setDirs(d1, d2)` (instant).
- `sp.label(p3, tex, { color = '#FFFFFF', size = 20, dir = 0, gap = 10 })`: KaTeX at a 3D point, offset `gap` px toward `dir`.
- `sp.dim(a3, b3, tex, { color = '#FFFFFF', side = 'auto', gap = 12 })`: a length label beside the segment ab, on the side away from the centroid of the solids drawn.
- `sp.circle3(c3, normal3, r, { color = '#FFFFFF', width = 2, fill = null, fillOpacity = 0.2, back = 'dash', sphere = null, segments = 96 })`: a circle in any plane, drawn as a projected ellipse. With `sphere: { c, r }` the arc on the far side of that sphere is drawn gray dashed (`back: 'dash'`) or not at all (`back: 'hide'`); without it the whole circle is solid. `set({ c, r, normal })` (instant).

**Solids.**
- `sp.polyhedron({ V, F, names = null, color = '#FFFFFF', width = 2, fill = null, fillOpacity = 0.2, faceFill = {}, hidden = 'dash' })` → `ph`. `V` 3D points (or function points), `F` faces as index arrays counterclockwise from outside; `names` one per vertex or null; `faceFill` maps a face index or name to `{ color, opacity }`; `hidden`: `'dash'` (gray dashed), `'hide'` or `'show'` (every edge solid). Back faces' fills are drawn at half their opacity. Members:
  - `vertex(i | name)` → function point (world); `vertex3(i | name)` → 3D point; `edge(i, j)` → its `E.PathMob`; `face(k | name)` → its fill mob.
  - `setV(V)` (instant; used by live handles); `moveBy(v3, { runTime = 0.8 })` → Anim (the whole solid slides; for pulling pieces apart) and its twin `placeBy(v3)`.
  - `fillFace(k | name, color | null, { opacity = 0.25, runTime = 0.6 })` → Anim; `flashFace(k | name)`, `flashEdge(i, j)` → Anim; `countEdges(order, { runTime = 2 })` → Anim (each edge lights white in the given order with a small gray number at its midpoint: 15-2, 15-3 and 15-5 `edges-q`, 15-3 `resolve`).
  - `items({ vertices = [], edges = [] })` → an array of `CH7.pick` items: a vertex item is `{ id: name, mob: the vertex's E.Dot, hit: a 22 px circle, copy(color), markAt() }`; an edge item `{ id: 'AB', mob: the edge's PathMob, hit: an 18 px wide stroke, copy(color), markAt() }`. Hidden vertices are pickable and drawn gray.
  - `cut(z)` → the cross-section points at height z (pure `cutZ` on the current `V`).
- `sp.box(corner3, [l, w, h], opts)` → `ph` for a rectangular solid with vertices in the order A (corner), B (+l along x), C (+l, +w), D (+w), then E, F, G, H above them, and faces named `bottom`, `top`, `front` (y = corner y), `back`, `left` (x = corner x), `right`. `opts.names: true` writes A to H. `setDims([l, w, h])` (instant), `toDims([l, w, h], { runTime = 0.8 })` → Anim.
- `sp.prism(base3, vec3, opts)` → `ph`: the base polygon (counterclockwise seen from above), its copy moved by `vec3` (the top), and the lateral faces; faces named `base`, `top`, `lat0`, `lat1`, … (lateral face i joins base vertices i and i + 1). `setVec(vec3)` (instant; the live lean in 15-3 `tilt`); `sweep({ runTime = 1.4 })` → Anim: the top starts on the base and slides along `vec3`, the lateral faces growing behind it, so every point of the base traces its segment.
- `sp.pyramid(base3, apex3, opts)` → `ph`, faces `base`, `lat0`, …; `setApex(p3)` (instant); `sweep({ runTime = 1.4 })` → Anim: 24 segments from the apex to points spread over the base draw in, then the lateral faces fill.
- `sp.cylinder({ c = [0, 0, 0], r = 1, h = 1, top = null, sides = 0, color = '#FFFFFF', baseFill = null, lateralFill = null, fillOpacity = 0.2 })` → `cy`. The bottom base is the circle of radius r about c in the plane z = c[2]; the top base is that circle moved by `top` (default `[0, 0, h]`). Drawn smooth: both base ellipses (a base whose face is not facing has its back arc gray dashed and its front arc solid; a facing base is solid all round) and the two silhouette segments, the generators where the lateral surface's normal is perpendicular to `toViewer` (found on 720 samples, then refined). With `sides = n > 0`, the regular n-prism inscribed in it (`ngon(n, r)` bases) is drawn white inside, its hidden edges dashed. `setSides(n, { runTime = 0.6 })` → Anim (the old prism fades as the new one draws; instant twin `placeSides(n)`); `set({ r, h, top, c })` (instant); `sweep({ runTime = 1.4 })` → Anim (the base disk slides up along `top`); `bases()` → the two base mobs, `lateral()` → the lateral fill mob; `axis({ color })` → a `seg` between the bases' centers.
- `sp.cone({ c = [0, 0, 0], r = 1, apex = [0, 0, 1], sides = 0, … })` → `co`: the base circle and the two tangent segments from the apex to the base ellipse (when the apex projects inside the ellipse there are none and the base is drawn solid); the base's back arc dashed when the base is not facing. `setApex(p3)`, `set({ r, c })` (instant); `setSides(n, …)` → Anim (the inscribed regular pyramid); `sweep()` → Anim (segments from the apex to the region fill in); `axis()`, `altitude({ color })` → `seg`s.
- `sp.sphere({ c = [0, 0, 0], r = 1, color = '#FFFFFF', fill = null, fillOpacity = 0.2, equator = true })` → `sh`: the outline circle (in this projection always a circle of radius r · scale), and when `equator` is true, its equator through `circle3` with `sphere: { c, r }` (front half solid, back half gray dashed). `set({ c, r })` (instant).

**Machines.**
- `sp.slicer({ solids, z, patch, color = '#5CD0B3', fillOpacity = 0.35, plane = true })` → `sl`. `solids` is an array of `ph`, `cy`, `co`, `sh` or `cv` (`sp.carve`) objects; `patch` `{ x: [x0, x1], y: [y0, y1] }` is the gray cutting plane's extent at height z (drawn when `plane` is true). At height z each solid's cross section is filled: a polygon for a `ph` (`cut(z)`), an ellipse for a cylinder, cone or sphere, a ring (outer and inner ellipse, even-odd fill) for a carved cylinder; nothing where the plane misses a solid. `setZ(z)` (instant; for live handles), `toZ(z, { runTime = 0.8 })` → Anim; `areas()` → the cross sections' true areas (3D, in square units) in `solids` order; `section(i)` → its mob; `slabs(n, { runTime = 1 })` → Anim splitting every solid into n thin slabs that part slightly and flash in matching pairs (15-4 `cav-q`), with `unslab()` → Anim.
- `sp.cubes({ origin = [0, 0, 0], cell = [1, 1, 1], n = [1, 1, 1], color = '#EE8FC6', fillOpacity = 0.25, grid = '#FFFFFF', gridOpacity = 0.5 })` → `cb`: the box origin + n·cell drawn as a ruled solid (its visible faces ruled into cells; small cells are never drawn one by one, so 12 × 12 × 12 is cheap). `fill({ by = 'layer', runTime = 1.6 })` → Anim: the filled part grows a layer at a time from the bottom (`'row'`: a row at a time; `'cell'`: one cell at a time, only when the count is at most 30), its top face ruled; `count()` → cells filled now; `setN([nx, ny, nz])` (instant) and `toN([nx, ny, nz], { runTime = 0.8 })` → Anim (15-8 `grow`); `setFilled(k)` (instant, k cells, for rebuilds); `partial: true` draws the cells cut by the box's far faces at 0.4 of `fillOpacity` (15-4 `not-whole`, where n may be fractional).
- `sp.stack({ base, h, count, shear = [0, 0, 0], color = '#EE8FC6', fillOpacity = 0.2 })` → `st`: `count` slabs of thickness h/count over `base` (an array of 3D points, or `{ circle: r, c }` for disks); slab i (0 at the bottom) is moved by `shear` · i/(count − 1). `setShear(v3)` (instant; live handles), `toShear(v3, { runTime = 1 })` → Anim; `slab(i)` → its mobs; `outline(true | false)` draws or drops the envelope's edges.
- `sp.carve({ c = [0, 0, 0], r = 1, h = 2, solidFill = '#EE8FC6', solidOpacity = 0.25, coneFill = null, coneOpacity = 0.35 })` → `cv`: a right cylinder of radius r and height h with two cones carved out, each with one of its bases for a base and both vertices at its center (c + [0, 0, h/2]). Drawn: the cylinder smooth, the two cones' silhouettes white inside it; the space between filled with `solidFill`, the cones with `coneFill` (null leaves them empty). `cylinder()`, `cones()` → the parts, for flashing and labeling.
- `sp.net(ph, { faces = 'all', root, hinges, view = { yaw: 0, pitch: 90 }, at = null })` → `nt`: a fold-and-unfold of the faces of `ph` (or a listed subset, such as only the lateral faces of a prism, 15-3 `label-q`). `root` is the face that stays put; `hinges` maps each other face to `[parentFace, i, j]`, the edge it turns about. `setT(t)` (instant; t = 0 folded as the solid, t = 1 flat in the root's plane); `unfold({ runTime = 2.4, turnView = true })` → Anim (every face turns about its hinge by t times its fold angle; with `turnView` the space turns to `view` at the same time); `fold(…)` → Anim (the reverse); `face(k)` → its mob, for fills and ruling; `rule(k, nu, nv)` draws gray lines splitting face k into nu × nv equal parts (15-8 `area-q`).

**Interaction.** Handles are `CH10.handle`s; `CH15` gives them projections. A projection is a function `xy → xy` (world), as `CH10.handle`'s `project` option expects.
- `sp.track.segment(a3, b3, { t0 = 0, t1 = 1, snaps = [], snapTol = 0.03 })`, `sp.track.arc(c3, u3, v3, r, { from = 0, to = 360, snaps = [], snapTol = 3 })` (the points c + r(u cos θ + v sin θ), θ in degrees; u and v unit and perpendicular) and `sp.track.circle(c3, u3, v3, r, opts)` (an arc with no ends: the param wraps) → `proj`. `proj(xy)` → the world point of the track whose projection is nearest xy (720 samples, then golden-section refinement), snapped when its param is within `snapTol` of a snap. It also has `param(xy)` (t, or θ in degrees), `at(param)` → world point (projected now), `point3(param)` → 3D point, `tangent(xy)` (unit, toward a larger param), `away(xy)` (a heading for a label), `snapWorld()` (`snapTol` in world units, for `CH10.handle`'s keys), and `turned()` → the total change of θ in degrees since it was made, counting both directions (circle and arc only; for "turned through 180°" counters). With `param` and `at`, `CH10.handle` keeps the handle's param, so after a `turnTo` the dot stays on the same 3D spot.
- `sp.onPlane(origin3, u3, v3, { disk = null, rect = null, snaps = [], snapTol = 0.15 })` → `proj`: `proj(xy)` → the world point of the plane point origin + a·u + b·v whose projection is xy (`view.unproject`), clamped to the disk |(a, b)| ≤ `disk` or to `rect: [a0, b0, a1, b1]`, snapped to the nearest `[a, b]` of `snaps` within `snapTol`. It deliberately has no `param`/`at` (`CH10.handle` keeps a plain world point; no Chapter 15 beat turns the view while such a handle is live). Extra: `ab(xy)` → `[a, b]`, `point3(xy)` → 3D point.
- `sp.spot(id, p3)`: an invisible 2 × 2 px HUD element with `data-spot="<id>"`, centered on the projection of p3 and following the view, so the checker can `h.dragSel('[data-handle="…"]', '[data-spot="<id>"]')` at every stage size. `sp.spots()` → ids; spots are removed with the space.
- `sp.orbit({ id, yaw = [-180, 180], pitch = [5, 60], degPerUnit = 15, region = null })` → `ob`: a transparent hit rectangle over `region` (default `sp.region(0.4, { anyView: true })`) with `data-orbit="<id>"`, `role="slider"`, `tabindex 0` and `aria-label` "Drag to turn the picture". Dragging moves yaw by −`degPerUnit` per world unit dragged right and pitch by `degPerUnit` per world unit dragged up, clamped to the ranges; the arrow keys turn it 5° (Shift 15°). The cursor is `grab` / `grabbing`. Members: `draft()` → `{ yaw, pitch }`, `setDraft({ yaw, pitch })` (instant, no event), `turned()` → the total |Δyaw| + |Δpitch| in degrees since it was made, `on('change' | 'release', fn)`, `lock()` (input ignored; the view stays), `unlock()`, `destroy()`. The orbit itself draws nothing.

### 4.5 `CH15.stepper(scene, opts)`: a HUD stepper

- `opts`: `{ id (required), values (required, an array of numbers), start = values[0], label = 'n' (KaTeX before the value: "n = 6"), fmt = (v) => String(v), place = 'bottom' (just above the caption band) | 'top', size = 22 }`.
- DOM: a row ◀ "label = value" ▶ with `data-stepper="<id>"`; the buttons are `data-step="-1"` and `data-step="1"`, each `role="button"` with `aria-label` "Fewer" / "More" and the 80 ms key spring (`KEY.down` / `KEY.up`); a button at the end of the list dims to gray and ignores taps. The left and right arrow keys press the buttons.
- Returns `{ value(), index(), on(fn) (fires fn({ value, index }) after each step), visited() → a Set of the values reached (start included), setDraft(v) (instant, no event), lock(), unlock(), show({ runTime = 0.5 }) → Anim, hide() → Anim, inset() → { bottom } | { top } px, destroy(), mobs }`.

### 4.6 Reused as they are (no new code)

- `CH10.handle`: every dragged point on a 3D figure, with `project` set to an `sp.track` or `sp.onPlane` projection.
- `CH10.readout`: live values (its `value` functions read `CH15` getters, such as `sl.areas()[0]` or `CH15.diag(l, 3, h)`).
- `CH10.eqs` (`add`, `note`, `replace` for every TransformMatchingTex step, `extra` for symbols that fly in), `CH10.card` (every named statement), `CH10.num` (number text).
- `CH8.list` (every takeaway), `W.options` (every multiple-choice guess, `markWrong` on the your turns), `CH7.pick` (15-1 `meet-q`, 15-2 `opposite-q`, 15-4 `alt-q`, with `sp.seg` mobs or `ph.items`).

Kept lesson-local (one lesson each), in each lesson's `src/figures.js`, built from the primitives above or from plain `E` mobs:
- 15-1: the impossible staircase (2D line art; a real solid cannot be impossible) and the real 16-step loop.
- 15-2: the closet and the skis (an `sp.box` and a thick `sp.seg`).
- 15-5: the six pyramids of the cube.
- 15-6: the stand-in for the painting (2D) and the unrolled cylinder (D29).
- 15-7: the sphere's mesh of tiny cells and their "pyramids".
- 15-8: the block figures and the bones.

### 4.7 Tests

- `lessons/shared/test/ch15.test.mjs` (Node) checks every test value in §4.3; that `ngon` returns n points at distance r from c (1e-12); that `cutZ` returns `[]` above and below a solid; that `hiddenEdges` of a box at the default view gives the edges at its vertex with the smallest depth, and that turning yaw by 180° (pitch unchanged) gives the three edges at the bottom vertex across from it, (1, 0, 0) for the unit cube; that `faceNormal` of a face listed clockwise is the negative of the counterclockwise one; and that `view.unproject` inverts `project` on 20 random plane points (1e-9).
- Browser checks in the same file, the way `ch6.test.mjs` does them:
  - after `sp.turnTo({ yaw: 60, pitch: 30 }).finish()`, every `sp.at(p3)()` equals `CH15.view({ yaw: 60, pitch: 30, scale, at }).project(p3)`, and the hidden edges of a box are the three at its farthest vertex;
  - `sp.region(0.4, { anyView: true })` is the same before and after a turn;
  - a `CH10.handle` on `sp.track.circle` keeps the same 3D point (`point3(param)`) through `turnTo(...).finish()`; `turned()` reads 180 after the handle is set to θ = 90 and then θ = 180 from 0;
  - `sp.onPlane` with `disk: 2` never yields `ab` longer than 2;
  - `prism.sweep().finish()`, `cylinder.setSides(48).finish()`, `cubes.fill().finish()` (k = 1,728 cells counted), `stack.toShear(v).finish()` and `net.unfold().finish()` each equal their instant twins (`setVec`, `placeSides`, `setFilled`, `setShear`, `setT(1)`) point for point;
  - `slicer.areas()` for a prism equals `CH15.polyArea` of its base at every z inside it, for a sphere of radius 2 at d = 1 equals 3π, and for `sp.carve` of radius 2 at d = 1 equals 3π;
  - every `sp.spot` has `data-spot`, the orbit's hit area has `data-orbit`, each stepper button has `data-step`; a tap on `data-step="1"` fires `on` once and adds the next value to `visited()`; after `lock()` taps are ignored;
  - `CH15.stepper`, `CH10.readout`, `CH10.eqs` and `CH10.card` together fit at 360×740 and 1093×530 without overflow.

---

## 5. Decisions

Each open question, decided with the most faithful default.

- **D1 Statement names.** The source numbers its theorems and postulates. We name each by what it says (the table in §2.2): Intersecting Planes Postulate, Box Diagonal Theorem, Cube Diagonal Corollary, Box Volume Postulate, Cavalieri's Principle, Prism Volume Postulate, Cube Volume Corollary, Pyramid Volume Theorem, Cylinder Volume Theorem, Cone Volume Theorem, Sphere Volume Theorem, Sphere Area Theorem, Similar Solids Area Theorem and Similar Solids Volume Theorem.
  - Each name is given once, where the statement first appears, and used unchanged afterward.
  - Definitions get a card with "(definition)" in the name only where §2.2 lists one. Words defined in a caption get no card.
- **D2 Artwork, photographs and real people.**
  - Never redrawn. Each gets a stand-in of our own, with a gray caption line naming the original:
    - M. C. Escher's print *Ascending and Descending* (15.1): a staircase of four flights in plain line art.
    - The photograph of the Devil's Postpile (15.3): three hexagonal prisms.
    - The photograph of 22 students in a telephone booth (15.4): an empty 3 × 3 × 7 box.
    - The photograph of the Great Pyramid (15.5): a square pyramid with about its proportions.
    - René Magritte's painting *Euclidean Walks* (15.6): the tower with its cone roof and the street as a triangle, in white and gray.
    - The photograph of Luke Roberts and his ball of string (15.7): a sphere 3 feet across.
  - The brick cartoon (15.2) and the Gulliver cartoon (15.8) are not used. 15.8's figures are rebuilt from the text (D38).
  - No real person's likeness is drawn; the booth, the pyramid and the ball have no people.
  - Named on screen: M. C. Escher, René Magritte, Luke Roberts (the people the source names with their pictures); Dilcue, Ollie and Alice (the problems' characters); Gulliver and the Lilliputians. Historians, Cavalieri's life, and the sources of the pictures stay in the teacher's guides.
- **D3 Held guesses.**
  - Every hook guess is held and judged in its lesson's `resolve`: `stairs-q`, `skis-q`, 15-3 `edges-q`, `share-q`, 15-5 `box-q`, `street-q`, `weight-q`, `food-q`.
  - Every other guess is revealed at once, because the source answers it on the spot.
  - In every lesson the order is your turn, its explanation, `resolve`, then takeaway and teaser. There are no exceptions in this chapter.
- **D4 Colors.** The chapter roles of §2.3: gold height, teal bases and cross sections, pink volume, periwinkle surface area, lavender radius.
  - Where a lesson has no such quantity yet (15.1, 15.2), the color is lent to one other role. Each lesson's table names it, and no color means two things in one lesson.
  - Points and vertex letters are always white. Planes are always gray.
  - Water, rock and string are white and gray, never blue, so blue keeps meaning "the truth".
- **D5 Notation.**
  - α for area, as the course has used since its area lessons, so the sphere's surface area is α = 4πr². The source's lowercase letters are not used.
  - V, B, h, l, w, h, e and r as in the source.
  - Planes are "plane A" in captions and a gray-framed capital in figures, so a plane is never mistaken for a point.
  - "Lateral area" and "total area" stay in words; they get no letters.
- **D6 The Intersecting Planes Postulate.** The source says it "assumes" that two planes that meet share a line, without a number. Because the lesson puts it on a card and later lessons rely on it (the edge of a box is where two faces meet), it gets a name. The caption says "we assume", as the source does.
- **D7 Confessions.** Only 15.7 has one (D34). Elsewhere nothing is drawn, said or skipped and later taken back:
  - 15.3 says plainly that the bases' congruence "can be shown".
  - 15.5 says plainly that the three pieces' equal volumes are not proved here.
  - 15.6 says plainly that the two volume theorems are stated without proof.
  - None of these is a take-back, so none gets "I have to confess".
- **D8 15.1's rebuilt figures.** The figures for the problems on lines ℓ, m, n and o through P are lost. We rebuild them only from what the problems state: ℓ ⊥ plane A at P (`foot-q`, `spin`); m through P but not perpendicular (`lean`); n and o in plane A through P. The problems on GE and on WL and WR, and the staircase figure with planes A–G and lines x, y, z, are not rebuilt; where their text survives they are guide follow-ups.
  - `meet-q` and `tilt` re-show the source's railing (a line parallel to the ground) beside lines that are not, as one-line counterexamples.
  - `resolve-climb`'s real 16-step loop shows the source's point (the treads of a real staircase lie in parallel planes, so it cannot return to its start at the same level). Its sizes are ours.
- **D9 No equation in 15.1.** The lesson has definitions and one assumption and no computation, so habit (c) is absent. Nothing is invented to fill it.
- **D10 The Box Diagonal Theorem's letters.**
  - The box's vertices are A to H in the source's order: A, B, C, D around the bottom; E, F, G, H above them. So A and G, and B and H, are opposite.
  - x is the solid's diagonal AG and y is the bottom's diagonal AC, as in the source.
  - The derivation is the source's: the Pythagorean Theorem twice, then the root that isn't negative.
- **D11 Equation steps that move a group.** These steps move a whole group as one piece, which counts within the "about 3 symbols" budget:
  - 15.2 `your-turn-why`: "BH = √75 = 5√3" in one replace.
  - 15.7 `sum`: B₁, B₂, B₃, … gather into α.
  - 15.8 `area-net`: each 2 · 2 gathers into one 4 in front.
  Every other step changes at most 3 symbols.
- **D12 The skis "as shown".** The figure is lost. The problem gives two hints, √5 ≈ 2.24 and √10 ≈ 3.16. These fit the diagonals of the closet's two kinds of wall: 3√5 ≈ 6.71 for the 3-by-6 side wall and 2√10 ≈ 6.32 for the 2-by-6 back wall.
  - We show the skis across the longer one, the side wall, where they miss by only 1½ inches. That makes the hook sharp.
  - The back wall's diagonal (2√10 ≈ 6.32) is shorter still. It appears only in the teacher's guide, with the √10 hint.
  - The closet's diagonal √49 = 7 > 6⅚ resolves the hook.
- **D13 15.2's `stretch` explore.**
  - w stays 3, so two handles (l and h) are enough and each drag is along one edge.
  - The bounds l ∈ [3, 7] and h ∈ [1, 5] keep the closet's own sizes (2, 3, 6) out of reach. The explore never shows the hook's answer 7 before `resolve`.
  - The spots give √61 ≈ 7.81.
- **D14 Drawing in space.**
  - Every solid is drawn in a parallel (orthographic) view, as the source's drawings are. Parallel edges stay parallel, so "parallel" can be read off the picture.
  - The default view is yaw −30°, pitch 20°.
  - Hidden edges are gray and dashed, as the course's cube was drawn in the lesson on parallel and perpendicular lines.
  - No perspective view anywhere (see the list at the end).
  - The two orbits (15.1 `turn`, 15.2 `turn`) only show the source's own solid from other sides.
- **D15 15.3's lost figures.** "Is it a prism?" and "complete the prism" lost their figures, and the right-triangle prism lost its numbers. None is rebuilt and none becomes a beat.
  - The pattern of six squares and two hexagons, and Ollie and Alice, survive whole and are used.
  - The your turn's answer is 5 faces, a triangular prism. The tempting 4 is Ollie's, and Alice's point is why it fails.
- **D16 15.3's sizes.** The Postpile's "60 feet" is the source's. The columns' proportions, the match box's sizes and the label's band are ours (measurements).
  - The pattern is drawn with s = 1.5, but every answer is in s, as the source asks: lateral area 6s², total area 6s² + 3√3 s² ≈ 11.2 s².
- **D17 Units.** Feet and inches where the source uses them (15.2, 15.4, 15.7, 15.8), centimeters for the 10-by-20-by-15 box.
  - "Cubic foot" and "ft³" first appear in 15.4 `unit-cube`.
  - Approximate values say "about" or "≈", rounded as the source rounds: 6.71, 2.86, 14.1, 733.
- **D18 15.4's deck and its two prisms.**
  - Two lines of the deck-of-cards passage are lost. The lesson completes it only with what the next paragraph states: the cards pushed straight keep the same base and the same altitude, so the same volume.
  - The figure for the two prisms with equal cross sections is lost. `cav-q` rebuilds it from the statement as a right square prism (3 by 3) and an oblique right-triangle prism (legs 3 and 6), both with base area 9 and altitude 5. These numbers are ours; they are measurements.
  - The garage, the swimming pool and the concrete steps lost some numbers. They are guide follow-ups only where they survive (one step is 8 in by 30 in).
- **D19 The volume postulates.** The source assumes V = lwh, then V = Bh for every prism. We name them the Box Volume Postulate and the Prism Volume Postulate, and V = e³ the Cube Volume Corollary.
  - Each card says "we assume", as the source does.
  - The deck and Cavalieri's Principle are the reasons the lesson gives, not proofs.
- **D20 Cavalieri's Principle.** It keeps its historical name, the source's. Bonaventura Cavalieri and his dates are background in the teacher's guide only.
- **D21 15.5's dissection.**
  - The letters are ours: the prism JKL-PMN with P above J, and the pieces P-JKL (the original), P-KLM and L-PMN. The source's own letters spell a word, which we do not copy.
  - The construction is the source's: add two edges parallel and equal to one lateral edge, then cut.
  - The lesson states that the three pieces have equal volumes and says plainly that this is not proved here, as the source does.
- **D22 15.5's `lean` explore.** The vertex slides in the plane at height h, and the cross section at half height keeps area 2.25. This is Cavalieri's Principle, already stated, applied to the source's own pyramid (the problem about two pyramids with equal cross sections). The question itself stays a guide follow-up.
- **D23 No new practice.** Problems not used never become beats; each lesson has exactly one your turn. Where a problem's text and numbers survive, it becomes a follow-up in the teacher's guide, with its answer worked out there.
- **D24 15.5's lost numbers.** The volume problems and the three rectangular pyramids lost their numbers and are not used.
  - The six pyramids in a cube survive whole and are the your turn: ⅓ · 6² · 3 = 36. The tempting 72 uses the cube's edge 6 as the height.
  - The regular pyramid with base edges 16 and altitude 15 survives and is the worked example: V = 1,280, PE = 17, lateral area 544.
- **D25 Letters in 15.5 and 15.6.** P is always a pyramid's or cone's vertex and O the center of a base, as in the source's example (altitude PO). E is the midpoint of a base edge.
- **D26 Round solids.**
  - Cylinders, cones and spheres are drawn smooth: base ellipses with their back arcs gray dashed, and the outline segments where the curved surface turns away.
  - The approximating prisms and pyramids appear only inside them, in 15.6 `many-sides` and `cone-sides`, where the source's argument needs them.
  - The stepper stops at 48 sides; 48 already looks round.
- **D27 15.6's resolve.** The source asks whether the street's edges meet. The lesson answers from above: seen from straight overhead, the street is a strip between parallel lines.
  - It does not build a perspective camera (see the list at the end).
  - The caption gives the reason in one line: far things look small.
- **D28 15.6's lost numbers and the leaning cylinder.** The volume problems lost their numbers and are not used.
  - In `oblique-q` solid A is the source's cylinder (radius 3, altitude 7). Solid B's drawing is lost. We draw it as a leaning cylinder built from 28 thin disks, which is what the problem's equal cross sections describe. The answer, 63π, follows from Cavalieri's Principle.
- **D29 The unrolled cylinder.** The flattened lateral surface is the source's own figure (a rectangle 2πr by h). It is lesson-local in `figures.js` because only 15.6 uses it. No cone is unrolled (see the list at the end).
- **D30 Doubling a cone.** The source asks what happens to a cone's volume when its altitude, its radius or both are doubled.
  - `double-q` asks one of them (the radius), and `double` lets the learner try all three with two bounded handles: ×2, ×4, ×8.
  - The snaps (1.5 ↔ 3 and 3 ↔ 6) make the doubled sizes easy to hit.
- **D31 The ball of string.** The numbers are the source's: 3 feet across, 0.03 pound per cubic inch.
  - V = ⁴⁄₃π(1.5)³ = 4.5π ≈ 14.14 ft³; 14.14 · 1,728 ≈ 24,429 in³; · 0.03 ≈ 733 lb.
  - The options are about 70, 730 and 7,300 pounds, a factor of 10 apart. A learner who forgets the 1,728 lands far off.
- **D32 15.7's twin figure.** The sphere and the carved cylinder rest on one plane, side by side, at one scale, as the source describes. One cutting plane spans both, so the two cross sections are always at the same height. The drag stays inside both solids (c ∈ [0.1, 3.9]).
- **D33 15.7's surface area.** The last lines of the argument are lost. The lesson writes only what the surviving text states:
  - each "pyramid" holds ⅓Br;
  - their volumes add up to the sphere's;
  - their bases make up its surface.
  So ⅓αr = ⁴⁄₃πr³ and α = 4πr². No other step is added.
- **D34 15.7's confession.** It is genuine. The lesson calls the cells "polygons" and builds "pyramids" on them, then takes that back, as the source does: no straight segment lies on a sphere, so neither does such a pyramid, and the argument is not a proof. Calculus, which the source names, gives the same result. It is the only confession in the chapter.
- **D35 15.7's your turn.** The source's cone has the sphere's radius and the sphere's height (its diameter 2r): ⅓πr²(2r) = ⅔πr³, half of ⁴⁄₃πr³.
  - The tempting "one third" is the cone's share of a cylinder.
  - The cylinders outlined after the pick show both shares.
- **D36 15.8's `grow` stepper.** k takes only the whole values 1 to 4, because box kA must hold whole copies of box A to be counted. No continuous slider (see the list at the end).
- **D37 15.8's bones.** The source's bones are drawn as plain line art: a shaft (a cylinder) with two knobs at each end. They are lesson-local.
  - The source's argument: strength grows with the cross section's area (3² = 9), weight with the volume (3³ = 27).
  - So the small skeleton supports its weight better. The tempting answers are "the bigger animal's" (its bones are stronger) and "both equally well".
- **D38 Gulliver.** The cartoon is not used.
  - Gulliver and a Lilliputian are two plain block figures (boxes for legs, body, arms and head, no faces or clothes), 12 to 1, as the source's text states.
  - `resolve-fill` fills Gulliver's body box with 12 × 12 × 12 copies of the Lilliputian's: 1,728.
- **D39 The cans.** The heights (8 and 12 inches) and prices (24¢ and 72¢) are the source's.
  - The radii 3 and 4.5 are ours, in the same 1.5 ratio, because the cans are similar.
  - The company's name is not used.
  - The colossal can holds 1.5³ = 3.375 times as much for 3 times the price, so it is the better buy. The tempting answer is the large one.
- **D40 The chapter's last teaser.** 15.8 points to the next chapter, geometry on a sphere: two great circles always meet, so what becomes of parallel lines? It names no chapter number.
- **D41 Loading.** `ch15.js` is listed per lesson in `lesson.config.json`, as `ch6.js` is. `build.mjs` and the other chapters' pages are untouched. Chapter 15 needs `CH10` (already shared) and no chapter file that lives only in other worktrees.
- **D42 Beat counts.**
  - Designed beats (plus the quote): 15-1 32, 15-2 33, 15-3 29, 15-4 29, 15-5 28, 15-6 29, 15-7 29, 15-8 26.
  - None reaches 45.
  - Each trick adds at most 3 beats (need, idea, and at most one setup).
  - 15.8 is the shortest because its source lesson has the fewest new ideas, and no practice is added to pad it.

---

## NOT IN THE BOOK (needs the owner's OK)

Teaching devices the source does not use. None is planned in or built; each would need the owner's OK.

- **15.1** Explaining how the impossible staircase is drawn (where the trick hides), or showing any figure in perspective.
- **15.2** A draggable pair of skis that the learner turns inside the closet to search for a fit. The plan only shows the two placements the source discusses.
- **15.4 and 15.5** Pouring sand or water from one solid into another to compare volumes, or filling a prism with the contents of three pyramids. The source argues with cards, cross sections and cutting.
- **15.5** A proof that the three pyramids cut from the prism have equal volumes. The source states it without proof.
- **15.6** Unrolling a cone into a sector and deriving its lateral area πrl. Also a perspective camera that renders the painting's street in 3D.
- **15.7**
  - Archimedes' balancing (lever) argument for the sphere's volume.
  - The orange-peel demonstration that the surface covers four great circles.
  - A doubling explore for spheres (radius x against 2x). The source's doubling questions on spheres stay guide follow-ups.
- **15.8** A continuous k slider that scales an animal or a person and shows area and weight changing live. The source compares fixed pairs only.
