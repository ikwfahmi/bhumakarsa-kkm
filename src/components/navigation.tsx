"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LogIn, Menu, SunMoon, X } from "lucide-react";
import { Logo } from "./logo";
const links = [["/", "Beranda"], ["/tentang", "Tentang"], ["/program", "Program"], ["/konsep", "Konsep"], ["/galeri", "Galeri"], ["/blog", "Blog"], ["/dokumen", "Dokumen"], ["/kontak", "Kontak"]];
const themeEvent = "bhumakarsa-theme-change";
function subscribeToTheme(listener: () => void) {
  window.addEventListener(themeEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(themeEvent, listener);
    window.removeEventListener("storage", listener);
  };
}
function getThemeSnapshot() { return document.documentElement.dataset.theme === "dark"; }
function getServerThemeSnapshot() { return false; }
export function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dark = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  function toggleTheme() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("bhumakarsa-theme", next); } catch {}
    window.dispatchEvent(new Event(themeEvent));
  }
  return <header className="site-header"><div className="reading-progress" aria-hidden="true" /><div className="header-inner">
    <Link href="/" className="brand"><Logo /><span>BHUMAKARSA<small>KKM 10 · UIN MALANG</small></span></Link>
    <nav id="main-nav" aria-label="Navigasi utama" className={`main-nav ${open ? "is-open" : ""}`}>
      {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
    </nav>
    <div className="header-actions"><button className="icon-button" aria-label={dark ? "Gunakan tema terang" : "Gunakan tema gelap"} aria-pressed={dark} onClick={toggleTheme}><SunMoon size={18} aria-hidden="true" /></button><Link className="login-link" href="/masuk"><LogIn size={18} aria-hidden="true" /><span>Ruang anggota</span></Link><button className="icon-button menu-toggle" aria-label={open ? "Tutup navigasi" : "Buka navigasi"} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button></div>
  </div></header>;
}
