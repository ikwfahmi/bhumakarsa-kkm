import { test, expect } from "@playwright/test";

test("session preloader only appears on the first public visit in a browser session", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".session-preloader")).toBeVisible();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("bhumakarsa-preloader-seen"))).toBe("1");
  await expect(page.locator(".session-preloader")).toHaveCount(0, { timeout: 3000 });
  if (await page.getByRole("button", { name: "Buka navigasi" }).isVisible()) await page.getByRole("button", { name: "Buka navigasi" }).click();
  await page.getByRole("link", { name: "Galeri", exact: true }).click();
  await expect(page).toHaveURL(/\/galeri$/);
  await expect(page.locator(".session-preloader")).toHaveCount(0);
});

test("command palette supports keyboard search, copy feedback, themes, and the easter egg", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await expect(dialog).toBeVisible();
  const search = page.getByRole("textbox", { name: "Cari perintah" });
  await search.fill("salin email");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Email disalin.");
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("kkmbhumakarsa@gmail.com");

  await page.keyboard.press("Control+k");
  await page.getByRole("textbox", { name: "Cari perintah" }).fill("tema gelap");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.keyboard.press("Control+k");
  await page.getByRole("textbox", { name: "Cari perintah" }).fill("semangat");
  await page.keyboard.press("Enter");
  await expect(page.locator(".command-confetti")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Semangat terus, BHUMAKARSA! ✳");
});

test("mobile navigation exposes the command palette and section shortcuts", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  await page.getByRole("button", { name: /perintah cepat/ }).click();
  await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();
  await page.getByRole("textbox", { name: "Cari perintah" }).fill("Bhuma Run");
  await page.keyboard.press("Enter");
  await expect(page.locator("#bhuma-run")).toBeInViewport();
});

test("real value badges initialize Matter only when reached and respond to taps", async ({ page }) => {
  await page.goto("/");
  const field = page.locator(".falling-badges");
  await field.scrollIntoViewIfNeeded();
  await expect(field).toHaveAttribute("data-physics", "ready", { timeout: 10000 });
  const badge = page.getByRole("button", { name: "Berakar", exact: true });
  await expect(badge).toBeEnabled();
  await page.waitForTimeout(1800);
  const stageSize = await field.evaluate(section => {
    const stage = section.querySelector(".falling-badges-stage")!;
    const stageBounds = stage.getBoundingClientRect();
    const badges = [...stage.querySelectorAll<HTMLButtonElement>(".falling-badge")].map(element => {
      const bounds = element.getBoundingClientRect();
      return {
        x: bounds.left - stageBounds.left,
        y: bounds.top - stageBounds.top,
        right: bounds.right - stageBounds.left,
        bottom: bounds.bottom - stageBounds.top,
      };
    });
    return { width: stage.clientWidth, height: stage.clientHeight, badges };
  });
  const badgeBounds = stageSize.badges;
  expect(badgeBounds).toHaveLength(6);
  for (const bounds of badgeBounds) {
    expect(bounds.x).toBeGreaterThanOrEqual(-1);
    expect(bounds.y).toBeGreaterThanOrEqual(-1);
    expect(bounds.right).toBeLessThanOrEqual(stageSize.width + 1);
    expect(bounds.bottom).toBeLessThanOrEqual(stageSize.height + 1);
  }
  const before = await badge.evaluate(element => getComputedStyle(element).transform);
  // Matter updates the button transform every frame, so dispatch the tap directly.
  await badge.evaluate(element => (element as HTMLButtonElement).click());
  await expect.poll(() => badge.evaluate(element => getComputedStyle(element).transform)).not.toBe(before);
});
