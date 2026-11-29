import { expect, test, type Page } from "@playwright/test";
import { seedTeacher } from "./seed";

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

test("key scan, clarifications, rubric parts, ready, batch, page checks, grade", async ({ page }, info) => {
  test.setTimeout(180_000);
  const seed = seedTeacher(`key-${info.project.name}-${Date.now()}@example.com`);
  await page.goto("/login");
  await page.getByLabel("Email").fill(seed.email);
  await page.getByLabel("Password").fill(seed.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname !== "/login");
  await page.goto(`/tests/${seed.test_id}/key`);

  // Before the key scan: students cannot be uploaded yet.
  await expect(page.getByRole("heading", { name: /Answer key/ })).toBeVisible();
  await page.getByLabel("Key scan PDF").setInputFiles(seed.key_pdf);
  await page.getByRole("button", { name: "Upload key scan" }).click();

  // Each question shows its crops next to the reading.
  const q2 = page.getByTestId("key-q-2");
  await expect(page.getByTestId("key-q-1").getByRole("img", { name: "Bubbles crop" })).toBeVisible();
  await expect(q2.getByRole("img", { name: "Final answer crop" })).toBeVisible();
  await expect(q2.getByRole("img", { name: "Work crop" })).toBeVisible();
  await expect(q2.getByLabel("Correct answer")).toHaveValue("x=6");
  await expect(page.getByTestId("key-q-3").getByLabel("Unit")).toHaveValue("cups");
  await noSideScroll(page);
  await touchTargetsOk(page);

  // The teacher corrects a reading and adds a note.
  await q2.getByLabel("Notes").fill("Accept x=6 only");
  await q2.getByRole("button", { name: "Save key changes" }).click();
  await expect(q2.getByText("Saved", { exact: true })).toBeVisible();

  // Ready is refused and says why.
  await page.getByRole("button", { name: "Ready to grade" }).click();
  await expect(page.getByTestId("not-ready")).toContainText("Answer this question first");

  // Rubric parts of Q2: the total is visible next to the question points.
  const r2 = page.getByTestId("rubric-2");
  await expect(r2).toContainText("Parts total 3 of 3 points");
  await r2.getByLabel("Part 1 name").fill("Distribute the negative");
  await r2.getByLabel("Part 1 points").fill("1");
  await expect(r2).toContainText("Parts total 1 of 3 points");
  await r2.getByRole("button", { name: "Save parts" }).click();
  await expect(r2.getByRole("alert")).toContainText(/The parts add up to 1(\.0)?, but the question is worth 3/);
  await r2.getByRole("button", { name: "Add part" }).click();
  await r2.getByLabel("Part 2 name").fill("Solve for x");
  await r2.getByLabel("Part 2 points").fill("2");
  await expect(r2).toContainText("Parts total 3 of 3 points");
  await r2.getByLabel("Part 1 kind").selectOption("reasoning");
  await r2.getByLabel("Part 2 kind").selectOption("execution");
  await r2.getByLabel("Part 1 skill").selectOption({ label: "Linear equations" });
  await r2.getByLabel("Part 2 skill").selectOption({ label: "Add skill…" });
  await r2.getByLabel("New skill name").fill("Distributing a negative");
  await r2.getByRole("button", { name: "Add skill" }).click();
  await expect(r2.getByLabel("Part 2 skill")).toContainText("Distributing a negative");
  // The page refreshes after the save and asks the server for its questions. Wait for that answer, so a
  // late refresh cannot settle a card that this test is about to use.
  const refreshed = page.waitForResponse((r) => r.url().includes("/clarifications/generate") && r.request().method() === "POST");
  await r2.getByRole("button", { name: "Save parts" }).click();
  await expect(r2.getByText("Parts saved")).toBeVisible();
  await refreshed;

  // Clarification cards. The teacher answers for this test. Then a teacher default appears in another tab.
  // (A default made while the card is open would settle the card: the server keeps the cards in step, M-b.)
  const eq = page.getByTestId("clar-equivalent_forms");
  await expect(eq).toBeVisible();
  await eq.getByLabel("Apply to").selectOption({ label: "This test" });
  await eq.getByRole("button", { name: "Save answer" }).click();
  await expect(eq.getByText("Saved")).toBeVisible();
  const created = await page.request.post("/api/rules", {
    data: { scope: "teacher", kind: "equivalent_forms", fields: { accept_decimal_for_fraction: false, decimal_tolerance: 0.01, accept_unsimplified: false } },
  });
  expect(created.ok()).toBe(true);
  // Opening the page only reads (W-I3): no generate call, which could change the test.
  const generates: string[] = [];
  const onRequest = (r: { method(): string; url(): string }) => {
    if (r.method() === "POST" && r.url().includes("/clarifications/generate")) generates.push(r.url());
  };
  page.on("request", onRequest);
  await page.reload();
  await expect(page.getByTestId("clar-equivalent_forms").getByText("This question rule overrides your default")).toBeVisible();
  await expect(page.getByTestId("clar-no_work")).toBeVisible();
  expect(generates).toEqual([]);
  page.off("request", onRequest);

  // Default scope is the one the app asked for. No work shown: structured fields.
  const nowork = page.getByTestId("clar-no_work");
  await expect(nowork.getByLabel("Apply to")).toHaveValue("teacher");
  await nowork.getByLabel("Give full points when the answer is right and no work is shown").uncheck();
  await nowork.getByLabel("Points to give when not full points").fill("1");
  await nowork.getByRole("button", { name: "Save answer" }).click();
  await expect(nowork.getByText("Saved")).toBeVisible();
  const noworkRule = (await (await page.request.get("/api/rules")).json()) as { kind: string; fields: Record<string, unknown> }[];
  expect(noworkRule.find((r) => r.kind === "no_work")?.fields).toEqual({ full_points: false, points_if_not_full: 1 });

  // A typed rule instead of the fields.
  const mc = page.getByTestId("clar-mc_marks");
  await mc.getByRole("button", { name: "Type a rule instead" }).click();
  await mc.getByLabel("Your rule").fill("Two bubbles filled: give 0 points.");
  await mc.getByRole("button", { name: "Save answer" }).click();
  await expect(mc.getByText("Saved")).toBeVisible();

  // Another change settles a card that is open on screen: it stays, says so, and its inputs are off.
  const units = page.getByTestId("clar-units");
  await expect(units.getByRole("button", { name: "Save answer" })).toBeEnabled();
  const direct = await page.request.post("/api/rules", {
    data: { scope: "teacher", kind: "units", fields: { required: true, missing_penalty: 1, wrong_penalty: 1 } },
  });
  expect(direct.ok()).toBe(true);
  await q2.getByLabel("Notes").fill("Accept x=6 only, again"); // any save refreshes the page
  await q2.getByRole("button", { name: "Save key changes" }).click();
  await expect(units).toContainText("This question was settled by another change. Nothing to do.");
  await expect(units).toHaveAttribute("data-state", "settled");
  await expect(units.getByRole("button", { name: "Save answer" })).toBeDisabled();
  await expect(units.getByLabel("Apply to")).toBeDisabled();

  // Unsaved edits of Q2 stay when a card for another question is answered.
  await r2.getByLabel("Part 1 name").fill("Unsaved edit");
  // Split Q3 into two parts (points split), then tag skills.
  const split = page.getByTestId("clar-points_split-3");
  await split.getByLabel("Part 1 name").fill("Set up the rate");
  await split.getByLabel("Part 1 points").fill("1");
  await split.getByLabel("Part 2 name").fill("Multiply the fractions");
  await split.getByLabel("Part 2 points").fill("1");
  await split.getByRole("button", { name: "Save answer" }).click();
  await expect(page.getByTestId("rubric-3").getByLabel("Part 2 name")).toHaveValue("Multiply the fractions");
  await expect(r2.getByLabel("Part 1 name")).toHaveValue("Unsaved edit");
  await r2.getByLabel("Part 1 name").fill("Distribute the negative");
  await r2.getByRole("button", { name: "Save parts" }).click();
  await expect(r2.getByText("Parts saved")).toBeVisible();

  // Q2 was split in the rubric editor, so its split question is gone. Answer what is left.
  await expect(page.getByTestId("clar-points_split-2")).toHaveCount(0);
  const open = page.locator('[data-testid^="clar-"][data-state="open"]');
  for (let i = 0; i < 10 && (await open.count()) > 0; i++) {
    const card = open.first();
    const before = await open.count();
    if (((await card.getAttribute("data-testid")) ?? "").startsWith("clar-skill_tag")) {
      await card.getByLabel("Skill").selectOption({ label: "Linear equations" });
    }
    if (((await card.getAttribute("data-testid")) ?? "").startsWith("clar-points_split")) {
      await card.getByRole("button", { name: "Keep one part" }).click();
    } else {
      await card.getByRole("button", { name: "Save answer" }).click();
    }
    await expect.poll(() => open.count()).not.toBe(before);
  }
  await expect(page.locator('[data-testid^="clar-"]:not([data-state="answered"]):not([data-state="settled"])')).toHaveCount(0);

  await page.getByRole("button", { name: "Ready to grade" }).click();
  await expect(page.getByTestId("ready-result")).toContainText("The key is ready");
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Batches: upload, estimate, page checks.
  await page.getByRole("link", { name: "Upload student scans" }).click();
  await expect(page.getByRole("heading", { name: /Student scans/ })).toBeVisible();
  await page.getByLabel("Student scans PDF").setInputFiles(seed.students_pdf);
  await page.getByRole("button", { name: "Upload scans" }).click();
  await expect(page.getByTestId("ai-estimate")).toContainText(/about \d+ AI requests/i);
  const checks = page.getByTestId("page-checks");
  await expect(checks).toContainText("No QR code found");
  await checks.getByRole("button", { name: "Ignore page" }).first().click();
  await expect(checks).not.toContainText("No QR code found");
  await expect(page.getByTestId("unscanned")).toContainText(seed.unscanned);
  await page.getByLabel("Student for this copy").selectOption({ label: seed.extra_student });
  await page.getByRole("button", { name: "Assign copy" }).click();
  await expect(page.getByTestId("unassigned")).toHaveCount(0);
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Grade.
  await page.getByRole("button", { name: "Grade", exact: true }).click();
  await expect(page.getByTestId("batch-status")).toContainText("Graded", { timeout: 120_000 });

  // Grading a graded batch again shows the new status and warns first.
  await expect(page.getByText("Grading again runs grading")).toBeVisible();
  await page.getByRole("button", { name: "Grade again" }).click();
  await expect(page.getByTestId("batch-status")).toContainText("Graded");
  await expect(page.getByRole("button", { name: "Grade again" })).toBeEnabled();
});
