import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const PDF = join(__dirname, "fixtures", "quiz.pdf");
const TIPS = "Scan at 300 DPI, grayscale, one PDF for each batch. Pen marks read better than pencil marks.";

async function noSideScroll(page: Page) {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(wide, "page scrolls sideways").toBe(false);
}

async function touchTargetsOk(page: Page) {
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("button, a, input:not([type=hidden]), select"))
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.height < 43.5 || (r.width < 43.5 && r.width > 0))
      .map(({ el }) => `${el.tagName} ${el.textContent?.trim().slice(0, 30)}`),
  );
  expect(small, "touch targets under 44px").toEqual([]);
}

// Drag on the page image. Positions are fractions of the page (0 to 1).
async function drag(page: Page, canvas: Locator, from: [number, number], to: [number, number]) {
  await canvas.scrollIntoViewIfNeeded();
  const b = (await canvas.boundingBox())!;
  const at = ([x, y]: [number, number]) => [b.x + b.width * x, b.y + b.height * y] as const;
  await page.mouse.move(...at(from));
  await page.mouse.down();
  await page.mouse.move(...at([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]), { steps: 3 });
  await page.mouse.move(...at(to), { steps: 3 });
  await page.mouse.up();
}

async function upload(page: Page, title: string) {
  await page.getByLabel("Test title").fill(title);
  await page.getByLabel("Question PDF").setInputFiles(PDF);
  await page.getByRole("button", { name: "Upload test" }).click();
  await expect(page.getByRole("heading", { name: `Template: ${title}` })).toBeVisible();
  await expect(page.getByTestId("master-page")).toBeVisible();
}

