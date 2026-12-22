"use client";

import { useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Publication } from "@/lib/types";
import { motionSpring } from "@/lib/animations";
import { ContentSurface } from "./content-surface";

export function SwipeCardDeck({ items, onOpen }: { items: Publication[]; onOpen: (item: Publication) => void }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const current = items[index];

  function move(step: number) {
    setDirection(step);
    setIndex(value => (value + step + items.length) % items.length);
  }

  function onKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
  }

  return <div className="swipe-deck" tabIndex={0} role="region" aria-label="Kartu konten, gunakan tombol panah untuk berpindah" onKeyDown={onKeys}>
    <div className="swipe-deck-stage">
      <span className="deck-back deck-back-two" aria-hidden="true" />
      <span className="deck-back deck-back-one" aria-hidden="true" />
      <AnimatePresence initial={false} custom={direction} mode="wait">
        <motion.div key={current.id} className="swipe-deck-card" custom={direction} initial={{ opacity: 0, x: direction * 70, rotate: direction * 4 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: direction * -70, rotate: direction * -4 }} transition={motionSpring} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.2} onDragEnd={(_, info) => { if (info.offset.x < -55 || info.velocity.x < -500) move(1); else if (info.offset.x > 55 || info.velocity.x > 500) move(-1); }}>
          <ContentSurface item={current} index={index} onOpen={onOpen} />
        </motion.div>
      </AnimatePresence>
    </div>
    <div className="swipe-deck-controls"><button type="button" aria-label="Kartu sebelumnya" onClick={() => move(-1)}><ArrowLeft size={18} aria-hidden="true" /></button><span aria-live="polite">{String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span><button type="button" aria-label="Kartu berikutnya" onClick={() => move(1)}><ArrowRight size={18} aria-hidden="true" /></button></div>
    <p className="swipe-deck-hint">Geser kartu, gunakan tombol panah, atau pilih navigasi.</p>
  </div>;
}
