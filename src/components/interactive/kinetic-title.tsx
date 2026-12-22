"use client";

export function KineticTitle() {
  return <h1 className="kinetic-title" aria-label="Berakar pada bumi, bergerak untuk negeri.">
    <span className="kinetic-line"><span>Berakar pada </span><span className="kinetic-earth"><span className="serif-word">bumi,</span><span className="title-seed">↗</span></span></span>
    <span className="kinetic-line"><span>bergerak untuk </span><span className="kinetic-country"><span className="hero-negeri">negeri<svg viewBox="0 0 250 16"><path d="M4 11 Q115 0 245 8 M20 15 Q125 7 227 13" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></span><span className="hero-period">.</span></span></span>
  </h1>;
}
