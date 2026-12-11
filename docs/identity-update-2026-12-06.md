# Data KKM 10 dan kontak resmi

Lokasi dikonfirmasi pengguna: Gubugklakah, Poncokusumo, Kabupaten Malang. Email publik `kkmbhumakarsa@gmail.com`, Instagram `https://www.instagram.com/kkm_bhumakarsa/`, dan TikTok `https://www.tiktok.com/@kkm.bhumakarsa` berasal dari pengguna.

Data kelompok diekstrak dari halaman 4 `Penetapan-Baru-KKM-Reguler-2027-Periode-1-2.pdf`, lalu dibandingkan dengan halaman PDF yang dirender. Berkas `src/data/kkm-10.ts` menyimpan 14 nama dan prodi anggota KKM-10 serta lokasi dan periode dari penetapan. UID, NIM, dan jenis kelamin tidak disimpan. Tanggal pelaksanaan, jabatan, dan foto tidak diperkirakan. Nomor HP tidak dimasukkan. PDF lengkap tidak dipublikasikan dan diabaikan Git.

Halaman Tentang menampilkan nama dan prodi dari daftar penetapan. Profil tambahan yang disetujui melalui dashboard tetap dapat ditampilkan. Data penetapan tidak membuat akun login.

Migrasi `202612060001_location_socials.sql` mengisi lokasi dan kanal resmi hanya saat kosong serta mempertahankan pengaturan pemilik. Versi lama tetap dapat menyimpan 12 kolom tanpa menghapus TikTok. Terapkan migrasi sebelum deploy versi baru. Database online belum diubah karena credential Supabase tidak tersedia pada lingkungan ini.

## Bukti pemeriksaan

- PASS: `npm run lint`, `npm run typecheck`, dan `npm run build` pada hasil akhir.
- PASS: `npm test`, 16 tes logika/database berhasil, termasuk validasi URL TikTok, otorisasi pemilik, backfill, pelestarian pengaturan, dan payload versi lama.
- PASS: `npx playwright test --workers=3`, 40 berhasil dan 4 dilewati karena khusus perangkat lain.
- PASS: browser desktop dan Pixel 7 menampilkan 14 anggota, usulan DPL, lokasi, email, Instagram, dan TikTok; tanpa overflow atau error JavaScript.
- PASS: nama dan prodi dibandingkan dengan PDF halaman 4; tidak ada kelompok lain yang diambil.
- PASS: tinjauan independen memeriksa data sumber, tidak adanya nomor HP, dan kompatibilitas database. Temuan parser TikTok diperbaiki serta memiliki bukti tes gagal lalu berhasil.

## Delivery Gate untuk perubahan ini

- Hard Gate PASS: tujuan kontak memakai email/akun yang diserahkan; tes memeriksa URL persis dan HTTPS; Instagram/TikTok membuka tab baru dengan `noopener noreferrer`; kontrol native dan fokus situs dipertahankan. Keadaan kontak kosong tetap tersedia.
- Data PASS: sumber, halaman, dan 14 nama dapat diverifikasi; tidak ada nomor HP, foto, jabatan, atau tanggal buatan; PDF sumber tidak masuk daftar berkas Git.
- Purpose Gate PASS: daftar nama/prodi memakai baris dua kolom agar 14 anggota dapat dibaca ringkas dan satu kolom di ponsel. Ikon musik menandai kanal TikTok; warna dan tipografi mengikuti identitas yang ada.
- Liveliness PASS: ENERGY 2 / RHYTHM 2 / MOTION 2 tetap mengikuti `docs/design-direction.md`; tidak menambah jenis animasi atau tombol animasi.
- Craftsmanship PASS: layout terang/gelap diperiksa, pengaturan pemilik dipertahankan, dan akun login tidak dibuat dari data penetapan.

Langkah deployment dan pemulihan pengaturan ada di `docs/deployment.md`.
