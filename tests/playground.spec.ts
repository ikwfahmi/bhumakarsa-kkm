import { test, expect } from "@playwright/test";

test("reduced motion keeps the poster readable without hydration errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".public-experience")).toHaveAttribute("data-motion", "off");
  await expect(page.locator(".hero-note")).toBeVisible();
  await expect(page.locator(".hero-visual .garden-landscape")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("hero explorer changes its selected direction and returns focus when closed", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Buka mode jelajah" });
  await trigger.click();
  const explorer = page.getByRole("region", { name: "Pilih satu titik untuk mulai." });
  await expect(explorer).toBeVisible();
  const movePoint = page.getByRole("button", { name: "Gerak", exact: true });
  await movePoint.click();
  await expect(page.getByText("Gagasan perlu dikerjakan.")).toBeVisible();
  await expect(movePoint).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(explorer).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("motion preference is available in the mobile menu, saved, and yields to reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  const toggle = page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("button", { name: "Jeda animasi" });
  await toggle.click();
  await expect(page.locator(".public-experience")).toHaveAttribute("data-motion", "off");
  expect(await page.evaluate(() => localStorage.getItem("bhumakarsa-motion"))).toBe("off");
  await page.reload();
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  await expect(page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("button", { name: "Nyalakan animasi" })).toHaveAttribute("aria-pressed", "false");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".public-experience")).toHaveAttribute("data-motion", "off");
  await expect(page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("button", { name: "Nyalakan animasi" })).toBeDisabled();
});

test("moving words can be paused and reduced motion stops the ticker", async ({ page }) => {
  await page.goto("/");
  const pause = page.getByRole("button", { name: "Jeda teks berjalan" });
  await pause.scrollIntoViewIfNeeded();
  await page.waitForTimeout(120);
  await pause.click();
  await page.waitForTimeout(120);
  const pausedAt = await page.locator(".word-ribbon-track").evaluate(element => getComputedStyle(element).transform);
  await page.waitForTimeout(180);
  await expect(page.locator(".word-ribbon-track")).toHaveCSS("transform", pausedAt);
  await page.getByRole("button", { name: "Lanjutkan teks berjalan" }).click();
  await expect.poll(() => page.locator(".word-ribbon-track").evaluate(element => getComputedStyle(element).transform)).not.toBe(pausedAt);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".word-ribbon-track")).toHaveCSS("animation-name", "none");
});

test("story chapters respond to keyboard selection", async ({ page }) => {
  await page.goto("/");
  const chapter = page.getByRole("button", { name: /02.*Bergerak/ });
  await chapter.scrollIntoViewIfNeeded();
  await chapter.focus();
  await page.keyboard.press("Enter");
  await expect(chapter).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".growth-story-stage")).toHaveAttribute("data-chapter", "1");
});

test("runner starts, jumps, pauses, ends and replays", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("link", { name: "Main Bhuma Run", exact: true }).click();
  await page.getByRole("button", { name: "Mulai bermain", exact: true }).click();
  const game = page.getByRole("region", { name: "Permainan Bhuma Run" });
  await expect(game).toHaveAttribute("data-phase", "running");
  await expect(game.locator("canvas")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const duck = game.getByRole("button", { name: "Nunduk" });
  const bounds = await duck.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await page.mouse.down();
  await expect(game).toHaveAttribute("data-ducking", "true");
  await page.mouse.up();
  await expect(game).toHaveAttribute("data-ducking", "false");
  await page.keyboard.down("ArrowDown");
  await expect(game).toHaveAttribute("data-ducking", "true");
  await page.keyboard.up("ArrowDown");
  await expect(game).toHaveAttribute("data-ducking", "false");
  await page.getByRole("button", { name: "Lompat", exact: true }).click();
  await page.getByRole("button", { name: "Jeda permainan", exact: true }).click();
  await expect(game).toHaveAttribute("data-phase", "paused");
  const score = await game.getByTestId("run-score").textContent();
  await page.waitForTimeout(400);
  await expect(game.getByTestId("run-score")).toHaveText(score!);
  await page.getByRole("button", { name: "Lanjut bermain", exact: true }).click();
  await page.clock.runFor(9000);
  await expect(game).toHaveAttribute("data-phase", "over", { timeout: 15000 });
  await page.getByRole("button", { name: "Main lagi", exact: true }).click();
  await expect(game).toHaveAttribute("data-phase", "running");
});

test("runner survives unavailable storage and pauses when it leaves the screen", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error("Storage blocked"); };
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Main Bhuma Run", exact: true }).click();
  await page.getByRole("button", { name: "Mulai bermain", exact: true }).click();
  await expect(page.getByRole("region", { name: "Permainan Bhuma Run" })).toHaveAttribute("data-phase", "running");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.getByRole("region", { name: "Permainan Bhuma Run" })).toHaveAttribute("data-phase", "paused");
});

test("runner saves a personal record across reloads", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("link", { name: "Main Bhuma Run", exact: true }).click();
  await page.getByRole("button", { name: "Mulai bermain", exact: true }).click();
  const game = page.getByRole("region", { name: "Permainan Bhuma Run" });
  await expect(game.locator("canvas")).toBeFocused();
  await page.clock.runFor(9000);
  await expect(game).toHaveAttribute("data-phase", "over", { timeout: 15000 });
  const score = await game.getByTestId("run-score").innerText();
  expect(Number(score)).toBeGreaterThan(0);
  await expect(game.getByTestId("run-record")).toHaveText(score);
  await page.reload();
  await page.getByRole("button", { name: "Mulai bermain", exact: true }).click();
  await expect(game.getByTestId("run-record")).toHaveText(score);
});

test("blocked record writes do not crash the end of a run", async ({ page }) => {
  await page.clock.install();
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error("Storage blocked"); };
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Main Bhuma Run", exact: true }).click();
  await page.getByRole("button", { name: "Mulai bermain", exact: true }).click();
  await expect(page.locator(".runner-game canvas")).toBeFocused();
  await page.clock.runFor(9000);
  await expect(page.getByRole("region", { name: "Permainan Bhuma Run" })).toHaveAttribute("data-phase", "over", { timeout: 15000 });
  await expect(page.getByRole("button", { name: "Main lagi", exact: true })).toBeEnabled();
  expect(errors).toEqual([]);
});

test("unsupported Canvas shows an explanation instead of a blank arena", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { value: () => null });
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Main Bhuma Run", exact: true }).click();
  await page.getByRole("button", { name: "Mulai bermain", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Canvas belum didukung" })).toBeVisible();
  await expect(page.locator(".runner-surface canvas")).toHaveCount(0);
});
