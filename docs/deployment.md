# Setup Supabase dan Vercel

Situs dapat ditinjau tanpa Supabase. Koneksi Supabase dibutuhkan untuk login, dashboard, penyimpanan media, dan pengelolaan konten. Alur aktivasi dan pemulihan membuat tautan tanpa mengirim email; pemilik membagikannya secara pribadi.

## 1. Siapkan Supabase

1. Buat proyek Supabase dan simpan kata sandi database di pengelola kata sandi.
2. Jalankan migrasi dalam urutan nama. Jika memakai Supabase CLI, gunakan `supabase db push --remote`; jika memakai SQL Editor, jalankan tiap file satu kali. Migrasi awal membuat tabel, kebijakan RLS, fungsi moderasi, dan bucket media privat. Pada instalasi yang sudah ada, jalankan migrasi yang belum tercatat saja.
3. Di pengaturan Auth, aktifkan penyedia email/password dan matikan pendaftaran pengguna baru. Form pendaftaran situs hanya membuat permintaan tertunda di database; akun Auth dan profil aktif baru dibuat setelah pemilik menyetujui dan menghasilkan tautan aktivasi.
4. Di **URL Configuration**, set **Site URL** ke alamat produksi, misalnya `https://nama-proyek.vercel.app`. Tambahkan alamat persis berikut ke daftar redirect yang diizinkan:
   - `http://localhost:3000/auth/activate` untuk pengembangan lokal.
   - `https://nama-proyek.vercel.app/auth/activate` untuk produksi.
   - Tambahkan pola preview Vercel hanya jika alur autentikasi memang akan diuji pada deployment preview.
5. Ambil **Project URL**, **Publishable key**, dan **Secret key** dari pengaturan API proyek. Publishable key boleh berada di browser; secret key hanya untuk proses server.

Gunakan `.env.example` sebagai acuan, lalu buat `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
OWNER_EMAIL=alamat-pemilik@example.com
OWNER_NAME=Nama Pemilik
```

Jangan commit `.env.local` atau menaruh `SUPABASE_SECRET_KEY` pada variabel berawalan `NEXT_PUBLIC_`. Jalankan `npm install` lalu `npm run dev` untuk pengembangan lokal.

### Pembaruan identitas dan kontak, 6 Desember 2026

Sebelum menjalankan versi yang mendukung TikTok, terapkan `supabase/migrations/202612060001_location_socials.sql`. Migrasi menambahkan dukungan validasi TikTok tanpa mengubah izin pemilik. Lokasi Gubugklakah serta email, Instagram, dan TikTok resmi hanya diisi jika kolom sebelumnya kosong; data yang sudah dikelola pemilik dipertahankan. Klien lama tetap dapat menyimpan 12 kolom tanpa menghapus TikTok.

Migrasi tersebut diterapkan ke proyek produksi pada 11 Desember 2026 setelah pemeriksaan dry run. Email, Instagram, dan TikTok resmi sudah diverifikasi muncul di footer online.

