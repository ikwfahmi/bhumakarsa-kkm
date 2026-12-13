"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Member } from "@/lib/types";

const WARNING_MS = 2 * 60 * 1000;
const CHECK_INTERVAL_MS = 60 * 1000;
const ACTIVITY_INTERVAL_MS = 20 * 1000;
const CHANNEL_NAME = "bhumakarsa-session-v1";

type SessionStatus = { id: string; deadline: number };
type SessionMessage = { type: "activity"; id: string; remainingMs: number };

function formatRemaining(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds / 60), String(seconds % 60).padStart(2, "0")].join(":");
}

export function SessionGuard({ member }: { member: Member }) {
  const router = useRouter();
  const [status, setStatus] = useState<SessionStatus | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const statusRef = useRef<SessionStatus | null>(null);
  const lastActivity = useRef(0);
  const lastHeartbeat = useRef(0);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const sync = useCallback(async (activityFor?: string) => {
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "x-session-activity": activityFor ?? "check" },
        cache: "no-store",
      });
      if (response.status === 401) {
        router.replace("/masuk?sesi=berakhir");
        return;
      }
      if (!response.ok) return;
      const session = await response.json() as { id: string; remainingMs: number };
      const checkedAt = Date.now();
      const next = { id: session.id, deadline: checkedAt + session.remainingMs };
      statusRef.current = next;
      setStatus(next);
      setNow(checkedAt);
      if (activityFor) channelRef.current?.postMessage({ type: "activity", id: session.id, remainingMs: session.remainingMs } satisfies SessionMessage);
    } catch {
      // Keep a form usable through a brief network interruption.
    }
  }, [router]);

  useEffect(() => {
    let destroyed = false;

    function receive(event: MessageEvent<SessionMessage>) {
      const data = event.data;
      if (data?.type !== "activity" || typeof data.id !== "string" || typeof data.remainingMs !== "number") return;
      const receivedAt = Date.now();
      const next = { id: data.id, deadline: receivedAt + data.remainingMs };
      statusRef.current = next;
      setStatus(next);
      setNow(receivedAt);
      lastActivity.current = receivedAt;
    }

    if ("BroadcastChannel" in window) {
      channelRef.current = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current.addEventListener("message", receive);
    }

    function onActivity() {
      const time = Date.now();
      lastActivity.current = time;
      const session = statusRef.current;
      if (!session || time - lastHeartbeat.current < ACTIVITY_INTERVAL_MS) return;
      lastHeartbeat.current = time;
      void sync(session.id);
    }

    function onVisible() {
      if (!document.hidden) void sync();
    }

    document.addEventListener("pointerdown", onActivity, { passive: true });
    document.addEventListener("keydown", onActivity, { passive: true });
    document.addEventListener("input", onActivity, { passive: true, capture: true });
    document.addEventListener("scroll", onActivity, { passive: true, capture: true });
    document.addEventListener("visibilitychange", onVisible);

    const initialCheck = window.setTimeout(() => {
      void sync().then(() => {
        if (!destroyed && lastActivity.current && Date.now() - lastActivity.current < ACTIVITY_INTERVAL_MS) onActivity();
      });
    }, 0);
    const idleCheck = window.setInterval(() => {
      if (!document.hidden && Date.now() - lastActivity.current >= CHECK_INTERVAL_MS) void sync();
    }, CHECK_INTERVAL_MS);

    return () => {
      destroyed = true;
      window.clearTimeout(initialCheck);
      window.clearInterval(idleCheck);
      document.removeEventListener("pointerdown", onActivity);
      document.removeEventListener("keydown", onActivity);
      document.removeEventListener("input", onActivity, true);
      document.removeEventListener("scroll", onActivity, true);
      document.removeEventListener("visibilitychange", onVisible);
      channelRef.current?.removeEventListener("message", receive);
      channelRef.current?.close();
      channelRef.current = null;
    };
  }, [member.id, sync]);

  const deadline = status?.deadline;
  const sessionReady = now !== null;
  const remaining = deadline !== undefined && now !== null ? deadline - now : Infinity;
  const warningVisible = remaining <= WARNING_MS;

  useEffect(() => {
    if (deadline === undefined || !sessionReady) return;
    if (!warningVisible) {
      const warning = window.setTimeout(() => setNow(Date.now()), Math.max(0, deadline - Date.now() - WARNING_MS));
      return () => window.clearTimeout(warning);
    }
    const countdown = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      if (deadline <= currentTime) router.replace("/masuk?sesi=berakhir");
    }, 1000);
    return () => window.clearInterval(countdown);
  }, [router, deadline, sessionReady, warningVisible]);

  if (remaining > WARNING_MS) return null;

  return <aside className="session-warning" aria-label="Peringatan sesi masuk">
    <div><strong role="status" aria-live="polite">Sesi hampir berakhir</strong><span>Keluar otomatis dalam <time aria-live="off">{formatRemaining(remaining)}</time> karena tidak ada aktivitas.</span></div>
    <button type="button" onClick={() => status && void sync(status.id)}>Tetap masuk</button>
  </aside>;
}
