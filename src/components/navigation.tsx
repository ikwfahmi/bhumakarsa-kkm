"use client";

import { SiteLink as Link } from "./site-link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Command, LayoutDashboard, LogIn, Menu, Pause, Play, SunMoon, X } from "lucide-react";
import { BrandMarks } from "./logo";
import { CommandPalette } from "./command-palette";
import { useMotionPreference } from "./use-motion-preference";
import { useMotionSetting } from "./use-motion-setting";
import type { Member, SiteSettings } from "@/lib/types";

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

export function Navigation({ member, settings }: { member: Member | null; settings: SiteSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const dark = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  const reduced = useMotionPreference();
  const { setting, setSetting } = useMotionSetting();
  const motionOn = !reduced && setting === "on";

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("bhumakarsa-theme", next); } catch {}
      window.dispatchEvent(new Event(themeEvent));
    };
    const transitionDocument = document as Document & { startViewTransition?: (callback: () => void) => { ready: Promise<void> } };
    const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const bounds = activeElement?.getBoundingClientRect();
    const x = bounds ? bounds.left + bounds.width / 2 : window.innerWidth / 2;
    const y = bounds ? bounds.top + bounds.height / 2 : window.innerHeight / 2;
    document.documentElement.style.setProperty("--theme-origin-x", x + "px");
    document.documentElement.style.setProperty("--theme-origin-y", y + "px");
    if (!motionOn || !transitionDocument.startViewTransition) {
      apply();
      return;
    }
    const transition = transitionDocument.startViewTransition(apply);
    void transition.ready.then(() => document.documentElement.animate([
      { clipPath: "circle(0 at var(--theme-origin-x) var(--theme-origin-y))" },
      { clipPath: "circle(150vmax at var(--theme-origin-x) var(--theme-origin-y))" },
    ], { duration: 520, easing: "cubic-bezier(.22, 1, .36, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  }

  const motionControl = <button className="icon-button motion-toggle" aria-label={motionOn ? "Jeda animasi" : "Nyalakan animasi"} aria-pressed={motionOn} disabled={reduced} title={reduced ? "Animasi dihentikan oleh pengaturan gerak perangkat" : undefined} onClick={() => setSetting(motionOn ? "off" : "on")}>{motionOn ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}</button>;
  const openPalette = () => { setOpen(false); setPaletteOpen(true); };
  const themeButton = () => <button type="button" className="icon-button theme-toggle" aria-label={dark ? "Gunakan tema terang" : "Gunakan tema gelap"} aria-pressed={dark} onClick={toggleTheme}><SunMoon size={18} aria-hidden="true" /></button>;
  const commandButton = (mobile = false) => <button type="button" className={mobile ? "icon-button command-launch command-launch-mobile" : "icon-button command-launch command-launch-desktop"} aria-label="Buka perintah cepat, Ctrl atau Cmd plus K" onClick={openPalette}><Command size={18} aria-hidden="true" />{mobile ? <span>Cari cepat</span> : <kbd>⌘K</kbd>}</button>;

  return <>
    <header className="site-header"><div className="reading-progress" aria-hidden="true" /><div className="header-inner">
      <Link href="/" className="brand" aria-label="BHUMAKARSA, KKM 10 UIN Malang"><BrandMarks /><span className="brand-name">BHUMAKARSA<small>KKM 10 · UIN MALANG</small></span></Link>
      <nav id="main-nav" aria-label="Navigasi utama" className={"main-nav" + (open ? " is-open" : "")}>
        <span className="mobile-theme-control">{themeButton()}</span>
        <span className="mobile-command-control">{commandButton(true)}</span>
        <Link className="mobile-member-link" href={member ? "/dashboard" : "/masuk"}>{member ? <LayoutDashboard size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}<span>{member ? "Ruang kerja" : "Ruang anggota"}</span></Link>
        <span className="motion-nav-control">{motionControl}</span>
        {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <div className="header-actions">{themeButton()}{commandButton()} {motionControl}<Link className="login-link" href={member ? "/dashboard" : "/masuk"}>{member ? <LayoutDashboard size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}<span>{member ? "Ruang kerja" : "Ruang anggota"}</span></Link><button className="icon-button menu-toggle" aria-label={open ? "Tutup navigasi" : "Buka navigasi"} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button></div>
    </div></header>
    <CommandPalette settings={settings} dark={dark} onThemeToggle={toggleTheme} open={paletteOpen} onOpenChange={setPaletteOpen} />
  </>;
}
