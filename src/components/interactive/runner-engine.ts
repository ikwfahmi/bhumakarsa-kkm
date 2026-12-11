export type RunPhase = "ready" | "running" | "paused" | "over";
export type RunItem = { x: number; height: number; kind: "rock" | "seed"; taken: boolean };
export type Run = {
  phase: RunPhase;
  height: number;
  velocity: number;
  distance: number;
  score: number;
  seeds: number;
  items: RunItem[];
  nextSpawn: number;
  sequence: number;
};

export function createRun(): Run {
  return { phase: "ready", height: 0, velocity: 0, distance: 0, score: 0, seeds: 0, items: [], nextSpawn: 1.25, sequence: 0 };
}

export function jumpRun(run: Run) {
  if (run.phase === "running" && run.height === 0) run.velocity = 600;
}

/** World units stay fixed across screen sizes; frame stalls never skip collisions. */
export function stepRun(run: Run, elapsed: number): RunPhase {
  if (run.phase !== "running" || !Number.isFinite(elapsed) || elapsed <= 0) return run.phase;
  const dt = Math.min(elapsed, .04);
  const speed = Math.min(410, 255 + run.distance * .012);
  run.distance += speed * dt;
  run.velocity -= 1600 * dt;
  run.height = Math.max(0, run.height + run.velocity * dt);
  if (run.height === 0) run.velocity = 0;

  run.nextSpawn -= dt;
  if (run.nextSpawn <= 0) {
    const x = 960;
    run.items.push({ x, height: 0, kind: "rock", taken: false });
    run.items.push({ x: x - 75, height: 88, kind: "seed", taken: false });
    run.sequence++;
    run.nextSpawn = 1.65 + (run.sequence % 3) * .22;
  }

  for (const item of run.items) {
    item.x -= speed * dt;
    if (item.kind === "rock" && item.x < 139 && item.x + 30 > 99 && run.height < 26) {
      run.phase = "over";
    }
    if (item.kind === "seed" && !item.taken && Math.abs(item.x - 116) < 30 && Math.abs(item.height - (run.height + 24)) < 32) {
      item.taken = true;
      run.seeds++;
    }
  }
  run.items = run.items.filter(item => item.x > -60);
  run.score = Math.floor(run.distance / 18) + run.seeds * 25;
  return run.phase;
}
