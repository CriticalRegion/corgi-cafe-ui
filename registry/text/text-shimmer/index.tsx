// Text Shimmer — adapted from motion-primitives (MIT, https://github.com/ibelick/motion-primitives,
// components/core/text-shimmer.tsx). Changes: colours come from tokens (muted-foreground base,
// foreground highlight) so every theme and dark mode recolour it, no motion.create() during render,
// role="status" for loading labels, and reduced motion renders plain muted text with no sweep.
import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

type ShimmerTag = "span" | "p" | "div" | "h2" | "h3";

export type TextShimmerProps = {
  children: string;
  as?: ShimmerTag;
  className?: string;
  /** Seconds per sweep. */
  duration?: number;
  /** Width of the highlight band, in px per character. */
  spread?: number;
  /** Announce politely as a status (default true for loading labels). Set false for decorative text. */
  status?: boolean;
};

function TextShimmer({ children, as = "span", className, duration = 1.8, spread = 2, status = true }: TextShimmerProps) {
  const reduced = useReducedMotionConfig();
  const band = React.useMemo(() => `${Math.max(children.length * spread, 24)}px`, [children, spread]);
  const roleProps = status ? { role: "status" as const, "aria-live": "polite" as const } : {};

  if (reduced) {
    const Tag = as;
    return (
      <Tag className={cn("inline-block text-muted-foreground", className)} {...roleProps}>
        {children}
      </Tag>
    );
  }

  const MotionTag = motion[as] as typeof motion.span;
  return (
    <MotionTag
      {...roleProps}
      className={cn(
        "relative inline-block bg-clip-text text-transparent [background-repeat:no-repeat,padding-box] [background-size:250%_100%,auto]",
        className,
      )}
      style={
        {
          "--shimmer-band": band,
          backgroundImage:
            "linear-gradient(90deg, transparent calc(50% - var(--shimmer-band)), var(--foreground), transparent calc(50% + var(--shimmer-band))), linear-gradient(var(--muted-foreground), var(--muted-foreground))",
        } as React.CSSProperties
      }
      initial={{ backgroundPosition: "100% center" }}
      animate={{ backgroundPosition: "0% center" }}
      transition={{ repeat: Infinity, duration, ease: "linear" }}
    >
      {children}
    </MotionTag>
  );
}

export { TextShimmer };
