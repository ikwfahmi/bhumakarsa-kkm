import { expect, test } from "@playwright/test";

for (const placement of ["header", "footer"] as const) {
  test(`${placement} links acknowledge a slow navigation before its response arrives`, async ({ page, isMobile }) => {
    let release!: () => void;
    const responseGate = new Promise<void>(resolve => { release = resolve; });
    await page.route(url => url.pathname === "/tentang", async route => {
      await responseGate;
      await route.continue();
    });
    await page.goto("/");

    try {
      if (placement === "header" && isMobile) await page.getByRole("button", { name: "Buka navigasi" }).tap();
      const link = placement === "header"
        ? page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Tentang", exact: true })
        : page.getByRole("contentinfo").getByRole("link", { name: "Profil BHUMAKARSA" });
      if (isMobile) await link.tap();
      else await link.click();

      await expect(page.getByRole("status")).toContainText(/(?:Membuka|Memuat) halaman/, { timeout: 700 });
      await expect(page.getByRole("heading", { name: "Tentang BHUMAKARSA." })).toHaveCount(0);
      release();
      await expect(page.getByRole("heading", { name: "Tentang BHUMAKARSA." })).toBeVisible();
      await expect(page.getByRole("status")).toHaveCount(0);
    } finally {
      release();
    }
  });
}

test("another link can replace a pending navigation without leaving stale feedback", async ({ page, isMobile }) => {
  let release!: () => void;
  const responseGate = new Promise<void>(resolve => { release = resolve; });
  await page.route(url => url.pathname === "/tentang", async route => {
    await responseGate;
    await route.continue();
  });
  await page.goto("/");

  try {
    const navigation = page.getByRole("navigation", { name: "Navigasi utama" });
    if (isMobile) await page.getByRole("button", { name: "Buka navigasi" }).tap();
    await navigation.getByRole("link", { name: "Tentang", exact: true }).click();
    await expect(page.getByRole("status")).toBeVisible();

    if (isMobile) await page.getByRole("button", { name: "Buka navigasi" }).tap();
    await navigation.getByRole("link", { name: "Kontak", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Hubungi BHUMAKARSA." })).toBeVisible();
    await expect(page.getByRole("status")).toHaveCount(0);
    release();
    await expect(page).toHaveURL(/\/kontak$/);
  } finally {
    release();
  }
});
