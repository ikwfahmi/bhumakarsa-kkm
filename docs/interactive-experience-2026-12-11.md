# BHUMAKARSA: ruang bermain dan pengabdian

## Arah

Permintaan: pengalaman seperti gdgocipb.com dengan tulisan bergerak, interaksi saat scroll, dan game. Laptop menjadi prioritas utama; halaman tetap dapat dipakai di ponsel. Implementasi meneruskan Next.js, React, TypeScript, dan Supabase yang ada. Perubahan lokal identitas, anggota, footer, serta kontak dipertahankan.

Design Read: ENERGY 3 / RHYTHM 3 / MOTION 3. Army, krem, dan emas tetap menjadi palet. Space Grotesk memberi judul karakter tegas; DM Sans menjaga keterbacaan isi. Motif tumbuh, teras kebun, dan benih menghubungkan interaksi dengan makna BHUMAKARSA. Lanskap merupakan ilustrasi imajinatif, bukan dokumentasi lokasi atau peta.

## Pilihan implementasi

- CSS saja cukup untuk ticker, tetapi animasi scroll dan pointer lebih mudah dirawat menggunakan Motion dengan spring dan preferensi gerak rendah yang tersedia.
- Next.js + Motion + Canvas dipilih: sesuai arsitektur saat ini, mendukung animasi kaya, dan game baru dimuat setelah diminta.
- Dunia 3D WebGL penuh menambah kebutuhan model, fallback GPU, dan kontrol kamera tanpa menambah fungsi game 2D yang diminta. Tidak diperlukan untuk lingkup ini.

## Hasil yang dibangun

1. Hero poster BHUMAKARSA: kartu logo berorbit dan stiker, tanpa lanskap di sisi kanan; kartu merespons pointer dan menyertakan tautan langsung ke game.
2. Pita teks berjalan berisi identitas dan semangat pengabdian. Dapat dijeda; berhenti pada reduced motion. Salinan dekoratif disembunyikan dari pembaca layar.
3. Cerita Berakar / Bergerak / Bertumbuh dengan ilustrasi yang berubah saat scroll atau pilihan tombol. Isi menggambarkan nilai, bukan kegiatan/capaian rekaan.
4. Bhuma Run: lompati batu, menunduk di bawah burung, ambil benih, dan kejar rekor pribadi. Laju bertambah bertahap seiring jarak. Keyboard (spasi/panah atas untuk melompat, tahan panah bawah/S untuk menunduk), tombol tahan di layar sentuh, jeda/lanjut, dan main ulang tersedia. Tab tidak aktif dan keluar viewport menjeda. Skor tidak terkirim ke server. Storage yang diblokir atau rusak tidak menggagalkan game.
5. Semua konten publik tetap dirender server; autentikasi, persetujuan, data anggota, dan pengaturan Supabase memakai alur yang ada.

## Alasan visual dan batas perilaku

- Lanskap kebun hidup pada bagian cerita saat scroll, sementara poster hero menjaga logo BHUMAKARSA sebagai fokus. Ilustrasi tidak diklaim sebagai dokumentasi lokasi.
- Huruf bergerak menekankan slogan; spring berhenti setelah pointer diam. Scroll tetap native.
- Pita berjalan menciptakan perpindahan antarbagian; ada kontrol jeda karena berjalan lebih dari lima detik.
- Bagian cerita memberi ritme sebelum konten program dan arsip, tanpa mengarang statistik program.
- Game dimainkan atas permintaan, bukan otomatis. Skor dan rekor diberi konteks permainan, bukan capaian kelompok.
- Transisi non-esensial berhenti saat reduced motion; game masih dapat dimainkan karena gerak merupakan mekanik utama dan mempunyai jeda eksplisit.
- Ilustrasi, font, gambar, dan canvas mempunyai ruang tetap; tidak menambah layanan berbayar atau pelacak.

## Rencana dan pembuktian

