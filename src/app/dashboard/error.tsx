"use client";
import { SiteLink as Link } from "@/components/site-link";
export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <main className="dash-setup"><h1>Ruang kerja belum dapat dimuat.</h1><p>Kami tidak dapat membaca data dari server. Periksa koneksi lalu coba lagi.</p><button className="dash-button" onClick={reset}>Coba lagi</button><Link href="/masuk">Kembali ke halaman masuk</Link></main>; }
