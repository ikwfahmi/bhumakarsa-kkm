export function calendarDays(year: number, month: number): (string | null)[] {
  const offset = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const length = Math.ceil((offset + count) / 7) * 7;
  return Array.from({ length }, (_, i) => {
    const day = i - offset + 1;
    return day < 1 || day > count ? null : `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  });
}
export function activityHue(title: string): number {
  const normalizedTitle = title.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
  let hash = 2166136261;
  for (let index = 0; index < normalizedTitle.length; index++) {
    hash = Math.imul(hash ^ normalizedTitle.charCodeAt(index), 16777619);
  }
  return (hash >>> 0) % 360;
}
export function displayDate(value: string) {
  if (!value) return "Tanggal belum ditentukan";
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return "Tanggal belum ditentukan";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(date);
}
export const rupiah = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
export const mediaUrl = (path: string) => `/media/${path.split("/").map(encodeURIComponent).join("/")}`;
