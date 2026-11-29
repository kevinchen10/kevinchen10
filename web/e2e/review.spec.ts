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

  // Reading checks first: crop, both readings, pick or type.
  await page.goto(`/tests/${seed.test_id}/review`);
  await expect(page.getByRole("heading", { name: "Review" })).toBeVisible();
  const tabReading = page.getByRole("tab", { name: /^Reading check \(\d+\)/ });
  await expect(tabReading).toBeVisible();
  await tabReading.click();
  const card = page.getByTestId("review-card");
  await expect(card.getByRole("img", { name: /answer crop/i }).first()).toBeVisible();
  await expect(card.getByTestId("reading-1")).toBeVisible();
  await expect(card.getByTestId("reading-2")).toBeVisible();
  await noSideScroll(page);
  await touchTargetsOk(page);
  for (let i = 0; i < 6 && (await card.count()) > 0; i++) {
    const text = (await card.innerText()).toLowerCase();
    // Question 3 is a fraction. Other questions use x = 6.
    const typed = /question 3/.test(text) ? String.raw`\frac{9}{2}` : "x=6";
    await card.getByLabel("Type the answer").fill(typed);
    await card.getByRole("button", { name: "Use typed answer" }).click();
    await expect(page.getByTestId("review-status")).toContainText("Reading saved");
  }
  await expect(page.getByRole("tab", { name: /^Reading check \(0\)/ })).toBeVisible();

  // Name an error for the largest group, then accept the whole group.
  await page.getByRole("tab", { name: /^All \(/ }).click();
  const group = page.getByTestId("review-group");
  await expect(group).toBeVisible();
  const label = "Added instead of multiplied";
  await group.getByLabel("Name this error").fill(label);
  await group.getByRole("button", { name: "Save error name" }).click();
  await expect(page.getByTestId("review-status")).toContainText("Error name saved");
  const groups = await page.request.get(`/api/tests/${seed.test_id}/review`);
  const first = (await groups.json()).groups[0];
  expect(first.items.every((i: { error_label: string }) => i.error_label === label)).toBe(true);
  await group.getByRole("button", { name: /Accept all/ }).click();
  await expect(page.getByTestId("review-status")).toContainText(/Accepted \d+/);

  // The thumb bar is inside the screen and one item fills the width.
  const bar = page.getByTestId("review-actions");
  if (await bar.count()) {
    const box = (await bar.boundingBox())!;
    const vp = page.viewportSize()!;
    expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 1);
    expect(box.width).toBeLessThanOrEqual(vp.width);
    await noSideScroll(page);
    await touchTargetsOk(page);
  }

  // The rest, one item at a time: accept, or change the points.
  for (let i = 0; i < 25 && (await page.getByTestId("review-card").count()) > 0; i++) {
    await expect(page.getByRole("button", { name: "Change points" })).toBeEnabled(); // not busy
    const accept = page.getByRole("button", { name: "Accept", exact: true });
    if (await accept.isEnabled()) {
      await accept.click();
    } else {
      // No proposal: the points editor is already open.
      const editor = page.getByTestId("points-editor");
      if (!(await editor.isVisible())) await page.getByRole("button", { name: "Change points" }).click();
      await editor.getByLabel(/points \(out of/).first().fill("0");
      await page.getByRole("button", { name: "Save points" }).click();
    }
    await expect(page.getByTestId("review-status")).not.toHaveText("");
  }
  await expect(page.getByText("Nothing to review")).toBeVisible();

  // A changed score is a teacher score.
  // Approve, then the export link appears.
  await page.getByRole("link", { name: "Go to approval" }).click();
  await expect(page.getByTestId("open-count")).toContainText("No review items are open");
  await expect(page.getByRole("link", { name: /Download CSV/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Approve grades" }).click();
  await expect(page.getByTestId("approved")).toContainText("Approved");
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
