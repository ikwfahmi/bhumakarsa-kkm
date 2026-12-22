import { test, expect, type Page } from "@playwright/test";

async function badgeLayout(page: Page) {
  return page.locator(".falling-badges-stage").evaluate(stage => {
    const frame = stage.getBoundingClientRect();
    return {
      width: stage.clientWidth, height: stage.clientHeight,
      badges: [...stage.querySelectorAll<HTMLButtonElement>(".falling-badge")].map(element => {
        const box = element.getBoundingClientRect();
        return { x: box.left - frame.left, y: box.top - frame.top, right: box.right - frame.left, bottom: box.bottom - frame.top, height: element.offsetHeight };
      }),
    };
  });
}

async function expectBadgesAtRest(page: Page) {
  let previous: Awaited<ReturnType<typeof badgeLayout>> | undefined;
  let stableSamples = 0;
  await expect.poll(async () => {
    const current = await badgeLayout(page);
    const still = previous && current.badges.every((badge, index) =>
      Math.abs(badge.x - previous!.badges[index].x) < 0.2 &&
      Math.abs(badge.y - previous!.badges[index].y) < 0.2);
    stableSamples = still ? stableSamples + 1 : 0;
    previous = current;
    return stableSamples;
  }, { timeout: 10000, intervals: [250] }).toBeGreaterThanOrEqual(4);
}

async function expectBadgesReadable(page: Page) {
  const { width, height, badges } = await badgeLayout(page);
  expect(badges).toHaveLength(6);
  for (const [index, badge] of badges.entries()) {
    expect(badge.height).toBeGreaterThanOrEqual(44);
    expect(badge.x).toBeGreaterThanOrEqual(-1);
    expect(badge.y).toBeGreaterThanOrEqual(-1);
    expect(badge.right).toBeLessThanOrEqual(width + 1);
    expect(badge.bottom).toBeLessThanOrEqual(height + 1);
    for (const other of badges.slice(index + 1)) {
      expect(badge.right <= other.x || other.right <= badge.x || badge.bottom <= other.y || other.bottom <= badge.y).toBe(true);
    }
  }
}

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

test("quick search is absent from navigation and keyboard shortcuts", async ({ page }) => {
  await page.goto("/");
  if (await page.getByRole("button", { name: "Buka navigasi" }).isVisible()) await page.getByRole("button", { name: "Buka navigasi" }).click();
  await expect(page.getByRole("link", { name: "Galeri", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /perintah cepat|Cari cepat/i })).toHaveCount(0);
  for (const shortcut of ["Control+k", "Meta+k"]) {
    await page.keyboard.press(shortcut);
    await expect(page.getByRole("dialog", { name: "Command palette" })).toHaveCount(0);
    await expect(page.getByRole("textbox", { name: "Cari perintah" })).toHaveCount(0);
  }
});

test("real value badges settle without overlap and respond to real taps and shuffle", async ({ page, isMobile }) => {
  await page.goto("/");
  const field = page.locator(".falling-badges");
  await field.scrollIntoViewIfNeeded();
  await expect(field).toHaveAttribute("data-physics", "ready", { timeout: 10000 });
  await expectBadgesAtRest(page);
  await expectBadgesReadable(page);
  const badge = field.getByRole("button", { name: "Berakar", exact: true });
  const before = (await badge.boundingBox())!.y;
  if (isMobile) await badge.tap();
  else await badge.click();
  await expect.poll(async () => (await badge.boundingBox())!.y, { intervals: [50] }).toBeLessThan(before - 3);
  await field.getByRole("button", { name: "Acak" }).click();
  await expectBadgesAtRest(page);
  await expectBadgesReadable(page);
});

test("mobile value badges stay readable after resizing and reducing motion", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  const field = page.locator(".falling-badges");
  await field.scrollIntoViewIfNeeded();
  await expect(field).toHaveAttribute("data-physics", "ready", { timeout: 10000 });
  await expectBadgesAtRest(page);
  await expectBadgesReadable(page);
  await page.setViewportSize({ width: 430, height: 844 });
  await field.scrollIntoViewIfNeeded();
  await expectBadgesAtRest(page);
  await expectBadgesReadable(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(field).toHaveAttribute("data-physics", "static");
  await expectBadgesReadable(page);
  await expect(field.getByRole("button", { name: "Acak" })).toHaveCount(0);
  for (const badge of await field.locator(".falling-badge").all()) await expect(badge).toBeDisabled();
});
