# Grading app: decisions made during the build

Date: 2026-11-29. Branch: `claude/sharp-galileo-9gaiyr`.

During the build, Claude (the controller) made these decisions for the owner. Each line gives the decision, the reason, and the cost if the decision is wrong. The owner can change any of them.

## Process

1. The implementers ran one at a time, not in parallel. Reason: this prevents merge conflicts. Cost: more time on the clock.
2. Sonnet wrote the code and did the task reviews, because the owner asked for Sonnet programmers. Opus did the final whole-branch review and the most difficult reviews.
3. The final review was split into two Opus reviewers, one for the backend and one for the web app, because one 13,600-line package was too large for one reviewer. Cost: a problem between the web app and the API could fall between the two reviews. Each reviewer checked the API contract from its own side.
4. One fix round followed the final review, with one Opus implementer, and then one scoped re-review.

## Grading and data

5. Task 8: rubric parts are passed as (id, name, skill_id), and a clarification draft carries part_id. Cost: callers build the 3-tuple.
6. Task 6: "1/2" written as a slash and mixed numbers are treated as Important bugs, because they marked common correct answers wrong.
7. Task 6: math parsing runs in a helper process with a hard time limit of 3 s (killed and restarted when the time runs out). This replaced input-shape blacklists. Cost: one helper process per worker.
8. Task 6: fix rounds 4 and 5 used a fresh implementer but stayed on Sonnet. Cost: no step up in capability.
9. Task 11: ingest commits after each page. It uses unique constraints, a retry endpoint and a claim with a run token. Error texts are fixed.
10. Task 15: the Claude Message Batches path was postponed, and grading calls Claude directly (there is a TODO marker). **Cost: in real mode, large batches cost about 2x until the batch path is added.**
11. Task 15: a lock-order defect in this task's own job code (batch → test, against the global order test → batch) was fixed in this task.
12. Task 16: a missing answer exports as an empty cell (R21), and approve reports missing_answers.
13. Task 16: POST /api/batches/{id}/discard was added, so that a failed or stuck batch cannot block approval forever.
14. Task 17: **the developing band**: met = at or above the target; developing = within the band below the target; review = below the band. The default band is 15 points, and the teacher sets it. Evidence is "sufficient" at 3 or more questions. **The owner has not confirmed the band.**
15. Task 17: the test date is tests.given_on, then the first scan, never the creation date. Progress has one series per comparable group that appears in 2 or more tests.
16. Task 18: PATCH /api/questions/{id} sets the comparable-question link (same class, a different test, the same type, audited).
17. Task 18: "absent" means no scanned copy. The demo has 1 student who joins late (absent on tests 1 and 2) and 1 student who is absent on test 2 only.
18. Task 18: in the demo, "Distributing a negative" has 3 or more linked questions in each test, so that growth shows.
19. Task 20: PUT /layout keeps question ids. It updates a question in place, inserts new questions and deletes only removed questions, so that links and rules survive a save.
20. Task 20: a change of points on a question with custom rubric parts is refused (422). A change of question type clears its comparable links, and each clear is audited.
21. Task 21: GET /key also returns the multiple-choice bubble crop. The override notice shows on answered cards.
22. Task 21: a grade request sets the batch to `grading` before the job starts, and the page polls while the batch is `grading`.
23. Task 21: page fixes are refused while a batch is grading. Recomputing the counts keeps the grading keys.
24. Task 22: the graded e2e seed uses a fake error rate of 0 and puts each test case in on purpose. The approval info is read with a GET (a page view never writes).
25. Task 22: typed reading text is kept for each item, so it cannot be saved to another student (the fix was carried into Task 23).
26. Task 23: **the request transaction now commits before the response is sent** (all routes use `Conn` = `Depends(tx, scope="function")`). A test fails if a route goes back to the old scope.
27. Task 24b: on the key page, stale refresh results are ignored, and a card settled by another change stays on screen with a note.
28. Final review: a computational key answer that the math checker cannot read is refused at "Ready to grade". Grading checks every key before it writes the first score. A run that fails before any score sends the test back to "ready", with an audit row.
29. Final review: page and copy actions are refused after approval. Key changes from a scan happen only in printed or key_review, and they are audited.
30. Final review: a question on a page that was never scanned exports as empty, not 0. Discarding a batch writes an audit row for each deleted score. The AI grader gets a system prompt that treats student work as data, and the student's answer is in tags. Celery beat runs in `make dev`, so old scans are deleted.
31. After the final review: grading recovery is blocked when review items exist (M-a). Clarification cards sync after a key scan and after a rule change (M-b).

## Web and design

32. Web addendum: the app supports 360/768/1280 px widths, and each e2e runs at desktop and phone size. One theme token file and a lint:theme check. Status words are exact.
33. Task 19 → 20: the banner stays unless real mode is confirmed. Touch targets use a token, and the theme lint catches stray sizes.
34. **The owner chose the "Today" layout.** The class home shows only: the date line, "Needs you" (at most 4 rows, each one only when it is true), the skill numbers, with growth only for comparable questions, and a legend. Everything else is one click deeper.
35. The theme is the calm, modern look from the playground: the Geist font (self-hosted with next/font), an ink accent, hairlines and no shadowed cards, and status colors that passed the colour-blind check. Claude chose these values from the playground that the owner liked.
36. The export state is recorded on the server (tests.exported_at, set on the first CSV download, audited). This corrects Claude's brief, which said "this session".
37. The fake-reader banner is a plain status line that wraps on a phone. This corrects Claude's brief, which said "tap to expand".
38. Demo data: the "multiply fractions" vs "divide fractions" link was removed, because those questions are not comparable. The implementer also removed a Unit 4 → Unit 5 link that was comparable (see the follow-ups).

## Postponed on purpose (parked)

- Response models are missing on many routes, so the web app writes some types by hand. Follow-up.
- Resolving a reading check grades the answer during the request. This is fine with fake readers. In real mode it should become a background job. The client timeout (120 s) and the effort are already set.
- A retry of an `uploaded` batch after 10 minutes may start a second job. This is safe because of the run token.
- The missing-pages count includes pages that have no questions. Wording only.
- The retention message uses the teacher's current setting.

## Follow-ups (small items found in review, not fixed)

- Add `response_model` to the remaining routes, and generate the web types from them.
- Put back the comparable Unit 4 → Unit 5 fractions link in the demo, and correct its comment.
- The e2e runs fill the disk: each run seeds a new demo with scans and does not delete them. Add a cleanup step.
- The sync on a teacher/subject answer leaves out the test that was answered. A sibling card in that test can stay open.
- Smaller items: duplicated helpers and types in the web app; ARIA for the review tabs; the API address in next.config is fixed; keyboard drawing on the template canvas; overlapping uploads are not serialized for each test; a possible deadlock in the key-route lock order; reader failures in real mode are silent.

## Open questions for the owner

1. Confirm the developing band (15 points below the target).
2. Which gradebook CSV format do you need?
3. Real readers: add the Mathpix and Anthropic API keys (see README).
