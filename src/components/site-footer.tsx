import { SiteLink as Link } from "./site-link";
import { Sprout } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { BrandMarks } from "./logo";
import { ContactIcon } from "./contact-icon";
import "./site-footer.css";

function socialHandle(value: string) {
  const username = value.replace(/\/$/, "").split("/").at(-1) || "";
  return username.startsWith("@") ? username : `@${username}`;
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const contacts = ([
    { label: "Email", value: settings.email, href: `mailto:${settings.email}`, external: false },
    { label: "Instagram", value: settings.instagram ? socialHandle(settings.instagram) : "", href: settings.instagram, external: true },
    { label: "TikTok", value: settings.tiktok ? socialHandle(settings.tiktok) : "", href: settings.tiktok, external: true },
    { label: "WhatsApp", value: settings.whatsapp, href: `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`, external: true },
    { label: "Lokasi", value: settings.mapsUrl ? "Buka peta pengabdian" : "", href: settings.mapsUrl, external: true },
  ] as const).filter(contact => contact.value);

  return <footer className="site-footer">
    <div className={`container footer-top${contacts.length ? " footer-with-contacts" : ""}`}>
      <div className="footer-about">
        <Link className="brand" href="/"><BrandMarks /><span>BHUMAKARSA<small>KKM 10 · UIN MALANG</small></span></Link>
        <p>{settings.tagline}</p>
        <div className="footer-statement"><Sprout size={25} strokeWidth={1.5} aria-hidden="true" /><span>Pengabdian yang berangkat dari kepedulian pada bumi dan masyarakat.</span></div>
      </div>
      <div className="footer-links">
        <h2>Kelompok</h2>
        <Link href="/tentang">Profil BHUMAKARSA</Link>
        <Link href="/program">Program kerja</Link>
        <Link href="/konsep">Jadwal & anggaran</Link>
        <Link href="/galeri">Foto kegiatan</Link>
      </div>
      <div className="footer-links">
        <h2>Informasi</h2>
        <Link href="/blog">Catatan kegiatan</Link>
        <Link href="/dokumen">Dokumen</Link>
        <Link href="/kontak">Kontak resmi</Link>
        <Link href="/masuk">Ruang anggota</Link>
      </div>
      {contacts.length > 0 && <div className="footer-contact">
        <h2>Kontak & media sosial</h2>
        {contacts.map(({ label, value, href, external }) => <a className="footer-contact-link" key={label} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          <ContactIcon channel={label === "Email" && /@gmail\.com$/i.test(settings.email) ? "Gmail" : label} size={22} />
          <span><span className="footer-channel">{label}</span><span>{value}</span></span>
        </a>)}
      </div>}
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} BHUMAKARSA</span><span>KKM 10 · UIN Malang</span></div>
  </footer>;
}
