import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { GlobalMotionProvider } from "@/components/global-motion-provider";
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider";
import "./globals.css";

const headingFont = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-heading-loaded",
  weight: "300 700",
  display: "swap",
});
const bodyFont = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  variable: "--font-body-loaded",
  weight: "100 1000",
  display: "swap",
});
export const metadata: Metadata = {
  title: { default: "BHUMAKARSA, Berakar pada bumi, bergerak untuk negeri.", template: "%s | BHUMAKARSA" },
  description: "Jejak pengabdian KKM 10 UIN Malang. Kenali BHUMAKARSA, program kerja, cerita kegiatan, dan dokumentasi kebersamaan kami.",
  icons: { icon: "/icon.svg", apple: "/logo.png" },
  openGraph: { locale: "id_ID", siteName: "BHUMAKARSA", type: "website", title: "BHUMAKARSA, KKM 10 UIN Malang", description: "Berakar pada bumi, bergerak untuk negeri." },
  robots: { index: true, follow: true }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" className={`${headingFont.variable} ${bodyFont.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning><body><Script id="bhumakarsa-theme" strategy="beforeInteractive">{`try{if(localStorage.getItem("bhumakarsa-theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`}</Script><GlobalMotionProvider><SmoothScrollProvider>{children}</SmoothScrollProvider></GlobalMotionProvider></body></html>;
}
