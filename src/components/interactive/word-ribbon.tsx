"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

const words = ["BERAKAR PADA BUMI", "BERGERAK UNTUK NEGERI", "BHUMAKARSA", "TUMBUH BERSAMA"];

export function WordRibbon() {
  const [paused, setPaused] = useState(false);
  return <section className="word-ribbon" aria-label="Semangat BHUMAKARSA" data-paused={paused}>
    <p className="sr-only">{words.join(". ")}.</p>
    <div className="word-ribbon-window" aria-hidden="true"><div className="word-ribbon-track" style={{ animationPlayState: paused ? "paused" : "running" }}>
      {[0, 1].map(copy => <div className="word-ribbon-copy" key={copy}>{words.map(word => <span key={word}>{word}<span className="ribbon-separator">✳</span></span>)}</div>)}
    </div></div>
    <button className="ribbon-control" onClick={() => setPaused(!paused)} aria-label={paused ? "Lanjutkan teks berjalan" : "Jeda teks berjalan"} title={paused ? "Lanjutkan teks berjalan" : "Jeda teks berjalan"}>{paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}</button>
  </section>;
}
