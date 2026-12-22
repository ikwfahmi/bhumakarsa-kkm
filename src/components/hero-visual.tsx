"use client";

import dynamic from "next/dynamic";
import { HeartHandshake, Leaf, MoveUpRight, Orbit } from "lucide-react";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Logo } from "./logo";
import { useMotionPreference } from "./use-motion-preference";
import { useMotionSetting } from "./use-motion-setting";

const HeroExplorer = dynamic(() => import("./interactive/hero-explorer").then(module => module.HeroExplorer), { ssr: false });

export function HeroVisual() {
  const visual = useRef<HTMLDivElement>(null);
  const [exploring, setExploring] = useState(false);
  const exploreTrigger = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({ target: visual, offset: ["start end", "end start"] });
  const parallax = useTransform(scrollYProgress, [0, 1], [20, -20]);
  const reduced = useMotionPreference();
  const { setting } = useMotionSetting();
  const motionOn = !reduced && setting === "on";

  function closeExplorer() {
    setExploring(false);
    window.requestAnimationFrame(() => exploreTrigger.current?.focus());
  }

  return <motion.div ref={visual} className="hero-visual" style={{ y: motionOn ? parallax : 0 }}>
    <div className="hero-note" aria-hidden="true"><span>CATATAN PENGABDIAN</span><div className="hero-logo-wrap"><span className="logo-orbit orbit-one" /><span className="logo-orbit orbit-two" /><Logo className="hero-logo" sizes="(max-width: 700px) 470px, (max-width: 960px) 457px, (max-width: 1180px) 521px, 584px" prominent /></div><div className="note-bottom"><span>BHUMAKARSA<strong>UIN MALANG</strong></span><MoveUpRight size={34} strokeWidth={1.4} /></div></div>
    <span className="hero-sticker sticker-top" aria-hidden="true"><Leaf size={18} />KEPEDULIAN PADA BUMI</span>
    <span className="hero-sticker sticker-bottom" aria-hidden="true">PENGABDIAN<br /><strong>UNTUK MASYARAKAT</strong><HeartHandshake size={29} /></span>
    <span className="spark spark-top" aria-hidden="true">✳</span>
    <span className="spark spark-bottom" aria-hidden="true">✦</span>
    <button ref={exploreTrigger} type="button" className="hero-explore-trigger" onClick={() => setExploring(true)}><Orbit size={16} aria-hidden="true" />Buka mode jelajah</button>
    {exploring && <HeroExplorer onClose={closeExplorer} />}
  </motion.div>;
}
