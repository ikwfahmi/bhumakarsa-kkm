"use client";

import { MotionConfig, motion } from "motion/react";
import { useEffect, useState } from "react";
import { motionEase } from "@/lib/animations";

let preloaderSeenInMemory = false;

function wasPreloaderSeen() {
  if (preloaderSeenInMemory) return true;
  try {
    if (window.sessionStorage.getItem("bhumakarsa-preloader-seen") === "1") {
      preloaderSeenInMemory = true;
      return true;
    }
    window.sessionStorage.setItem("bhumakarsa-preloader-seen", "1");
  } catch {
    preloaderSeenInMemory = true;
  }
  return false;
}

function SessionPreloader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (wasPreloaderSeen()) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.setTimeout(() => setVisible(true), 0);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => setVisible(false), reduced ? 220 : 980);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  if (!visible) return null;
  return <motion.div
    className="session-preloader"
    aria-hidden="true"
    initial={{ opacity: 1, clipPath: "inset(0 0 0 0)" }}
    animate={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
    transition={{ duration: 0.62, delay: 0.12, ease: motionEase }}
  >
    <span className="preloader-mark">BHUMA<span>✳</span></span>
    <span className="preloader-caption">Berakar pada bumi, bergerak untuk negeri.</span>
    <span className="preloader-meter"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.56, ease: motionEase }} /></span>
  </motion.div>;
}

export function GlobalMotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ ease: motionEase }}>
    {children}
    <SessionPreloader />
  </MotionConfig>;
}
