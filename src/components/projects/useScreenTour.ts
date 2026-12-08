"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView, useReducedMotion } from "motion/react";

const subscribe = (notify: () => void) => {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
};
const getVisibility = () => document.visibilityState === "visible";

export function useScreenTour(count: number, interval = 6000) {
  const [index, setIndex] = useState(0);
  const [playback, setPlayback] = useState<"auto" | "playing" | "paused">("auto");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.1 });
  const reducedMotion = useReducedMotion();
  const pageVisible = useSyncExternalStore(subscribe, getVisibility, () => false);
  const wantsPlayback = playback === "playing" || (playback === "auto" && !reducedMotion);
  const running = wantsPlayback && pageVisible && (inView || playback === "playing") && count > 1;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex((current) => (current + 1) % count), interval);
    return () => clearTimeout(timer);
  }, [running, index, count, interval]);

  function choose(next: number) {
    setIndex((next + count) % count);
    setPlayback("paused");
  }

  return { index, ref, running, wantsPlayback, reducedMotion, choose,
    toggle: () => setPlayback(wantsPlayback ? "paused" : "playing") };
}
