import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The whole teacher flow on a fresh demo: sign in, class, test 3 review, resolve every item,
// approve, export the CSV, and drill down on the dashboard. This spec makes its own teacher with a
// unique email (about 4 minutes), once for each viewport. It never uses a demo from an earlier run.
const DEMO_PASSWORD = "demo-password";
const CLASS_NAME = "Algebra 1 — Period 3";
const TEST_3 = "Unit 5 Quiz: Review";
let demo: { email: string } | null = null;

// The flow approves test 3, so each viewport needs its own fresh teacher.
test.beforeAll(async ({}, info) => {
  test.setTimeout(700_000);
  const email = `flow-${info.project.name}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  const worker = join(__dirname, "..", "..", "worker");
  execFileSync(join(worker, ".venv", "bin", "python"), ["-m", "gradeapp.devtools.demo", email], {
    cwd: worker,
    env: { ...process.env, TASKS_EAGER: "1", READER_MODE: "fake", PYTHONWARNINGS: "ignore" },
    timeout: 600_000,
    stdio: "ignore",
  });
  demo = { email };
});

async function noSideScroll(page: Page) {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(wide, "page scrolls sideways").toBe(false);
}

type Item = {
  review_item_id: string;
  reason: string;
  proposal: unknown;
  parts: { id: string; points: number }[];
  readings: { box: string; reader: string; result: string | null }[];
};
type Group = { group_id: string | null; question_label: string; items: Item[] };

async function queue(api: APIRequestContext, testId: string): Promise<Group[]> {
  const r = await api.get(`/api/tests/${testId}/review`);
  expect(r.ok()).toBe(true);
  return ((await r.json()) as { groups: Group[] }).groups;
}
const countItems = (groups: Group[]) => groups.reduce((n, g) => n + g.items.length, 0);

// What the teacher decides when the screen has no ready proposal: a reading check takes the second
// reader's text, an answer without a proposal gets full points on its first part (or the seen letter).
async function resolveByApi(api: APIRequestContext, g: Group, it: Item) {
  let body: Record<string, unknown>;
  if (it.reason === "reading_check") {
    const pick = it.readings.find((r) => r.box === "final" && r.reader === "fake_claude")?.result;
    expect(pick, "a reading check has a second reading").toBeTruthy();
    body = { action: "set", latex: pick };
  } else if (it.proposal) {
    body = { action: "accept" };
  } else if (it.parts.length === 0) {
    body = { action: "set", letter: it.readings.find((r) => r.reader === "cv_bubbles")?.result ?? "A" };
  } else {
    body = { action: "set", points_by_part: { [it.parts[0].id]: it.parts[0].points } };
  }
  const r = await api.post(`/api/review-items/${it.review_item_id}/resolve`, { data: body });
  expect(r.ok(), `resolve ${it.reason}: ${await r.text()}`).toBe(true);
}

test("demo flow: review, approve, export, dashboard", async ({ page }) => {
  test.setTimeout(300_000);
  const api = page.request;

  // Sign in as the demo teacher.
  await page.goto("/login");
  await page.getByLabel("Email").fill(demo!.email);
  await page.getByLabel("Password").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname !== "/login");
  await expect(page.getByText("Fake readers are active. Grades are not from real handwriting reading.").first()).toBeVisible();

  // Class page: the three tests, test 3 is not approved yet.
  await page.getByRole("link", { name: new RegExp(CLASS_NAME) }).first().click();
  await expect(page.getByRole("heading", { name: CLASS_NAME, level: 1 })).toBeVisible();
  const classUrl = page.url();
  await expect(page.getByTestId("test-list").getByRole("listitem")).toHaveCount(3);
  const row3 = page.getByTestId("test-list").getByRole("link", { name: new RegExp(TEST_3) });
  await expect(row3).toContainText("Grading"); // plain words, not the raw status
  await expect(row3).not.toContainText("Approved");
  await row3.click();
  await expect(page.getByRole("heading", { name: TEST_3, level: 1 })).toBeVisible();
  const testId = page.url().match(/tests\/([^/?#]+)/)![1];

  // Export is refused while test 3 is in review.
  expect((await api.get(`/api/tests/${testId}/export.csv`)).status()).toBe(409);

  // Review: the queue has open items. Count them, then handle exactly that many.
  await page.getByRole("link", { name: "Review", exact: true }).click();
  await page.waitForURL(/\/tests\/[^/]+\/review$/); // the test title also contains "Review", so wait for the page itself
  await expect(page.getByRole("heading", { name: "Review", exact: true })).toBeVisible();
  const total = countItems(await queue(api, testId));
  expect(total, "test 3 starts with open review items").toBeGreaterThan(0);

  // Resolving a reading can make a new item (the answer is graded again), so the queue may need more
  // than one pass. Each step changes the queue; we count the steps.
  let handled = 0;
  const snapshot = async () => JSON.stringify((await queue(api, testId)).map((g) => g.items.map((i) => i.review_item_id)));
  for (let steps = 0; steps < total * 4 && countItems(await queue(api, testId)) > 0; steps++) {
    const before = await queue(api, testId);
    const was = await snapshot();
    const acceptAll = page.getByRole("button", { name: /^Accept all \d+ in this group$/ });
    const accept = page.getByRole("button", { name: "Accept", exact: true });
    if ((await acceptAll.count()) > 0 && (await acceptAll.first().isEnabled())) {
      await acceptAll.first().click();
      await expect(page.getByTestId("review-status")).toContainText(/Accepted/);
    } else if ((await accept.count()) > 0 && (await accept.isEnabled())) {
      await accept.click();
      await expect(page.getByTestId("review-status")).toContainText(/Accepted/);
    } else {
      const g = before.find((x) => x.items.length > 0)!;
      await resolveByApi(api, g, g.items[0]);
      await page.reload();
      await expect(page.getByRole("heading", { name: "Review" })).toBeVisible();
    }
    await expect.poll(snapshot).not.toBe(was);
    handled += 1;
  }
  expect(handled, "the flow handled review steps, not zero").toBeGreaterThanOrEqual(1);
  expect(countItems(await queue(api, testId)), "no item is left open").toBe(0);
  await page.reload();
  await expect(page.getByText("Nothing to review")).toBeVisible();
  await noSideScroll(page);

  // Approve.
  await page.getByRole("link", { name: "Go to approval" }).click();
  await expect(page.getByTestId("open-count")).toContainText("No review items are open");
  await page.getByRole("button", { name: "Approve grades" }).click();
  await expect(page.getByTestId("approved")).toContainText("Approved");

  // Export the CSV.
  await page.reload();
  const link = page.getByRole("link", { name: /Download CSV/ });
  await expect(link).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  const lines = readFileSync(await download.path(), "utf8").trim().split("\r\n");
  expect(lines[0]).toBe("student_name,student_code,1,2,3,4,total,possible");
  expect(lines.length - 1, "one CSV row for each of the 24 students").toBe(24);
  expect(lines[1].split(",").length).toBe(8);
  await noSideScroll(page);

  // Dashboard drill-down: class -> dashboard -> skill -> students who need review -> one student.
  await page.goto(classUrl);
  await expect(page.getByTestId("test-list").getByRole("link", { name: new RegExp(`${TEST_3}.*Approved`, "s") })).toBeVisible();
  await page.getByRole("link", { name: "Class dashboard" }).click();
  // Today: test 3 is approved now, so nothing waits for review. Skills show as numbers.
  await expect(page.getByTestId("today-line")).toBeVisible();
  await expect(page.getByTestId("need-row").filter({ hasText: "wait for review" })).toHaveCount(0);
  await expect(page.getByTestId("skill-kpi")).toHaveCount(4);
  await page.getByTestId("skill-kpi").filter({ hasText: "Distributing a negative" }).click();
  await expect(page.getByRole("heading", { name: "Distributing a negative", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^In review \(\d+\)$/, level: 2 })).toBeVisible();
  const needs = page.getByTestId("review-student");
  expect(await needs.count()).toBeGreaterThan(0);
  await needs.first().getByText("Show answers").click();
  await expect(needs.first().getByRole("img", { name: /answer crop/i }).first()).toBeVisible();
  await needs.first().getByRole("link").first().click();
  await expect(page.getByRole("heading", { name: "By skill", level: 2 })).toBeVisible();
  await expect(page.getByTestId("profile-skill").first()).toContainText(/\d+(\.\d+)? of \d+/);
  await noSideScroll(page);
});
