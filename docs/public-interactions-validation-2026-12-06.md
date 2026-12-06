# Verifikasi interaksi publik, 6 Desember 2026

Lingkup: desain hijau-krem BHUMAKARSA dipertahankan sesuai pilihan pengguna. Kartu hero merespons mouse, bagian halaman muncul saat digulir, kartu konten merespons hover/fokus, indikator membaca mengikuti scroll, serta tersedia tombol kembali ke atas. Gerak mengikuti preferensi reduced motion perangkat. Data dan autentikasi tidak diubah.

Penyesuaian terbaru: tombol animasi dihapus sesuai permintaan pengguna. Build, lint, typecheck, dan tes publik/interaksi dijalankan kembali sesudah perubahan.

## Bukti pengujian

- PASS: `npm run lint`, `npm run typecheck`, `npm run build`.
- PASS: `npm test`, 14 tes logika/database berhasil.
- PASS: `npx playwright test tests/interactions.spec.ts tests/public.spec.ts --workers=3` pada server produksi lokal setelah penghapusan tombol, 32 berhasil, 4 dilewati karena khusus perangkat lain.
- PASS: browser desktop dan Pixel 7 memastikan tombol animasi tidak ada, gerak tetap aktif, kembali ke atas bekerja, dan tidak ada error JavaScript.
- PASS: tinjauan independen kode dan browser tidak menemukan bug baru. Overflow navigasi lama pada 320px sudah diperbaiki dan memiliki tes regresi.
- PASS: pemeriksaan runtime desktop 1440px dan Pixel 7 tidak menghasilkan error JavaScript atau overflow horizontal.

Build dan server pengujian memakai konfigurasi Supabase kosong agar peninjauan tidak bergantung pada data atau akun produksi. Integrasi data produksi dan deployment tidak dilakukan.

## Catatan interaksi yang dicoba

- PASS: mouse di kartu hero mengubah orientasi; sentuhan tidak ditangkap.
- PASS: tautan “Kenali lebih dekat” menuju bagian pengenalan yang benar.
- PASS: bagian program terlihat setelah digulir; konten tetap terlihat saat JavaScript dimatikan.
- PASS: progress mendekati penuh di akhir halaman; kembali ke atas mengembalikan scroll dan fokus ke isi utama.
- PASS: perubahan pengaturan reduced motion langsung mematikan gerak.
- PASS: navigasi semua halaman publik, menu ponsel, dan tautan ruang anggota menuju halaman yang benar.
- PASS: kalender berikutnya/sebelumnya mengubah dan mengembalikan bulan.
- PASS: tema terang/gelap dapat ditukar; pilihan tetap berlaku di halaman masuk dan dashboard.

## Delivery Gate

Status berikut berlaku untuk perubahan dalam lingkup tugas ini. Arah dan alasan desain ada di `docs/design-direction.md`.

