# Algebra 2 & Precalculus: course design

## Intent

QuantL gets its second course. Algebra 2 and Precalculus overlap so much that they are one course, **Algebra 2 &
Precalculus**, which follows the course book section by section, the way Geometry follows its book. Every section
becomes a full lesson in the 3Blue1Brown style the Geometry lessons use: a quote, a hook, guesses before reveals,
one "your turn", a takeaway, a teaser, a teacher's guide and an end-of-lesson summary.

What this course adds that Geometry did not need is **graphs that move**. Most of the course is about functions, and the
book leans on a graphing calculator to show them. Our lessons replace every calculator step with an animated,
draggable graph, so a student sees a curve shift, stretch, flip or bend instead of reading a window setting.

The audience is the same: mostly high schoolers, on Windows laptops and phones.

## Goals

- **87 lessons, one per section, in book order** (the list is below). Each lesson's title is the section's heading.
  The first four sections (real numbers, exponents and radicals, algebraic expressions, rational expressions) are
  full lessons too, not a quick review.
- **A shared graph kit** (described below), designed once and used by every chapter, so a parabola in Chapter 3 and a
  sine wave in Chapter 5 look and behave the same.
- **A pilot first:** 2.6 Transformations of Functions, built on the kit, shown to the user before any chapter is built.
- **The home shows five courses instead of six:** Algebra 2 and Precalculus become one point on the Learn line.
- Everything Geometry lessons have: Learn and Teach modes, a teacher's guide, an end-of-lesson summary, a quote,
  progress saved on the device.

## Non-goals

- No lessons for the book's opening chapter on problem solving, its chapter reviews and tests, its modeling and project
  pages between chapters, or its appendices. The geometry review appendix is covered by our Geometry course. The web
  appendices on significant figures and calculator use have no place here.
- No calculator instructions anywhere. Where the book says "graph this on a calculator", the lesson draws the graph.
- No new daily-game content. The game stays Geometry's.
- No change to Geometry's lessons, other than the shared files they already use (see "How the site gains a course").
- No other course is started (Algebra 1, Calculus and Statistics wait for their books).

## Anti-goals

These would make the course a failure even if every lesson builds and passes its checks:

- **A lesson that is a wall of algebra.** Chapters 1, 3, 4, 7, 10 and 12 are symbol-heavy. Each lesson must show the
  manipulation moving (terms sliding, cancelling, regrouping, colored by role), never a static column of steps.
- **A graph that lies.** A curve drawn straight across a vertical asymptote (tangent, rational functions, the
  logarithm near 0), a hole that is not drawn, a sampled curve that misses a sharp turn, or a zoom that shows
  rounding noise. The kit must make these impossible by default, not leave them to each lesson.
- **An answer checker that marks a right answer wrong.** `1/2` vs `0.5`, `x(x+1)` vs `x^2+x` where the task does not
  ask for a form, `sqrt(8)` vs `2sqrt(2)`. Being marked wrong for a correct answer is the fastest way to lose a high
  schooler.
- **Copying the book.** Same rule as Geometry: no text, figures or exercise wording from it, no page or exercise
  numbers, and the book and its author are never named anywhere visible or in the repository.
- **Generic examples.** A hook must come from the section's own worked examples or applications (numbers and names
  changed), not a made-up "a ball is thrown" stand-in.

## Constraints

- **The book:** the user's uploaded copy of the course book (13 chapters, 87 sections). It is never committed: the repo
  is public. Lane briefs give its location in the scratchpad. Chapter plans describe examples in our own words.
