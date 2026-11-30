// Border Beam — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/border-beam.tsx). Changes: colours default to the primary token fading
// to transparent (upstream: orange to purple), reduced motion swaps the travelling beam for a still
// primary border, and a `paused` prop to stop it (e.g. once the plan is selected).
import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import type { MotionStyle, Transition } from "motion/react";
import { cn } from "@/lib/utils";

export interface BorderBeamProps {
  /** Length of the beam in px. */
  size?: number;
  /** Seconds per lap. */
  duration?: number;
  /** Seconds to offset the start (use to run two beams out of phase). */
  delay?: number;
  /** Head colour of the beam. */
  colorFrom?: string;
  /** Tail colour of the beam. */
  colorTo?: string;
  /** Border thickness in px. */
  borderWidth?: number;
  reverse?: boolean;
  /** Start position along the border, 0-100. */
  initialOffset?: number;
  paused?: boolean;
  transition?: Transition;
  className?: string;
  style?: React.CSSProperties;
}

function BorderBeam({
  size = 100,
  duration = 8,
  delay = 0,
  colorFrom = "var(--primary)",
  colorTo = "color-mix(in oklab, var(--primary) 40%, transparent)",
  borderWidth = 2,
  reverse = false,
  initialOffset = 0,
  paused = false,
  transition,
  className,
  style,
}: BorderBeamProps) {
  const reduced = useReducedMotionConfig();

  if (reduced) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] border-primary/50"
        style={{ borderWidth, borderStyle: "solid" }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border-(length:--border-beam-width) border-transparent mask-[linear-gradient(transparent,transparent),linear-gradient(black,black)] mask-intersect [mask-clip:padding-box,border-box]"
      style={{ "--border-beam-width": `${borderWidth}px` } as React.CSSProperties}
    >
      <motion.div
        className={cn("absolute aspect-square bg-linear-to-l from-(--beam-from) via-(--beam-to) to-transparent", className)}
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            "--beam-from": colorFrom,
            "--beam-to": colorTo,
            ...style,
          } as MotionStyle
        }
        initial={{ offsetDistance: `${initialOffset}%` }}
        animate={
          paused
            ? undefined
            : {
                offsetDistance: reverse
                  ? [`${100 - initialOffset}%`, `${-initialOffset}%`]
                  : [`${initialOffset}%`, `${100 + initialOffset}%`],
              }
        }
        transition={{ repeat: Infinity, ease: "linear", duration, delay: -delay, ...transition }}
      />
    </div>
  );
}

export { BorderBeam };
