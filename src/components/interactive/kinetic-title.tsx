"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent } from "react";
import { useMotionPreference } from "../use-motion-preference";

export function KineticTitle() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const driftX = useSpring(x, { stiffness: 130, damping: 24 });
  const driftY = useSpring(y, { stiffness: 130, damping: 24 });
  const reduced = useMotionPreference();
  function follow(event: PointerEvent<HTMLHeadingElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - box.left) / box.width - .5) * 14);
    y.set(((event.clientY - box.top) / box.height - .5) * 9);
  }
  return <h1 className="kinetic-title" aria-label="Berakar pada bumi, bergerak untuk negeri." onPointerMove={follow} onPointerLeave={() => { x.set(0); y.set(0); }}>
    <span className="kinetic-line" aria-hidden="true"><span>Berakar pada </span><motion.span className="kinetic-earth" style={reduced ? undefined : { x: driftX, y: driftY }}><span className="serif-word">bumi,</span><span className="title-seed">↗</span></motion.span></span>
    <span className="kinetic-line" aria-hidden="true"><span>bergerak untuk </span><motion.span className="kinetic-country" style={reduced ? undefined : { x: driftY }}><span className="hero-negeri">negeri<svg viewBox="0 0 250 16"><path d="M4 11 Q115 0 245 8 M20 15 Q125 7 227 13" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></span><span className="hero-period">.</span></motion.span></span>
  </h1>;
}
