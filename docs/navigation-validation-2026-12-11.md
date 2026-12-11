# Perbaikan respons navigasi dan kontak

Pemilik melaporkan kontak tidak terlihat dan ada jeda saat menyentuh tautan atau berpindah halaman. Perbaikan mengikuti permintaan tersebut dan tetap memakai Next.js serta paket gratis yang ada.

## Penyebab dan perubahan

- Supabase produksi belum mencatat migrasi `202612060001_location_socials.sql`. Kolom email dan Instagram kosong, sedangkan TikTok belum ada pada settings. Setelah dry run, migrasi yang sudah tersedia diterapkan tanpa menimpa kolom berisi. Footer online kini menampilkan `kkmbhumakarsa@gmail.com`, `@kkm_bhumakarsa`, dan `@kkm.bhumakarsa`.
- Navigasi dinamis menunggu respons tanpa loading boundary atau status sentuhan. `SiteLink` memakai `next/link` dan `useLinkStatus`; status native `role="status"` ditempatkan melalui portal agar tetap terlihat setelah menu ponsel ditutup. Semua tautan internal memakai komponen yang sama, termasuk tautan masuk dan dashboard. Prefetch, history, klik dengan modifier, dan pembatalan navigasi tetap dikelola Next.js.
- Tujuh halaman publik yang dikenal memakai `loading.tsx` dengan komponen loading bersama. Loading tidak diletakkan pada induk route detail agar konten yang tidak ditemukan tetap memberi HTTP 404.
- `vercel inspect` menunjukkan fungsi produksi sebelumnya di `iad1` (Amerika), sedangkan Supabase CLI menunjukkan database di `ap-southeast-1`. `vercel.json` menetapkan satu region `sin1`, mengikuti [panduan region Vercel](https://vercel.com/docs/functions/configuring-functions/region) dan batas paket Hobby.

Status memakai palette, font, radius, dan bayangan tombol BHUMAKARSA. Tujuannya mengakui aksi yang masih menunggu, tanpa mengganti label tautan atau menambah animasi berulang. Halaman loading menyatakan keadaan sebenarnya dan tidak memakai konten contoh.

## Bukti

- Reproduksi situs online pada emulasi Pixel 7: sekitar 1,4 detik pada pemeriksaan pertama, lalu 1.976 / 1.917 / 1.932 ms dari tap sampai heading Tentang tampil pada tiga sampel berikutnya. Ini pengukuran sintetis dari lingkungan pengujian, bukan Web Vitals pengguna.
- Empat tes penahanan respons jaringan gagal sebelum perbaikan karena tidak ada status, lalu lulus setelah perbaikan. Dua tes tambahan membuktikan tautan kedua bisa menggantikan navigasi yang tertunda tanpa meninggalkan status lama.
- Seluruh tes: 22 unit lulus; 69 browser lulus dengan 5 skip sesuai perangkat; lint dan typecheck lulus. Build produksi lulus saat Supabase kosong dan aktif. Keenam tes navigasi juga lulus terhadap server hasil build dengan Supabase produksi aktif, memakai akses publik saja.
- Pada lebar 320 px, status terlihat dalam 98 ms (terang) dan 154 ms (gelap) saat respons jaringan ditahan. Kotak status berada di dalam viewport, tanpa overflow atau animasi; screenshot kedua tema ditinjau.
- Halaman beranda, Kontak, dan Tentang produksi lokal diperiksa untuk error aplikasi. Permintaan detail yang sengaja tidak ada tetap menghasilkan 404; pesan resource 404 pada pemeriksaan itu merupakan respons yang diharapkan.
- Autentikasi, validasi, RLS, dan alur persetujuan tidak diubah. Migrasi kontak yang ada sudah mencakup tes pengisian kosong, idempotensi, dan pelestarian pengaturan pemilik.

## Delivery Gate antislop, lingkup perubahan

- Hard Gate PASS: respons sentuhan diuji dengan jaringan ditahan; keyboard serta tujuan link tetap native; dua tema dan viewport 320 px diperiksa; tidak ada data atau aset rekaan; detail hilang tetap 404. Pemeriksaan penuh footer dan kontras juga tercatat pada `anti-slop/audit-003-2026-12-11.md`.
- Purpose-Gate PASS: status menyatakan aksi yang sedang ditunggu dan bayangannya membedakan pesan sementara dari halaman; loading tidak menambah ikon, gambar, gradient, atau gerak dekoratif. Warna dan font mengikuti arah visual proyek.
- Liveliness PASS: mengikuti identitas halaman dengan dial ENERGY 3 / RHYTHM 3 / MOTION 3; status navigasi sengaja stabil agar pengunjung dapat membacanya. Logo, hierarki footer, dan gerak halaman yang sudah disetujui tetap menjadi identitas situs.
- Craftsmanship PASS: pemulihan kontak dilakukan pada sumber data; navigasi memakai API Next.js yang terpasang; status tidak menggeser isi atau menangkap sentuhan. Perubahan diuji pada klik desktop, tap ponsel, menu tertutup, dan pergantian navigasi yang masih menunggu.
