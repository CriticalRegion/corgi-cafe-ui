// CelebrationBurst: adapted wrapper (Hack Design) over canvas-confetti (ISC, Kiril Vatev). Fires one short
// burst from the element that caused it, in the theme's chart colours read at runtime. Reduced motion:
// no particles; the caller's success message is the feedback.
import confetti from "canvas-confetti";
import { useReducedMotionConfig } from "motion/react";
import * as React from "react";

type BurstOptions = { particles?: number; spread?: number; colors?: string[] };

function themeColors(el: Element | null) {
  const s = getComputedStyle(el ?? document.documentElement);
  return ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--primary"].map((t) => s.getPropertyValue(t).trim()).filter(Boolean);
}

/** Returns fire(from?): bursts from an element (defaults to the centre of the viewport). */
function useCelebrationBurst() {
  const reduced = useReducedMotionConfig();
  return React.useCallback(
    (from?: Element | null, { particles = 90, spread = 70, colors }: BurstOptions = {}) => {
      if (reduced || typeof window === "undefined") return;
      const r = from?.getBoundingClientRect();
      const origin = r ? { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight } : { x: 0.5, y: 0.6 };
      confetti({ particleCount: particles, spread, startVelocity: 38, ticks: 140, scalar: 0.9, origin, colors: colors ?? themeColors(from ?? null), disableForReducedMotion: true });
    },
    [reduced],
  );
}

export { useCelebrationBurst, type BurstOptions };
