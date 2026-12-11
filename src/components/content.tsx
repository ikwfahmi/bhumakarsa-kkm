/* eslint-disable @next/next/no-img-element -- Private media must bypass shared image optimization caches. */
import { SiteLink as Link } from "./site-link";
import { CalendarDays, FileText, ImageIcon, Leaf, MapPin, Sprout, Users } from "lucide-react";
import { KIND_LABELS, type ContentKind, type Publication } from "@/lib/types";
import { displayDate, mediaUrl } from "@/lib/presentation";
const icons = { program: Sprout, activity: CalendarDays, article: FileText, gallery: ImageIcon, document: FileText, profile: Users };
const paths: Record<ContentKind, string> = { program: "/program", activity: "/kegiatan", article: "/blog", gallery: "/galeri", document: "/dokumen", profile: "/anggota" };
export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className="page-intro"><div className="container page-intro-inner"><div><span className="eyebrow"><span className="mini-dot" />{eyebrow}</span><h1>{title}</h1><p>{description}</p></div></div></section>;
}
export function EmptyState({ title, description = "Cerita dan informasi akan hadir di sini setelah dipublikasikan oleh tim.", compact = false }: { title: string; description?: string; compact?: boolean }) {
  return <div className={`empty-state ${compact ? "compact" : ""}`}><span className="empty-icon" aria-hidden="true"><Sprout size={29} strokeWidth={1.5} /></span><h3>{title}</h3><p>{description}</p></div>;
}
export function ContentCard({ item, index = 0 }: { item: Publication; index?: number }) {
  const Icon = icons[item.kind];
  const cover = item.payload.coverPath || item.payload.photos[0]?.path;
  return <article className={`content-card color-${index % 3}`}>
    <Link className="card-image" href={`${paths[item.kind]}/${item.id}`} tabIndex={-1} aria-hidden="true">
      {cover ? <img src={mediaUrl(cover)} alt="" width={900} height={600} loading="lazy" /> : <div className="card-art"><Icon size={55} strokeWidth={1.2} /><span aria-hidden="true">✳</span></div>}
      <span className="card-category">{KIND_LABELS[item.kind]}</span>
    </Link>
    <div className="card-copy">
      {item.kind === "article" || item.kind === "activity" ? <span className="card-date">{displayDate(item.payload.date || item.published_at)}</span> : null}
      <h3><Link href={`${paths[item.kind]}/${item.id}`}>{item.payload.title}</Link></h3>
      <p>{item.payload.summary}</p>
      <Link className="text-link" href={`${paths[item.kind]}/${item.id}`}>Baca cerita</Link>
    </div>
  </article>;
}
export function SectionHeading({ eyebrow, title, href, linkLabel }: { eyebrow: string; title: string; href?: string; linkLabel?: string }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>{href ? <Link href={href} className="text-link">{linkLabel || "Lihat semua"}</Link> : null}</div>;
}
export function StoryDetail({ item }: { item: Publication }) {
  const p = item.payload;
  return <article className="container story-detail">
    <Link className="text-link back-link" href={paths[item.kind]}>Kembali ke {KIND_LABELS[item.kind].toLowerCase()}</Link>
    <span className="eyebrow">{KIND_LABELS[item.kind]}</span>
    <h1>{p.title}</h1>
    {p.summary && <p className="story-summary">{p.summary}</p>}
    <div className="story-meta">
      {p.date && <span><CalendarDays size={17} />{displayDate(p.date)}{p.time ? ` · ${p.time} WIB` : ""}</span>}
      {p.location && <span><MapPin size={17} />{p.location}</span>}
      {p.position && <span><Users size={17} />{p.position}{p.department ? ` · ${p.department}` : ""}</span>}
    </div>
    {p.coverPath && <div className="media-frame story-cover-frame"><img className="story-cover" src={mediaUrl(p.coverPath)} alt={p.title} width={1200} height={800} /></div>}
    {p.body && <div className="story-body">{p.body.split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>}
    {p.photos.length > 0 && <div className="photo-grid">{p.photos.map((photo, i) => <figure key={`${photo.path}-${i}`}>
      <div className="media-frame photo-frame"><img src={mediaUrl(photo.path)} alt={photo.caption || `Dokumentasi ${p.title}, foto ${i + 1}`} width={1200} height={800} loading="lazy" /></div>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>)}</div>}
    {p.videoUrl && <a href={p.videoUrl} target="_blank" rel="noopener noreferrer" className="button button-secondary">Lihat video kegiatan</a>}
    {p.filePath && <a href={mediaUrl(p.filePath)} className="button" target="_blank" rel="noopener noreferrer"><FileText size={18} />Buka dokumen PDF</a>}
    <div className="story-end"><Leaf size={20} /><span>Bagian dari jejak pengabdian BHUMAKARSA.</span></div>
  </article>;
}
