import { expect, test, type Page } from "@playwright/test";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BANNER = "Fake readers are active. Grades are not from real handwriting reading.";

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

test("sign up, make a class, import a roster", async ({ page }, info) => {
  const email = `t-${info.project.name}-${Date.now()}@example.com`;

  // Banner shows before sign-in.
  await page.goto("/signup");
  await expect(page.getByTestId("fake-banner")).toHaveText(BANNER);
  await page.goto("/login");
  await expect(page.getByTestId("fake-banner")).toHaveText(BANNER);

  await page.goto("/signup");
  await page.getByLabel("Your name").fill("Test Teacher");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page.getByTestId("no-classes")).toBeVisible();
  await expect(page.getByTestId("fake-banner")).toHaveText(BANNER);
  await noSideScroll(page);
  await touchTargetsOk(page);

  await page.getByLabel("Class name").fill("Algebra 1");
  await page.getByLabel("Subject").fill("Math");
  await page.getByRole("button", { name: "Add class" }).click();
  await page.getByRole("link", { name: /Algebra 1/ }).click();
  await expect(page.getByRole("heading", { name: "Algebra 1" })).toBeVisible();

  const dir = mkdtempSync(join(tmpdir(), "roster-"));
  const csv = join(dir, "roster.csv");
  writeFileSync(csv, "name\nAda Lovelace\nAlan Turing\nGrace Hopper\n");
  await page.getByLabel(/Roster file/).setInputFiles(csv);
  await page.getByRole("button", { name: "Import roster" }).click();

  const codes = page.getByTestId("student-code");
  await expect(codes).toHaveCount(3);
  for (const code of await codes.allTextContents()) expect(code).toMatch(/^[0-9A-Z]{8}$/);
  await noSideScroll(page);
  await touchTargetsOk(page);

  // Target setting.
  await page.getByLabel(/meets the target/).fill("70");
  await page.getByRole("button", { name: "Save target" }).click();
  await expect(page.getByText("Target saved.")).toBeVisible();

  // Settings and sign out.
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByLabel(/Keep scan images/).fill("30");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Settings saved.")).toBeVisible();
  await noSideScroll(page);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
});

test("banner stays when the reader mode cannot be checked", async ({ page }) => {
  await page.route("**/api/system", (r) => r.abort());
  await page.goto("/login");
  await expect(page.getByTestId("fake-banner")).toHaveText(`${BANNER} Reader mode could not be checked.`);
});

test("a server error on /me shows a retry, not the sign-in page", async ({ page }) => {
  await page.route("**/api/auth/me", (r) => r.fulfill({ status: 500, body: "{}" }));
  await page.goto("/");
  await expect(page.getByText("Could not reach the server. Try again.")).toBeVisible();
  await expect(page).not.toHaveURL(/\/login/);
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await noSideScroll(page);
});

test("the whole banner text is visible on a phone", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "390 px only");
  for (const path of ["/login", "/signup"]) {
    await page.goto(path);
    const banner = page.getByTestId("fake-banner");
    await expect(banner).toHaveText(BANNER);
    await expect(banner).toBeVisible();
    // Not cut off: it wraps instead of ending in an ellipsis.
    const cut = await banner.evaluate((el) => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight);
    expect(cut, "banner text is cut off").toBe(false);
    const box = await banner.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
    await noSideScroll(page);
  }
});
