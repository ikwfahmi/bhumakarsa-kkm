import { ArrowUpRight, Camera, HeartHandshake, Mail, MapPin, MessageCircle, Music2 } from "lucide-react";
import { getSiteSettings } from "@/lib/data";
import { PageIntro, EmptyState } from "@/components/content";
export const metadata = { title: "Kontak" };
export default async function Page() {
  const settings = await getSiteSettings();
  const contacts = [
    { icon: MessageCircle, label: "WhatsApp", value: settings.whatsapp, href: `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` },
    { icon: Mail, label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    { icon: Camera, label: "Instagram", value: settings.instagram, href: settings.instagram },
    { icon: Music2, label: "TikTok", value: settings.tiktok, href: settings.tiktok },
    { icon: MapPin, label: "Lokasi pengabdian", value: settings.mapsUrl, href: settings.mapsUrl }
  ].filter(contact => contact.value);
  return <><PageIntro eyebrow="Kontak" title="Hubungi BHUMAKARSA." description="Ikuti kabar pengabdian dan hubungi kelompok melalui kanal resmi BHUMAKARSA." /><section className="container page-content contact-grid"><div><HeartHandshake size={45} strokeWidth={1.2} /><h2>Kontak kelompok.</h2><p>Gunakan informasi yang tercantum di halaman ini untuk menghubungi kelompok. Kami hanya menampilkan kanal resmi yang telah diserahkan.</p></div><div className="contact-links">{contacts.length ? contacts.map(({ icon: Icon, label, value, href }) => <a key={label} href={href} target={label === "Email" ? undefined : "_blank"} rel={label === "Email" ? undefined : "noopener noreferrer"} className="contact-link"><Icon size={25} strokeWidth={1.5} aria-hidden="true" /><div><strong>{label}</strong><span>{label === "Lokasi pengabdian" ? "Buka peta" : label === "Instagram" || label === "TikTok" ? `Buka ${label}` : value}</span></div><ArrowUpRight size={21} aria-hidden="true" /></a>) : <EmptyState title="Belum ada kanal kontak resmi." description="Alamat email, nomor WhatsApp, akun Instagram, TikTok, atau tautan lokasi belum ditambahkan." />}</div></section></>;
}