test("upload, draw boxes, save, link, print", async ({ page }, info) => {
  const email = `tpl-${info.project.name}-${Date.now()}@example.com`;
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Class name").fill("Algebra 1");
  await page.getByLabel("Subject").fill("Math");
  await page.getByRole("button", { name: "Add class" }).click();
  await page.getByRole("link", { name: /Algebra 1/ }).click();
  await expect(page.getByRole("heading", { name: "Algebra 1" })).toBeVisible();
  const classUrl = page.url();

  // Upload.
  await upload(page, "Quiz one");
  const canvas = page.getByTestId("page-canvas");
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Question 1: multiple choice.
  await page.getByRole("button", { name: "Add question" }).click();
  await drag(page, canvas, [0.2, 0.2], [0.6, 0.24]);
  await expect(page.getByTestId("box")).toHaveCount(1);

  // A drag that starts in the page frame draws nothing.
  await drag(page, canvas, [0.02, 0.02], [0.3, 0.05]);
  await expect(page.getByTestId("box")).toHaveCount(1);

  // Question 2: computational, final box.
  await page.getByRole("button", { name: "Add question" }).click();
  const panel2 = page.getByTestId("question-panel").nth(1);
  await panel2.getByLabel("Type").selectOption("computational");
  await panel2.getByLabel("Points").fill("3");
  await drag(page, canvas, [0.2, 0.5], [0.6, 0.56]);
  await expect(page.getByTestId("box")).toHaveCount(2);

  // Question 3 has no box. Saving shows the server message.
  await page.getByRole("button", { name: "Add question" }).click();
  await page.getByTestId("question-panel").nth(2).getByLabel("Type").selectOption("computational");
  await page.getByRole("button", { name: "Save layout" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "needs exactly" })).toContainText("needs exactly 1 final-answer box");
  await page.getByTestId("question-panel").nth(2).getByRole("button", { name: "Remove question" }).click();
  await expect(page.getByTestId("question-panel")).toHaveCount(2);

  await page.getByRole("button", { name: "Save layout" }).click();
  await expect(page.getByText("Layout saved.")).toBeVisible();
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Reload: the boxes come back from the server.
  await page.reload();
  await expect(page.getByTestId("box")).toHaveCount(2);
  await expect(page.getByTestId("question-panel")).toHaveCount(2);

  // A second test in the same class. Its question can be linked to the earlier one (same type).
  await page.goto(classUrl);
  await upload(page, "Quiz two");
  await page.getByRole("button", { name: "Add question" }).click();
  await drag(page, canvas, [0.2, 0.2], [0.6, 0.24]);
  await page.getByRole("button", { name: "Save layout" }).click();
  await expect(page.getByText("Layout saved.")).toBeVisible();
  const picker = page.getByTestId("question-panel").first().getByLabel("Same check as…");
  await expect(picker.locator("option")).toHaveText(["None", "Quiz one, question 1"]);
  await picker.selectOption({ label: "Quiz one, question 1" });
  await expect(page.getByText("Link saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("question-panel").first().getByLabel("Same check as…")).toHaveValue(/.+/);

  // Saving the earlier test again keeps the later test's link.
  await page.goto(classUrl);
  await page.getByRole("link", { name: /Quiz one/ }).click();
  await page.getByRole("link", { name: "Template" }).first().click();
  await expect(page.getByTestId("box")).toHaveCount(2);
  await page.getByRole("button", { name: "Save layout" }).click();
  await expect(page.getByText("Layout saved.")).toBeVisible();
  await page.goto(classUrl);
  await page.getByRole("link", { name: /Quiz two/ }).click();
  await page.getByRole("link", { name: "Template" }).first().click();
  await expect(page.getByTestId("question-panel").first().getByLabel("Same check as…")).toHaveValue(/.+/);

  // Back to the first test: status page, then print.
  await page.goto(classUrl);
  await page.getByRole("link", { name: /Quiz one/ }).click();
  await expect(page.getByRole("heading", { name: "Quiz one" })).toBeVisible();
  await expect(page.getByTestId("step-template")).toContainText("Done");
  // The date the test was given (W-M10).
  const given = page.getByTestId("date-given");
  await given.getByLabel("Date given").fill("2026-11-20");
  await given.getByRole("button", { name: "Save date" }).click();
  await expect(given.getByText("Date saved.")).toBeVisible();
  await touchTargetsOk(page);
  await page.reload();
  await expect(page.getByTestId("date-given").getByLabel("Date given")).toHaveValue("2026-11-20");
  await page.getByRole("link", { name: "Print" }).first().click();
  await expect(page.getByText(TIPS)).toBeVisible();
  await expect(page.getByLabel("Extra copies")).toHaveValue("3");
  await noSideScroll(page);
  await touchTargetsOk(page);
  await page.getByRole("button", { name: "Print" }).click();
  const link = page.getByRole("link", { name: "Download class set (PDF)" });
  await expect(link).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent("download"), link.click()]);
  const path = await dl.path();
  expect(readFileSync(path).subarray(0, 4).toString()).toBe("%PDF");
  await expect(page.getByRole("link", { name: "Download answer key (PDF)" })).toBeVisible();

  // After printing, the template is read-only.
  await page.getByRole("link", { name: "Test status" }).click();
  await expect(page.getByTestId("step-print")).toContainText("Done");
  await page.getByRole("link", { name: "Template" }).first().click();
  await expect(page.getByText("Test is printed. Make a new version to change it.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save layout" })).toHaveCount(0);
  await noSideScroll(page);
});

test("a touch pointer draws a box", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "same code path as the phone run");
  await page.goto("/signup");
  await page.getByLabel("Email").fill(`touch-${Date.now()}@example.com`);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Class name").fill("Touch");
  await page.getByLabel("Subject").fill("Math");
  await page.getByRole("button", { name: "Add class" }).click();
  await page.getByRole("link", { name: /Touch/ }).click();
  await upload(page, "Touch quiz");
  await page.getByRole("button", { name: "Add question" }).click();
  await page.getByTestId("page-canvas").evaluate(async (el) => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const r = el.getBoundingClientRect();
    const fire = (type: string, fx: number, fy: number) =>
      el.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true, pointerId: 7, pointerType: "touch", isPrimary: true,
          clientX: r.x + r.width * fx, clientY: r.y + r.height * fy,
        }),
      );
    fire("pointerdown", 0.2, 0.3);
    await frame();
    fire("pointermove", 0.4, 0.33);
    await frame();
    fire("pointermove", 0.6, 0.35);
    await frame();
    fire("pointerup", 0.6, 0.35);
  });
  await expect(page.getByTestId("box")).toHaveCount(1);
});