- [x] Tambahkan tes perilaku engine: collision, lompat tunggal, benih sekali hitung, pause, dan reset; lihat gagal sebelum implementasi.
- [x] Implementasikan engine dan Canvas dengan lifecycle/fallback storage.
- [x] Bangun hero, ticker, dan cerita menggunakan Motion; integrasikan game tanpa mengubah alur data.
- [x] Tes browser interaksi: jeda ticker, pilihan cerita, start/jump/pause/replay game, reduced motion, tema, dan navigasi ponsel.
- [x] Jalankan unit/domain, lint, typecheck, build, dan tes browser; tinjau screenshot laptop, ponsel, dan tema gelap.
- [x] Catat delivery gate dan hasil klik. Tidak mengklaim skor Lighthouse atau Web Vitals yang tidak diukur.

Lingkup berhenti ketika pengalaman publik tersebut bekerja dan pemeriksaan lulus. Push/deployment bukan bagian perubahan ini.

## Bukti pemeriksaan akhir

- `npm test`: 20 lulus, meliputi 4 tes engine game dan 16 tes database/domain sebelumnya.
- `npm run lint`, `npm run typecheck`, `npm run build`: lulus.
- `npx playwright test --workers=3`: 56 lulus, 4 skip yang memang khusus tipe perangkat lain.
- Pemeriksaan ulang pada server produksi `next start`: 16 tes game/interaksi lulus. Server preview berjalan di `http://localhost:3000`.
- Awal pengujian menemukan kontrol ticker/cerita belum tersedia. Setelah implementasi, kedua alur lulus pada desktop dan Pixel 7.
- Regression reduced motion menangkap mismatch SSR sebelum perbaikan; hook preferensi dipusatkan dan memakai snapshot awal yang sama pada server/browser.
- Reviewer independen menemukan fallback Canvas tidak pernah tampil pada mount awal. Reproduksi browser dengan `getContext() => null` gagal sebelum fix dan lulus setelah fallback terpisah ditambahkan.
- Tes game memakai jam browser Playwright untuk menjaga simulasi frame tetap deterministik saat test runner sibuk. Engine produksi tetap memakai requestAnimationFrame dan membatasi delta saat frame panjang.
- Lebar 320, 390, 768, 1280, 1440, dan 1920 px diperiksa: scrollWidth sama dengan viewport.
- Screenshot dan pemeriksaan browser desktop/ponsel dalam tema terang/gelap: logo utuh, canvas proporsional, tidak ada error JavaScript pada alur normal.

## Catatan klik dan keyboard

| Kontrol | Hasil yang diperiksa |
| --- | --- |
| Logo dan tautan navigasi | Halaman tujuan tersedia; menu ponsel dapat dibuka, ditutup, dan dipilih dengan keyboard. |
| Tema | Terang/gelap berubah dan diwariskan ke halaman masuk/dashboard. |
| Coba tumbuhkan tunas | Dihilangkan bersama lanskap hero; ilustrasi dan kontrol cerita tetap ada saat scroll. |
| Main Bhuma Run | Menuju bagian game yang benar melalui anchor native. |
| Jeda/Lanjutkan teks berjalan | Animation play state berubah; reduced motion menghentikan ticker. |
| 01 Berakar / 02 Bergerak / 03 Bertumbuh | Tombol mengubah chapter aktif dan ilustrasi; dapat dipilih dengan Enter. |
| Mulai bermain | Memuat game secara dinamis, menjalankan simulasi, dan memindahkan fokus ke arena. |
| Spasi / ↑ / Lompat / tap arena | Meminta lompatan; engine menolak lompat kedua sebelum menyentuh tanah. |
| Jeda permainan / P / Escape | Menjeda; skor tidak bertambah. Lanjut bermain melanjutkan perjalanan. |
| Keluar viewport / tab disembunyikan | Menjeda melalui lifecycle browser. Keluar viewport tercakup tes browser. |
| Tabrakan / Main lagi | Tabrakan mengakhiri ronde; main ulang mereset skor/benih. |
| Rekor | Tersimpan setelah ronde, bertahan setelah reload; storage ditolak tidak membuat game crash. |
| Browser tanpa Canvas | Penjelasan tampil, bukan arena kosong. |
| Kalender / kembali ke atas / form login | Pemeriksaan regresi tetap lulus. |

## Delivery gate perubahan interaktif