- **Never name the book or its author.** Plans, code, comments, guides and commit messages call it "the course book".
- **US spelling. "I have to confess" only where a lesson takes something back.**
- **Colors** (the same rules as Geometry, plus the course's own assignments below):
  - yellow `#FFFF00` for guesses; blue `#58C4DD` for truth;
  - green `#83c167` and red `#fc6255` only for right/wrong;
  - palette: gold `#F0AC5F`, pink `#EE8FC6`, teal `#5CD0B3`, lavender `#C08CE8`, periwinkle `#8C93F5`, gray `#888888`;
  - black background.
- **Devices:** Windows laptops (mouse, wheel, trackpad, keyboard) and phones (touch, portrait and sideways), at the
  player's existing sizes.
- **Lessons' security policy:** lessons are single built pages with hashed scripts and styles, `data:` images only, and
  no network calls. The kit lives in `lessons/shared/src` and is inlined by the build like everything else there.

## Approaches

1. **One lesson per section, with a course-wide graph kit and a pilot first (chosen).** The user asked for full
   lessons for every section and approved this plan. One kit means every chapter shares the same plane, curves and
   answer checker; the pilot settles the look before 87 lessons depend on it.
2. **Merge the early review sections into a few lessons.** Shorter course, but the user chose full lessons for
   1.1–1.4, so this is out.
3. **Per-chapter widget files with no course kit, as Geometry did (`ch4.js` … `ch17.js`).** Worked for Geometry,
   whose chapters draw different things. Here 11 of 13 chapters draw on the same coordinate plane; per-chapter files
   would copy the plane, the sampler and the checker thirteen times and drift apart.

## The lessons

Folders sit next to Geometry's in `lessons/`, named `ap-NN-M-slug`. The `ap-` prefix keeps them apart from Geometry's
`NN-M-slug` folders everywhere a folder name is a key (saved progress, quotes, thumbnails, the site's `/learn/<dir>/`
pages) while keeping the flat layout the build and the site's `/learn/*` header rule already expect.

The chapter titles are the book's.

**Chapter 1. Fundamentals**

| § | Folder | Title |
|---|---|---|
| 1.1 | `ap-01-1-real-numbers` | Real Numbers |
| 1.2 | `ap-01-2-exponents-and-radicals` | Exponents and Radicals |
| 1.3 | `ap-01-3-algebraic-expressions` | Algebraic Expressions |
| 1.4 | `ap-01-4-rational-expressions` | Rational Expressions |
| 1.5 | `ap-01-5-equations` | Equations |
| 1.6 | `ap-01-6-complex-numbers` | Complex Numbers |
| 1.7 | `ap-01-7-modeling-with-equations` | Modeling with Equations |
| 1.8 | `ap-01-8-inequalities` | Inequalities |
| 1.9 | `ap-01-9-the-coordinate-plane-graphs-of-equations-circles` | The Coordinate Plane; Graphs of Equations; Circles |
| 1.10 | `ap-01-10-lines` | Lines |
| 1.11 | `ap-01-11-solving-equations-and-inequalities-graphically` | Solving Equations and Inequalities Graphically |
| 1.12 | `ap-01-12-modeling-variation` | Modeling Variation |

**Chapter 2. Functions**

| § | Folder | Title |
|---|---|---|
| 2.1 | `ap-02-1-functions` | Functions |
| 2.2 | `ap-02-2-graphs-of-functions` | Graphs of Functions |
| 2.3 | `ap-02-3-getting-information-from-the-graph-of-a-function` | Getting Information from the Graph of a Function |
| 2.4 | `ap-02-4-average-rate-of-change-of-a-function` | Average Rate of Change of a Function |
| 2.5 | `ap-02-5-linear-functions-and-models` | Linear Functions and Models |
| 2.6 | `ap-02-6-transformations-of-functions` | Transformations of Functions |
| 2.7 | `ap-02-7-combining-functions` | Combining Functions |
| 2.8 | `ap-02-8-one-to-one-functions-and-their-inverses` | One-to-One Functions and Their Inverses |

**Chapter 3. Polynomial and Rational Functions**

| § | Folder | Title |
|---|---|---|
| 3.1 | `ap-03-1-quadratic-functions-and-models` | Quadratic Functions and Models |
| 3.2 | `ap-03-2-polynomial-functions-and-their-graphs` | Polynomial Functions and Their Graphs |
| 3.3 | `ap-03-3-dividing-polynomials` | Dividing Polynomials |
| 3.4 | `ap-03-4-real-zeros-of-polynomials` | Real Zeros of Polynomials |
| 3.5 | `ap-03-5-complex-zeros-and-the-fundamental-theorem-of-algebra` | Complex Zeros and the Fundamental Theorem of Algebra |
| 3.6 | `ap-03-6-rational-functions` | Rational Functions |
| 3.7 | `ap-03-7-polynomial-and-rational-inequalities` | Polynomial and Rational Inequalities |

**Chapter 4. Exponential and Logarithmic Functions**

| § | Folder | Title |
|---|---|---|
| 4.1 | `ap-04-1-exponential-functions` | Exponential Functions |
| 4.2 | `ap-04-2-the-natural-exponential-function` | The Natural Exponential Function |
| 4.3 | `ap-04-3-logarithmic-functions` | Logarithmic Functions |
| 4.4 | `ap-04-4-laws-of-logarithms` | Laws of Logarithms |
| 4.5 | `ap-04-5-exponential-and-logarithmic-equations` | Exponential and Logarithmic Equations |
| 4.6 | `ap-04-6-modeling-with-exponential-functions` | Modeling with Exponential Functions |
| 4.7 | `ap-04-7-logarithmic-scales` | Logarithmic Scales |

**Chapter 5. Trigonometric Functions: Unit Circle Approach**

| § | Folder | Title |
|---|---|---|
| 5.1 | `ap-05-1-the-unit-circle` | The Unit Circle |
| 5.2 | `ap-05-2-trigonometric-functions-of-real-numbers` | Trigonometric Functions of Real Numbers |
| 5.3 | `ap-05-3-trigonometric-graphs` | Trigonometric Graphs |
| 5.4 | `ap-05-4-more-trigonometric-graphs` | More Trigonometric Graphs |
| 5.5 | `ap-05-5-inverse-trigonometric-functions-and-their-graphs` | Inverse Trigonometric Functions and Their Graphs |
| 5.6 | `ap-05-6-modeling-harmonic-motion` | Modeling Harmonic Motion |

**Chapter 6. Trigonometric Functions: Right Triangle Approach**

| § | Folder | Title |
|---|---|---|
| 6.1 | `ap-06-1-angle-measure` | Angle Measure |
| 6.2 | `ap-06-2-trigonometry-of-right-triangles` | Trigonometry of Right Triangles |
| 6.3 | `ap-06-3-trigonometric-functions-of-angles` | Trigonometric Functions of Angles |
| 6.4 | `ap-06-4-inverse-trigonometric-functions-and-right-triangles` | Inverse Trigonometric Functions and Right Triangles |
| 6.5 | `ap-06-5-the-law-of-sines` | The Law of Sines |
| 6.6 | `ap-06-6-the-law-of-cosines` | The Law of Cosines |

**Chapter 7. Analytic Trigonometry**

| § | Folder | Title |
|---|---|---|
| 7.1 | `ap-07-1-trigonometric-identities` | Trigonometric Identities |
| 7.2 | `ap-07-2-addition-and-subtraction-formulas` | Addition and Subtraction Formulas |
| 7.3 | `ap-07-3-double-angle-half-angle-and-product-sum-formulas` | Double-Angle, Half-Angle, and Product-Sum Formulas |
| 7.4 | `ap-07-4-basic-trigonometric-equations` | Basic Trigonometric Equations |
| 7.5 | `ap-07-5-more-trigonometric-equations` | More Trigonometric Equations |

**Chapter 8. Polar Coordinates and Parametric Equations**

| § | Folder | Title |
|---|---|---|
| 8.1 | `ap-08-1-polar-coordinates` | Polar Coordinates |
| 8.2 | `ap-08-2-graphs-of-polar-equations` | Graphs of Polar Equations |
| 8.3 | `ap-08-3-polar-form-of-complex-numbers-de-moivres-theorem` | Polar Form of Complex Numbers; De Moivre's Theorem |
| 8.4 | `ap-08-4-plane-curves-and-parametric-equations` | Plane Curves and Parametric Equations |

**Chapter 9. Vectors in Two and Three Dimensions**

| § | Folder | Title |
|---|---|---|
| 9.1 | `ap-09-1-vectors-in-two-dimensions` | Vectors in Two Dimensions |
| 9.2 | `ap-09-2-the-dot-product` | The Dot Product |
| 9.3 | `ap-09-3-three-dimensional-coordinate-geometry` | Three-Dimensional Coordinate Geometry |
| 9.4 | `ap-09-4-vectors-in-three-dimensions` | Vectors in Three Dimensions |
| 9.5 | `ap-09-5-the-cross-product` | The Cross Product |
| 9.6 | `ap-09-6-equations-of-lines-and-planes` | Equations of Lines and Planes |

**Chapter 10. Systems of Equations and Inequalities**

| § | Folder | Title |
|---|---|---|
| 10.1 | `ap-10-1-systems-of-linear-equations-in-two-variables` | Systems of Linear Equations in Two Variables |
| 10.2 | `ap-10-2-systems-of-linear-equations-in-several-variables` | Systems of Linear Equations in Several Variables |
| 10.3 | `ap-10-3-matrices-and-systems-of-linear-equations` | Matrices and Systems of Linear Equations |
| 10.4 | `ap-10-4-the-algebra-of-matrices` | The Algebra of Matrices |
| 10.5 | `ap-10-5-inverses-of-matrices-and-matrix-equations` | Inverses of Matrices and Matrix Equations |
| 10.6 | `ap-10-6-determinants-and-cramers-rule` | Determinants and Cramer's Rule |
| 10.7 | `ap-10-7-partial-fractions` | Partial Fractions |
| 10.8 | `ap-10-8-systems-of-nonlinear-equations` | Systems of Nonlinear Equations |
| 10.9 | `ap-10-9-systems-of-inequalities` | Systems of Inequalities |

**Chapter 11. Conic Sections**

| § | Folder | Title |
|---|---|---|
| 11.1 | `ap-11-1-parabolas` | Parabolas |
| 11.2 | `ap-11-2-ellipses` | Ellipses |
| 11.3 | `ap-11-3-hyperbolas` | Hyperbolas |
| 11.4 | `ap-11-4-shifted-conics` | Shifted Conics |
| 11.5 | `ap-11-5-rotation-of-axes` | Rotation of Axes |
| 11.6 | `ap-11-6-polar-equations-of-conics` | Polar Equations of Conics |

**Chapter 12. Sequences and Series**

| § | Folder | Title |
|---|---|---|
| 12.1 | `ap-12-1-sequences-and-summation-notation` | Sequences and Summation Notation |
| 12.2 | `ap-12-2-arithmetic-sequences` | Arithmetic Sequences |
| 12.3 | `ap-12-3-geometric-sequences` | Geometric Sequences |
| 12.4 | `ap-12-4-mathematics-of-finance` | Mathematics of Finance |
| 12.5 | `ap-12-5-mathematical-induction` | Mathematical Induction |
| 12.6 | `ap-12-6-the-binomial-theorem` | The Binomial Theorem |

**Chapter 13. Limits: A Preview of Calculus**

| § | Folder | Title |
|---|---|---|
| 13.1 | `ap-13-1-finding-limits-numerically-and-graphically` | Finding Limits Numerically and Graphically |
| 13.2 | `ap-13-2-finding-limits-algebraically` | Finding Limits Algebraically |
| 13.3 | `ap-13-3-tangent-lines-and-derivatives` | Tangent Lines and Derivatives |
| 13.4 | `ap-13-4-limits-at-infinity-limits-of-sequences` | Limits at Infinity; Limits of Sequences |
| 13.5 | `ap-13-5-areas` | Areas |

**About the two trigonometry chapters.** The book teaches trigonometry twice: first from the unit circle (Chapter 5),
then from right triangles (Chapter 6). We keep both, in book order. Chapter 6 lessons open by connecting back to the
Chapter 5 picture (the same angle on the unit circle and in a right triangle) instead of starting over. 5.5 and 6.4
both cover inverse trigonometric functions; 5.5 is about the graphs and restricted domains, 6.4 about finding angles
in triangles, and neither repeats the other's hook.

## What every lesson shares

The rules are Geometry's, unchanged:

- **Beats:** beat 1 is the quote; then the hook (from the section's own examples, numbers and names changed); guesses
  before reveals; "I have to confess" only where something is taken back; exactly one "your turn"; the hook resolved;
  a takeaway; a teaser for the next lesson; then the end-of-lesson summary (the shared `summary.js` component being
  rolled out now).
- **Teacher's guide:** every lesson has one, with the same `{learn, teach, ask, answer}` shape.
- **Files per lesson:** `lesson.config.json`, `src/figures.js`, `src/lesson.js`, `src/guide.js`, `check.config.mjs`
  and tests, as in Geometry.
- **Quotes:** one per lesson in `lessons/shared/quotes.json`, keyed by folder; none repeats a quote already used by
  any lesson in either course.
- **Text budgets, layout and devices:** Geometry's chapter-plan rules (§2.5–2.6 of any Geometry chapter plan) apply
  as written.

### Colors in this course

Fixed across all 13 chapters, so a student learns them once:

| What | Color |
|---|---|
| Axes, grid, tick labels | gray `#888888` (grid lines at reduced opacity) |
| The true graph, once revealed | blue `#58C4DD` |
| A curve or point the student predicts or drags as a guess | yellow `#FFFF00` |
| The x-direction: horizontal shifts and stretches, cosine on the unit circle, real parts, x-components of vectors | gold `#F0AC5F` |
| The y-direction: vertical shifts and stretches, sine on the unit circle, imaginary parts, y-components | pink `#EE8FC6` |
| The z-direction (Chapter 9 only) | teal `#5CD0B3` |
| A second or third function on the same plane | lavender `#C08CE8`, then periwinkle `#8C93F5` |
| Right / wrong, and nothing else | green `#83c167` / red `#fc6255` |

In equations, a term or coefficient takes the color of what it controls: in `y = a·f(x − h) + k`, `h` is gold and `a`
and `k` are pink.

### Notation

- Functions as `f(x)`; interval notation with a number-line picture the first time each kind of interval appears.
- Radians are the default from Chapter 5 on; Chapter 6 uses degrees where the book does, and says so on screen.
- `ln` for the natural logarithm, `log` for base 10, `log_b` written with a subscript.
- `i` for the imaginary unit.
- **Vectors carry an arrow** (`\vec{v}`), not bold: bold is hard to see on a phone and students write arrows by hand.
  Unit vectors are `\hat{\imath}`, `\hat{\jmath}`, `\hat{k}`.
- Matrices in square brackets.
- Every chapter plan adds a notation table for its own symbols, as Geometry's plans do.

## The graph kit

New shared files in `lessons/shared/src`, used by every chapter. They build on the existing engine, player and KaTeX.
The names below are proposals; the builder may rename them.

- **The plane** (`plane.js`):
  - axes, grid and labeled ticks that re-space themselves as the view changes;
  - pan and zoom by drag and wheel on laptops, by drag and pinch on phones, by arrow keys and `+`/`−` from the keyboard;
  - a lesson can lock the view, animate it to a new window, or allow free exploring and snap back;
  - draggable points that snap to the grid or to a curve, with live coordinate readouts.
- **Curves** (`plot.js`):
  - `y = f(x)`, parametric and polar curves;
  - adaptive sampling (more samples where the curve bends);
  - breaks at discontinuities and vertical asymptotes, with the asymptote drawn as a dashed line when the lesson asks;
  - holes drawn as open circles;
  - a sample budget so a phone keeps up;
  - **morphs** from one curve to another (a shift, a stretch, a reflection, one parameter sliding), drawn in the
    direction colors above;
  - shaded regions: inequalities, areas between a curve and the axis, Riemann rectangles for 13.5.
- **Number lines** (the existing `numberline.js`, extended): intervals with open and closed ends, unions, and points
  that slide.
- **Symbols that move** (built on the TransformMatchingTex trial from Geometry): terms slide, cancel, combine and
  regroup between equation lines, colored by role. This is what Chapters 1, 3, 4, 7, 10 and 12 lean on.
- **The unit circle** (`unitcircle.js`): a draggable angle; the cosine and sine projections in gold and pink; the
  circle unrolling into the sine and cosine graphs; reference angles. Also the complex plane's rotations for 8.3.
- **Vectors** (`vectors.js`): arrows, tip-to-tail sums, scaling, components, the dot product as a projection.
- **A 3D view** (`space.js`): drag-to-rotate axes, points, vectors, lines and planes, drawn in 2D so it needs no
  WebGL; for Chapter 9 and the systems in three variables in 10.2.
- **Matrices** (`matrix.js`): entries in a grid; row operations animated (rows swap, scale, add); a 2×2 matrix shown
  as what it does to the plane, so the determinant is the area scale.
- **Conics** (`conics.js`): focus-and-directrix and two-foci constructions traced live, shifted conics, rotated axes.
- **Sequences** (`sequence.js`): terms as dots, partial sums as stacked bars, induction as a chain of steps.

**When each part is built (my call): just in time, by one owner.** Step 1 builds only what the pilot uses: the plane,
curves and morphs, the number-line additions, moving symbols and the answer checker's core. Each later part (unit
circle, vectors, 3D view, matrices, conics, sequences) is built as its own kit step, before the first chapter that
needs it starts, by me rather than by a chapter lane. Lanes use the kit and may ask for additions; they never fork
it. This keeps the first milestone the size of one lesson, and still gives one kit instead of thirteen.

Pure helpers (sampling, asymptote detection, the expression parser below, row operations, 3D projection) run in
Node as well as the browser and have unit tests, like Geometry's `geom.js`.

### Answers and the answer checker

Every "your turn" and every guess uses one of these answer kinds:

- **pick:** choose one of a few options (as in Geometry);
- **number:** a number, accepted as an exact form (`3/4`, `2√3`, `π/6`) or a decimal within a stated tolerance,
  unless the task asks for an exact answer;
- **drag:** place a point, slide a parameter or bend a curve on the plane until it matches, judged within a stated
  tolerance;
- **expression:** type an expression in `x` (or the lesson's variable). It is judged equal to the answer when the two
  agree at a set of sample points inside the domain (skipping points where either is undefined). When the task asks
  for a form ("factor", "simplify", "write with positive exponents"), the parsed expression's shape is checked too, and
  a right value in the wrong form gets a "right value, now put it in the form asked" message instead of red.

These four are the kinds the pilot needs, not a closed list. The checker is built so a kind can be added, and the
course needs these too, each added with the kit step or chapter that first uses it (my call):

| Kind | Judged | First needed |
|---|---|---|
| interval or union of intervals | endpoints equal, each end open or closed as it should be | 1.8 |
| a set of solutions | the same set, in any order; a missing or extra solution is named, not just red | 1.5 |
| a family of solutions (`π/6 + 2πk`) | same set of angles over several periods | 7.4 |
| complex number `a + bi` | `i` added to the parser; real and imaginary parts compared | 1.6 |
| point, ordered pair or vector | each coordinate as a number | 1.9 |
| matrix | a grid of number boxes, each judged as a number | 10.3 |
| equation in `x` and `y` | the two equations have the same solution points (sampled), whatever the arrangement | 1.10 |
| `n!`, `C(n, r)`, `Σ` | added to the parser and judged by value | 12.1 |

**Typing on a phone (my call):** the system keyboard never opens. Typed answers use our own compact keypad
(digits, `x`, `^`, `√`, `π`, `i`, `(`, `)`, `/`, `±`, delete), with extra keys only where a lesson needs them. Sideways
(844×390 and 812×375, the sizes the turn-sideways card sends students to), the keypad takes the side panel and the
figure and question stay visible on the other side. Upright, it docks at the bottom under the question. Laptops type
on the real keyboard, and the keypad is there for mouse users. The pilot is the first lesson with a typed answer, so
the user sees the keypad there and can change it before any other lesson depends on it.

**My call: a small expression parser of our own** (numbers, variables, `+ − × ÷ ^`, implicit multiplication, `√`,
`|x|`, `sin cos tan`, their inverses, `ln log`, `e`, `π`). A general math library would add hundreds of kilobytes to
every lesson for features we would not use.

## How the site gains a course

- **Course data** (`lessons/home/tools/course-data.mjs`) lists both courses. Each has an id (`geometry`,
  `algebra-2-precalculus`), a name, its chapters and its folder pattern. The generated `course.js` carries both
  courses, and every reader of it (the home, `build-site.mjs`, `check-site.mjs`, `check-security.mjs`,
  `test-site-input.mjs`) is updated to read it that way.
- **The home's Learn line** shows five courses: Algebra 1, Geometry, Algebra 2 & Precalculus, Calculus, Statistics. The
  new point gets one glyph that joins the current Algebra 2 parabola and Precalculus unit circle, and its "covers" line
  lists its chapter titles once it has lessons. Wording that says "six courses" changes to five.
- **The home's ruler places lesson n.k at n + k/10,** which works for Geometry (at most 9 lessons a chapter) but not
  here: Chapter 1 has 12 sections, and 1.10–1.12 would collide with 1.1 and 2.0. How this course
  sits on the ruler (even spacing inside each chapter, or something else) is a visual choice for the user. I'll
  bring mockups of two or three options before the course leaves "coming soon". Until then nothing is decided.
- **Routes:** `#/learn/algebra-2-precalculus` and `#/learn/algebra-2-precalculus/<chapter>` work the way Geometry's do.
  The route parser keeps accepting only fixed words and integers.
- **A lesson's back link** goes to its own course's chapter (it is hard-wired to Geometry today).
- **My call: when the course appears on the home.** It stays marked "coming soon" until all of Chapter 1 is built;
  until then its lessons are reachable on the site only by direct link. This keeps a near-empty course off the Learn
  line.
- Ads follow the existing rules: the new course's teacher's guides get the guide ads; lessons stay ad-free.

## How the course gets built

1. **The graph kit and the pilot.** Build the kit and 2.6 Transformations of Functions on it, with its guide, summary
   and quote. The user sees the pilot on a laptop and a phone before anything else is built. What they change about
   it becomes a kit or rules change before step 2.
2. **Chapter plans.** One plan per chapter, `docs/superpowers/specs/<date>-ap-chapter-N-lessons-plan.md`, in the
   shape of Geometry's chapter plans: scope table, shared rules, notation, every lesson's beats and guide, the kit
   pieces it needs, and a decisions section. Written in parallel lanes from the book itself (the earlier example
   inventory of the book is unreliable and is not a source). I review each plan before its chapter is built, as I did for Geometry's. The user sees the pilot before any plan is
written, and each chapter's lessons as they land, not every plan. They may ask to see any plan. Plans
   describe the book's examples in our own words with changed numbers and never quote it.
3. **Chapters, in book order**, in parallel lanes as Geometry's were, each lesson through the same checks Geometry's
   lessons pass (build, check config, the your-turn check, the shared suite, the site checks) before it is committed.
4. **Merge and publish** each finished chapter to the main branch after the full site checks, as with Geometry.

## Calls I made (for the user to check)

- The course id `algebra-2-precalculus` and the folder prefix `ap-`.
- Both trigonometry chapters kept, in book order, with Chapter 6 opening from the Chapter 5 picture.
- The direction colors: x gold, y pink, z teal, everywhere in the course.
- Vectors written with arrows rather than bold.
- No intro lesson: the course opens on 1.1. (Geometry has one; this course can get one later.)
- Our own expression parser rather than a library.
- The course stays "coming soon" on the home until Chapter 1 is built.
- The kit is built just in time, by me, not all up front and not by the chapter lanes.
- Answer kinds beyond the pilot's four (intervals, solution sets, complex numbers, points, matrices, equations,
  factorials) are added as their chapters need them.
- Phones type on our own keypad, never the system keyboard; the pilot shows it first.
- The home ruler for this course is decided with mockups later, before the course appears there.
- I review the chapter plans; the user sees the pilot and the built lessons.
- The pilot is 2.6, because it uses the plane, curves, morphs and the direction colors all at once.

## Left to the builder

- File and function names inside the kit, and how it splits into files.
- The sample points and tolerances the answer checker uses, within the rules above.
- Each lesson's beats, figures and guide, which the chapter plans decide.
- Which lanes take which chapters, and in what grouping.
