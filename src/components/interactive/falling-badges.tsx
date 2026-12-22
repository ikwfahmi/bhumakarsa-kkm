"use client";

import { useEffect, useRef, useState } from "react";
import type { Body, Engine } from "matter-js";
import { Sparkles, Wind } from "lucide-react";
import { useMotionPreference } from "../use-motion-preference";
import { useMotionSetting } from "../use-motion-setting";

const words = ["Berakar", "Bergerak", "Bertumbuh", "Lingkungan", "Masyarakat", "KKM 10"];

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
    const element = stage.current;
    if (!element) return;
    if (!motionOn || !("IntersectionObserver" in window)) return;
    const host = element as HTMLDivElement;
    let disposed = false;
    let visible = false;
    let initialized = false;
    let frame = 0;
    let lastTime = 0;
    let Matter: typeof import("matter-js") | null = null;
    let walls: Body[] = [];

    function buildWalls(width: number, height: number) {
      if (!Matter || !engineRef.current) return;
      for (const wall of walls) Matter.World.remove(engineRef.current.world, wall);
      walls = [
        Matter.Bodies.rectangle(width / 2, height + 20, width + 80, 40, { isStatic: true, restitution: 0.6 }),
        Matter.Bodies.rectangle(-20, height / 2, 40, height + 80, { isStatic: true, restitution: 0.6 }),
        Matter.Bodies.rectangle(width + 20, height / 2, 40, height + 80, { isStatic: true, restitution: 0.6 }),
      ];
      Matter.World.add(engineRef.current.world, walls);
    }

    function render(time: number) {
      frame = 0;
      if (!visible || !Matter || !engineRef.current) return;
      const delta = lastTime ? Math.min(48, time - lastTime) : 16;
      lastTime = time;
      let remaining = delta;
      while (remaining > 0) {
        const step = Math.min(16.6, remaining);
        Matter.Engine.update(engineRef.current, step);
        remaining -= step;
      }
      for (let index = 0; index < bodies.current.length; index += 1) {
        const body = bodies.current[index];
        const badge = badgeRefs.current[index];
        if (!badge) continue;

        const halfWidth = badge.offsetWidth / 2;
        const halfHeight = badge.offsetHeight / 2;
        const cosine = Math.abs(Math.cos(body.angle));
        const sine = Math.abs(Math.sin(body.angle));
        const extentX = halfWidth * cosine + halfHeight * sine;
        const extentY = halfWidth * sine + halfHeight * cosine;
        const outsideStage = body.position.x < -extentX || body.position.x > host.clientWidth + extentX || body.position.y < -extentY || body.position.y > host.clientHeight + extentY;
        if (!Number.isFinite(body.position.x) || !Number.isFinite(body.position.y) || outsideStage) {
          const columns = host.clientWidth < 460 ? 2 : 6;
          const column = index % columns;
          const row = Math.floor(index / columns);
          const rows = Math.ceil(bodies.current.length / columns);
          const x = columns === 2 ? host.clientWidth * (column === 0 ? 0.3 : 0.7) : host.clientWidth * ((column + 0.5) / columns);
          const top = halfHeight + 7;
          const bottom = host.clientHeight - halfHeight - 7;
          const y = rows === 1 ? (top + bottom) / 2 : top + ((bottom - top) * row) / (rows - 1);
          Matter.Body.setPosition(body, { x, y });
          Matter.Body.setVelocity(body, { x: 0, y: 0 });
          Matter.Body.setAngle(body, 0);
          Matter.Body.setAngularVelocity(body, 0);
        }

        const boundedX = Math.max(extentX, Math.min(host.clientWidth - extentX, body.position.x));
        const boundedY = Math.max(extentY, Math.min(host.clientHeight - extentY, body.position.y));
        const hitHorizontalWall = boundedX !== body.position.x;
        const hitVerticalWall = boundedY !== body.position.y;
        if (hitHorizontalWall || hitVerticalWall) {
          const velocity = body.velocity;
          Matter.Body.setPosition(body, { x: boundedX, y: boundedY });
          Matter.Body.setVelocity(body, {
            x: hitHorizontalWall ? -velocity.x * 0.35 : velocity.x,
            y: hitVerticalWall ? -velocity.y * 0.35 : velocity.y,
          });
        }
        const speed = Math.hypot(body.velocity.x, body.velocity.y);
        if (speed > 8) Matter.Body.setVelocity(body, { x: (body.velocity.x / speed) * 8, y: (body.velocity.y / speed) * 8 });
        if (Math.abs(body.angularVelocity) > 0.25) Matter.Body.setAngularVelocity(body, Math.sign(body.angularVelocity) * 0.25);

        badge.style.transform = "translate3d(" + (body.position.x - halfWidth) + "px," + (body.position.y - halfHeight) + "px,0) rotate(" + body.angle + "rad)";
      }
      frame = window.requestAnimationFrame(render);
    }

    function start() {
      if (visible && !frame && engineRef.current) frame = window.requestAnimationFrame(render);
    }

    async function initialize() {
      Matter = await import("matter-js");
      if (disposed) return;
      const width = host.clientWidth;
      const height = host.clientHeight;
      const engine = Matter.Engine.create({ gravity: { x: 0, y: 1.1, scale: 0.001 }, enableSleeping: true });
      engineRef.current = engine;
      const columns = width < 460 ? 2 : 6;
      const rows = Math.ceil(words.length / columns);
      bodies.current = badgeRefs.current.map((badge, index) => {
        const bodyWidth = badge?.offsetWidth ?? 90;
        const bodyHeight = badge?.offsetHeight ?? 38;
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = columns === 2 ? width * (column === 0 ? 0.3 : 0.7) : width * ((column + 0.5) / columns);
        const top = bodyHeight / 2 + 7;
        const bottom = height - bodyHeight / 2 - 7;
        const y = rows === 1 ? (top + bottom) / 2 : top + ((bottom - top) * row) / (rows - 1);
        const body = Matter!.Bodies.rectangle(x, y, bodyWidth, bodyHeight, { restitution: 0.6, friction: 0.18, frictionAir: 0.018, density: 0.0012, chamfer: { radius: 10 } });
        Matter!.Body.setVelocity(body, { x: (index % 2 ? -1 : 1) * 0.35, y: -0.4 });
        return body;
      });
      Matter.World.add(engine.world, bodies.current);
      buildWalls(width, height);
      const resize = new ResizeObserver(() => {
        if (!engineRef.current) return;
        buildWalls(host.clientWidth, host.clientHeight);
        for (const body of bodies.current) Matter!.Body.setPosition(body, { x: Math.min(host.clientWidth - 42, Math.max(42, body.position.x)), y: Math.min(host.clientHeight - 30, body.position.y) });
      });
      resize.observe(host);
      setEnabled(true);
      if (visible) start();
      return () => resize.disconnect();
    }

    let stopResize: (() => void) | undefined;
    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? false;
      if (visible && !initialized) {
        initialized = true;
        void initialize().then(cleanup => { if (disposed) cleanup?.(); else stopResize = cleanup; });
      } else if (visible) start();
      else {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    }, { rootMargin: "90px 0px" });
    observer.observe(host);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      stopResize?.();
      if (Matter && engineRef.current) {
        Matter.World.clear(engineRef.current.world, false);
        Matter.Engine.clear(engineRef.current);
      }
      bodies.current = [];
      engineRef.current = null;
      setEnabled(false);
    };
  }, [motionOn]);

  function nudge(body: Body | undefined) {
    if (!body || !engineRef.current) return;
    const strength = 0.018 + Math.random() * 0.012;
    import("matter-js").then(({ Body: MatterBody, Sleeping }) => {
      Sleeping.set(body, false);
      MatterBody.applyForce(body, body.position, { x: (Math.random() - 0.5) * strength, y: -strength * 2.8 });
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