- Hard gate: kontrol native bernama, fokus terlihat, reduced motion, ticker dapat dijeda, game opt-in dengan kontrol jeda, fallback error, konten server tetap terbaca tanpa JavaScript.
- Purpose gate: lanskap pada cerita menghubungkan identitas pengabdian dan bumi; poster hero menjaga logo sebagai fokus. Motion mengelola pointer/scroll, CSS mengelola ticker; Canvas hanya dimuat saat bermain. Tidak menggunakan smooth-scroll yang mengambil alih scrolling.
- Liveliness: ENERGY 3 / RHYTHM 3 / MOTION 3; pembuka bertipografi besar, cerita berpanel sticky, program/arsip, dan arena game mempunyai ritme berbeda.
- Craftsmanship: dua tema dan enam ukuran viewport diperiksa. Tidak membuat kegiatan, foto, testimoni, atau angka capaian. Skor game jelas berlabel permainan.
- Performa: animasi memakai transform, engine berjalan di requestAnimationFrame dan berhenti ketika dijeda; update skor UI dibatasi. Skor Lighthouse dan Web Vitals belum diukur.
- Dependensi: Motion 15.0.2 ditambahkan. `npm audit` juga melaporkan advisory transitive `cross-spawn`/`minimatch` yang sudah ada sebelum perubahan ini; versi keduanya tidak berubah oleh penambahan Motion. Tidak menjalankan pembaruan seluruh dependency di luar lingkup UI.

## Koreksi proporsi hero pada laptop

Masukan pengguna: ilustrasi kanan terpotong pada zoom 100%. Judul empat baris serta tinggi minimum ilustrasi 595/640 px mendorong bagian bawah melewati viewport. Desktop kini memakai dua baris slogan, lebar ilustrasi maksimal 530 px, dan tinggi berdasarkan ruang viewport. Susunan ponsel serta interaksi dipertahankan.

Regression baru gagal sebelum fix karena ilustrasi dan kontrol berada di bawah layar 1536×756. Sesudah fix, seluruh ilustrasi, tombol, serta anchor pembuka masuk layar 1536×756, 1366×660, dan 1280×720 setelah font dimuat. Pemeriksaan tambahan 1024×650 dan ponsel 390×844 tidak menunjukkan overflow/error browser. Tes interaksi dan publik: 35 lulus, 5 skip khusus tipe perangkat lain; lint dan typecheck lulus. Pointer, reduced motion, anchor, serta navigasi ponsel tetap teruji.

## Koreksi poster hero

Masukan pengguna: hilangkan gunung di sisi kanan dan kembalikan kolase seperti versi lama. Hero kini hanya menampilkan kartu logo BHUMAKARSA berorbit dan stiker. Lanskap kebun tetap dipakai pada cerita di bawah hero. Kontrol tunas ikut dihilangkan karena hanya mengubah tunas di lanskap hero.

Pemeriksaan ulang: lint, typecheck, 20 tes unit/domain, build produksi, dan 12 tes interaksi desktop lulus; 2 tes khusus desktop dilewati pada proyek Pixel. Tangkapan layar produksi 1536×756 menunjukkan kartu utuh dalam viewport dan tanpa lanskap hero.

## Interaksi hero dan kontrol gerak

Pengunjung dapat membuka mode jelajah dari poster logo. Tiga titik Bumi, Gerak, dan Negeri mengganti uraian singkat tentang arah pengabdian; semuanya bersumber dari identitas kelompok, bukan contoh kegiatan. Panel dimuat setelah tombol ditekan, dapat dipakai dengan keyboard, tutup dengan Escape, dan mengembalikan fokus ke tombol pembuka. Poster tetap tampilan awal dan tidak menambahkan gunung.

Kontrol jeda/nyala animasi tersedia pada header lebar dan di dalam navigasi ringkas pada layar kecil. Pilihan disimpan di localStorage; saat storage tidak tersedia, perubahan tetap berlaku selama sesi. Preferensi reduced motion perangkat selalu menang dan menonaktifkan kontrol nyala. Pointer pada mode jelajah juga tidak bergerak saat animasi mati.

Uji regresi untuk layar pendek dan lebar ponsel memastikan kontrol hero tetap berada di layar tanpa overflow. Lint, typecheck, dan tes interaksi berjalan kembali setelah penambahan ini; hasil terakhir tercatat pada sesi pengerjaan.
