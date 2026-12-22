"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, CalendarDays, Command, Copy, FileText, Images, Leaf, Mail, Moon, PartyPopper, Sprout, Sun, Users, type LucideIcon } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

type CommandItem = { label: string; keywords: string; icon: LucideIcon; action: () => void };
type Props = {
  settings: SiteSettings;
  dark: boolean;
  onThemeToggle: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const routes = [
  ["/", "Beranda", Leaf], ["/tentang", "Tentang BHUMAKARSA", Users], ["/program", "Program kerja", Sprout],
  ["/konsep", "Kalender dan anggaran", CalendarDays], ["/galeri", "Galeri foto", Images], ["/blog", "Cerita kegiatan", BookOpen],
  ["/dokumen", "Dokumen", FileText], ["/kontak", "Kontak kelompok", Mail],
] as const;

const sections = [
  ["/#kenali-kami", "Kenali kelompok", "tentang nilai bumi masyarakat"],
  ["/#cerita-pengabdian", "Cerita pengabdian", "berakar bergerak bertumbuh"],
  ["/#program", "Program kerja di beranda", "program rencana"],
  ["/#catatan-kegiatan", "Catatan kegiatan di beranda", "cerita artikel"],
  ["/#bhuma-run", "Bhuma Run", "game main"],
  ["/#kontak", "Kontak kelompok di beranda", "hubungi email"],
] as const;

const confettiPieces = Array.from({ length: 18 }, (_, index) => index);

export function CommandPalette({ settings, dark, onThemeToggle, open, onOpenChange }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [toast, setToast] = useState("");
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    function onShortcut(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(true);
      }
    }
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [onOpenChange]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      setQuery("");
      setSelected(0);
      window.requestAnimationFrame(() => input.current?.focus());
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const commands = useMemo<CommandItem[]>(() => {
    const navigate = (href: string) => {
      onOpenChange(false);
      if (href.startsWith("/#") && pathname === "/") {
        window.setTimeout(() => document.querySelector(href.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
      } else {
        router.push(href);
      }
    };
    const copy = async (value: string, label: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setToast(label + " disalin.");
      } catch {
        setToast("Clipboard tidak tersedia di browser ini.");
      }
      onOpenChange(false);
    };
    return [
      ...routes.map(([href, label, icon]) => ({ label, keywords: "halaman navigasi", icon, action: () => navigate(href) })),
      ...sections.map(([href, label, keywords]) => ({ label, keywords, icon: BookOpen, action: () => navigate(href) })),
      { label: "Salin tautan halaman ini", keywords: "copy url link", icon: Copy, action: () => void copy(window.location.href, "Tautan") },
      ...(settings.email ? [{ label: "Salin email BHUMAKARSA", keywords: settings.email + " kontak", icon: Mail, action: () => void copy(settings.email, "Email") }] : []),
      { label: dark ? "Gunakan tema terang" : "Gunakan tema gelap", keywords: "tampilan warna", icon: dark ? Sun : Moon, action: () => { onThemeToggle(); onOpenChange(false); setToast("Tema diperbarui."); } },
      { label: "Kirim semangat BHUMAKARSA", keywords: "easter egg kejutan pesta", icon: PartyPopper, action: () => { onOpenChange(false); setCelebrate(true); setToast("Semangat terus, BHUMAKARSA! ✳"); window.setTimeout(() => setCelebrate(false), 1250); } },
    ];
  }, [dark, onOpenChange, onThemeToggle, pathname, router, settings.email]);

  const filtered = commands.filter(item => (item.label + " " + item.keywords).toLocaleLowerCase("id").includes(query.toLocaleLowerCase("id")));
  const activeIndex = Math.min(selected, Math.max(0, filtered.length - 1));

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowDown" && filtered.length) {
      event.preventDefault();
      setSelected(index => (index + 1) % filtered.length);
    } else if (event.key === "ArrowUp" && filtered.length) {
      event.preventDefault();
      setSelected(index => (index + filtered.length - 1) % filtered.length);
    } else if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      filtered[activeIndex].action();
    }
  }

  return <>
    <dialog ref={dialog} className="command-dialog" aria-label="Command palette" onCancel={() => onOpenChange(false)} onKeyDown={handleKeys} onClick={event => { if (event.target === dialog.current) onOpenChange(false); }}>
      <div className="command-panel">
        <label className="command-search"><Command size={19} aria-hidden="true" /><input ref={input} value={query} onChange={event => { setQuery(event.target.value); setSelected(0); }} placeholder="Cari halaman atau aksi…" aria-label="Cari perintah" /><kbd>ESC</kbd></label>
        <div className="command-results" role="listbox" aria-label="Perintah">
          {filtered.length ? filtered.map((item, index) => {
            const Icon = item.icon;
            return <button key={item.label} type="button" role="option" aria-selected={activeIndex === index} className="command-item" data-selected={activeIndex === index} onMouseEnter={() => setSelected(index)} onClick={item.action}><Icon size={17} aria-hidden="true" /><span>{item.label}</span><kbd>↵</kbd></button>;
          }) : <p className="command-empty">Tidak ada perintah yang cocok.</p>}
        </div>
        <div className="command-footer"><span>JELAJAH CEPAT</span><span><kbd>↑</kbd><kbd>↓</kbd> pilih <kbd>↵</kbd> jalankan</span></div>
      </div>
    </dialog>
    {toast && <p className="command-toast" role="status">{toast}</p>}
    {celebrate && <div className="command-confetti" aria-hidden="true">{confettiPieces.map(index => <i key={index} style={{ "--confetti-index": index } as React.CSSProperties} />)}</div>}
  </>;
}
