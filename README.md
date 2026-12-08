# BHUMAKARSA

Website KKM 10 UIN Malang untuk menampilkan program kerja, kegiatan, artikel, galeri, dokumen, dan alokasi anggaran. Dashboard menyediakan alur draf, pengajuan, dan persetujuan publikasi oleh pemilik.

[Situs BHUMAKARSA](https://bhumakarsa-kkm.vercel.app)

## Fitur

- Halaman publik dengan pencarian konten dan kalender kegiatan.
- Dashboard pemilik dan anggota, tanpa pendaftaran akun publik.
- Draf terpisah dari konten terbit: perubahan menunggu persetujuan berikutnya.
- Dokumen, media, dan anggaran memiliki pilihan akses internal atau publik.
- Database, autentikasi, dan penyimpanan media memakai Supabase dengan Row Level Security.

## Menjalankan lokal

Gunakan Node.js **20.9 atau lebih baru** dan npm.

```bash
git clone https://github.com/ikwfahmi/bhumakarsa-kkm.git
cd bhumakarsa-kkm
npm ci
npm run dev
```

Buka `http://localhost:3000`. Tanpa konfigurasi Supabase, halaman publik dapat ditinjau dalam keadaan kosong; login dan pengelolaan konten memerlukan backend.

Untuk mengaktifkan backend, ikuti [panduan Supabase dan deployment](docs/deployment.md). Isi `.env.local` berdasarkan `.env.example` dengan nilai proyek Anda sendiri. Secret key hanya digunakan pada server; `.env.local` tidak disimpan di Git.

## Pemeriksaan dan build

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

`npm test` mencakup validasi, presentasi, dan kebijakan database melalui PGlite. Pengujian browser tersedia melalui `npm run test:e2e` setelah browser Playwright disiapkan. Pemeriksaan database lokal tidak menggantikan pengujian autentikasi dan Storage pada proyek Supabase Anda.

## Teknologi dan dokumentasi

Next.js App Router, React, TypeScript, Tailwind CSS, dan Supabase.

- [Spesifikasi fitur](docs/spec.md)
- [Migrasi database](supabase/migrations/202611270001_initial.sql)
- [Setup, deployment, dan backup](docs/deployment.md)
- [Pemeriksaan interaksi publik](docs/public-interactions-validation-2026-12-06.md)

Lisensi penggunaan ulang kode belum ditetapkan.
