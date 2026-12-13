# Arah visual BHUMAKARSA

Situs pengabdian KKM 10 UIN Malang, untuk anggota kelompok dan masyarakat yang ingin mengenal kegiatannya. Bahasa visual mengikuti arahan pemilik: Playful Neo-Brutalism yang hangat, logo BHUMAKARSA, dan warna army, krem, serta emas.

**Dial pengalaman publik terbaru:** ENERGY 3 / RHYTHM 3 / MOTION 3. Pembaruan 11 Desember 2026 mengikuti permintaan teks bergerak, interaksi, dan game dengan laptop sebagai prioritas. Detail serta bukti ada di `docs/interactive-experience-2026-12-11.md`.

Optimasi pemuatan dan animasi untuk mobile serta desktop dicatat pada `anti-slop/audit-004-2026-12-11.md`, termasuk tradeoff CSS inline, hasil pengukuran, dan pemeriksaan produksi.

| Keputusan | Alasan |
| --- | --- |
| Army, krem, emas | Mengambil warna logo dan materi kelompok agar identitas visual konsisten. |
| Space Grotesk untuk judul, DM Sans untuk isi | Judul geometris memberi karakter tegas; teks isi tetap mudah dibaca di layar ponsel. |
| Komposisi editorial dengan logo sebagai fokus | Pengunjung langsung mengenali kelompok sebelum melihat program atau cerita. |
| Bingkai, garis tegas, dan bayangan keras secara terbatas | Memberi rasa cetak dan kolase yang sesuai dengan gaya neo-brutalism tanpa menumpuk dekorasi. |
| Motif tumbuhan seperlunya | Menghubungkan tampilan dengan kepedulian pada bumi yang disebut dalam misi kelompok. |
| Kartu logo mengikuti pointer, dengan kedalaman kecil pada stiker | Membuat kolase identitas kelompok terasa dapat disentuh, mengikuti arah interaksi referensi Serpantinum. |
| Bagian halaman muncul sekali saat mendekati layar | Membantu pengunjung mengikuti urutan profil, program, dan cerita tanpa gerak berulang saat membaca. |
| Indikator baca di bawah navigasi dan kembali ke atas | Membantu orientasi saat menjelajahi halaman panjang tanpa mengubah susunan navigasi. |
| Kontrol animasi tersimpan mengikuti preferensi perangkat | Pengunjung dapat menjeda atau menyalakan gerak dari navigasi. Pengaturan reduced motion perangkat selalu dihormati dan menonaktifkan gerak. |
| Latar halaman masuk tetap krem polos | Menjaga fokus pada form akses; tekstur titik tidak berasal dari identitas visual kelompok. |
| Tema tersimpan berlaku di ruang anggota | Menghindari perubahan suasana saat pemilik berpindah dari situs publik ke halaman masuk dan dashboard. |
| Foto memakai ruang rasio yang sudah disediakan | Mencegah isi halaman bergeser saat foto kegiatan selesai dimuat di ponsel. |
| Kartu poster BHUMAKARSA, logo berorbit, dan stiker | Menempatkan identitas kelompok sebagai fokus hero. Lanskap kebun hanya muncul pada cerita saat scroll. |
| Tipografi slogan mengikuti pointer dengan transisi CSS | Menonjolkan makna nama dan memberi respons visual tanpa runtime animasi tambahan; kontrol jeda serta reduced motion mengembalikan judul ke posisi diam. |
| Pita identitas berjalan dengan kontrol jeda | Membawa ritme dari pembuka menuju profil, dengan teks identitas yang benar dan kontrol gerak. |
| Cerita Berakar, Bergerak, Bertumbuh | Menjelaskan nilai pengabdian melalui pilihan kata dan perpindahan ilustrasi saat scroll, tanpa mengarang kegiatan. |
| Bhuma Run memakai Canvas setelah diklik, dengan burung rendah yang dihindari sambil menunduk | Memberi selingan bermain sesuai motif benih tanpa akun tambahan. Kontrol tahan mendukung layar sentuh dan keyboard; laju meningkat bertahap mengikuti jarak. Jeda, rekor pribadi, dan fallback tetap tersedia. |
| Mode jelajah opt-in di poster hero | Tiga titik Bumi, Gerak, dan Negeri menjelaskan arah pengabdian tanpa menambah visual gunung. Panel memakai orbit logo sebagai motif kelompok; gerak pointer berhenti jika animasi dimatikan. |
| Footer tiga kolom mulai 700 px, dengan kontak menyesuaikan ruang | Identitas kelompok dan dua kelompok navigasi tetap sejajar seperti referensi pemilik; kontak memakai baris tersendiri sampai layar cukup lebar agar alamat email tetap terbaca. |
| Status navigasi singkat dan loading halaman tanpa animasi berulang | Sentuhan mendapat respons saat jaringan masih menunggu; status berada di luar menu agar tetap terlihat setelah menu ponsel ditutup. |
| Font lokal dipreload dengan fallback terukur | Mempertahankan Space Grotesk dan DM Sans sambil mempercepat penemuan font serta mengurangi pergeseran teks. |
| Logo hero dimuat eager dengan prioritas tinggi dan ukuran responsif | Browser mengambil logo utama sejak HTML awal dengan resolusi sesuai ukuran cetaknya; logo lain tidak berebut prioritas. |
| CSS disertakan pada dokumen produksi | Menghapus tiga permintaan stylesheet yang menghalangi render pertama; biaya tambahannya adalah HTML lebih besar dan CSS tidak dapat dicache terpisah. Memakai opsi inlineCss eksperimental Next.js yang diuji pada build produksi. |
| Gerak judul, cerita scroll, dan garis bawah memakai browser | Transform CSS, IntersectionObserver, dan requestAnimationFrame mempertahankan interaksi tanpa pustaka Motion; cerita hanya memperbarui scroll saat dekat viewport, sedangkan game tetap dimuat saat diminta. |

Konten anggota, lokasi, kegiatan, capaian, dan anggaran hanya tampil setelah diisi serta disetujui. Teks kosong tidak diganti dengan contoh yang seolah-olah nyata.
