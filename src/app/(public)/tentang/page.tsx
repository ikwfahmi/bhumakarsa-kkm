import { MapPin } from "lucide-react";
import { getPublicContent, getSiteSettings } from "@/lib/data";
import { PageIntro, SectionHeading } from "@/components/content";
import { ContentBrowser } from "@/components/content-browser";
import { Logo } from "@/components/logo";
import { KKM_PLACEMENT } from "@/data/kkm-10";

export const metadata = { title: "Tentang BHUMAKARSA" };

export default async function Page() {
  const [settings, members] = await Promise.all([getSiteSettings(), getPublicContent("profile")]);
  const location = [settings.village, settings.district, settings.regency].filter(Boolean).join(", ");

  return <><PageIntro eyebrow="Profil kelompok" title="Tentang BHUMAKARSA." description="KKM 10 UIN Malang, berakar pada bumi dan bergerak untuk negeri." /><section className="container page-content">
    <div className="about-story"><div><span className="eyebrow">MAKNA NAMA</span><h2>{settings.tagline}</h2><p>{settings.about}</p></div><div className="brand-panel"><Logo sizes="(max-width: 700px) 394px, (max-width: 960px) 356px, 432px" /><h3>{settings.name}</h3><p>KKM 10 · UIN MALANG</p></div></div>
    <div className="location-panel"><MapPin size={28} strokeWidth={1.5} aria-hidden="true" /><div><h3>Lokasi pengabdian</h3><p>{location || "Lokasi belum ditetapkan."}</p><p>DPL utama (usulan): {KKM_PLACEMENT.proposedSupervisor}</p>{settings.period && <p>Periode KKM: {settings.period}</p>}</div></div>
    <SectionHeading eyebrow={`KKM Reguler ${KKM_PLACEMENT.year}`} title="Anggota kelompok." />
    <p className="roster-source">Daftar {KKM_PLACEMENT.group} berdasarkan dokumen penetapan KKM Reguler {KKM_PLACEMENT.year}, halaman {KKM_PLACEMENT.source.page}.</p>
    <ol className="roster-list" aria-label="Daftar anggota KKM 10">{KKM_PLACEMENT.members.map((member, index) => <li key={member.name}><span className="roster-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><div><h3>{member.name}</h3><p>{member.department}</p></div></li>)}</ol>
    {members.length > 0 && <><SectionHeading eyebrow="Profil anggota" title="Kenali anggota lebih dekat." /><ContentBrowser items={members} kind="profile" /></>}
  </section></>;
}
