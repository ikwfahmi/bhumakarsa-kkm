"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Compass, Leaf, MoveUpRight, X } from "lucide-react";
import { Logo } from "../logo";

const points = [
  { id: "bumi", label: "Bumi", title: "Mulai dari tempat berpijak.", text: "Kenali lingkungan dan cerita masyarakat sebelum menentukan langkah." },
  { id: "gerak", label: "Gerak", title: "Gagasan perlu dikerjakan.", text: "Kerja bersama memberi bentuk pada kepedulian yang ingin dirawat." },
  { id: "negeri", label: "Negeri", title: "Kebaikan punya arah.", text: "Setiap langkah kecil diarahkan untuk manfaat yang bisa dibagikan." },
];

export function HeroExplorer({ onClose }: { onClose: () => void }) {
  const pointsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  function movePoint(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const next = (index + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : points.length - 1)) % points.length;
    setActive(next);
    pointsRef.current[next]?.focus();
  }

  const point = points[active];
  return <section className="hero-explorer" aria-labelledby="hero-explorer-title">
    <div className="explorer-bar"><span><Compass size={15} aria-hidden="true" />MODE JELAJAH</span><button type="button" className="explorer-close" aria-label="Tutup mode jelajah" onClick={onClose}><X size={19} aria-hidden="true" /></button></div>
    <div className="explorer-stage">
      <div className="explorer-copy"><span className="eyebrow">TIGA ARAH PENGABDIAN</span><h2 id="hero-explorer-title">Pilih satu titik<br /><em>untuk mulai.</em></h2><p>{point.text}</p><strong>{point.title}</strong></div>
      <div className="explorer-orbit-field" role="group" aria-label="Pilih arah pengabdian">
        <span className="explorer-ring ring-a" aria-hidden="true" /><span className="explorer-ring ring-b" aria-hidden="true" />
        <div className="explorer-core"><Logo sizes="143px" /><span>BHUMA</span></div>
        {points.map((item, index) => <button key={item.id} ref={element => { pointsRef.current[index] = element; }} type="button" tabIndex={active === index ? 0 : -1} className={"explorer-point point-" + (index + 1) + (active === index ? " is-active" : "")} aria-pressed={active === index} onKeyDown={event => movePoint(event, index)} onClick={() => setActive(index)}><span aria-hidden="true">{index === 0 ? <Leaf size={17} /> : index === 1 ? <MoveUpRight size={17} /> : <Compass size={17} />}</span>{item.label}</button>)}
      </div>
    </div>
    <p className="explorer-hint">Pilih titik dengan sentuhan, klik, atau tombol panah. Tekan Esc untuk menutup.</p>
  </section>;
}
