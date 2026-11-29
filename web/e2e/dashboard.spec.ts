import { expect, test } from "@playwright/test";
import { DEMO_PASSWORD, ensureDemo, type Demo } from "./demo-world";
import { noSideScroll, signIn, touchTargetsOk } from "./helpers";
import { seedTeacher } from "./seed";

const SIGN = "Sign error when distributing a negative";

// The second level of the class dashboard. The first screen (Today) is in today.spec.ts.
let demo: Demo;
test.beforeAll(async ({ playwright }) => {
  test.setTimeout(700_000);
  demo = await ensureDemo(playwright);
});

test("second level: all skills, grid, errors, growth, skill detail, student, question analysis, score distribution", async ({ page }) => {
  test.setTimeout(120_000);
  const { email, classId } = demo;
  await signIn(page, email, DEMO_PASSWORD);

  await page.goto(`/classes/${classId}/dashboard/skills`);
  await expect(page.getByRole("heading", { name: "All skills", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Growth", level: 2 })).toBeVisible();
  const headings = await page.getByRole("heading", { level: 2 }).allInnerTexts();
  const order = ["Skills", "Error patterns", "Growth", "Question analysis"];
  expect(headings.filter((h) => order.includes(h))).toEqual(order);
  // The grid and the distribution are not on this page.
  await expect(page.getByTestId("skill-matrix")).toHaveCount(0);
  await expect(page.getByTestId("distribution")).toHaveCount(0);

  // Overview: the denominator is text, statuses use the API words.
  const row = page.getByTestId("skill-row").filter({ hasText: "Distributing a negative" });
  await expect(row).toContainText(/\d+ of \d+ with sufficient evidence meet the target/);
  await expect(row).toContainText(/\d+ absent|was absent/);
  await expect(row.getByTestId("skill-counts")).toHaveText(/^Met \d+ · Developing \d+ · Review \d+ · Limited evidence \d+ · No evidence \d+ · Absent \d+$/);
  await expect(row.getByRole("img")).toHaveAccessibleName(/Met \d+, Developing \d+, Review \d+/);
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Error patterns: label, number of students, up to 3 crops.
  const pattern = page.getByTestId("error-pattern").filter({ hasText: SIGN }).first();
  await expect(pattern).toContainText(/\d+ students?/);
  const crops = await pattern.getByRole("img").count();
  expect(crops).toBeGreaterThan(0);
  expect(crops).toBeLessThanOrEqual(3);

  // Growth only because the API says the questions are comparable.
  await expect(page.getByRole("heading", { name: "Growth", level: 2 })).toBeVisible();
  await expect(page.getByTestId("progress-chart").first().getByRole("img")).toBeVisible();
  await expect(page.getByTestId("progress-chart").first()).toContainText(/Show as table/);

  // Filter by skill: one row left.
  await page.getByRole("combobox", { name: /^Skill/ }).selectOption({ label: "Fractions" });
  await expect(page.getByTestId("skill-row")).toHaveCount(1);
  await page.getByRole("combobox", { name: /^Skill/ }).selectOption({ label: "All skills" });
  await expect(page.getByTestId("skill-row")).toHaveCount(4);

  // Click the skill: the detail page with the students in review.
  await page.getByTestId("skill-row").filter({ hasText: "Distributing a negative" }).getByRole("link", { name: "Distributing a negative" }).click();
  await expect(page.getByRole("heading", { name: "Distributing a negative", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^In review \(\d+\)$/, level: 2 })).toBeVisible();
  const needs = page.getByTestId("review-student");
  expect(await needs.count()).toBeGreaterThan(0);
  await needs.first().getByText("Show answers").click();
  await expect(needs.first().getByRole("img", { name: /answer crop/i }).first()).toBeVisible();
  await expect(needs.first()).toContainText(/\d+(\.\d+)?%/);
  await expect(needs.first()).toContainText(/\d+(\.\d+)? of \d+/);
  await noSideScroll(page);
  await touchTargetsOk(page);

  // The student profile.
  await needs.first().getByRole("link").first().click();
  await expect(page.getByRole("heading", { name: "By skill", level: 2 })).toBeVisible();
  await expect(page.getByTestId("profile-skill").first()).toContainText(/\d+(\.\d+)? of \d+/);
  await expect(page.getByTestId("profile-skill").first()).toContainText(/Met|Developing|Review|Limited evidence|No evidence/);
  await expect(page.getByRole("heading", { name: "Next target", level: 2 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Evidence", level: 2 })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^(Earlier and latest|Assessment history)$/, level: 2 })).toBeVisible();
  await expect(page.getByTestId("overall-grade")).toBeVisible();
  const body = (await page.locator("main").innerText()).toLowerCase();
  for (const bad of ["rank", "leaderboard", "health score", "motivation", "learning style"]) expect(body).not.toContain(bad);
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Question analysis for the first approved test: flag a question, and it stays flagged.
  await page.goto(`/classes/${classId}/dashboard/skills`);
  await page.getByRole("link", { name: /Question analysis: Unit 3/ }).click();
  await expect(page.getByRole("heading", { name: "Question analysis", level: 1 })).toBeVisible();
  const q = page.getByTestId("question-card").first();
  await expect(q).toContainText(/Average \d+(\.\d+)? of \d+/);
  await expect(q).toContainText(/\d+ responses?/);
  const q1 = page.getByTestId("question-card").filter({ hasText: "Question 1" });
  await expect(q1.getByTestId("choice-bar").first()).toContainText(/\d/);
  // Score distribution lives here: median and quartiles as text.
  await expect(page.getByTestId("distribution")).toBeVisible();
  await expect(page.getByTestId("distribution")).toContainText(/Median \d/);
  await expect(page.getByTestId("distribution")).toContainText(/Quartiles/);
  // The flag is shared by both viewports: put it back whatever happens.
  const testId = page.url().match(/tests\/([^/]+)\/analysis/)![1];
  try {
    await q.getByRole("button", { name: "Flag for review" }).click();
    await expect(q.getByTestId("flag-state")).toHaveText("Flagged for review");
    await page.reload();
    await expect(page.getByTestId("question-card").first().getByTestId("flag-state")).toHaveText("Flagged for review");
    await page.getByTestId("question-card").first().getByRole("button", { name: "Remove flag" }).click();
    await expect(page.getByTestId("question-card").first().getByTestId("flag-state")).toHaveText("Not flagged");
  } finally {
    const stats = (await (await page.request.get(`/api/tests/${testId}/dashboard/questions`)).json()) as { question_id: string; flagged: boolean }[];
    for (const st of stats.filter((x) => x.flagged)) await page.request.post(`/api/questions/${st.question_id}/flag`, { data: { flagged: false } });
  }
  await noSideScroll(page);
  await touchTargetsOk(page);
});

test("grid: percent and a text label in each cell, status chips, an absent student, a skill filter from the URL", async ({ page }) => {
  test.setTimeout(120_000);
  await signIn(page, demo.email, DEMO_PASSWORD);
  await page.goto(`/classes/${demo.classId}/dashboard/grid`);
  await expect(page.getByRole("heading", { name: "Student × skill grid", level: 1 })).toBeVisible();
  // Matrix: percent and a text label in each cell, filter chips, an absent student.
  const matrix = page.getByTestId("skill-matrix");
  await expect(matrix.getByTestId("matrix-row")).toHaveCount(24);
  await expect(matrix.getByTestId("matrix-cell").first()).toContainText(/%|Absent|No evidence|Limited evidence/);
  // Each cell link names the student and the skill for screen readers (W-M8).
  await expect(matrix.getByTestId("matrix-cell").first()).toHaveAttribute("aria-label", /^.+, .+: .*(Met|Developing|Review|Limited evidence|No evidence|Absent|Target not set)/);
  await expect(matrix).toContainText("Absent");
  await expect(matrix).toContainText("Limited evidence");
  await page.getByRole("button", { name: /^Absent/ }).click();
  const few = await matrix.getByTestId("matrix-row").count();
  expect(few).toBeGreaterThan(0);
  expect(few).toBeLessThan(24);
  await page.getByRole("button", { name: /^All/ }).click();
  await expect(matrix.getByTestId("matrix-row")).toHaveCount(24);
  await noSideScroll(page);
  await touchTargetsOk(page);
  // From a skill: only that skill's column, and the Review chip is on.
  const skillId = (await (await page.request.get(`/api/classes/${demo.classId}/dashboard/skills`)).json()).skills.find((s: { name: string }) => s.name === "Distributing a negative").skill_id;
  await page.goto(`/classes/${demo.classId}/dashboard/grid?skill_id=${skillId}&status=review`);
  await expect(page.getByTestId("skill-matrix").getByRole("columnheader")).toHaveCount(2);
  await expect(page.getByRole("button", { name: /^Review/ })).toHaveAttribute("aria-pressed", "true");
  expect(await page.getByTestId("matrix-row").count()).toBeGreaterThan(0);
});

test("dashboard asks for a target when the class has none", async ({ page }, info) => {
  const seed = seedTeacher(`dash-${info.project.name}-${Date.now()}@example.com`);
  await signIn(page, seed.email, seed.password);
  await page.goto(`/classes/${seed.class_id}/dashboard`);
  await expect(page.getByText("Set a target for this class to see who meets it")).toBeVisible();
  await expect(page.getByRole("link", { name: "Set a target" })).toHaveAttribute("href", `/classes/${seed.class_id}`);
  await noSideScroll(page);
  await page.goto(`/classes/${seed.class_id}/dashboard/skills`);
  await expect(page.getByText("Set a target for this class to see who meets it")).toBeVisible();
});
