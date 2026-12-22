"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { Publication } from "@/lib/types";
import { ContentCard, SectionHeading } from "../content";
import { useMotionPreference } from "../use-motion-preference";
import { useMotionSetting } from "../use-motion-setting";

export function HorizontalGallery({ items }: { items: Publication[] }) {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const [desktop, setDesktop] = useState(false);
  const reduced = useMotionPreference();
  const { setting } = useMotionSetting();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, value => -travel * value);
  const motionOn = !reduced && setting === "on" && desktop;

  useEffect(() => {
    const query = window.matchMedia("(min-width: 701px)");
    const updateViewport = () => setDesktop(query.matches);
    updateViewport();
    query.addEventListener("change", updateViewport);
    const measure = () => {
      const viewWidth = viewport.current?.clientWidth ?? 0;
      const contentWidth = track.current?.scrollWidth ?? 0;
      setTravel(Math.max(0, contentWidth - viewWidth));
    };
    const observer = new ResizeObserver(measure);
    if (viewport.current) observer.observe(viewport.current);
    if (track.current) observer.observe(track.current);
    measure();
    return () => {
      query.removeEventListener("change", updateViewport);
      observer.disconnect();
    };
  }, [items.length]);

  return <section ref={section} className="horizontal-gallery-section" aria-label="Galeri dokumentasi">
    <div className="horizontal-gallery-sticky container">
      <SectionHeading eyebrow="JEJAK DALAM GAMBAR" title="Momen yang dirawat bersama." href="/galeri" linkLabel="Buka galeri" />
      <div ref={viewport} className="horizontal-gallery-window" aria-label="Galeri foto, geser horizontal pada layar sentuh">
        <motion.div ref={track} className="horizontal-gallery-track" style={{ x: motionOn ? x : 0 }}>
          {items.map((item, index) => <div key={item.id} className="horizontal-gallery-card"><ContentCard item={item} index={index} /></div>)}
        </motion.div>
      </div>
      <p className="horizontal-gallery-hint"><ArrowRight size={16} aria-hidden="true" />Scroll halaman untuk menjelajah, atau geser galeri di layar sentuh.</p>
    </div>
  </section>;
}
