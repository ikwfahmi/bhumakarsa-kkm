"use client";

import type { PointerEvent } from "react";
import { HeartHandshake, Leaf, MoveUpRight } from "lucide-react";
import { Logo } from "./logo";

export function HeroVisual() {
  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const visual = event.currentTarget;
    if (event.pointerType !== "mouse" || !visual.closest('[data-motion="on"]') || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const bounds = visual.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    visual.style.setProperty("--tilt-x", `${-y * 12}deg`);
    visual.style.setProperty("--tilt-y", `${x * 12}deg`);
    visual.style.setProperty("--drift-x", `${x * 14}px`);
    visual.style.setProperty("--drift-y", `${y * 14}px`);
  }
  function resetPointer(event: PointerEvent<HTMLDivElement>) {
    for (const property of ["--tilt-x", "--tilt-y", "--drift-x", "--drift-y"]) event.currentTarget.style.removeProperty(property);
  }

  return <div className="hero-visual" aria-hidden="true" onPointerMove={followPointer} onPointerLeave={resetPointer}>
    <div className="hero-note"><span>CATATAN PENGABDIAN</span><div className="hero-logo-wrap"><span className="logo-orbit orbit-one" /><span className="logo-orbit orbit-two" /><Logo className="hero-logo" /></div><div className="note-bottom"><span>BHUMAKARSA<strong>UIN MALANG</strong></span><MoveUpRight size={34} strokeWidth={1.4} /></div></div>
    <span className="hero-sticker sticker-top"><Leaf size={18} />KEPEDULIAN PADA BUMI</span>
    <span className="hero-sticker sticker-bottom">PENGABDIAN<br /><strong>UNTUK MASYARAKAT</strong><HeartHandshake size={29} /></span>
    <span className="spark spark-top">✳</span>
    <span className="spark spark-bottom">✦</span>
  </div>;
}
