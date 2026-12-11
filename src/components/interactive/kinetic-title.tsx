"use client";

import type { PointerEvent } from "react";

export function KineticTitle() {
  function follow(event: PointerEvent<HTMLHeadingElement>) {
    const title = event.currentTarget;
    if (event.pointerType !== "mouse" || !title.closest('[data-motion="on"]')) return;
    const box = title.getBoundingClientRect();
    title.style.setProperty("--title-x", `${((event.clientX - box.left) / box.width - .5) * 14}px`);
    title.style.setProperty("--title-y", `${((event.clientY - box.top) / box.height - .5) * 9}px`);
  }
  function reset(event: PointerEvent<HTMLHeadingElement>) {
    event.currentTarget.style.removeProperty("--title-x");
    event.currentTarget.style.removeProperty("--title-y");
  }
  return <h1 className="kinetic-title" aria-label="Berakar pada bumi, bergerak untuk negeri." onPointerMove={follow} onPointerLeave={reset}>
    <span className="kinetic-line" aria-hidden="true"><span>Berakar pada </span><span className="kinetic-earth"><span className="serif-word">bumi,</span><span className="title-seed">↗</span></span></span>
    <span className="kinetic-line" aria-hidden="true"><span>bergerak untuk </span><span className="kinetic-country"><span className="hero-negeri">negeri<svg viewBox="0 0 250 16"><path d="M4 11 Q115 0 245 8 M20 15 Q125 7 227 13" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></span><span className="hero-period">.</span></span></span>
  </h1>;
}
