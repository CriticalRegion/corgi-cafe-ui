// ScrollProgress — adapted from motion-primitives (MIT, https://github.com/ibelick/motion-primitives,
// components/core/scroll-progress.tsx). Changes: bar and ring variants, primary token colour, a
// progressbar role with a live percentage, spring from lib/motion that is skipped under reduced motion
// (the bar still tracks scroll, it just does not lag), and container support via a ref.
import * as React from "react";
import { motion, useMotionValueEvent, useReducedMotionConfig, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

type ScrollProgressProps = {
  /** Scroll container. Omit to track the page. */
  container?: React.RefObject<HTMLElement | null>;
  variant?: "bar" | "ring";
  /** Accessible name, e.g. "Reading progress". */
  label?: string;
  className?: string;
  /** Ring diameter in px. */
  size?: number;
};

function ScrollProgress({ container, variant = "bar", label = "Reading progress", className, size = 36 }: ScrollProgressProps) {
  const reduced = useReducedMotionConfig();
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const smooth = useSpring(scrollYProgress, { visualDuration: 0.2, bounce: 0 });
  const value = reduced ? scrollYProgress : smooth;
  // Hide the round-capped dot a zero-length ring would draw.
  const ringOpacity = useTransform(value, [0, 0.005], [0, 1]);
  const [pct, setPct] = React.useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setPct(Math.round(v * 100)));
  const aria = { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct } as const;

  if (variant === "ring") {
    const r = 15;
    return (
      <div {...aria} className={cn("relative grid place-items-center", className)} style={{ width: size, height: size }}>
        <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3" className="stroke-muted" />
          <motion.circle cx="18" cy="18" r={r} fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-primary" style={{ pathLength: value, opacity: ringOpacity }} />
        </svg>
        <span className="font-mono text-[0.625rem] tabular-nums text-muted-foreground">{pct}</span>
      </div>
    );
  }
  return (
    <div {...aria} className={cn("h-0.5 w-full overflow-hidden bg-transparent", className)}>
      <motion.div className="h-full origin-left bg-primary" style={{ scaleX: value }} />
    </div>
  );
}

export { ScrollProgress, type ScrollProgressProps };
