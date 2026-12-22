"use client";

import { motion } from "motion/react";
import { Eye } from "lucide-react";
import type { Publication } from "@/lib/types";
import { ContentCard } from "../content";

export function ContentSurface({ item, index, onOpen }: { item: Publication; index: number; onOpen: (item: Publication) => void }) {
  return <motion.div className="content-surface" layout layoutId={"publication-" + item.id}>
    <ContentCard item={item} index={index} />
    <button type="button" className="content-quick-view" aria-label={"Lihat ringkasan " + item.payload.title} onClick={() => onOpen(item)}><Eye size={16} aria-hidden="true" /><span>Pratinjau</span></button>
  </motion.div>;
}
