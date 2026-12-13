import { test, expect } from "@playwright/test";

test("sign in explains missing connection and links to the reviewed account request flow", async ({ page }) => {
  await page.goto("/masuk");
  await expect(page.getByRole("heading", { name: "Selamat datang kembali." })).toBeVisible();
  await expect(page.getByText("Koneksi belum disiapkan")).toBeVisible();
  await expect(page.getByLabel("Email", { exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Masuk ke ruang kerja" })).toBeDisabled();
  await expect(page.getByRole("link", { name: "Ajukan pembuatan akun" })).toHaveAttribute("href", "/buat-akun");
  await page.getByRole("button", { name: "Tampilkan kata sandi" }).click();
  await expect(page.getByLabel("Kata sandi", { exact: true })).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Sembunyikan kata sandi" }).click();
  await expect(page.getByLabel("Kata sandi", { exact: true })).toHaveAttribute("type", "password");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("new account requests explain owner approval and stay disabled without Supabase", async ({ page }) => {
  await page.goto("/buat-akun");
  await expect(page.getByRole("heading", { name: "Ajukan akun baru." })).toBeVisible();
  await expect(page.getByText(/Akses ruang anggota baru tersedia setelah disetujui/)).toBeVisible();
  await expect(page.getByLabel("Nama lengkap")).toBeDisabled();
  await expect(page.getByLabel("Email", { exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Kirim permintaan" })).toBeDisabled();
  await expect(page.getByRole("link", { name: "Masuk", exact: true })).toHaveAttribute("href", "/masuk");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("opening activation never consumes a token and malformed links cannot proceed", async ({ page }) => {
  const actionRequests: string[] = [];
  page.on("request", (request) => { if (request.method() === "POST") actionRequests.push(request.url()); });
  await page.goto("/auth/activate?token_hash=preview-token&type=invite");
  await expect(page.getByRole("button", { name: "Konfirmasi dan lanjutkan" })).toBeDisabled();
  await expect(page.getByText(/Tautan baru digunakan setelah tombol ditekan/)).toBeVisible();
  expect(actionRequests).toEqual([]);
  await page.goto("/auth/activate?type=signup");
  await expect(page.getByText("Tautan tidak lengkap atau tidak valid. Minta tautan baru kepada pemilik.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Konfirmasi dan lanjutkan" })).toBeDisabled();
  expect(actionRequests).toEqual([]);
});

test("password form and dashboard stay honest without backend configuration", async ({ page }) => {
  await page.goto("/atur-password");
  await expect(page.getByLabel("Kata sandi baru", { exact: true })).toHaveAttribute("minlength", "12");
  await expect(page.getByRole("button", { name: "Simpan kata sandi" })).toBeDisabled();
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Ruang kerja sedang disiapkan." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Jelajahi situs publik" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Buat konten" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("/dashboard/konten/baru?jenis=profile");
  await expect(page.getByRole("heading", { name: "Ruang kerja sedang disiapkan." })).toBeVisible();
});

test("session activity endpoint rejects requests without a valid activity marker", async ({ request }) => {
  const missing = await request.post("/api/session");
  expect(missing.status()).toBe(400);

  const unconfigured = await request.post("/api/session", { headers: { "x-session-activity": "check" } });
  expect(unconfigured.status()).toBe(401);
  expect(unconfigured.headers()["cache-control"]).toBe("private, no-store");
});
