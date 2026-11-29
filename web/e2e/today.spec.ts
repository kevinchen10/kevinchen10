import { expect, test } from "@playwright/test";
import { DEMO_PASSWORD, ensureDemo, resetExports, type Demo } from "./demo-world";
import { noSideScroll, signIn, touchTargetsOk } from "./helpers";
import { seedTeacher } from "./seed";

const SIGN = "Sign error when distributing a negative";
let demo: Demo;

test.beforeAll(async ({ playwright }) => {
  test.setTimeout(700_000);
  demo = await ensureDemo(playwright);
});

test("today: needs-you rows, skill numbers, no matrix, click a skill, the grid is one click away", async ({ page }) => {
  test.setTimeout(120_000);
  resetExports(demo.classId); // the other viewport may have downloaded a CSV already
  await signIn(page, demo.email, DEMO_PASSWORD);
  await page.goto(`/classes/${demo.classId}/dashboard`);

  // Date heading and one plain line. Test 3 has open review items; tests 1 and 2 are approved.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), \w+ \d+$/);
  await expect(page.getByTestId("today-line")).toHaveText("Three things need you.");
  const rows = page.getByTestId("need-row");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText(/\d+ answers? wait for review/);
  await expect(rows.nth(0)).toContainText("Unit 5 Quiz: Review");
  await expect(rows.nth(0).getByRole("link", { name: "Review" })).toHaveAttribute("href", /\/tests\/[^/]+\/review$/);
  await expect(rows.nth(1)).toContainText(/is approved/);
  await expect(rows.nth(1)).toContainText("The gradebook CSV is ready");
  await expect(rows.nth(1).getByRole("link", { name: "Export" })).toHaveAttribute("href", /\/api\/tests\/[^/]+\/export\.csv$/);
  // No failed batch and no key waiting in this seed: no such rows.
  await expect(page.getByText("A scan batch needs attention")).toHaveCount(0);
  await expect(page.getByText(/The answer key for/)).toHaveCount(0);

  // Skills: one number each, a thin bar, and a comparison only where the API says it is comparable.
  const kpis = page.getByTestId("skill-kpi");
  await expect(kpis).toHaveCount(4);
  const dn = kpis.filter({ hasText: "Distributing a negative" });
  await expect(dn.getByTestId("skill-number")).toHaveText(/^\d+\/\d+$/);
  await expect(dn.getByRole("img")).toHaveAccessibleName(/Met \d+, Developing \d+, Review \d+/);
  // A comparison only where the questions are comparable. The demo links two skills; Fractions and Units and rates have history only.
  for (const name of ["Distributing a negative", "Linear equations"]) {
    const k = kpis.filter({ hasText: name });
    await expect(k).toContainText(/(▲|▼) \d+ pts since Unit 3/);
    await expect(k).not.toContainText("History");
  }
  for (const name of ["Fractions", "Units and rates"]) {
    const k = kpis.filter({ hasText: name });
    await expect(k).toContainText(/History · \d+ tests?/);
    await expect(k).not.toContainText(/[▲▼]/);
  }
  await expect(page.getByText(/[▲▼]/)).toHaveCount(2);
  // The legend is in words.
  const key = page.getByRole("list", { name: "Key" });
  for (const w of ["Met", "Developing", "Review", "Limited evidence", "No evidence"]) await expect(key).toContainText(w);

  // Nothing else on the first screen.
  await expect(page.getByTestId("skill-matrix")).toHaveCount(0);
  await expect(page.getByTestId("distribution")).toHaveCount(0);
  await expect(page.getByTestId("error-pattern")).toHaveCount(0);
  await expect(page.getByRole("form", { name: "Filters" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Error patterns|Score distribution|Student by skill/ })).toHaveCount(0);
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Export takes the row away for the rest of the session.
  const [download] = await Promise.all([page.waitForEvent("download"), rows.nth(1).getByRole("link", { name: "Export" }).click()]);
  expect(download.suggestedFilename()).toMatch(/\.csv$/);
  await expect(page.getByTestId("need-row")).toHaveCount(2);
  await expect(page.getByTestId("today-line")).toHaveText("Two things need you.");
  // The server recorded the first download: the row stays gone after a reload, and in a new session.
  await page.reload();
  await expect(page.getByTestId("need-row")).toHaveCount(2);
  await page.context().clearCookies();
  await signIn(page, demo.email, DEMO_PASSWORD);
  await page.goto(`/classes/${demo.classId}/dashboard`);
  await expect(page.getByTestId("need-row")).toHaveCount(2);

  // Click a skill: the detail page.
  await page.getByTestId("skill-kpi").filter({ hasText: "Distributing a negative" }).click();
  await expect(page.getByRole("heading", { name: "Distributing a negative", level: 1 })).toBeVisible();
  await expect(page.getByTestId("skill-counts")).toHaveText(/Met \d+.*Developing \d+.*Review \d+.*Limited evidence \d+.*No evidence \d+.*Absent \d+/);
  await expect(page.getByTestId("skill-sentence")).toContainText(/\d+ of \d+ .*meet/);
  await expect(page.getByTestId("growth-line")).toContainText(/(Growth|Change) since Unit 3/);
  const err = page.getByTestId("common-error");
  await expect(err).toContainText(SIGN);
  await expect(err).toContainText(/\d+ students?/);
  const crops = await err.getByRole("img").count();
  expect(crops).toBeGreaterThan(0);
  expect(crops).toBeLessThanOrEqual(3);
  const review = page.getByTestId("review-student");
  expect(await review.count()).toBeGreaterThan(0);
  await expect(review.first()).toContainText(/\d+(\.\d+)?%/);
  await review.first().getByText("Show answers").click();
  await expect(review.first().getByRole("img", { name: /answer crop/i }).first()).toBeVisible();
  const group = page.getByRole("link", { name: /^Make a small group of \d+$/ });
  await expect(group).toBeVisible();
  await noSideScroll(page);
  await touchTargetsOk(page);

  // A skill without comparable questions says so.
  await page.goBack();
  await page.getByTestId("skill-kpi").filter({ hasText: "Fractions" }).click();
  await expect(page.getByTestId("growth-line")).toContainText("Assessment history only");

  // The grid is one click from the detail page.
  await page.getByRole("link", { name: "Open student × skill grid" }).click();
  await expect(page.getByRole("heading", { name: "Student by skill", level: 2 })).toBeVisible();
  await expect(page.getByTestId("skill-matrix").getByTestId("matrix-row")).toHaveCount(24);
  await noSideScroll(page);
});

