// Text Loop — adapted from motion-primitives (MIT, https://github.com/ibelick/motion-primitives,
// components/core/text-loop.tsx). Changes: motion tokens, a sizer that reserves the width of the
// widest item so the surrounding sentence never reflows, direction control, pause while hovered or
// focused, screen readers get one stable sentence (all options, not a live region that chatters),
// and reduced motion holds the first item instead of looping.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import type { Transition, Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease } from "@/lib/motion";

export type TextLoopProps = {
  /** The items to cycle through. Short phrases or inline elements. */
  children: React.ReactNode[];
  className?: string;
  /** Seconds each item stays. */
  interval?: number;
  /** "up" rolls items upward (default), "down" the reverse. */
  direction?: "up" | "down";
  transition?: Transition;
  variants?: Variants;
  /** Reserve the width of the widest item (default true). Turn off for left-aligned text at the end of a line. */
  reserveWidth?: boolean;
  /** What screen readers hear. Defaults to every item joined with "or" when the items are strings. */
  srLabel?: string;
  /** false pauses the loop. */
  trigger?: boolean;
  onIndexChange?: (index: number) => void;
};

function TextLoop({
  children,
  className,
  interval = 2.4,
  direction = "up",
  transition,
  variants,
  reserveWidth = true,
  srLabel,
  trigger = true,
  onIndexChange,
}: TextLoopProps) {
  const reduced = useReducedMotionConfig();
  const items = React.Children.toArray(children);
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const onChange = React.useRef(onIndexChange);
  React.useEffect(() => {
    onChange.current = onIndexChange;
  });

  const running = trigger && !paused && !reduced && items.length > 1;
  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % items.length;
        onChange.current?.(next);
        return next;
      });
    }, interval * 1000);
    return () => window.clearInterval(id);
  }, [running, items.length, interval]);

  const dir = direction === "up" ? 1 : -1;
  const motionVariants: Variants = variants ?? {
    initial: { y: dir * distance.medium, opacity: 0, filter: "blur(4px)" },
    animate: { y: 0, opacity: 1, filter: "blur(0px)" },
    exit: { y: -dir * distance.medium, opacity: 0, filter: "blur(4px)" },
  };

  const label =
    srLabel ?? (items.every((c) => typeof c === "string" || typeof c === "number") ? items.join(" or ") : undefined);
  const shown = reduced ? 0 : index;

  return (
    <span
      className={cn("relative inline-grid whitespace-nowrap align-bottom", className)}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {label && <span className="sr-only">{label}</span>}
      {reserveWidth &&
        items.map((item, i) => (
          <span key={i} aria-hidden="true" className="invisible col-start-1 row-start-1">
            {item}
          </span>
        ))}
      <span aria-hidden={label ? true : undefined} className="col-start-1 row-start-1">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={shown}
            className="inline-block"
            initial="initial"
            animate="animate"
            exit="exit"
            variants={motionVariants}
            transition={transition ?? { duration: duration.slow, ease: ease.emphasized }}
          >
            {items[shown]}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

export { TextLoop };
