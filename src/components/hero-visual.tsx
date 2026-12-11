"use client";

import type { PointerEvent } from "react";
import dynamic from "next/dynamic";
import { HeartHandshake, Leaf, MoveUpRight, Orbit } from "lucide-react";
import { useRef, useState } from "react";
import { Logo } from "./logo";

const HeroExplorer = dynamic(() => import("./interactive/hero-explorer").then(module => module.HeroExplorer), { ssr: false });

export function HeroVisual() {
  const [exploring, setExploring] = useState(false);
  const exploreTrigger = useRef<HTMLButtonElement>(null);

  function closeExplorer() {
    setExploring(false);
    window.requestAnimationFrame(() => exploreTrigger.current?.focus());
  }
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

  return <div className="hero-visual" onPointerMove={followPointer} onPointerLeave={resetPointer}>
    <div className="hero-note" aria-hidden="true"><span>CATATAN PENGABDIAN</span><div className="hero-logo-wrap"><span className="logo-orbit orbit-one" /><span className="logo-orbit orbit-two" /><Logo className="hero-logo" sizes="(max-width: 700px) 470px, (max-width: 960px) 457px, (max-width: 1180px) 521px, 584px" prominent /></div><div className="note-bottom"><span>BHUMAKARSA<strong>UIN MALANG</strong></span><MoveUpRight size={34} strokeWidth={1.4} /></div></div>
    <span className="hero-sticker sticker-top" aria-hidden="true"><Leaf size={18} />KEPEDULIAN PADA BUMI</span>
    <span className="hero-sticker sticker-bottom" aria-hidden="true">PENGABDIAN<br /><strong>UNTUK MASYARAKAT</strong><HeartHandshake size={29} /></span>
    <span className="spark spark-top" aria-hidden="true">✳</span>
    <span className="spark spark-bottom" aria-hidden="true">✦</span>
    <button ref={exploreTrigger} type="button" className="hero-explore-trigger" onClick={() => setExploring(true)}><Orbit size={16} aria-hidden="true" />Buka mode jelajah</button>
    {exploring && <HeroExplorer onClose={closeExplorer} />}
  </div>;
}
