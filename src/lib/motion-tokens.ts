"use client";

import { useEffect, useState } from "react";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  press: 0.09,
  hover: 0.16,
  tooltip: 0.12,
  dropdown: 0.18,
  page: 0.22,
  modal: 0.24,
  card: 0.3,
  section: 0.45,
  stagger: 0.04,
} as const;

export const MOTION_SPRING = {
  snappy: { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.8 },
  gentle: { type: "spring" as const, stiffness: 300, damping: 28, mass: 0.9 },
  modal: { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.85 },
};

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export function useIsDesktopPointer(): boolean {
  const [isDesktopPointer, setIsDesktopPointer] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    setIsDesktopPointer(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setIsDesktopPointer(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isDesktopPointer;
}
