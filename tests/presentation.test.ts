import test from "node:test";
import assert from "node:assert/strict";
import { calendarDays, displayDate, mediaUrl, rupiah } from "../src/lib/presentation";
test("calendar includes leap day with correct weekday padding", () => {
  const days = calendarDays(2028, 1);
  assert.equal(days[0], null);
  assert.equal(days[2], "2028-02-01");
  assert.equal(days.filter(Boolean).length, 29);
  assert.equal(days[30], "2028-02-29");
  assert.equal(days.length % 7, 0);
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
