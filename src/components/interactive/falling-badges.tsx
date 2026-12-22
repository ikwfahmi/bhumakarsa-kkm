"use client";

import { useEffect, useRef, useState } from "react";
import type { Body, Engine } from "matter-js";
import { Sparkles, Wind } from "lucide-react";
import { useMotionPreference } from "../use-motion-preference";
import { useMotionSetting } from "../use-motion-setting";

const words = ["Berakar", "Bergerak", "Bertumbuh", "Lingkungan", "Masyarakat", "KKM 10"];
const timeStep = 1000 / 60;
const bodyGap = 8;
const wallInset = 4;

export function FallingBadges() {
  const stage = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bodies = useRef<Body[]>([]);
  const engineRef = useRef<Engine | null>(null);
  const [enabled, setEnabled] = useState(false);
  const reduced = useMotionPreference();
  const { setting } = useMotionSetting();
  const motionOn = !reduced && setting === "on";

  useEffect(() => {
    const host = stage.current;
    if (!host || !motionOn || !("IntersectionObserver" in window)) return;
    const badges = badgeRefs.current;
    let disposed = false;
    let visible = false;
    let initialized = false;
    let frame = 0;
    let lastTime = 0;
    let accumulated = 0;
    let width = 0;
    let height = 0;
    let Matter: typeof import("matter-js") | null = null;
    let walls: Body[] = [];
    let sizes: Array<{ width: number; height: number }> = [];
    let resize: ResizeObserver | undefined;

    function arrange() {
      if (!Matter || !engineRef.current || !host) return;
      width = host.clientWidth;
      const largestWidth = Math.max(...sizes.map(size => size.width)) + bodyGap;
      const columns = Math.max(1, Math.min(words.length, Math.floor((width - wallInset * 2) / largestWidth)));
      const rows = Math.ceil(words.length / columns);
      const rowHeight = Math.max(...sizes.map(size => size.height)) + bodyGap;
      host.style.minHeight = (rows * rowHeight + wallInset * 2) + "px";
      height = host.clientHeight;
      for (const wall of walls) Matter.World.remove(engineRef.current.world, wall);
      walls = [
        Matter.Bodies.rectangle(width / 2, height + 20 - wallInset, width + 80, 40, { isStatic: true }),
        Matter.Bodies.rectangle(width / 2, -20 + wallInset, width + 80, 40, { isStatic: true }),
        Matter.Bodies.rectangle(-20 + wallInset, height / 2, 40, height + 80, { isStatic: true }),
        Matter.Bodies.rectangle(width + 20 - wallInset, height / 2, 40, height + 80, { isStatic: true }),
      ];
      Matter.World.add(engineRef.current.world, walls);
      bodies.current.forEach((body, index) => {
        const x = wallInset + ((index % columns) + 0.5) * (width - wallInset * 2) / columns;
        const y = wallInset + (Math.floor(index / columns) + 0.5) * (height - wallInset * 2) / rows;
        Matter!.Sleeping.set(body, false);
        Matter!.Body.setPosition(body, { x, y });
        Matter!.Body.setVelocity(body, { x: 0, y: 0 });
      });
      lastTime = 0;
      accumulated = 0;
    }

    function render(time: number) {
      frame = 0;
      if (!visible || !Matter || !engineRef.current) return;
      accumulated += lastTime ? Math.min(48, time - lastTime) : timeStep;
      lastTime = time;
      // A fixed step avoids a tiny second update destabilizing resting contacts.
      while (accumulated >= timeStep) {
        Matter.Engine.update(engineRef.current, timeStep);
        accumulated -= timeStep;
      }
      bodies.current.forEach((body, index) => {
        const badge = badges[index];
        if (!badge) return;
        const speed = Math.hypot(body.velocity.x, body.velocity.y);
        if (speed > 7) Matter!.Body.setVelocity(body, { x: body.velocity.x * 7 / speed, y: body.velocity.y * 7 / speed });
        badge.style.transform = "translate3d(" + (body.position.x - sizes[index].width / 2) + "px," + (body.position.y - sizes[index].height / 2) + "px,0)";
      });
      frame = window.requestAnimationFrame(render);
    }

    function start() {
      if (visible && !frame && engineRef.current) {
        lastTime = 0;
        frame = window.requestAnimationFrame(render);
      }
    }

    async function initialize() {
      Matter = await import("matter-js");
      await document.fonts.ready;
      if (disposed || !host) return;
      const engine = Matter.Engine.create({ gravity: { x: 0, y: 0.72, scale: 0.001 }, enableSleeping: true });
      engineRef.current = engine;
      sizes = badges.map(badge => ({ width: badge!.offsetWidth, height: badge!.offsetHeight }));
      bodies.current = sizes.map(size => {
        // Include a small gap in each collider and keep labels upright and tappable.
        const body = Matter!.Bodies.rectangle(0, 0, size.width + bodyGap, size.height + bodyGap, {
          restitution: 0.6, friction: 0.35, frictionAir: 0.045, density: 0.0012,
        });
        Matter!.Body.setInertia(body, Infinity);
        return body;
      });
      Matter.World.add(engine.world, bodies.current);
      arrange();
      resize = new ResizeObserver(() => {
        if (host.clientWidth !== width || host.clientHeight !== height) arrange();
      });
      resize.observe(host);
      setEnabled(true);
      start();
    }

    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? false;
      if (visible && !initialized) {
        initialized = true;
        void initialize();
      } else if (visible) start();
      else {
        window.cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      }
    }, { rootMargin: "90px 0px" });
    observer.observe(host);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      resize?.disconnect();
      if (Matter && engineRef.current) {
        Matter.World.clear(engineRef.current.world, false);
        Matter.Engine.clear(engineRef.current);
      }
      for (const badge of badges) badge?.style.removeProperty("transform");
      host.style.removeProperty("min-height");
      bodies.current = [];
      engineRef.current = null;
      setEnabled(false);
    };
  }, [motionOn]);

  function nudge(body: Body | undefined) {
    if (!body) return;
    void import("matter-js").then(({ Body: MatterBody, Sleeping }) => {
      if (!engineRef.current || !bodies.current.includes(body)) return;
      Sleeping.set(body, false);
      MatterBody.applyForce(body, body.position, {
        x: (Math.random() - 0.5) * body.mass * 0.008,
        y: -body.mass * (0.018 + Math.random() * 0.006),
      });
    });
  }

  function shuffle() {
    bodies.current.forEach(body => nudge(body));
  }

  const physicsReady = motionOn && enabled;
  return <section className="falling-badges" data-physics={physicsReady ? "ready" : "static"} aria-labelledby="falling-badges-title">
    <div className="falling-badges-heading">
      <div className="falling-badges-copy">
        <span className="eyebrow"><Sparkles size={14} aria-hidden="true" />NILAI KELOMPOK</span>
        <h3 id="falling-badges-title">Nilai yang ikut <em>bergerak.</em></h3>
        <p>Enam nilai, satu gerak bersama.</p>
      </div>
      {physicsReady && <button type="button" className="badge-shuffle" onClick={shuffle}><Wind size={15} aria-hidden="true" />Acak</button>}
    </div>
    <div className="falling-badges-board">
      <div className="falling-badges-board-meta"><span>BHUMAKARSA <i aria-hidden="true">/</i> KKM 10</span><span>06 NILAI</span></div>
      <div ref={stage} className="falling-badges-stage" aria-label="Lencana nilai BHUMAKARSA">
        {words.map((word, index) => <button key={word} ref={element => { badgeRefs.current[index] = element; }} type="button" disabled={!physicsReady} className={"falling-badge badge-tone-" + (index % 3)} onClick={() => nudge(bodies.current[index])}>{word}</button>)}
      </div>
    </div>
    <p className="falling-badges-hint"><span className="falling-badges-hint-mark" aria-hidden="true">↗</span>{physicsReady ? "Nilai dalam cerita BHUMAKARSA. Tekan lencana untuk menggerakkannya." : "Enam nilai dalam cerita BHUMAKARSA."}</p>
  </section>;
}
