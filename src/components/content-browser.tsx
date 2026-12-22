/* eslint-disable @next/next/no-img-element -- Private media must bypass shared image optimization caches. */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Grid2X2, Layers3, Search, X } from "lucide-react";
import { SiteLink } from "./site-link";
import type { ContentKind, Publication } from "@/lib/types";
import { KIND_LABELS } from "@/lib/types";
import { displayDate, mediaUrl } from "@/lib/presentation";
import { EmptyState } from "./content";
import { ContentSurface } from "./interactive/content-surface";
import { SwipeCardDeck } from "./interactive/swipe-card-deck";

const emptyTitles: Record<ContentKind, string> = { program: "Belum ada program yang dipublikasikan.", activity: "Belum ada kegiatan yang dipublikasikan.", article: "Belum ada artikel yang dipublikasikan.", gallery: "Belum ada foto yang dipublikasikan.", document: "Belum ada dokumen yang dipublikasikan.", profile: "Belum ada profil anggota yang dipublikasikan." };
const paths: Record<ContentKind, string> = { program: "/program", activity: "/kegiatan", article: "/blog", gallery: "/galeri", document: "/dokumen", profile: "/anggota" };

export function ContentBrowser({ items, kind }: { items: Publication[]; kind: ContentKind }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "deck">("grid");
  const [selected, setSelected] = useState<Publication | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const filtered = items.filter(item => (item.payload.title + " " + item.payload.summary + " " + item.payload.body).toLocaleLowerCase("id").includes(search.toLocaleLowerCase("id")));
  const pages = Math.ceil(filtered.length / 9);
  const pageItems = filtered.slice((page - 1) * 9, page * 9);
  const selectedCover = selected?.payload.coverPath || selected?.payload.photos[0]?.path;

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => closeButton.current?.focus());
    function handleModalKeys(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelected(null);
      } else if (event.key === "Tab") {
        const modal = document.querySelector<HTMLElement>(".content-modal");
        const focusable = modal?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (modal && !modal.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
        else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    window.addEventListener("keydown", handleModalKeys);
    return () => {
      window.removeEventListener("keydown", handleModalKeys);
      document.body.style.overflow = previousOverflow;
      window.requestAnimationFrame(() => returnFocus.current?.focus());
    };
  }, [selected]);

  function openDetail(item: Publication) {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelected(item);
  }

  return <LayoutGroup id={"publications-" + kind}>
    <>
      {items.length > 0 && <div className="browser-toolbar">
        <label className="search-field"><Search size={20} aria-hidden="true" /><span className="sr-only">Cari {kind === "article" ? "artikel" : "konten"}</span><input type="search" placeholder={kind === "article" ? "Cari cerita atau artikel" : "Cari berdasarkan judul atau isi"} value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} /></label>
        <span className="result-count" aria-live="polite">{filtered.length} {kind === "article" ? "artikel" : kind === "program" ? "program" : "konten"}</span>
        {filtered.length > 1 && <div className="content-view-switch" role="group" aria-label="Tampilan konten">
          <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}><Grid2X2 size={16} aria-hidden="true" />Grid{view === "grid" && <motion.span layoutId="content-view-indicator" />}</button>
          <button type="button" aria-pressed={view === "deck"} onClick={() => setView("deck")}><Layers3 size={16} aria-hidden="true" />Kartu{view === "deck" && <motion.span layoutId="content-view-indicator" />}</button>
        </div>}
      </div>}
      {!items.length ? <EmptyState title={emptyTitles[kind]} description="Konten akan muncul di sini setelah disiapkan dan disetujui pemilik kelompok." /> : !filtered.length ? <EmptyState title="Tidak ada hasil untuk kata kunci ini." description="Ubah kata kunci untuk mencari judul, ringkasan, atau isi." /> : view === "deck" ? !selected && <SwipeCardDeck key={pageItems.map(item => item.id).join("|")} items={pageItems} onOpen={openDetail} /> : <motion.div layout className="content-grid">{pageItems.filter(item => item.id !== selected?.id).map((item, index) => <ContentSurface key={item.id} item={item} index={index} onOpen={openDetail} />)}</motion.div>}
      {view === "grid" && pages > 1 && <nav aria-label="Halaman hasil" className="pagination"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Sebelumnya</button><span aria-live="polite">{page} / {pages}</span><button disabled={page === pages} onClick={() => setPage(page + 1)}>Berikutnya</button></nav>}
      <AnimatePresence>
        {selected && <motion.div className="content-modal-backdrop" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="content-modal-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}>
          <motion.article className="content-modal" layoutId={"publication-" + selected.id}>
            <div className="content-modal-bar"><span>{KIND_LABELS[selected.kind]}</span><button ref={closeButton} type="button" aria-label="Tutup detail" onClick={() => setSelected(null)}><X size={20} aria-hidden="true" /></button></div>
            {selectedCover && <div className="content-modal-image"><img src={mediaUrl(selectedCover)} alt="" width={1200} height={800} /></div>}
            <div className="content-modal-copy">
              <span className="content-modal-date">{displayDate(selected.payload.date || selected.published_at)}</span>
              <h2 id="content-modal-title">{selected.payload.title}</h2>
              {selected.payload.summary && <p className="content-modal-summary">{selected.payload.summary}</p>}
              {selected.payload.location && <p className="content-modal-meta">{selected.payload.location}</p>}
              {selected.payload.body && <div className="content-modal-body">{selected.payload.body.split(/\n\s*\n/).slice(0, 3).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>}
              <SiteLink className="button button-secondary" href={paths[selected.kind] + "/" + selected.id}>Lihat halaman lengkap<span aria-hidden="true">↗</span></SiteLink>
            </div>
          </motion.article>
        </motion.div>}
      </AnimatePresence>
    </>
  </LayoutGroup>;
}
