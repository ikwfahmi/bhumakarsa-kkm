"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";
import { useMotionPreference } from "./use-motion-preference";
import { useMotionSetting } from "./use-motion-setting";

type ScrollContextValue = (target: number, duration?: number) => void;
const ScrollContext = createContext<ScrollContextValue | null>(null);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduced = useMotionPreference();
  const { setting } = useMotionSetting();
  const lenis = useRef<Lenis | null>(null);
  const refresh = useRef<(() => void) | null>(null);
  const motionEnabled = !reduced && setting === "on";

  useEffect(() => {
    if (!motionEnabled) return;
    let disposed = false;
    let frame = 0;
    let stopScrollListener: (() => void) | null = null;

    async function start() {
      const [{ default: LenisConstructor }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const instance = new LenisConstructor({ anchors: true, autoRaf: false });
      lenis.current = instance;
      const update = () => ScrollTrigger.update();
      instance.on("scroll", update);
      stopScrollListener = () => instance.off("scroll", update);
      refresh.current = () => ScrollTrigger.refresh();
      function tick(time: number) {
        instance.raf(time);
        frame = window.requestAnimationFrame(tick);
      }
      frame = window.requestAnimationFrame(tick);
      ScrollTrigger.refresh();
    }

    void start();
    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      stopScrollListener?.();
      lenis.current?.destroy();
      lenis.current = null;
      refresh.current = null;
    };
  }, [motionEnabled]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => refresh.current?.());
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  const scrollTo = useCallback<ScrollContextValue>((target, duration = 0.7) => {
    if (lenis.current) {
      lenis.current.scrollTo(target, { duration });
      return;
    }
    window.scrollTo({ top: target, behavior: "instant" });
  }, []);

  return <ScrollContext.Provider value={scrollTo}>{children}</ScrollContext.Provider>;
}

export function useSmoothScroll() {
  const scrollTo = useContext(ScrollContext);
  if (!scrollTo) throw new Error("useSmoothScroll must be used inside SmoothScrollProvider");
  return scrollTo;
}
