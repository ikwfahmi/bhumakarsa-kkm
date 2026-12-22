import { test, expect } from "@playwright/test";

test("brand and empty content remain useful without fabricated achievements", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Berakar pada bumi/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat program kerja" })).toBeVisible();
  await expect(page.getByText("Program kerja belum dipublikasikan.")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Desa Sukodadi");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("header brand shows the two institutional marks beside BHUMAKARSA", async ({ page }) => {
  await page.goto("/");
  const brand = page.getByRole("banner").getByRole("link", { name: /BHUMAKARSA/ });
  await expect(brand.locator(".brand-marks .partner-logo")).toHaveCount(2);
  const lppm = await brand.locator(".partner-lppm").boundingBox();
  const uin = await brand.locator(".partner-uin").boundingBox();
  const bhumakarsa = await brand.locator(".brand-marks > .header-brand-logo").boundingBox();
  expect(lppm && uin && bhumakarsa).toBeTruthy();
  expect(uin!.x).toBeLessThan(lppm!.x);
  expect(lppm!.x).toBeLessThan(bhumakarsa!.x);
  expect(lppm!.width).toBeGreaterThan(bhumakarsa!.width * 2);
  expect(lppm!.height).toBe(bhumakarsa!.height);
  expect(uin!.width).toBe(bhumakarsa!.width);
  expect(uin!.height).toBe(bhumakarsa!.height);
  expect(await brand.locator(".partner-logo").first().evaluate(element => getComputedStyle(element).borderRadius)).toBe("0px");
  expect(await brand.locator(".partner-logo").nth(1).evaluate(element => getComputedStyle(element).borderRadius)).toBe("0px");
  expect(await brand.locator(".partner-uin").evaluate(element => getComputedStyle(element).maskImage)).toContain("logo-uin.svg");
  expect(await brand.locator(".partner-lppm").evaluate(element => getComputedStyle(element).maskImage)).toContain("logo-lppm.svg");
  expect(await brand.locator(".brand-marks > .header-brand-logo").evaluate(element => getComputedStyle(element).borderRadius)).toBe("50%");
  await expect(brand.locator(".header-brand-logo img")).toHaveAttribute("src", /logo-mark\.png/);
  expect(await brand.locator(".header-brand-logo img").getAttribute("srcset")).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("all public sections can be visited", async ({ page }) => {
  for (const [path, title] of [["/tentang", "Tentang BHUMAKARSA."], ["/program", "Program untuk masyarakat."], ["/konsep", "Kalender dan anggaran."], ["/galeri", "Dokumentasi pengabdian."], ["/blog", "Cerita dari lapangan."], ["/dokumen", "Dokumen kegiatan."], ["/kontak", "Hubungi BHUMAKARSA."]]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test("calendar navigation works and empty listings avoid a dead search control", async ({ page }) => {
  await page.goto("/konsep");
  const before = await page.getByTestId("calendar-month").innerText();
  await page.getByRole("button", { name: "Bulan berikutnya" }).click();
  await expect(page.getByTestId("calendar-month")).not.toHaveText(before);
  await page.getByRole("button", { name: "Bulan sebelumnya" }).click();
  await expect(page.getByTestId("calendar-month")).toHaveText(before);
  await page.goto("/blog");
  await expect(page.getByText("Belum ada artikel yang dipublikasikan.")).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
});

test("unknown content is a real 404 and contact shows only confirmed channels", async ({ page }) => {
  const response = await page.goto("/blog/00000000-0000-0000-0000-000000000000");
  expect(response?.status()).toBe(404);
  await page.goto("/kontak");
  await expect(page.getByRole("link", { name: "Instagram Buka Instagram" })).toHaveAttribute("href", "https://www.instagram.com/kkm_bhumakarsa/");
  await expect(page.getByRole("link", { name: "TikTok Buka TikTok" })).toHaveAttribute("href", "https://www.tiktok.com/@kkm.bhumakarsa");
  await expect(page.getByRole("main").getByRole("link", { name: "Email kkmbhumakarsa@gmail.com" })).toHaveAttribute("href", "mailto:kkmbhumakarsa@gmail.com");
  expect(await page.locator('a[href^="https://wa.me/"]').count()).toBe(0);
});

test("home contact action uses the official group email", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Kirim email", exact: true })).toHaveAttribute("href", "mailto:kkmbhumakarsa@gmail.com");
});

test("group profile shows the confirmed service location", async ({ page }) => {
  await page.goto("/tentang");
  await expect(page.locator(".location-panel")).toContainText("Gubugklakah, Poncokusumo, Kabupaten Malang");
  await expect(page.locator(".location-panel")).toContainText("Wahyu Indah Mala Rohmana");
  const roster = page.getByRole("list", { name: "Daftar anggota KKM 10" });
  await expect(roster.getByRole("listitem")).toHaveCount(14);
  await expect(roster).toContainText("AISYAH DINDA ZAFIRA");
  await expect(roster).toContainText("WIDYA AULIA RAMADHANI");
  await expect(roster).not.toContainText(/\b\d{10,}\b/);
});

test("public and sign-in copy has no em dash in visible or accessible labels", async ({ page }) => {
  for (const path of ["/", "/tentang", "/program", "/konsep", "/galeri", "/blog", "/dokumen", "/kontak", "/masuk", "/buat-akun"]) {
    await page.goto(path);
    const copy = await page.evaluate(() => [
      document.title,
      document.body.innerText,
      ...Array.from(document.querySelectorAll("[aria-label], img[alt]"), element => element.getAttribute("aria-label") || element.getAttribute("alt") || ""),
    ].join(" "));
    expect(copy, `em dash on ${path}`).not.toContain("—");
  }
});

test("mobile buttons have comfortable 44px touch targets", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  for (const path of ["/", "/konsep", "/masuk"]) {
    await page.goto(path);
    const undersized = await page.locator("button:visible").evaluateAll(buttons => buttons.flatMap(button => {
      const { width, height } = button.getBoundingClientRect();
      if (button.getAttribute("aria-label") === "Open Next.js Dev Tools") return [];
      return width < 44 || height < 44 ? [{ label: button.getAttribute("aria-label") || button.textContent?.trim(), width, height }] : [];
    }));
    expect(undersized, `undersized controls on ${path}`).toEqual([]);
  }
});

test("saved dark theme reaches sign-in and dashboard surfaces", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Buka navigasi" }).click();
  await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
  await expect(page.getByRole("button", { name: "Gunakan tema terang" })).toHaveAttribute("aria-pressed", "true");

  await page.goto("/masuk");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => page.locator(".auth-card").evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe("rgb(255, 254, 249)");
  await expect.poll(() => page.getByLabel("Email", { exact: true }).evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe("rgb(255, 254, 249)");

  await page.goto("/dashboard");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => page.locator(".dash-big-icon").evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe("rgb(228, 234, 216)");
});

test("dark sign-in keeps button text readable and the auth logo circular", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Buka navigasi" }).click();
  await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
  await page.goto("/masuk");

  await expect(page.locator(".auth-shell .dash-button")).toHaveCSS("color", "rgb(31, 48, 38)");
  const logo = page.locator(".auth-shell > .dash-brand .logo-crop");
  await expect(logo).toHaveCount(1);
  const dimensions = await logo.evaluate((element) => {
    const image = element.querySelector("img");
    const frame = element.getBoundingClientRect();
    const imageRect = image?.getBoundingClientRect();
    return { frameWidth: frame.width, frameHeight: frame.height, imageWidth: imageRect?.width ?? 0, naturalWidth: image?.naturalWidth ?? 0 };
  });
  expect(dimensions.frameWidth).toBeGreaterThan(0);
  expect(dimensions.frameWidth).toBeCloseTo(dimensions.frameHeight, 4);
  expect(dimensions.imageWidth).toBeCloseTo(dimensions.frameWidth, 4);
  expect(dimensions.naturalWidth).toBe(373);
});

test("sign-in background stays quiet and story media reserves its frame", async ({ page }) => {
  await page.goto("/masuk");
  const background = await page.locator(".auth-shell").evaluate((element) => getComputedStyle(element).backgroundImage);
  expect(background).toBe("none");

  const dimensions = await page.evaluate(() => {
    const detail = document.createElement("article");
    detail.className = "container story-detail";
    const frame = document.createElement("div");
    frame.className = "media-frame story-cover-frame";
    const image = document.createElement("img");
    image.className = "story-cover";
    image.src = "/missing-photo.webp";
    image.alt = "Foto kegiatan";
    frame.append(image);
    detail.append(frame);
    document.body.append(detail);
    const { width, height } = frame.getBoundingClientRect();
    return { width, height, ratio: getComputedStyle(frame).aspectRatio };
  });
  expect(dimensions.height).toBeGreaterThan(0);
  expect(dimensions.width / dimensions.height, JSON.stringify(dimensions)).toBeCloseTo(1.5, 1);
});

test("mobile navigation opens with keyboard and closes on selection", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Buka navigasi" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Tutup navigasi" })).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Galeri", exact: true }).click();
  await expect(page).toHaveURL(/\/galeri$/);
});

test("mobile member link keeps a visible sign-in icon and a 44px target", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  const login = page.getByRole("banner").getByRole("link", { name: "Ruang anggota" });
  await expect(login).toHaveAttribute("href", "/masuk");
  await expect(login.locator("svg")).toBeVisible();
  const { width, height } = await login.boundingBox() ?? { width: 0, height: 0 };
  expect(width).toBeGreaterThanOrEqual(44);
  expect(height).toBeGreaterThanOrEqual(44);
});
