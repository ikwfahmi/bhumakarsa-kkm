import Link from "next/link";
import Image from "next/image";
import "@/components/dashboard/dashboard.css";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="auth-shell"><Link className="dash-brand" href="/"><Image src="/logo.png" alt="" width={48} height={48} /><span>BHUMAKARSA<small>KKM 10 · UIN MALANG</small></span></Link><div className="auth-columns"><aside className="auth-story"><span className="dash-eyebrow">RUANG TUMBUH BERSAMA</span><h1>Kerja baik,<br />dimulai dari<br /><em>kita.</em></h1><p>Catat cerita, susun langkah, dan rawat setiap jejak pengabdian bersama BHUMAKARSA.</p><span className="auth-stamp">BERAKAR PADA BUMI.<br />BERGERAK UNTUK NEGERI.</span></aside><section className="auth-card">{children}</section></div><Link className="auth-back" href="/">← Kembali ke beranda</Link></main>;
}
