import Link from "next/link";
import { Sprout } from "lucide-react";
import { Navigation } from "./navigation";
import { Logo } from "./logo";
import { PublicExperience } from "./public-experience";
import type { SiteSettings } from "@/lib/types";
export function PublicShell({ children, settings }: { children: React.ReactNode; settings: SiteSettings }) {
  return <PublicExperience><a className="skip-link" href="#main">Langsung ke isi</a><Navigation /><main id="main" tabIndex={-1}>{children}</main><footer className="site-footer"><div className="container footer-top"><div className="footer-about"><Link className="brand" href="/"><Logo /><span>BHUMAKARSA<small>KKM 10 · UIN MALANG</small></span></Link><p>{settings.tagline}</p><div className="footer-statement"><Sprout size={26} strokeWidth={1.5} aria-hidden="true" /><span>Pengabdian yang berangkat dari kepedulian pada bumi dan masyarakat.</span></div></div><div><h2>Kelompok</h2><Link href="/tentang">Profil BHUMAKARSA</Link><Link href="/program">Program kerja</Link><Link href="/konsep">Jadwal & anggaran</Link><Link href="/galeri">Foto kegiatan</Link></div><div><h2>Informasi</h2><Link href="/blog">Catatan kegiatan</Link><Link href="/dokumen">Dokumen</Link><Link href="/kontak">Kontak resmi</Link><Link href="/masuk">Ruang anggota</Link></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} BHUMAKARSA</span><span>KKM 10 · UIN Malang</span></div></footer></PublicExperience>;
}
