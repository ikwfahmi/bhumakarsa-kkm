"use client";

import { motion } from "motion/react";
import { motionEase } from "@/lib/animations";
import { useMotionPreference } from "@/components/use-motion-preference";
import { useMotionSetting } from "@/components/use-motion-setting";

export default function AppTemplate({ children }: { children: React.ReactNode }) {
  const reduced = useMotionPreference();
  const { setting } = useMotionSetting();
  const still = reduced || setting === "off";
  return <motion.div
    className="app-route-transition"
    initial={still ? false : { opacity: 0, y: 12, clipPath: "inset(0 0 2% 0)" }}
    animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0 0)" }}
    transition={{ duration: 0.52, ease: motionEase }}
  >{children}</motion.div>;
}
