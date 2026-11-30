import type { Metadata } from "next";
import Script from "next/script";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/dm-sans";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "BHUMAKARSA, Berakar pada bumi, bergerak untuk negeri.", template: "%s | BHUMAKARSA" },
  description: "Jejak pengabdian KKM 10 UIN Malang. Kenali BHUMAKARSA, program kerja, cerita kegiatan, dan dokumentasi kebersamaan kami.",
  icons: { icon: "/icon.svg", apple: "/logo.png" },
  openGraph: { locale: "id_ID", siteName: "BHUMAKARSA", type: "website", title: "BHUMAKARSA, KKM 10 UIN Malang", description: "Berakar pada bumi, bergerak untuk negeri." },
  robots: { index: true, follow: true }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning><body><Script id="bhumakarsa-theme" strategy="beforeInteractive">{`try{if(localStorage.getItem("bhumakarsa-theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`}</Script>{children}</body></html>;
}
