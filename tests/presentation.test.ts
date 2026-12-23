import test from "node:test";
import assert from "node:assert/strict";
import { activityHue, calendarDays, displayDate, mediaUrl, rupiah } from "../src/lib/presentation";
test("calendar includes leap day with correct weekday padding", () => {
  const days = calendarDays(2028, 1);
  assert.equal(days[0], null);
  assert.equal(days[2], "2028-02-01");
  assert.equal(days.filter(Boolean).length, 29);
  assert.equal(days[30], "2028-02-29");
  assert.equal(days.length % 7, 0);
});
test("repeated activities share a color despite differences in title formatting", () => {
  const hue = activityHue("Belajar bersama anak desa");
  assert.equal(activityHue("  BELAJAR   BERSAMA ANAK DESA  "), hue);
  assert.equal(activityHue("Belajar\tbersama anak\ndesa"), hue);
  assert.equal(activityHue("Pelatihan Cafe\u0301"), activityHue("Pelatihan Café"));
});
test("different activity names receive distinct valid calendar colors", () => {
  const titles = ["Sosialisasi program KKM", "Belajar bersama anak desa", "Pemeriksaan kesehatan", "Kerja bakti lingkungan", "Pelatihan UMKM", "Penanaman bibit pohon"];
  const hues = titles.map(activityHue);
  assert.equal(new Set(hues).size, titles.length);
  assert.ok(hues.every(hue => Number.isFinite(hue) && hue >= 0 && hue < 360));
});
test("date display does not shift dates to a neighboring day", () => {
  assert.equal(displayDate("2026-01-01"), "1 Januari 2026");
  assert.equal(displayDate(""), "Tanggal belum ditentukan");
  assert.equal(displayDate("invalid"), "Tanggal belum ditentukan");
});
test("money keeps whole rupiah and media segments cannot change route", () => {
  assert.equal(rupiah(1500000).replace(/\s/g, ""), "Rp1.500.000");
  assert.equal(mediaUrl("abc/foto 1.webp"), "/media/abc/foto%201.webp");
});
