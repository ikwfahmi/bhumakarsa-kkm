"use client";

import dynamic from "next/dynamic";
import { Component, useState, type ReactNode } from "react";
import { Play, Sprout } from "lucide-react";

const Runner = dynamic(() => import("./runner-canvas"), { loading: () => <div className="runner-loading" role="status">Menyiapkan kebun kecilmu…</div>, ssr: false });

class GameBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="runner-loading" role="alert"><p>Permainan belum berhasil dimuat.</p><button className="button" onClick={() => window.location.reload()}>Muat ulang halaman</button></div> : this.props.children; }
}

export function Playground() {
  const [loaded, setLoaded] = useState(false);
  return <section id="bhuma-run" className="playground-section" aria-labelledby="playground-title">
    <div className="container">
      <div className="playground-heading"><div><span className="eyebrow">REHAT SEJENAK</span><h2 id="playground-title">Langkah kecil.<br /><span className="serif-word">Petualangan baru.</span></h2></div><div><p>Temani si benih melewati jalan setapak. Lompati batu, kumpulkan benih, lalu coba pecahkan rekormu sendiri.</p><span className="playground-note">Mini game BHUMAKARSA · Tanpa login</span></div></div>
      <GameBoundary>{loaded ? <Runner /> : <div className="runner-preview">
        <div className="preview-hills" aria-hidden="true"><span /><span /><span /></div><div className="preview-seed" aria-hidden="true"><Sprout size={52} strokeWidth={1.5} /></div>
        <div className="runner-preview-copy"><span className="eyebrow">BHUMA RUN</span><h3>Si benih siap berpetualang.</h3><button className="button button-gold" onClick={() => setLoaded(true)}><Play size={17} aria-hidden="true" />Mulai bermain</button></div>
      </div>}</GameBoundary>
      <div className="playground-footer"><span>Satu lompatan, satu langkah lagi.</span><span>Rekor tersimpan di browser ini.</span></div>
    </div>
  </section>;
}
