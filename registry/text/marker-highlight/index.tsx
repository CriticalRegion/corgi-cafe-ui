// Marker Highlight — original (Hack Design). A highlighter-pen sweep behind inline text, drawn with
// a background gradient so it wraps across lines (box-decoration-break: clone) and needs no SVG or
// measuring. Idea after Magic UI's Highlighter (MIT), which draws with rough-notation instead.
import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";

export type MarkerHighlightProps = {
  children: React.ReactNode;
  /** marker: full-height pen stroke. underline: thick low stroke under the baseline half. */
  variant?: "marker" | "underline";
  /** Any CSS colour; defaults to the theme's --highlight token. */
  color?: string;
  /** When to draw: once in view (default), immediately on mount, or controlled by `active`. */
  trigger?: "inView" | "mount" | "manual";
  /** With trigger="manual": draw when true, erase when false. */
  active?: boolean;
  /** Seconds before drawing starts. Stagger several highlights with this. */
  delay?: number;
  /** Seconds to draw. */
  duration?: number;
  className?: string;
};

function MarkerHighlight({
  children,
  variant = "marker",
  color = "var(--highlight)",
  trigger = "inView",
  active = true,
  delay = 0,
  duration = 0.8,
  className,
}: MarkerHighlightProps) {
  const reduced = useReducedMotionConfig();
  const ref = React.useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.8 });
  const on = trigger === "manual" ? active : trigger === "mount" ? true : seen;

  const stripe =
    variant === "marker"
      ? `linear-gradient(${color}, ${color})`
      : `linear-gradient(transparent 58%, ${color} 58%, ${color} 92%, transparent 92%)`;

  return (
    <motion.mark
      ref={ref}
      className={cn(
        "rounded-[0.2em] bg-transparent px-[0.12em] text-inherit [box-decoration-break:clone] [-webkit-box-decoration-break:clone]",
        "bg-no-repeat [background-position:0_88%]",
        className,
      )}
      style={{ backgroundImage: stripe }}
      initial={reduced ? false : { backgroundSize: "0% 100%" }}
      animate={{ backgroundSize: on ? "100% 100%" : "0% 100%" }}
      transition={reduced ? { duration: 0 } : { duration, delay: on ? delay : 0, ease: ease.emphasized }}
    >
      {children}
    </motion.mark>
  );
}

export { MarkerHighlight };
