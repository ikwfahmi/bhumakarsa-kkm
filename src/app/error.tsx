"use client";
import { SiteLink as Link } from "@/components/site-link";
import { Sprout } from "lucide-react";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="fallback-page" role="alert"><Sprout size={45} /><h1>Sejenak, kami perlu menarik napas.</h1><p>Informasi belum berhasil dimuat. Silakan coba lagi beberapa saat.</p><button className="button" onClick={reset}>Coba lagi</button><Link href="/" className="button button-secondary">Ke beranda</Link></div>;
}
