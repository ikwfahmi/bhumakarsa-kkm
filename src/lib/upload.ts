import { createBrowserSupabase } from "@/lib/supabase/browser";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;

export async function uploadMedia(file: File, memberId: string, kind: "image" | "pdf"): Promise<string> {
  let body: Blob = file;
  if (kind === "pdf") {
    if (file.type !== "application/pdf" || file.size > MAX_PDF_BYTES) throw new Error("Pilih PDF berukuran maksimal 10 MB.");
    const header = await file.slice(0, 5).text();
    if (header !== "%PDF-") throw new Error("Berkas ini bukan PDF yang valid.");
  } else {
    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") throw new Error("Pilih foto JPG, PNG, atau WebP.");
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Browser tidak dapat memproses foto.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.72, 0.55, 0.35]) {
        body = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Foto tidak dapat dikompres.")), "image/webp", quality));
        if (body.type !== "image/webp") throw new Error("Browser ini belum mendukung konversi WebP.");
        if (body.size <= MAX_IMAGE_BYTES) break;
      }
      if (body.size > MAX_IMAGE_BYTES) throw new Error("Foto masih lebih dari 2 MB. Pilih foto yang lebih kecil.");
    } finally {
      bitmap.close();
    }
  }
  const path = `${memberId}/${crypto.randomUUID()}.${kind === "pdf" ? "pdf" : "webp"}`;
  const { error } = await createBrowserSupabase().storage.from("media").upload(path, body, { contentType: kind === "pdf" ? "application/pdf" : "image/webp", upsert: false });
  if (error) throw new Error("Unggahan gagal. Periksa koneksi dan status akun Anda, lalu coba lagi.");
  return path;
}

export function mediaUrl(path: string) {
  return `/media/${path.split("/").map(encodeURIComponent).join("/")}`;
}
