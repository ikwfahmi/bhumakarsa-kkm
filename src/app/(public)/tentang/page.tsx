import { MapPin } from "lucide-react";
import { getPublicContent, getSiteSettings } from "@/lib/data";
import { PageIntro, SectionHeading } from "@/components/content";
import { ContentBrowser } from "@/components/content-browser";
import { Logo } from "@/components/logo";

export const metadata = { title: "Tentang BHUMAKARSA" };

export default async function Page() {
  const [settings, members] = await Promise.all([getSiteSettings(), getPublicContent("profile")]);
  const location = [settings.village, settings.district, settings.regency].filter(Boolean).join(", ");

  return <><PageIntro eyebrow="Profil kelompok" title="Tentang BHUMAKARSA." description="KKM 10 UIN Malang, berakar pada bumi dan bergerak untuk negeri." /><section className="container page-content">
    <div className="about-story"><div><span className="eyebrow">MAKNA NAMA</span><h2>{settings.tagline}</h2><p>{settings.about}</p></div><div className="brand-panel"><Logo /><h3>{settings.name}</h3><p>KKM 10 · UIN MALANG</p></div></div>
    <div className="location-panel"><MapPin size={28} strokeWidth={1.5} aria-hidden="true" /><div><h3>Lokasi pengabdian</h3><p>{location || "Lokasi belum ditetapkan."}</p>{settings.period && <p>Periode KKM: {settings.period}</p>}</div></div>
    <SectionHeading eyebrow="Profil anggota" title="Anggota kelompok." />
    <ContentBrowser items={members} kind="profile" />
  </section></>;
}
