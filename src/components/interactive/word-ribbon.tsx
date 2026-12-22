"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useVelocity } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useMotionPreference } from "../use-motion-preference";
import { useMotionSetting } from "../use-motion-setting";

const words = ["BERAKAR PADA BUMI", "BERGERAK UNTUK NEGERI", "BHUMAKARSA", "TUMBUH BERSAMA"];

export function WordRibbon() {
  const [paused, setPaused] = useState(false);
  const copy = useRef<HTMLDivElement>(null);
  const copyWidth = useRef(0);
  const scrollSpeed = useRef(0);
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 100, damping: 30, mass: 0.35 });
  const reduced = useMotionPreference();
  const { setting } = useMotionSetting();
  const motionOn = !reduced && setting === "on";

  useEffect(() => {
    const element = copy.current;
    if (!element) return;
    const measure = () => { copyWidth.current = element.offsetWidth; };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => velocity.on("change", value => { scrollSpeed.current = value; }), [velocity]);

  useAnimationFrame((_, delta) => {
    if (paused || !motionOn || copyWidth.current <= 0) return;
    const reactive = Math.max(-220, Math.min(220, scrollSpeed.current * 0.085));
    const speed = -34 - reactive;
    let next = x.get() + speed * Math.min(delta, 48) / 1000;
    if (next < -copyWidth.current) next += copyWidth.current;
    if (next > 0) next -= copyWidth.current;
    x.set(next);
  });

  return <section className="word-ribbon" aria-label="Semangat BHUMAKARSA" data-paused={paused}>
    <p className="sr-only">{words.join(". ")}.</p>
    <div className="word-ribbon-window" aria-hidden="true"><motion.div className="word-ribbon-track" style={{ x }} data-reactive={motionOn}>
      <div className="word-ribbon-copy" ref={copy}>{words.map(word => <span key={word}>{word}<span className="ribbon-separator">✳</span></span>)}</div>
      <div className="word-ribbon-copy">{words.map(word => <span key={word}>{word}<span className="ribbon-separator">✳</span></span>)}</div>
    </motion.div></div>
    <button className="ribbon-control" onClick={() => setPaused(!paused)} aria-pressed={paused} aria-label={paused ? "Lanjutkan teks berjalan" : "Jeda teks berjalan"} title={paused ? "Lanjutkan teks berjalan" : "Jeda teks berjalan"}>{paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}</button>
  </section>;
}
