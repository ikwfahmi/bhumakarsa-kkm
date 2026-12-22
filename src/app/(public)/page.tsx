import { SiteLink as Link } from "@/components/site-link";
import { ArrowDown, ArrowDownRight, BookOpen, Earth, HeartHandshake, Sprout } from "lucide-react";
import { getPublicContent, getSiteSettings } from "@/lib/data";
import { ContentCard, EmptyState, SectionHeading } from "@/components/content";
import { HeroVisual } from "@/components/hero-visual";
import { KineticTitle } from "@/components/interactive/kinetic-title";
import { WordRibbon } from "@/components/interactive/word-ribbon";
import { GrowthStory } from "@/components/interactive/growth-story";
import { Playground } from "@/components/interactive/playground";
import { HorizontalGallery } from "@/components/interactive/horizontal-gallery";
import { FallingBadges } from "@/components/interactive/falling-badges";
import "@/components/interactive/interactive.css";

function contactLink(settings: Awaited<ReturnType<typeof getSiteSettings>>) {
  const phone = settings.whatsapp.replace(/\D/g, "");
  if (phone.length >= 6) return { href: `https://wa.me/${phone}`, label: "Buka WhatsApp", external: true };
  if (settings.email) return { href: `mailto:${settings.email}`, label: "Kirim email", external: false };
  if (settings.instagram) return { href: settings.instagram, label: "Lihat Instagram", external: true };
  if (settings.tiktok) return { href: settings.tiktok, label: "Lihat TikTok", external: true };
  return null;
}

export default async function Home() {
  const [settings, contents] = await Promise.all([getSiteSettings(), getPublicContent()]);
  const programs = contents.filter(item => item.kind === "program");
  const articles = contents.filter(item => item.kind === "article");
  const gallery = contents.filter(item => item.kind === "gallery");
  const contact = contactLink(settings);

  return <>
    <section className="hero container interactive-hero">
      <div className="hero-copy">
        <p className="hero-kicker">KKM 10 · UIN MALANG</p>
        <KineticTitle />
        <p>{settings.description}</p>
        <div className="hero-buttons">
          <Link href="/program" className="button">Lihat program kerja</Link>
          <a href="#bhuma-run" className="button button-secondary">Main Bhuma Run<span aria-hidden="true">↗</span></a>
        </div>
        <div className="hero-footnote"><span className="small-sprout" aria-hidden="true"><Sprout size={22} /></span><span>Pengabdian dimulai dari kepedulian.<br /><strong>Bergerak bersama masyarakat.</strong></span><ArrowDownRight size={28} strokeWidth={1.2} aria-hidden="true" /></div>
        <a className="hero-scroll-link" href="#kenali-kami"><ArrowDown size={16} aria-hidden="true" /><span>Kenali lebih dekat</span></a>
      </div>
      <HeroVisual />
    </section>

    <WordRibbon />

    <section id="kenali-kami" className="section container about-preview">
      <div className="about-label"><span className="eyebrow">NAMA DAN MAKNA</span><span className="handwritten">BHUMAKARSA</span><ArrowDownRight className="about-arrow" size={44} strokeWidth={1} aria-hidden="true" /></div>
      <div className="about-preview-copy">
        <h2>Pengabdian bermula<br />dari kepedulian.</h2>
        <p>{settings.about}</p>
        <div className="value-tags"><span><Earth size={17} />Lingkungan</span><span><HeartHandshake size={17} />Masyarakat setempat</span></div>
        <FallingBadges />
        <Link className="text-link" href="/tentang">Baca tentang kelompok</Link>
      </div>
    </section>

    <GrowthStory />

    <section id="program" className="section program-section"><div className="container">
      <SectionHeading eyebrow="PROGRAM KERJA" title="Rencana yang dikerjakan bersama." href="/program" linkLabel="Semua program" />
      {programs.length ? <div className="content-grid">{programs.slice(0, 3).map((item, index) => <ContentCard key={item.id} item={item} index={index} />)}</div> : <EmptyState title="Program kerja belum dipublikasikan." description="Rencana akan muncul di sini setelah disepakati dan disetujui pemilik kelompok." />}
      <div className="calendar-callout"><span className="callout-icon" aria-hidden="true"><BookOpen size={27} /></span><div><h3>Jadwal kegiatan</h3><p>Lihat tanggal dan lokasi kegiatan yang telah disetujui.</p></div><Link className="button button-secondary" href="/konsep">Buka kalender</Link></div>
    </div></section>

    {gallery.length > 1 && <HorizontalGallery items={gallery} />}

    <section id="catatan-kegiatan" className="section container"><SectionHeading eyebrow="CATATAN KEGIATAN" title="Cerita dari lapangan." href="/blog" linkLabel="Semua cerita" />{articles.length ? <div className="content-grid">{articles.slice(0, 3).map((item, index) => <ContentCard item={item} key={item.id} index={index} />)}</div> : <EmptyState compact title="Belum ada catatan kegiatan." description="Artikel tampil di sini setelah ditulis dan dipublikasikan." />}</section>

    <Playground />

    {contact && <section id="kontak" className="container closing-section"><span className="closing-spark" aria-hidden="true">✳</span><div><span className="eyebrow">KONTAK KELOMPOK</span><h2>Ada yang ingin dibicarakan?</h2><a className="button button-gold" href={contact.href} {...(contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{contact.label}</a></div><Sprout className="closing-plant" size={200} strokeWidth={.8} aria-hidden="true" /></section>}
  </>;
}
