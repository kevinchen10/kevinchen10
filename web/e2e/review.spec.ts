import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type GradedSeed = { test_id: string; class_id: string; email: string; password: string };

// Same helper as seed.ts, with the "graded" switch: key ready, three students scanned and graded.
function seedGraded(email: string): GradedSeed {
  const out = mkdtempSync(join(tmpdir(), "gradeapp-seed-"));
  const worker = join(__dirname, "..", "..", "worker");
  const stdout = execFileSync(join(worker, ".venv", "bin", "python"), ["-m", "gradeapp.devtools.e2e_seed", email, out, "graded"], {
    cwd: worker,
    encoding: "utf8",
    env: { ...process.env, PYTHONWARNINGS: "ignore" },
  });
  return JSON.parse(stdout.trim().split("\n").pop()!) as GradedSeed;
}

async function noSideScroll(page: Page) {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(wide, "page scrolls sideways").toBe(false);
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

test("review: reading check, error label, accept all, approve, export, gate and rules", async ({ page }, info) => {
  test.setTimeout(180_000);
  const seed = seedGraded(`review-${info.project.name}-${Date.now()}@example.com`);
  await page.goto("/login");
  await page.getByLabel("Email").fill(seed.email);
  await page.getByLabel("Password").fill(seed.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname !== "/login");

  // Approve is refused while items are open, and says why.
  await page.goto(`/tests/${seed.test_id}/approve`);
  await expect(page.getByRole("heading", { name: "Approve and export" })).toBeVisible();
  await expect(page.getByTestId("open-count")).toContainText(/[1-9]\d* review items? still open/);
  await expect(page.getByRole("link", { name: /Download CSV/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Approve grades" }).click();
  await expect(page.getByTestId("approve-error")).toContainText("Open review items");
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Export before approval is refused.
  expect((await page.request.get(`/api/tests/${seed.test_id}/export.csv`)).status()).toBe(409);

  // The seed has no random reader errors: two reading checks, in one group (Q3 does not parse, twice).
  await page.goto(`/tests/${seed.test_id}/review`);
  await expect(page.getByRole("heading", { name: "Review" })).toBeVisible();
  const tabReading = page.getByRole("tab", { name: /^Reading check \(2\)$/ });
  await expect(tabReading).toBeVisible();
  await tabReading.click();
  const card = page.getByTestId("review-card");
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("item 1 of 2");
  await expect(card.getByRole("img", { name: /answer crop/i }).first()).toBeVisible();
  await expect(card.getByTestId("reading-1")).toBeVisible();
  await expect(card.getByTestId("reading-2")).toBeVisible();
  // The thumb bar holds the reading buttons, inside the screen. A card exists now.
  const bar = page.getByTestId("review-actions");
  const box = (await bar.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 1);
  expect(box.width).toBeLessThanOrEqual(vp.width);
  await expect(bar.getByRole("button", { name: "Use reading 1" })).toBeVisible();
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Text typed for one item is not carried to the next item of the same group.
  await card.getByLabel("Type the answer").fill("not this one");
  await expect(bar.getByRole("button", { name: "Use typed answer" })).toBeEnabled();
  await bar.getByRole("button", { name: "Next", exact: true }).click();
  await expect(card).toContainText("item 2 of 2");
  await expect(card.getByLabel("Type the answer")).toHaveValue("");
  await expect(bar.getByRole("button", { name: "Use typed answer" })).toBeDisabled();

  // Save item 2, then item 1 is what is left.
  await card.getByLabel("Type the answer").fill(String.raw`\frac{9}{2}`);
  await bar.getByRole("button", { name: "Use typed answer" }).click();
  await expect(page.getByTestId("review-status")).toContainText("Reading saved");
  await expect(page.getByRole("tab", { name: /^Reading check \(1\)$/ })).toBeVisible();
  await expect(card).toContainText("item 1 of 1");
  await expect(card.getByLabel("Type the answer")).toHaveValue("");
  await card.getByLabel("Type the answer").fill(String.raw`\frac{9}{2}`);
  await bar.getByRole("button", { name: "Use typed answer" }).click();
  await expect(page.getByTestId("review-status")).toContainText("Reading saved");
  await expect(page.getByRole("tab", { name: /^Reading check \(0\)$/ })).toBeVisible();
  await expect(page.getByText("Nothing to review")).toBeVisible();

  // Two students gave the same wrong answer to Q2: one group of 2. Name it, then accept it.
  await page.getByRole("tab", { name: /^All \(/ }).click();
  const pick = page.getByLabel(/^Group \(/);
  await pick.selectOption({ label: (await pick.locator("option", { hasText: "Question 2, 2 answers" }).textContent())! });
  const group = page.getByTestId("review-group");
  await expect(group).toContainText("Question 2");
  const label = "Added instead of multiplied (sign)";
  await group.getByLabel("Name this error").fill(label);
  await group.getByRole("button", { name: "Save error name" }).click();
  await expect(page.getByTestId("review-status")).toContainText("Error name saved");
  const queue = (await (await page.request.get(`/api/tests/${seed.test_id}/review`)).json()).groups as {
    question_label: string;
    group_id: string | null;
    items: { error_label: string | null }[];
  }[];
  const q2 = queue.filter((g) => g.question_label === "2" && g.items.length === 2);
  expect(q2).toHaveLength(1);
  expect(q2[0].group_id).not.toBeNull();
  expect(q2[0].items.map((i) => i.error_label)).toEqual([label, label]);
  await expect(group.getByRole("button", { name: "Accept all 2 in this group" })).toBeVisible();
  await group.getByRole("button", { name: "Accept all 2 in this group" }).click();
  await expect(page.getByTestId("review-status")).toHaveText("Accepted 2");
  await expect(pick.locator("option", { hasText: "Question 2, 2 answers" })).toHaveCount(0);

  // Next goes on to the next group when the group has one item.
  const before = await pick.inputValue();
  const next = page.getByRole("button", { name: "Next", exact: true });
  const size = Number((await group.innerText()).match(/(\d+) answers? in this group/)![1]);
  for (let i = 0; i < size; i++) await next.click(); // through the items of this group
  await expect(pick).not.toHaveValue(before);

  // The points editor does not invent zeros: an empty part is refused.
  await page.getByRole("button", { name: "Change points" }).click();
  const editor = page.getByTestId("points-editor");
  await editor.getByLabel(/points \(out of/).first().fill("");
  await editor.getByRole("button", { name: "Save points" }).click();
  await expect(page.getByTestId("review-card").getByRole("alert")).toContainText("Fill in the points");
  await page.getByRole("button", { name: "Change points" }).click();
  await noSideScroll(page);
  await touchTargetsOk(page);

  // The rest, one item at a time. Count them first, then handle exactly that many.
  const left = (await (await page.request.get(`/api/tests/${seed.test_id}/review`)).json()).groups.flatMap(
    (g: { items: unknown[] }) => g.items,
  ).length;
  expect(left).toBeGreaterThan(0);
  for (let i = 0; i < left; i++) {
    await expect(page.getByRole("button", { name: "Change points" })).toBeEnabled(); // not busy
    const accept = page.getByRole("button", { name: "Accept", exact: true });
    await expect(accept).toBeEnabled();
    await accept.click();
    await expect(page.getByTestId("review-status")).toHaveText("Accepted");
  }
  await expect(page.getByText("Nothing to review")).toBeVisible();

  // A changed score is a teacher score.
  // Approve, then the export link appears.
  await page.getByRole("link", { name: "Go to approval" }).click();
  await expect(page.getByTestId("open-count")).toContainText("No review items are open");
  await expect(page.getByRole("link", { name: /Download CSV/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Approve grades" }).click();
  await expect(page.getByTestId("approved")).toContainText("Approved");
  await page.reload();
  await expect(page.getByRole("link", { name: /Download CSV/ })).toBeVisible();
  const link = page.getByRole("link", { name: /Download CSV/ });
  await expect(link).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  const csv = readFileSync(await download.path(), "utf8");
  expect(csv.split("\r\n")[0]).toBe("student_name,student_code,1,2,3,total,possible");
  expect(csv).toContain("Ada Sample");
  await noSideScroll(page);

  // Gate page: every kind has a text state.
  await page.goto("/gate");
  await expect(page.getByRole("heading", { name: "Trust gate" })).toBeVisible();
  const rows = page.getByTestId("gate-row");
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toContainText(/Review|Automatic|Demoted/);
  await expect(page.getByTestId("gate-thresholds")).toContainText("50 decisions");
  await expect(page.getByTestId("gate-thresholds")).toContainText("95%");
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Rules page: rules by scope with an active toggle.
  await page.goto("/rules");
  await expect(page.getByRole("heading", { name: "Rules" })).toBeVisible();
  const scope = page.getByTestId("rule-scope").first();
  await expect(scope).toBeVisible();
  const toggle = page.getByRole("checkbox", { name: /Active/ }).first();
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await expect(page.getByTestId("rules-status")).toContainText("Rule turned off");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: /Active/ }).first()).not.toBeChecked();
  await noSideScroll(page);
  await touchTargetsOk(page);
});
