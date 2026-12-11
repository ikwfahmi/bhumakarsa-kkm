"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Compass, Leaf, MoveUpRight, X } from "lucide-react";
import { Logo } from "../logo";

const points = [
  { id: "bumi", label: "Bumi", title: "Mulai dari tempat berpijak.", text: "Kenali lingkungan dan cerita masyarakat sebelum menentukan langkah." },
  { id: "gerak", label: "Gerak", title: "Gagasan perlu dikerjakan.", text: "Kerja bersama memberi bentuk pada kepedulian yang ingin dirawat." },
  { id: "negeri", label: "Negeri", title: "Kebaikan punya arah.", text: "Setiap langkah kecil diarahkan untuk manfaat yang bisa dibagikan." },
];

export function HeroExplorer({ onClose }: { onClose: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || !event.currentTarget.closest('[data-motion="on"]')) return;
    const element = stage.current;
    if (!element) return;
    const bounds = element.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    element.style.setProperty("--explore-x", `${x * 24}px`);
    element.style.setProperty("--explore-y", `${y * 18}px`);
  }

  function resetPointer() {
    stage.current?.style.removeProperty("--explore-x");
    stage.current?.style.removeProperty("--explore-y");
  }

  const point = points[active];
  return <section className="hero-explorer" aria-labelledby="hero-explorer-title">
    <div className="explorer-bar"><span><Compass size={15} aria-hidden="true" />MODE JELAJAH</span><button type="button" className="explorer-close" aria-label="Tutup mode jelajah" onClick={onClose}><X size={19} aria-hidden="true" /></button></div>
    <div ref={stage} className="explorer-stage" onPointerMove={movePointer} onPointerLeave={resetPointer}>
      <div className="explorer-copy"><span className="eyebrow">TIGA ARAH PENGABDIAN</span><h2 id="hero-explorer-title">Pilih satu titik<br /><em>untuk mulai.</em></h2><p>{point.text}</p><strong>{point.title}</strong></div>
      <div className="explorer-orbit-field" aria-label="Pilih arah pengabdian">
        <span className="explorer-ring ring-a" aria-hidden="true" /><span className="explorer-ring ring-b" aria-hidden="true" />
        <div className="explorer-core"><Logo sizes="143px" /><span>BHUMA</span></div>
        {points.map((item, index) => <button key={item.id} type="button" className={`explorer-point point-${index + 1}${active === index ? " is-active" : ""}`} aria-pressed={active === index} onClick={() => setActive(index)}><span aria-hidden="true">{index === 0 ? <Leaf size={17} /> : index === 1 ? <MoveUpRight size={17} /> : <Compass size={17} />}</span>{item.label}</button>)}
      </div>
    </div>
    <p className="explorer-hint">Gerakkan kursor untuk mengubah bidang. Tekan Esc untuk menutup.</p>
  </section>;
}
