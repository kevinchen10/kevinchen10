import { expect, type Page } from "@playwright/test";

export async function noSideScroll(page: Page) {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(wide, "page scrolls sideways").toBe(false);
}

export async function touchTargetsOk(page: Page) {
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("button, a, input:not([type=hidden]):not([type=checkbox]), select, summary"))
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.height < 43.5 || (r.width < 43.5 && r.width > 0))
      .map(({ el }) => `${el.tagName} ${el.textContent?.trim().slice(0, 30)}`),
  );
  expect(small, "touch targets under 44px").toEqual([]);
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname !== "/login");
}