- R-02 PASS: tes publik memeriksa teks tampak dan label aksesibel tanpa karakter em dash.
- R-03 PASS: pemeriksaan overflow desktop/ponsel dan tes regresi navigasi 320px berhasil; kontrol baru minimum 44px.
- R-17 PASS: tidak ada statistik baru.
- R-18 PASS: tidak ada testimoni baru.
- R-23 PASS: memakai logo, ikon, dan struktur halaman yang sudah tersedia; pengguna memilih mempertahankan desain.
- R-24 PASS: rute publik dan tujuan anchor diverifikasi melalui browser.
- R-25 PASS: kontrol memakai pasangan warna army/cream yang sama dengan tema situs; tema terang/gelap ditinjau.
- R-26 PASS: tombol kembali ke atas berfungsi; anchor memiliki tujuan nyata.
- R-27 PASS: keadaan kosong tetap tampil; mekanisme error dan pemuatan server tidak diganti.
- R-28 PASS: tidak menambahkan FAQ.
- R-32 PASS: fokus kembali ke main dan navigasi ponsel melalui keyboard berhasil.
- R-33 PASS: implementasi ditulis langsung pada komponen dan CSS sumber.
- R-34 PASS: tema terang dan gelap dijalankan serta diperiksa melalui browser.
- R-35 PASS: build produksi dan catatan interaksi di atas tersedia.
- R-36 PASS: tidak ada klaim keamanan, pelanggan, atau performa baru.
- R-37 PASS: mengikuti arah desain yang ada dan pilihan pengguna.
- R-38 PASS: data kosong tidak diganti kegiatan, anggota, atau foto fiktif.
- R-39 PASS: kontrol native bernama, memiliki fokus/hover/aktif, serta menghormati reduced motion; tidak ada animasi otomatis berulang.
- R-40 PASS: logo mempertahankan dimensi asal; tidak menambahkan media atau skrip eksternal.
- R-01 PASS: tidak menambahkan gradient atau glow.
- R-04 PASS: ikon panah menunjukkan tindakan kembali ke atas; ikon hero lama tetap dipakai.
- R-06 PASS: tipografi dan alasannya tetap mengikuti arah desain.
- R-07 PASS: tidak menambahkan latar pola baru; kolase hero yang ada dipertahankan.
- R-08 PASS: panah hanya menunjukkan scroll/arah; tombol utama lama tidak diubah.
- R-09 PASS: tidak menambahkan badge.
- R-10 PASS: tidak menambahkan blur atau glassmorphism.
- R-12 PASS: bayangan kontrol mengikuti bingkai cetak yang ada dan membedakan kontrol tetap dari isi.
- R-13 PASS: tidak menambahkan glow.
- R-14 PASS: tidak menambahkan grid kartu baru; kartu terbit yang ada mendapat umpan balik hover/fokus.
- R-19 PASS: gerak terbatas pada masuk sekali, respons pointer, dan transisi dengan alasan tertulis.
- R-22 PASS: tidak menambahkan ilustrasi generik.
- Liveliness/dials PASS: ENERGY 2 / RHYTHM 2 / MOTION 2 tertulis dalam arah desain.
- Liveliness/consistency PASS: urutan editorial tetap; gerak hanya mendukung orientasi dan respons interaksi.
- Liveliness/focus PASS: judul dan kolase hero tetap fokus utama layar pertama.
- Liveliness/spacing PASS: pembagian pengenalan, program, cerita, dan footer tetap menggunakan ruang yang ada.
- Liveliness/accent PASS: emas menandai underline dan posisi baca.
- Liveliness/identity PASS: logo, kolase cetak, dan motif tumbuhan BHUMAKARSA dipertahankan.
- Liveliness/design-read PASS: situs pengabdian untuk masyarakat dan anggota, dengan neo-brutalism hangat, mengikuti dokumen arah desain.
- C-1 PASS: tujuan pointer, reveal, indikator, dan reduced motion dicatat dalam arah desain.
- C-2 PASS: semua kontrol baru dicoba dan berfungsi.
- C-3 PASS: tidak menambahkan bagian konten pengisi.
- C-4 PASS: tes keyboard, ponsel, tema, reduced motion, dan tanpa JavaScript berhasil.
- C-5 PASS: tidak ada fakta baru yang dibuat-buat.
- R-05 PASS: komposisi editorial yang ada tetap dipakai sesuai pilihan pengguna.
- R-11 PASS: radius kontrol mengikuti tombol situs.
- R-15 PASS: “Kenali lebih dekat” menuju pengenalan kelompok, “Kembali ke atas” menjalankan scroll.
- R-16 PASS: tidak menambahkan slogan pemasaran generik.
- R-20 PASS: identitas logo, warna, dan kolase pengabdian tetap dipertahankan.
- R-21 PASS: tema terang/gelap tetap berfungsi.
- R-29 PASS: palet army, krem, emas tetap dipakai.
- R-30 PASS: mengambil inspirasi interaksi Serpantinum tanpa mengganti desain BHUMAKARSA.
- R-31 PASS: alasan keputusan utama ada di arah desain.
