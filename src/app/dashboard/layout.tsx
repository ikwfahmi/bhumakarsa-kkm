import { SiteLink as Link } from "@/components/site-link";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ArrowUpRight, Sprout } from "lucide-react";
import { SignOutForm } from "@/components/dashboard/SignOutForm";
import { SessionGuard } from "@/components/dashboard/session-guard";
import { BrandMarks } from "@/components/logo";
import "@/components/dashboard/dashboard.css";

export const metadata = { title: "Ruang kerja · BHUMAKARSA", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const member = configured ? await getCurrentMember() : null;
  if (configured && !member) redirect("/masuk");
  return <div className="dash-shell">{member && <SessionGuard member={member} />}<header className="dash-topbar"><Link href="/dashboard" className="dash-brand"><BrandMarks /><span>BHUMAKARSA<small>RUANG KERJA BERSAMA</small></span></Link><div className="dash-top-actions"><Link href="/" className="dash-text-link">Lihat situs<ArrowUpRight size={16} /></Link>{member && <><span className="dash-identity">{member.display_name}<small>{member.role === "owner" ? "Pemilik" : "Anggota"}</small></span><SignOutForm /></>}</div></header>{configured ? children : <main className="dash-setup"><span className="dash-big-icon"><Sprout size={44} /></span><span className="dash-eyebrow">SIAP UNTUK TUMBUH</span><h1>Ruang kerja sedang disiapkan.</h1><p>Hubungkan Supabase dan siapkan akun pemilik terlebih dahulu untuk mulai mengelola cerita, anggota, dan program BHUMAKARSA.</p><div className="dash-notice">Data dan akun contoh tidak digunakan. Penanggung jawab dapat mengikuti panduan penyiapan pada dokumentasi proyek.</div><Link href="/" className="dash-button">Jelajahi situs publik<ArrowUpRight size={18} /></Link></main>}</div>;
}
