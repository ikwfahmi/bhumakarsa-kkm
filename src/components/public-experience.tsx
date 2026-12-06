"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import "./public-experience.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeToMotion(listener: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
function prefersReducedMotion() { return window.matchMedia(motionQuery).matches; }
function serverMotionPreference() { return true; }

export function PublicExperience({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const reduced = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, serverMotionPreference);
  const motion = !reduced;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    element.dataset.ready = "true";
    let frame = 0;
    function updateProgress() {
      frame = 0;
      const available = document.documentElement.scrollHeight - window.innerHeight;
      const progress = available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0;
      element!.style.setProperty("--reading-progress", String(progress));
      setScrolled(window.scrollY > 500);
    }
    function requestProgress() {
      if (!frame) frame = window.requestAnimationFrame(updateProgress);
    }
    updateProgress();
    window.addEventListener("scroll", requestProgress, { passive: true });
    window.addEventListener("resize", requestProgress);
    const resize = new ResizeObserver(requestProgress);
    resize.observe(element);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestProgress);
      window.removeEventListener("resize", requestProgress);
      resize.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    if (!motion || !root.current || !("IntersectionObserver" in window)) return;
    const sections = root.current.querySelectorAll<HTMLElement>("main > section:not(.hero), main > article");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.reveal = "visible";
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -24px 0px" });
    for (const section of sections) {
      if (section.getBoundingClientRect().top < window.innerHeight) continue;
      section.dataset.reveal = "pending";
      observer.observe(section);
    }
    return () => {
      observer.disconnect();
      for (const section of sections) delete section.dataset.reveal;
    };
  }, [pathname, motion]);

  function backToTop() {
    document.getElementById("main")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: motion ? "smooth" : "instant" });
  }

  return <div ref={root} className="public-experience" data-motion={motion ? "on" : "off"}>
    {children}
    <div className="experience-controls">
      <button type="button" className="experience-control back-to-top" hidden={!scrolled} onClick={backToTop} aria-label="Kembali ke atas" title="Kembali ke atas"><ArrowUp size={19} aria-hidden="true" /></button>
    </div>
  </div>;
}
