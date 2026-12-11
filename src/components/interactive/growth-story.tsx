"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { GardenLandscape } from "./garden-landscape";
import { useMotionPreference } from "../use-motion-preference";

const chapters = [
  { word: "Berakar", subtitle: "Dengar dulu. Kenali lebih dekat.", text: "Setiap tempat punya cerita. Kepedulian dimulai dengan mendengar, mengenal masyarakat, dan memahami lingkungan tempat kita berpijak.", note: "Dari kepedulian, akar mulai tumbuh." },
  { word: "Bergerak", subtitle: "Kerja baik butuh langkah bersama.", text: "Gagasan tumbuh lewat pertemuan. Bersama masyarakat, kita mencari cara untuk menjawab kebutuhan setempat melalui pengabdian.", note: "Langkah kecil, dikerjakan bersama." },
  { word: "Bertumbuh", subtitle: "Rawat proses. Bagikan ceritanya.", text: "Pengabdian juga menjadi ruang belajar. Pengalaman dicatat, pengetahuan dibagikan, dan setiap proses menjadi bekal untuk langkah berikutnya.", note: "Yang dirawat hari ini, berarti esok hari." },
];

export function GrowthStory() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useMotionPreference();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start center", "end center"] });
  const rotation = useTransform(scrollYProgress, [0, 1], [-6, 6]);
  useMotionValueEvent(scrollYProgress, "change", value => {
    if (!reduced && window.matchMedia("(min-width: 961px)").matches) setActive(Math.min(2, Math.floor(value * 3)));
  });

  return <section ref={section} className="growth-story container" aria-labelledby="growth-story-title">
    <div className="growth-story-intro"><span className="eyebrow">CARA KAMI MEMAKNAI PENGABDIAN</span><h2 id="growth-story-title">Bukan sekadar datang.<br /><span className="serif-word">Ikut tumbuh.</span></h2><p>Kenali semangat di balik nama BHUMAKARSA.</p></div>
    <div className="growth-story-layout">
      <div className="growth-story-chapters">{chapters.map((chapter, index) => <div className={`growth-chapter${active === index ? " is-active" : ""}`} key={chapter.word}>
        <button type="button" aria-pressed={active === index} onClick={() => setActive(index)}><span className="chapter-number">0{index + 1}</span><span>{chapter.word}<span className="chapter-plus" aria-hidden="true">{active === index ? "−" : "+"}</span></span></button>
        <div className="chapter-copy"><h3>{chapter.subtitle}</h3><p>{chapter.text}</p></div>
      </div>)}</div>
      <div className="growth-story-sticky"><motion.div className="growth-story-stage" data-chapter={active} style={reduced ? undefined : { rotate: rotation }}>
        <div className="story-stage-caption"><span>CATATAN TUMBUH</span><span>0{active + 1} / 03</span></div>
        <GardenLandscape grown={active > 0} />
        <div className="story-stage-note"><span className="story-note-word">{chapters[active].word}.</span><p>{chapters[active].note}</p></div>
      </motion.div><p className="story-stage-hint">Scroll pelan, atau pilih salah satu kata.</p></div>
    </div>
  </section>;
}
