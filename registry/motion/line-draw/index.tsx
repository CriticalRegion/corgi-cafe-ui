// LineDraw: original (Hack Design). Strokes of an SVG illustration or logo draw themselves once with
// pathLength, staggered, when they scroll into view (or on mount). Reduced motion: the finished drawing fades in.
import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";

type LineDrawProps = Omit<React.ComponentProps<"svg">, "children"> & {
  /** Path data (`d`) for each stroke, drawn in order. */
  paths: string[];
  viewBox: string;
  /** Seconds for one stroke. Default 0.9. */
  strokeDuration?: number;
  /** Seconds between stroke starts. Default 0.12. */
  stagger?: number;
  /** "inView" (default, once) or "mount". */
  trigger?: "inView" | "mount";
  /** Accessible name. Pass "" when nearby text already describes the drawing. */
  label: string;
  strokeWidth?: number;
  /** Change to draw again. */
  replayKey?: React.Key;
};

function LineDraw({ paths, viewBox, strokeDuration = 0.9, stagger = 0.12, trigger = "inView", label, strokeWidth = 2, replayKey, className, ...props }: LineDrawProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotionConfig();
  const go = trigger === "mount" || inView;
  return (
    <svg
      ref={ref}
      key={replayKey}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn("text-primary", className)}
      {...props}
    >
      {paths.map((d, i) =>
        reduced ? (
          <motion.path key={i} d={d} initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : undefined} transition={{ duration: duration.base }} />
        ) : (
          <motion.path
            key={i}
            d={d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={go ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ pathLength: { duration: strokeDuration, ease: ease.emphasized, delay: i * stagger }, opacity: { duration: duration.instant, delay: i * stagger } }}
          />
        ),
      )}
    </svg>
  );
}

export { LineDraw, type LineDrawProps };
