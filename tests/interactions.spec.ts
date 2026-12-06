import { test, expect } from "@playwright/test";

test("hero responds to a mouse and becomes still with reduced motion", async ({ page, isMobile }) => {
  test.skip(isMobile, "Touch scrolling must not be captured by the decorative pointer effect.");
  await page.goto("/");
  const note = page.locator(".hero-note");
  const visual = page.locator(".hero-visual");
  const bounds = await visual.boundingBox();
  expect(bounds).not.toBeNull();
  const rest = await note.evaluate(element => getComputedStyle(element).transform);
  await page.mouse.move(bounds!.x + bounds!.width * .85, bounds!.y + bounds!.height * .2);
  await expect.poll(() => note.evaluate(element => getComputedStyle(element).transform)).not.toBe(rest);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".public-experience")).toHaveAttribute("data-motion", "off");
  const still = await note.evaluate(element => getComputedStyle(element).transform);
  await page.mouse.move(bounds!.x + bounds!.width * .15, bounds!.y + bounds!.height * .8);
  await expect(note).toHaveCSS("transform", still);
});

test("reading position follows scrolling and return to top restores keyboard focus", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const top = page.getByRole("button", { name: "Kembali ke atas", exact: true });
  await expect(top).toBeVisible();
  await expect.poll(() => page.locator(".reading-progress").evaluate(element => element.getBoundingClientRect().width / window.innerWidth)).toBeGreaterThan(.95);
  await top.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator("#main")).toBeFocused();
});

test("scrolling reveals content and the hero anchor reaches the group introduction", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Kenali lebih dekat", exact: true }).click();
  await expect(page).toHaveURL(/#kenali-kami$/);
  await expect(page.getByRole("heading", { name: "Pengabdian bermula dari kepedulian." })).toBeInViewport();
  const programs = page.getByText("Program kerja belum dipublikasikan.");
  await programs.scrollIntoViewIfNeeded();
  await expect(page.locator(".program-section")).toHaveCSS("opacity", "1");
  await expect(programs).toBeVisible();
});

test("device reduced motion keeps the hero still and all sections readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".public-experience")).toHaveAttribute("data-motion", "off");
  await page.getByText("Program kerja belum dipublikasikan.").scrollIntoViewIfNeeded();
  await expect(page.locator(".program-section")).toHaveCSS("opacity", "1");
  const animated = await page.locator(".hero-note, .hero-sticker, .hero-negeri svg").evaluateAll(elements => elements.filter(element => getComputedStyle(element).animationName !== "none").length);
  expect(animated).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".public-experience")).toHaveAttribute("data-motion", "on");
});

test("public content stays readable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(page.getByRole("heading", { name: /Berakar pada bumi/ })).toBeVisible();
  const programs = page.getByText("Program kerja belum dipublikasikan.");
  await programs.scrollIntoViewIfNeeded();
  await expect(programs).toBeVisible();
  await expect(page.locator(".program-section")).toHaveCSS("opacity", "1");
  await context.close();
});

test("small screens keep navigation inside the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Buka navigasi" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  await expect(page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Galeri", exact: true })).toBeVisible();
});
