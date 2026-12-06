# Interaksi publik BHUMAKARSA

**Tujuan:** Menambahkan interaksi terinspirasi https://serpantinum.dev/ dengan desain hijau-krem yang dipilih pengguna tetap dipertahankan.

**Pendekatan:** Gunakan komponen klien kecil untuk gerak kolase hero dan perilaku halaman publik. Data dan isi halaman tetap dirender server. Browser menyediakan pointer events, IntersectionObserver, ResizeObserver, dan requestAnimationFrame; tidak perlu dependensi baru.

**Batasan:** Tidak mengubah data, autentikasi, dashboard, navigasi, atau membuat konten kegiatan. Tidak memakai animasi otomatis tanpa henti. Konten terlihat tanpa JavaScript, reduced motion langsung menonaktifkan gerak, dan sentuhan tidak ditangkap untuk efek pointer.

- [x] Buktikan perilaku reduced motion, kembali ke atas, dan respons pointer dengan Playwright.
- [x] Tambahkan pengendali interaksi publik, kolase hero interaktif, dan CSS sesuai arah desain.
- [x] Verifikasi desktop, ponsel, navigasi antarhalaman, tema gelap, dan tanpa JavaScript.
- [x] Jalankan lint, typecheck, tes, build, dan tinjauan perubahan.

**Penyesuaian pengguna:** Tombol animasi dihapus. Gerak tetap mengikuti preferensi reduced motion perangkat; tombol kembali ke atas tetap tersedia. Build, lint, typecheck, dan pemeriksaan publik/interaksi terbaru berhasil.
