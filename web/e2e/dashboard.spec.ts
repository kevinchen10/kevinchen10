import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { seedTeacher } from "./seed";

const CLASS_NAME = "Algebra 1 — Period 3";
const DEMO = { email: "demo@example.com", password: "demo-password" };
const SIGN = "Sign error when distributing a negative";
const NO_SCROLL = "page scrolls sideways";

async function noSideScroll(page: Page) {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(wide, NO_SCROLL).toBe(false);
}

async function touchTargetsOk(page: Page) {
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("button, a, input:not([type=hidden]):not([type=checkbox]), select"))
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.height < 43.5 || (r.width < 43.5 && r.width > 0))
      .map(({ el }) => `${el.tagName} ${el.textContent?.trim().slice(0, 30)}`),
  );
  expect(small, "touch targets under 44px").toEqual([]);
}

// The demo class (24 students, 3 tests) takes about 4 minutes to seed. Seed it only when it is not there.
async function demoClassId(page: Page): Promise<string> {
  const login = () => page.request.post("/api/auth/login", { data: DEMO });
  const find = async () => {
    if ((await login()).status() !== 200) return null;
    const list = (await (await page.request.get("/api/classes")).json()) as { id: string; name: string }[];
    return list.find((c) => c.name === CLASS_NAME)?.id ?? null;
  };
  const have = await find();
  if (have) return have;
  const worker = join(__dirname, "..", "..", "worker");
  execFileSync(join(worker, ".venv", "bin", "python"), ["-m", "gradeapp.devtools.demo"], {
    cwd: worker,
    env: { ...process.env, TASKS_EAGER: "1", READER_MODE: "fake", PYTHONWARNINGS: "ignore" },
    timeout: 540_000,
  });
  const made = await find();
  if (!made) throw new Error("The demo class was not created");
  return made;
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname !== "/login");
}

test("dashboard: skill, matrix, errors, growth, drill-down to answers, student, question analysis", async ({ page }) => {
  test.setTimeout(120_000);
  // The first run seeds the demo class (about 4 minutes); later runs reuse it.
  if (!(await page.request.post("/api/auth/login", { data: DEMO })).ok()) test.setTimeout(700_000);
  const classId = await demoClassId(page);
  await signIn(page, DEMO.email, DEMO.password);

  await page.goto(`/classes/${classId}/dashboard`);
  await expect(page.getByRole("heading", { name: "Class dashboard" })).toBeVisible();

  // Order of the sections.
  await expect(page.getByRole("heading", { name: "Score distribution", level: 2 })).toBeVisible();
  await expect(page.getByTestId("distribution")).toBeVisible();
  const headings = await page.getByRole("heading", { level: 2 }).allInnerTexts();
  const order = ["Skills", "Student by skill", "Error patterns", "Growth", "Question analysis", "Score distribution"];
  expect(headings.filter((h) => order.includes(h))).toEqual(order);

  // Overview: the denominator is text, statuses use the API words.
  const row = page.getByTestId("skill-row").filter({ hasText: "Distributing a negative" });
  await expect(row).toContainText(/\d+ of \d+ with sufficient evidence meet the target/);
  await expect(row).toContainText(/\d+ absent|was absent/);
  await expect(row.getByRole("img")).toHaveAccessibleName(/Met \d+, Developing \d+, Review \d+/);
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Matrix: percent and a text label in each cell, filter chips, an absent student.
  const matrix = page.getByTestId("skill-matrix");
  await expect(matrix.getByTestId("matrix-row")).toHaveCount(24);
  await expect(matrix.getByTestId("matrix-cell").first()).toContainText(/%|Absent|No evidence|Limited evidence/);
  await expect(matrix).toContainText("Absent");
  await expect(matrix).toContainText("Limited evidence");
  await page.getByRole("button", { name: /^Absent/ }).click();
  const few = await matrix.getByTestId("matrix-row").count();
  expect(few).toBeGreaterThan(0);
  expect(few).toBeLessThan(24);
  await page.getByRole("button", { name: /^All/ }).click();
  await expect(matrix.getByTestId("matrix-row")).toHaveCount(24);
  await noSideScroll(page);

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

  // Score distribution: last, median and quartiles as text.
  await expect(page.getByTestId("distribution")).toContainText(/Median \d/);
  await expect(page.getByTestId("distribution")).toContainText(/Quartiles/);

  // Filter by skill: one row left.
  await page.getByRole("combobox", { name: /^Skill/ }).selectOption({ label: "Fractions" });
  await expect(page.getByTestId("skill-row")).toHaveCount(1);
  await page.getByRole("combobox", { name: /^Skill/ }).selectOption({ label: "All skills" });
  await expect(page.getByTestId("skill-row")).toHaveCount(4);

  // Main interaction: click the skill, see who needs review, with their answers.
  await page.getByTestId("skill-row").filter({ hasText: "Distributing a negative" }).getByRole("link", { name: "Distributing a negative" }).click();
  await expect(page.getByRole("heading", { name: "Distributing a negative", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Students who need review", level: 2 })).toBeVisible();
  const needs = page.getByTestId("needs-review");
  expect(await needs.count()).toBeGreaterThan(0);
  await expect(needs.first().getByRole("img", { name: /answer crop/i }).first()).toBeVisible();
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
  await page.goto(`/classes/${classId}/dashboard`);
  await page.getByRole("link", { name: /Question analysis: Unit 3/ }).click();
  await expect(page.getByRole("heading", { name: "Question analysis", level: 1 })).toBeVisible();
  const q = page.getByTestId("question-card").first();
  await expect(q).toContainText(/Average \d+(\.\d+)? of \d+/);
  await expect(q).toContainText(/\d+ responses?/);
  const q1 = page.getByTestId("question-card").filter({ hasText: "Question 1" });
  await expect(q1.getByTestId("choice-bar").first()).toContainText(/\d/);
  await q.getByRole("button", { name: "Flag for review" }).click();
  await expect(q.getByTestId("flag-state")).toHaveText("Flagged for review");
  await page.reload();
  await expect(page.getByTestId("question-card").first().getByTestId("flag-state")).toHaveText("Flagged for review");
  await page.getByTestId("question-card").first().getByRole("button", { name: "Remove flag" }).click();
  await expect(page.getByTestId("question-card").first().getByTestId("flag-state")).toHaveText("Not flagged");
  await noSideScroll(page);
  await touchTargetsOk(page);
});

test("dashboard asks for a target when the class has none", async ({ page }, info) => {
  const seed = seedTeacher(`dash-${info.project.name}-${Date.now()}@example.com`);
  await signIn(page, seed.email, seed.password);
  await page.goto(`/classes/${seed.class_id}/dashboard`);
  await expect(page.getByText("Set a target for this class to see who meets it")).toBeVisible();
  await expect(page.getByRole("link", { name: "Set a target" })).toHaveAttribute("href", `/classes/${seed.class_id}`);
  await noSideScroll(page);
});
