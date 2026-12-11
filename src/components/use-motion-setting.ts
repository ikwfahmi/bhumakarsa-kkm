"use client";

import { useSyncExternalStore } from "react";

const storageKey = "bhumakarsa-motion";
const motionEvent = "bhumakarsa-motion-change";
export type MotionSetting = "on" | "off";
let fallbackSetting: MotionSetting | null = null;

function readSetting(): MotionSetting {
  if (fallbackSetting) return fallbackSetting;
  try {
    return window.localStorage.getItem(storageKey) === "off" ? "off" : "on";
  } catch {
    return "on";
  }
}

function subscribe(listener: () => void) {
  function onStorage() {
    fallbackSetting = null;
    listener();
  }
  window.addEventListener(motionEvent, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(motionEvent, listener);
    window.removeEventListener("storage", onStorage);
  };
}

function serverSetting(): MotionSetting {
  return "on";
}

export function useMotionSetting() {
  const setting = useSyncExternalStore(subscribe, readSetting, serverSetting);

  function setSetting(next: MotionSetting) {
    fallbackSetting = next;
    try {
      window.localStorage.setItem(storageKey, next);
    } catch {
      // A blocked storage should not disable the public experience.
    }
    window.dispatchEvent(new Event(motionEvent));
  }

  return { setting, setSetting };
}
