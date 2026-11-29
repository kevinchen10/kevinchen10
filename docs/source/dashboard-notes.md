# Dashboard notes (from the owner, 2026-11-29)

## Goal
- Class view: what to teach next, and to whom.
- Student view: what they understand, where they struggle, and whether they're improving.
- Don't build a prettier gradebook. Build a tool that goes from summary to evidence to action.

## Class dashboard (priority order)
1. **Skill overview.** Show the count of students meeting a target on each skill.
2. **Student × skill matrix.** Use it to find small groups. Legend: met / developing / review / no evidence.
3. **Error patterns.** Show the number of students with each error, plus example responses.
4. **Progress on comparable checks.** Chart this per skill.
5. **Question analysis.** Show score distribution, answer choices, and rubric deductions.
6. **Score distribution.** Show median and quartiles. It's supporting context, not the centerpiece.

## Student dashboard
- Current performance by skill. Show points earned out of points possible and a status label.
- Strengths and one next learning target.
- Recurring errors, with the number of observations and the marked work.
- Earlier vs. latest result on the same skill.
- Reasoning vs. execution, if the rubric separates them.
- Evidence sufficiency: item count, number of assessments, and recency.

## Key formulas
- Skill score = points earned on relevant rubric components ÷ points possible on those components.
- % meeting target = students meeting the criterion ÷ students with sufficient evidence.
- Always show the denominator, for example "16 of 26 meet target, 2 limited evidence, 2 absent."
- Targets such as 80% are teacher-set parameters, not proof of mastery.

## Rules for defensible metrics
- Label results "growth" only when the questions and rubrics are comparable. Otherwise call them "assessment history."
- Separate "no evidence" from "wrong."
- Don't report skills built on 1–2 items as precise. ETS cautions that narrow subscores can be unreliable.
- Don't infer motivation, learning disabilities, or learning styles from test data.
- Don't build a single composite "student health score," a leaderboard, or radar charts.

## Question-analysis card
- Average points earned and number of responses.
- Distribution of answer choices or rubric deductions.
- A flag-for-review button.
- Add item difficulty and discrimination later, as review signals only.

## Visual design
- Use horizontal bars for skills and a matrix for student × skill.
- Use small line charts for progress and histograms for distributions.
- Use text labels alongside color. Gray means missing or insufficient evidence.
- Filters: class, assessment, skill, and date range.

## Minimum data to store
- Student ID and class.
- Assessment ID, version, and date.
- Question ID, skill tags, and points possible.
- Response and points earned.
- Rubric-component scores.
- Reviewed error labels.
- Missing/absent status.
- Links between comparable items.
- Total scores alone support only grade trends and distributions, not diagnosis.

## MVP build order
1. Class skill overview.
2. Clickable student × skill matrix.
3. Individual skill profile.
4. Question and response analysis.
5. Comparable skill-history view.
6. Later: retention tracking, teacher-reviewed misconception detection, and measurement models.

## Defaults by level
- Middle school: foundational skills and prerequisite gaps.
- High school: prerequisites, concepts vs. procedures, and application.
- College: course objectives, reasoning, and unfamiliar problems.

## Caveat to remember
- An IES evaluation of an intensive data-use support program found no improvement in instructional practice or achievement.
- Judge the dashboard by whether teachers make better decisions and students learn more, not by how often it's opened.
