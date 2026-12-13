"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { createRun, duckRun, jumpRun, releaseDuckRun, stepRun, type Run, type RunPhase } from "./runner-engine";

const recordKey = "bhumakarsa-run-record";
const ground = 268;

function draw(ctx: CanvasRenderingContext2D, run: Run, dark: boolean, reduced: boolean) {
  const ink = dark ? "#f0f1e6" : "#294735";
  ctx.clearRect(0, 0, 960, 340);
  ctx.fillStyle = dark ? "#203329" : "#f0efdf";
  ctx.fillRect(0, 0, 960, 340);
  ctx.fillStyle = "#d4b16a";
  ctx.beginPath(); ctx.arc(793, 70, 34, 0, Math.PI * 2); ctx.fill();
  const drift = reduced ? 0 : run.distance * .08 % 480;
  ctx.fillStyle = dark ? "#304738" : "#d8decb";
  for (let i = -1; i < 4; i++) {
    const x = i * 480 - drift;
    ctx.beginPath(); ctx.moveTo(x, ground); ctx.lineTo(x + 190, 71); ctx.lineTo(x + 430, ground); ctx.fill();
  }
  ctx.fillStyle = dark ? "#456249" : "#a9bd97";
  for (let i = -1; i < 5; i++) {
    const x = i * 360 - (reduced ? 0 : run.distance * .17 % 360);
    ctx.beginPath(); ctx.moveTo(x, ground); ctx.quadraticCurveTo(x + 170, 115, x + 360, ground); ctx.fill();
  }
  ctx.fillStyle = dark ? "#334934" : "#d7dfbf";
  ctx.fillRect(0, ground, 960, 72);
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(960, ground); ctx.stroke();
  ctx.strokeStyle = dark ? "#597058" : "#a5b286";
  for (let i = -1; i < 14; i++) {
    const x = i * 85 - (run.distance * .65 % 85);
    ctx.beginPath(); ctx.moveTo(x, 293); ctx.lineTo(x + 24, 293); ctx.moveTo(x + 35, 317); ctx.lineTo(x + 45, 317); ctx.stroke();
  }
  // The playable seed is drawn with native paths rather than an external sprite.
  const crouching = run.duckHeld && run.height === 0;
  const bounce = run.phase === "running" && run.height === 0 && !crouching && !reduced ? Math.sin(run.distance * .12) * 2 : 0;
  const playerY = ground - run.height + bounce;
  ctx.save(); ctx.translate(116, playerY);
  ctx.fillStyle = "#d4b16a"; ctx.strokeStyle = "#1f3026"; ctx.lineWidth = 2.5;
  if (crouching) {
    ctx.beginPath(); ctx.ellipse(0, -15, 23, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#294735";
    ctx.beginPath(); ctx.ellipse(-8, -33, 12, 4, .45, 0, Math.PI * 2); ctx.ellipse(10, -35, 12, 4, -.45, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, -34); ctx.stroke();
    ctx.fillStyle = "#1f3026"; ctx.fillRect(7, -19, 3, 4);
    ctx.beginPath(); ctx.arc(10, -12, 3, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(-16, 3); ctx.moveTo(10, -2); ctx.lineTo(15, 3); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.ellipse(0, -22, 19, 22, -.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#294735";
    ctx.beginPath(); ctx.ellipse(-8, -53, 13, 6, .6, 0, Math.PI * 2); ctx.ellipse(11, -57, 14, 7, -.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -41); ctx.lineTo(0, -55); ctx.stroke();
    ctx.fillStyle = "#1f3026"; ctx.fillRect(1, -27, 3, 5); ctx.fillRect(11, -27, 3, 5);
    ctx.beginPath(); ctx.arc(8, -17, 4, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(-13, 4); ctx.moveTo(8, -2); ctx.lineTo(13, 4); ctx.stroke();
  }
  ctx.restore();
  for (const item of run.items) {
    if (item.taken) continue;
    if (item.kind === "rock") {
      ctx.fillStyle = dark ? "#899481" : "#78836e"; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(item.x, ground); ctx.lineTo(item.x + 3, ground - 22); ctx.lineTo(item.x + 16, ground - 33); ctx.lineTo(item.x + 29, ground - 20); ctx.lineTo(item.x + 33, ground); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(item.x + 6, ground - 10); ctx.lineTo(item.x + 22, ground - 17); ctx.stroke();
    } else if (item.kind === "bird") {
      const wing = reduced ? 0 : Math.sin(run.distance * .14) * 6;
      ctx.save(); ctx.translate(item.x + 22, ground - item.height);
      ctx.fillStyle = "#d4b16a"; ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(14, -3, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(15, -4, 1.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#d4b16a";
      ctx.beginPath(); ctx.moveTo(19, -2); ctx.lineTo(25, 0); ctx.lineTo(19, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-9, -4 - wing, -16, -11 - wing); ctx.quadraticCurveTo(-10, -3 - wing, -3, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-22, -5); ctx.lineTo(-18, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = "#d4b16a"; ctx.strokeStyle = "#294735"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(item.x, ground - item.height, 8, 12, .5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(item.x - 2, ground - item.height + 5); ctx.lineTo(item.x + 3, ground - item.height - 5); ctx.stroke();
    }
  }
}

export default function RunnerCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const region = useRef<HTMLDivElement>(null);
  const run = useRef<Run>({ ...createRun(), phase: "running" });
  const record = useRef(0);
  const [phase, setPhase] = useState<RunPhase>("running");
  const [stats, setStats] = useState({ score: 0, seeds: 0, best: 0 });
  const [ducking, setDucking] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx) {
      const fallback = window.requestAnimationFrame(() => setUnsupported(true));
      return () => window.cancelAnimationFrame(fallback);
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dark = document.documentElement.dataset.theme === "dark";
    let animation = 0;
    let previous = 0;
    let lastStats = 0;
    try {
      const saved = Number(localStorage.getItem(recordKey));
      if (Number.isSafeInteger(saved) && saved >= 0) record.current = Math.min(saved, 999999);
    } catch {}
    const theme = new MutationObserver(() => { dark = document.documentElement.dataset.theme === "dark"; paint(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    function paint() { draw(ctx!, run.current, dark, motion.matches); }
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bounds = surface!.getBoundingClientRect();
      surface!.width = Math.round(bounds.width * dpr); surface!.height = Math.round(bounds.height * dpr);
      // A narrow screen crops the distant course rather than stretching the seed.
      const scale = bounds.height * dpr / 340;
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      paint();
    }
    function publish() { setStats({ score: run.current.score, seeds: run.current.seeds, best: record.current }); }
    function frame(now: number) {
      if (run.current.phase !== "running") return;
      const currentPhase = previous ? stepRun(run.current, (now - previous) / 1000) : run.current.phase;
      previous = now;
      paint();
      if (now - lastStats > 100 || currentPhase === "over") { publish(); lastStats = now; }
      if (currentPhase === "over") {
        releaseDuckRun(run.current);
        setDucking(false);
        record.current = Math.max(record.current, run.current.score);
        try { localStorage.setItem(recordKey, String(record.current)); } catch {}
        publish(); setPhase("over");
      } else animation = window.requestAnimationFrame(frame);
    }
    function wake() { previous = 0; window.cancelAnimationFrame(animation); animation = window.requestAnimationFrame(frame); paint(); publish(); }
    function pause() {
      if (run.current.phase === "running") { run.current.phase = "paused"; releaseDuckRun(run.current); setDucking(false); setPhase("paused"); window.cancelAnimationFrame(animation); paint(); }
    }
    function hidden() { if (document.hidden) pause(); }
    function blurred() { releaseDuckRun(run.current); setDucking(false); }
    const observer = new IntersectionObserver(entries => { if (!entries[0].isIntersecting) pause(); }, { threshold: 0 });
    if (region.current) observer.observe(region.current);
    const size = new ResizeObserver(resize); size.observe(surface);
    surface.addEventListener("run-change", wake);
    motion.addEventListener("change", paint);
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("blur", blurred);
    resize(); wake(); surface.focus({ preventScroll: true });
    return () => {
      window.cancelAnimationFrame(animation); observer.disconnect(); size.disconnect(); theme.disconnect();
      surface.removeEventListener("run-change", wake); motion.removeEventListener("change", paint); document.removeEventListener("visibilitychange", hidden); window.removeEventListener("blur", blurred);
    };
  }, []);

  function update(next: RunPhase) {
    if (next === "running" && (run.current.phase === "over" || run.current.phase === "ready")) run.current = createRun();
    if (next !== "running" || run.current.phase !== "running") { releaseDuckRun(run.current); setDucking(false); }
    run.current.phase = next;
    setPhase(next);
    canvas.current?.dispatchEvent(new Event("run-change"));
  }
  function jump() { if (run.current.phase === "running") jumpRun(run.current); }
  function beginDuck() {
    if (run.current.phase !== "running") return;
    duckRun(run.current);
    setDucking(true);
  }
  function endDuck() {
    releaseDuckRun(run.current);
    setDucking(false);
  }
  function duckPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    beginDuck();
  }
  function duckPointerUp(event: PointerEvent<HTMLButtonElement>) {
    endDuck();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function duckKeys(event: KeyboardEvent<HTMLButtonElement>, pressed: boolean) {
    if (!["Space", "Enter", "ArrowDown", "KeyS"].includes(event.code)) return;
    event.preventDefault();
    if (pressed && !event.repeat) beginDuck();
    else if (!pressed) endDuck();
  }
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target instanceof HTMLElement && event.target.closest("button")) return;
    if (["Space", "ArrowUp", "ArrowDown", "KeyS", "KeyP", "Escape"].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    if (event.code === "Space" || event.code === "ArrowUp") {
      if (run.current.phase !== "running") update("running");
      else jump();
    }
    if (event.code === "ArrowDown" || event.code === "KeyS") beginDuck();
    if ((event.code === "KeyP" || event.code === "Escape") && run.current.phase === "running") update("paused");
    else if (event.code === "KeyP" && run.current.phase === "paused") update("running");
  }
  function keyUp(event: KeyboardEvent<HTMLDivElement>) {
    if (event.code === "ArrowDown" || event.code === "KeyS") endDuck();
  }
  function start() {
    update("running");
    canvas.current?.focus({ preventScroll: true });
  }

  if (unsupported) return <div className="runner-loading" role="alert"><h3>Permainan belum tersedia di browser ini.</h3><p>Canvas belum didukung. Coba Chrome, Firefox, atau Safari terbaru untuk bermain.</p></div>;

  return <div ref={region} className="runner-game" role="region" aria-label="Permainan Bhuma Run" data-phase={phase} data-ducking={ducking} onKeyDown={keys} onKeyUp={keyUp}>
    <div className="runner-scoreboard"><span>BHUMA RUN <span className="runner-version">01</span></span><div><span>BENIH <strong>{stats.seeds.toString().padStart(2, "0")}</strong></span><span>SKOR <strong data-testid="run-score">{stats.score.toString().padStart(4, "0")}</strong></span><span>REKOR <strong data-testid="run-record">{stats.best.toString().padStart(4, "0")}</strong></span></div></div>
    <div className="runner-surface">
      <canvas ref={canvas} width={960} height={340} tabIndex={0} onPointerDown={() => { canvas.current?.focus({ preventScroll: true }); jump(); }} aria-label="Arena Bhuma Run. Spasi atau panah atas untuk lompat. Tahan panah bawah atau S untuk menunduk. P untuk jeda. Skor permainan ditampilkan di atas arena.">Browser ini tidak mendukung Canvas. Gunakan browser terbaru untuk bermain.</canvas>
      {phase !== "running" && <div className="runner-overlay"><span className="eyebrow">{phase === "ready" ? "SELINGAN KECIL, SEMANGAT BESAR" : phase === "paused" ? "TARIK NAPAS DULU" : "LANGKAH YANG BAGUS!"}</span><h3>{phase === "ready" ? "Siap melangkah?" : phase === "paused" ? "Kita jeda sebentar." : `${stats.score} poin. Coba lebih jauh?`}</h3><p>{phase === "ready" ? "Lompati batu. Kumpulkan benih. Rawat semangatmu." : phase === "paused" ? "Lanjutkan saat kamu siap." : `${stats.seeds} benih terkumpul dalam permainan ini.`}</p><button className="button button-gold" onClick={start}>{phase === "over" ? <RotateCcw size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}{phase === "ready" ? "Mulai bermain" : phase === "paused" ? "Lanjut bermain" : "Main lagi"}</button></div>}
    </div>
    <div className="runner-controls"><p><kbd>SPASI</kbd> / <kbd>↑</kbd> lompat <span>·</span> <kbd>↓</kbd> / <kbd>S</kbd> tahan untuk nunduk <span>·</span> <kbd>P</kbd> jeda</p><div><button className="game-control" onClick={jump} disabled={phase !== "running"}>Lompat<span aria-hidden="true">↑</span></button><button className={ducking ? "game-control game-duck-control is-active" : "game-control game-duck-control"} onPointerDown={duckPointerDown} onPointerUp={duckPointerUp} onPointerCancel={duckPointerUp} onLostPointerCapture={endDuck} onKeyDown={event => duckKeys(event, true)} onKeyUp={event => duckKeys(event, false)} onClick={event => { if (event.detail === 0) { beginDuck(); window.setTimeout(endDuck, 300); } }} disabled={phase !== "running"}>Nunduk</button><button className="game-control" onClick={() => update("paused")} disabled={phase !== "running"} aria-label="Jeda permainan"><Pause size={18} aria-hidden="true" /></button></div></div>
    <span className="sr-only" role="status">{phase === "over" ? `Permainan selesai. Skor ${stats.score}.` : phase === "paused" ? "Permainan dijeda." : phase === "running" ? "Permainan dimulai." : "Permainan siap."}</span>
  </div>;
}