test("today: a printed test with no key ready shows only the key row", async ({ page }, info) => {
  const seed = seedTeacher(`today-${info.project.name}-${Date.now()}@example.com`);
  await signIn(page, seed.email, seed.password);
  await page.goto(`/classes/${seed.class_id}/dashboard`);
  await expect(page.getByTestId("today-line")).toHaveText("One thing needs you.");
  const rows = page.getByTestId("need-row");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(/The answer key for .* needs you/);
  await expect(rows.first().getByRole("link", { name: "Open key" })).toHaveAttribute("href", `/tests/${seed.test_id}/key`);
  await expect(page.getByTestId("skill-kpi")).toHaveCount(0);
  await noSideScroll(page);
  await touchTargetsOk(page);

  // A class with no tests: nothing needs you.
  const created = await page.request.post("/api/classes", { data: { name: "Empty class", subject: "Math" } });
  const empty = (await created.json()) as { id: string };
  await page.goto(`/classes/${empty.id}/dashboard`);
  await expect(page.getByTestId("today-line")).toHaveText("Nothing needs you today.");
  await expect(page.getByTestId("need-row")).toHaveCount(0);
});

test("today: a failed scan batch is a row, and only four rows show", async ({ page }, info) => {
  const seed = seedTeacher(`today-b-${info.project.name}-${Date.now()}@example.com`);
  await signIn(page, seed.email, seed.password);
  const need = (kind: string, n: number) => ({ kind, test_id: seed.test_id, test_title: `Test ${n}`, count: kind === "review" ? 3 : null, batch_id: null });
  await page.route(`**/api/classes/${seed.class_id}/today`, async (route) => {
    const real = await route.fetch();
    const body = await real.json();
    await route.fulfill({
      response: real,
      json: { ...body, needs: [need("review", 1), need("batch", 2), need("key", 3), need("export", 4), need("export", 5), need("export", 6)] },
    });
  });
  await page.goto(`/classes/${seed.class_id}/dashboard`);
  await expect(page.getByTestId("need-row")).toHaveCount(4);
  await expect(page.getByTestId("today-line")).toHaveText("Six things need you.");
  await expect(page.getByTestId("more-needs")).toContainText("And 2 more.");
  await expect(page.getByTestId("more-needs").getByRole("link")).toHaveAttribute("href", `/classes/${seed.class_id}`);
  const batch = page.getByTestId("need-row").nth(1);
  await expect(batch).toContainText("A scan batch needs attention");
  await expect(batch.getByRole("link", { name: "Open scans" })).toHaveAttribute("href", `/tests/${seed.test_id}/batches`);
  await expect(page.getByTestId("need-row").nth(0)).toContainText("3 answers wait for review");
  await noSideScroll(page);
});
