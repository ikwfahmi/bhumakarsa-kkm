import { test, expect } from "@playwright/test";

test("laptop hero keeps the logo poster and actions on the first screen", async ({ page, isMobile }) => {
  test.skip(isMobile);
  for (const viewport of [{ width: 1536, height: 756 }, { width: 1366, height: 660 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => document.fonts.ready);
    const outside = await page.locator(".hero-visual, .hero-note, .hero-sticker, .hero-buttons, .hero-scroll-link, .hero-explore-trigger").evaluateAll(elements => elements.flatMap(element => {
      const { top, bottom, left, right } = element.getBoundingClientRect();
      return top < 0 || bottom > window.innerHeight || left < 0 || right > window.innerWidth ? [{ element: element.classList.value, top, bottom, left, right }] : [];
    }));
    expect(outside, JSON.stringify(viewport)).toEqual([]);
    await expect(page.locator(".hero-visual .garden-landscape")).toHaveCount(0);
    await expect(page.locator(".garden-grow-button")).toHaveCount(0);
    expect((await page.locator(".hero-note").boundingBox())?.width).toBeGreaterThan(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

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

test("the title follows a mouse and the motion control returns it to rest", async ({ page, isMobile }) => {
  test.skip(isMobile, "Pointer decoration must not capture touch scrolling.");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".public-experience")).toHaveAttribute("data-motion", "on");
  const title = page.locator(".kinetic-title");
  const earth = page.locator(".kinetic-earth");
  const box = await title.boundingBox();
  const rest = await earth.evaluate(element => getComputedStyle(element).transform);
  await page.mouse.move(box!.x + box!.width * .8, box!.y + box!.height * .2);
  await expect.poll(() => earth.evaluate(element => getComputedStyle(element).transform)).not.toBe(rest);

  await page.getByRole("banner").getByRole("button", { name: "Jeda animasi" }).click();
  await page.mouse.move(box!.x + box!.width * .2, box!.y + box!.height * .8);
  await expect(earth).toHaveCSS("transform", "none");
});

test("story scrolling respects the device and the global motion control", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.locator(".public-experience")).toHaveAttribute("data-motion", "on");
  const stage = page.locator(".growth-story-stage");
  const story = page.locator(".growth-story");
  async function scrollThrough(progress: number) {
    await story.evaluate((element, progress) => {
      const bounds = element.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + bounds.top + bounds.height * progress - window.innerHeight / 2, behavior: "instant" });
    }, progress);
  }

  if (isMobile) {
    await page.getByRole("button", { name: /02.*Bergerak/ }).click();
    for (const progress of [.1, .9]) {
      await scrollThrough(progress);
      await expect(stage).toHaveAttribute("data-chapter", "1");
      expect(await stage.evaluate(element => new DOMMatrix(getComputedStyle(element).transform).isIdentity)).toBe(true);
    }
  } else {
    for (const [chapter, progress] of [.1, .5, .9].entries()) {
      await scrollThrough(progress);
      await expect(stage).toHaveAttribute("data-chapter", String(chapter));
    }
    await page.getByRole("banner").getByRole("button", { name: "Jeda animasi" }).click();
    await expect(stage).toHaveCSS("transform", "none");
    await scrollThrough(.1);
    await expect(stage).toHaveAttribute("data-chapter", "2");
    await page.getByRole("banner").getByRole("button", { name: "Nyalakan animasi" }).click();
    await expect(stage).toHaveAttribute("data-chapter", "0");
  }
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
