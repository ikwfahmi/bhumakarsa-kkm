# BHUMAKARSA — spesifikasi disepakati

Website KKM 10 UIN Malang, BHUMAKARSA, dengan slogan “Berakar pada bumi, bergerak untuk negeri.” Identitas menggunakan LOGO.png dan palet army, cream, emas dari PDF. Playful Neo-Brutalism yang hangat, responsif, bahasa Indonesia, accessible. Data nyata belum ada; jangan buat anggota, lokasi, kegiatan, foto, atau capaian palsu.

Publik: beranda, profil kelompok/desa dan tim, program kerja dan detail, konsep/kalender dan alokasi anggaran, galeri foto/video, blog dan detail, dokumen unduhan, kontak. Pencarian, kalender navigable, pagination bila perlu. Kontak kosong disembunyikan. Profil/lokasi/periode dapat diisi belakangan.

Pemilik mengelola semua, mengundang akun anggota, mengaktifkan/menonaktifkan anggota, memberi tautan aktivasi/pemulihan secara pribadi. Anggota (14 orang; bukan batas hardcoded) login email/password, membuat/mengedit draf milik sendiri, mengajukan artikel/kegiatan/dokumentasi/profil. Owner menyetujui publikasi. Perubahan pada konten terbit menjadi draf; publik tetap melihat snapshot lama sampai disetujui lagi. Dokumen dan anggaran internal default, owner memilih publik. Anggaran alokasi per program, rupiah integer nonnegatif, total otomatis, hanya owner menulis. Tidak ada pendaftaran publik atau pembayaran.

Profil publik nama/foto/divisi/prodi disetujui; email login privat. Foto dikompres sebelum upload, video berupa link/sematan layanan video; storage privat dan akses mengikuti publikasi, draf tidak boleh bocor. Dokumen PDF. Konten internal hanya akun aktif. Semua kontrol otorisasi juga di database, bukan hanya UI. Cegah kehilangan update antar pengguna dengan versi draf. Tidak ada pengiriman pesan otomatis ke orang lain.

Stack Next.js App Router, TypeScript, Tailwind, Supabase Database/Auth/Storage, deploy Vercel gratis. Tanpa credential Supabase aplikasi publik tetap bisa ditinjau dengan keadaan kosong, login jelas memerlukan koneksi. Error backend dibedakan dari data kosong. Sertakan migrasi, bootstrap owner, contoh env, panduan deployment dan backup/export untuk owner penanggung jawab arsip. Tidak membuat atau men-deploy akun cloud tanpa credential/akses tersedia.
