"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import type { ContentKind, Publication } from "@/lib/types";
import { ContentCard, EmptyState } from "./content";
const emptyTitles: Record<ContentKind, string> = { program: "Belum ada program yang dipublikasikan.", activity: "Belum ada kegiatan yang dipublikasikan.", article: "Belum ada artikel yang dipublikasikan.", gallery: "Belum ada foto yang dipublikasikan.", document: "Belum ada dokumen yang dipublikasikan.", profile: "Belum ada profil anggota yang dipublikasikan." };
export function ContentBrowser({ items, kind }: { items: Publication[]; kind: ContentKind }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const filtered = items.filter(item => `${item.payload.title} ${item.payload.summary} ${item.payload.body}`.toLocaleLowerCase("id").includes(search.toLocaleLowerCase("id")));
  const pages = Math.ceil(filtered.length / 9);
  return <>{items.length > 0 && <div className="browser-toolbar"><label className="search-field"><Search size={20} aria-hidden="true" /><span className="sr-only">Cari {kind === "article" ? "artikel" : "konten"}</span><input type="search" placeholder={kind === "article" ? "Cari cerita atau artikel" : "Cari berdasarkan judul atau isi"} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></label><span className="result-count" aria-live="polite">{filtered.length} {kind === "article" ? "artikel" : kind === "program" ? "program" : "konten"}</span></div>}{!items.length ? <EmptyState title={emptyTitles[kind]} description="Konten akan muncul di sini setelah disiapkan dan disetujui pemilik kelompok." /> : !filtered.length ? <EmptyState title="Tidak ada hasil untuk kata kunci ini." description="Ubah kata kunci untuk mencari judul, ringkasan, atau isi." /> : <div className="content-grid">{filtered.slice((page - 1) * 9, page * 9).map((item, i) => <ContentCard key={item.id} item={item} index={i} />)}</div>}{pages > 1 && <nav aria-label="Halaman hasil" className="pagination"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Sebelumnya</button><span aria-live="polite">{page} / {pages}</span><button disabled={page === pages} onClick={() => setPage(page + 1)}>Berikutnya</button></nav>}</>;
}
