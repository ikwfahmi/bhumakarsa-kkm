import { SiteLink as Link } from "@/components/site-link";
import { Sprout } from "lucide-react";
export default function NotFound() {
  return <main className="fallback-page"><Sprout size={45} /><span className="eyebrow">404 · HALAMAN TIDAK DITEMUKAN</span><h1>Langkah ini belum punya jejak.</h1><p>Halaman mungkin belum dipublikasikan, sudah dipindahkan, atau alamatnya kurang tepat.</p><Link href="/" className="button">Kembali ke beranda ↗</Link></main>;
}
