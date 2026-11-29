import { expect, test, type Page, type Route } from "@playwright/test";
import { seedTeacher } from "./seed";

// W-I1 and B-C1: a failed or stuck batch shows its error and a way out. The batch rows come from
// mocked responses, because a real failed run cannot be made on purpose from the browser.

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

const KEY_ERROR = "Grading failed. Q2: the key answer cannot be checked. Change the key, then grade again.";

function detail(id: string, status: string, counts: Record<string, unknown>, can: { retry: boolean; discard: boolean; grade: boolean }) {
  return {
    id, kind: "students", status, counts, est_ai_requests: 4, flags: [], missing: [], unscanned: [], unassigned: [],
    can_retry: can.retry, can_discard: can.discard, can_grade: can.grade,
  };
}

test("failed batch: error, try again, grading error with the question, discard with a confirm step", async ({ page }, info) => {
  test.setTimeout(90_000);
  const seed = seedTeacher(`batches-${info.project.name}-${Date.now()}@example.com`);
  page.on("dialog", (d) => {
    throw new Error(`A browser dialog opened: ${d.message()}`);
  });
  await page.goto("/login");
  await page.getByLabel("Email").fill(seed.email);
  await page.getByLabel("Password").fill(seed.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname !== "/login");

  const failed = { pages: 2, copies: 1, flagged: 0, error: "Processing failed. Try again.", error_type: "RuntimeError" };
  const state: Record<string, ReturnType<typeof detail>> = {
    b1: detail("b1", "failed", failed, { retry: true, discard: true, grade: false }),
    b2: detail("b2", "failed", failed, { retry: true, discard: true, grade: false }),
  };
  const calls: string[] = [];
  await page.route(`**/api/tests/${seed.test_id}/batches`, (r: Route) =>
    r.fulfill({
      json: ["b1", "b2"].map((id, i) => ({ id, kind: "students", status: state[id].status, counts: state[id].counts, created_at: `2026-11-2${9 - i}T10:00:00Z` })),
    }),
  );
  await page.route(/\/api\/batches\/(b1|b2)(\/(retry|discard))?$/, (r: Route) => {
    const [, id, , action] = new URL(r.request().url()).pathname.match(/\/api\/batches\/(b1|b2)(\/(retry|discard))?$/)!;
    if (action) {
      calls.push(`${action} ${id}`);
      state[id] =
        action === "retry"
          ? detail(id, "ready", { pages: 2, copies: 1, flagged: 0, grading_error: KEY_ERROR, grading_error_type: "GradingError" }, { retry: false, discard: false, grade: false })
          : detail(id, "discarded", state[id].counts ?? {}, { retry: false, discard: false, grade: false });
    }
    return r.fulfill({ json: state[id] });
  });

  await page.goto(`/tests/${seed.test_id}/batches`);
  await expect(page.getByTestId("batch-status")).toContainText("Reading failed");
  await expect(page.getByTestId("batch-error")).toContainText("Processing failed. Try again.");
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Try again: the scans are read; then grading fails on the key and says which question.
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByTestId("grading-error")).toContainText(KEY_ERROR);
  await expect(page.getByRole("link", { name: "Change the key" })).toHaveAttribute("href", `/tests/${seed.test_id}/key`);
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(0);
  expect(calls).toEqual(["retry b1"]);

  // Discard asks first, on the page. "Keep the batch" changes nothing.
  await page.getByRole("button", { name: /Batch 1/ }).click();
  await expect(page.getByTestId("batch-error")).toBeVisible();
  await page.getByRole("button", { name: "Discard this batch" }).click();
  const confirm = page.getByTestId("confirm-discard");
  await expect(confirm).toContainText("Discard this batch?");
  await touchTargetsOk(page);
  await confirm.getByRole("button", { name: "Keep the batch" }).click();
  await expect(confirm).toHaveCount(0);
  expect(calls).toEqual(["retry b1"]);
  await page.getByRole("button", { name: "Discard this batch" }).click();
  await page.getByTestId("confirm-discard").getByRole("button", { name: "Yes, discard it" }).click();
  await expect(page.getByTestId("batch-status")).toContainText("Discarded");
  expect(calls).toEqual(["retry b1", "discard b2"]);
  await expect(page.getByRole("button", { name: "Discard this batch" })).toHaveCount(0);
  await noSideScroll(page);
});