`vercel.json` menetapkan satu region fungsi, `sin1` (Singapura), agar dekat dengan database Supabase produksi di `ap-southeast-1`. Konfigurasi ini mengikuti batas satu region paket Hobby. Lihat [region Vercel Functions](https://vercel.com/docs/functions/configuring-functions/region). Setelah deployment, periksa bagian Builds pada `vercel inspect` untuk memastikan fungsi memakai `sin1`.

Nama dan prodi anggota ditampilkan dari `src/data/kkm-10.ts`, hasil ekstraksi kelompok KKM-10 di halaman 4 PDF penetapan. Data sumber hanya menyimpan nama dan prodi yang tampil; UID, NIM, dan jenis kelamin tidak disimpan. Tidak ada nomor HP, akun login baru, foto, atau jabatan hasil perkiraan. PDF lengkap tetap lokal dan diabaikan Git.

Untuk membatalkan perubahan kontak/lokasi, pemilik dapat mengedit kolom terkait melalui dashboard; membiarkan fungsi database baru tetap terpasang aman untuk versi lama. Jangan menjalankan ulang migrasi identitas setelah pemilik sengaja mengosongkan kolom.

### Permintaan akun mandiri

`/buat-akun` menerima nama dan email, menaruh permintaan pada antrean privat pemilik, dan memberi jawaban umum agar email akun yang sudah ada tidak dapat ditebak. Form tidak membuat sesi Auth. Pemilik menyetujui permintaan dari **Dashboard → Anggota**, lalu membagikan tautan aktivasi satu kali hanya kepada pendaftar. Tautan tidak dikirim melalui email otomatis. Permintaan yang ditolak dihapus dari database; pendaftaran dibatasi per sumber dan antrean memiliki batas maksimum.

Fitur ini memerlukan `SUPABASE_SECRET_KEY` di runtime server untuk menyimpan permintaan melalui RPC terbatas dan membuat tautan aktivasi. Jangan memasukkan secret key ke browser atau membuka pendaftaran Auth langsung. Terapkan `202612110001_account_requests.sql` sebelum deployment versi ini.

### Logout otomatis saat sesi tidak aktif

Migrasi `202612130001_idle_sessions.sql` membatasi sesi anggota dan pemilik setelah 30 menit tanpa aktivitas. Aktivitas akun pada perangkat lain tidak memperpanjang sesi ini. Situs menampilkan peringatan dengan hitung mundur dua menit, menyediakan tombol untuk tetap masuk, dan menyinkronkan aktivitas antartab. Buka situs kembali setelah waktu habis akan meminta pengguna masuk lagi. Batas juga ditegakkan di kebijakan database agar refresh token, request latar belakang, draf, dan berkas privat tidak melewati batas waktu. Pengguna yang sedang aktif tetap memperpanjang batas setiap 20 detik paling cepat.

Jalankan migrasi ini sebelum deployment yang menyertakan `/api/session` dan pemeriksaan sisi klien. Migrasi mempertahankan tabel, akun, konten, media, dan pengaturan yang sudah ada. Sesi autentikasi yang sudah lama dapat meminta login ulang satu kali setelah pembaruan.

## 2. Buat akun pemilik pertama

Setelah migrasi berhasil dan redirect lokal diizinkan, jalankan `npm run owner:create`. Skrip hanya membuat pemilik pertama; skrip berhenti jika pemilik sudah ada. Skrip mencetak tautan aktivasi satu kali dan tidak mengirim email. Buka tautan itu, buat kata sandi, lalu masuk melalui `/masuk`.

Untuk membuat pemilik langsung pada situs produksi, isi `.env.local` lokal dengan URL Supabase produksi dan `NEXT_PUBLIC_SITE_URL` berisi origin Vercel produksi, lalu jalankan perintah yang sama. Jangan menyimpan atau membagikan tautan aktivasi di repositori atau grup umum.

## 3. Deploy ke Vercel

1. Simpan proyek di GitHub, GitLab, atau Bitbucket, lalu impor repositorinya sebagai proyek Vercel. Vercel mendeteksi Next.js dan memakai skrip `build` yang sudah tersedia; tidak perlu mengubah output directory.
2. Tambahkan variabel berikut pada **Production**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY`
   - `NEXT_PUBLIC_SITE_URL` — origin produksi HTTPS saja, tanpa path, misalnya `https://nama-proyek.vercel.app`.
3. Deploy atau redeploy setelah menyimpan variabel. Jika memakai domain sendiri, perbarui `NEXT_PUBLIC_SITE_URL` dan daftar redirect Supabase ke domain tersebut.
4. Buka situs produksi, uji login pemilik, buat satu akun anggota uji, lalu periksa akses draf, unggahan media, persetujuan, dan keterlihatan publikasi. Hapus atau nonaktifkan akun uji setelah verifikasi.

Variabel `OWNER_EMAIL` dan `OWNER_NAME` hanya diperlukan saat menjalankan skrip bootstrap secara lokal; jangan tambahkan keduanya ke Vercel.

## 4. Operasional dan arsip

- Pemilik membuat akun anggota dan tautan pemulihan dari dashboard. Bagikan tautan hanya kepada penerimanya melalui kanal pribadi. Nonaktifkan akun anggota yang sudah tidak bertugas.
- Simpan salinan migrasi dan cadangan basis data terenkripsi di luar repositori. Untuk proyek gratis, ekspor basis data secara berkala dengan Supabase CLI (`supabase db dump`) dan lakukan uji pemulihan pada proyek terpisah sebelum keadaan darurat.
- Dump basis data tidak menyertakan isi berkas Storage. Arsipkan file pada bucket `media` secara terpisah dan cocokkan file dengan konten yang merujuknya. Jangan menghapus bucket atau file lama sebelum memastikan salinan dan publikasi yang merujuknya.
- Simpan kata sandi database, secret key, dan tautan aktivasi di tempat penyimpanan rahasia; jangan memasukkannya ke dalam backup yang dibagikan terbuka.

Dokumentasi resmi yang perlu dirujuk saat menyiapkan proyek: [API keys Supabase](https://supabase.com/docs/guides/getting-started/api-keys), [redirect URL Supabase Auth](https://supabase.com/docs/guides/auth/redirect-urls), [pengaturan Auth Supabase](https://supabase.com/docs/guides/auth/general-configuration), [backup dan pemulihan Supabase CLI](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore), serta [Next.js di Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs).
