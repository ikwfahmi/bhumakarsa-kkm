# Setup Supabase dan Vercel

Situs dapat ditinjau tanpa Supabase. Koneksi Supabase dibutuhkan untuk login, dashboard, penyimpanan media, dan pengelolaan konten. Alur aktivasi dan pemulihan membuat tautan tanpa mengirim email; pemilik membagikannya secara pribadi.

## 1. Siapkan Supabase

1. Buat proyek Supabase dan simpan kata sandi database di pengelola kata sandi.
2. Buka **SQL Editor**, jalankan seluruh isi [`supabase/migrations/202611270001_initial.sql`](../supabase/migrations/202611270001_initial.sql) satu kali. Migrasi membuat tabel, kebijakan RLS, fungsi moderasi, dan bucket media privat.
3. Di pengaturan Auth, aktifkan penyedia email/password dan matikan pendaftaran pengguna baru. Akun dibuat oleh pemilik melalui dashboard; jangan membuka pendaftaran publik.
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
