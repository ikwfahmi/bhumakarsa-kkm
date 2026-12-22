"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { motionSpring } from "@/lib/animations";
import { GardenLandscape } from "./garden-landscape";
import { useMotionPreference } from "../use-motion-preference";
import { useMotionSetting } from "../use-motion-setting";

const chapters = [
  { word: "Berakar", subtitle: "Dengar dulu. Kenali lebih dekat.", text: "Setiap tempat punya cerita. Kepedulian dimulai dengan mendengar, mengenal masyarakat, dan memahami lingkungan tempat kita berpijak.", note: "Dari kepedulian, akar mulai tumbuh." },
  { word: "Bergerak", subtitle: "Kerja baik butuh langkah bersama.", text: "Gagasan tumbuh lewat pertemuan. Bersama masyarakat, kita mencari cara untuk menjawab kebutuhan setempat melalui pengabdian.", note: "Langkah kecil, dikerjakan bersama." },
  { word: "Bertumbuh", subtitle: "Rawat proses. Bagikan ceritanya.", text: "Pengabdian juga menjadi ruang belajar. Pengalaman dicatat, pengetahuan dibagikan, dan setiap proses menjadi bekal untuk langkah berikutnya.", note: "Yang dirawat hari ini, berarti esok hari." },
];

export function GrowthStory() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [desktop, setDesktop] = useState(false);
  const reduced = useMotionPreference();
  const { setting } = useMotionSetting();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start 50%", "end 50%"] });
  const rotation = useTransform(scrollYProgress, [0, 1], [-6, 6]);
  const motionOn = !reduced && setting === "on";

  useEffect(() => {
    const query = window.matchMedia("(min-width: 961px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", progress => {
    if (desktop && motionOn) setActive(Math.min(2, Math.floor(progress * 3)));
  });

  return <section ref={section} id="cerita-pengabdian" className="growth-story container" aria-labelledby="growth-story-title">
    <div className="growth-story-intro"><span className="eyebrow">CARA KAMI MEMAKNAI PENGABDIAN</span><h2 id="growth-story-title">Bukan sekadar datang.<br /><span className="serif-word">Ikut tumbuh.</span></h2><p>Kenali semangat di balik nama BHUMAKARSA.</p></div>
    <div className="growth-story-layout">
      <div className="growth-story-chapters">
        <div className="growth-story-timeline" aria-hidden="true"><svg viewBox="0 0 24 700" preserveAspectRatio="none"><motion.path d="M12 8 C12 105 12 130 12 230 S12 350 12 465 S12 580 12 692" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ pathLength: motionOn ? scrollYProgress : 1 }} /></svg></div>
        {chapters.map((chapter, index) => <div className={"growth-chapter" + (active === index ? " is-active" : "")} key={chapter.word}>
          <motion.span className="growth-timeline-dot" aria-hidden="true" animate={{ scale: active === index ? 1.22 : 0.86, backgroundColor: active === index ? "var(--gold)" : "var(--cream)" }} transition={motionSpring} />
          <button type="button" aria-pressed={active === index} onClick={() => setActive(index)}><span className="chapter-number">0{index + 1}</span><span>{chapter.word}<span className="chapter-plus" aria-hidden="true">{active === index ? "−" : "+"}</span></span></button>
          <div className="chapter-copy"><h3>{chapter.subtitle}</h3><p>{chapter.text}</p></div>
        </div>)}
      </div>
      <div className="growth-story-sticky"><motion.div className="growth-story-stage" data-chapter={active} style={{ rotate: desktop && motionOn ? rotation : 0 }}>
        <div className="story-stage-caption"><span>CATATAN TUMBUH</span><span>0{active + 1} / 03</span></div>
        <GardenLandscape grown={active > 0} />
        <div className="story-stage-note"><span className="story-note-word">{chapters[active].word}.</span><p>{chapters[active].note}</p></div>
      </motion.div><p className="story-stage-hint">Scroll pelan, atau pilih salah satu kata.</p></div>
    </div>
  </section>;
}
