// AnimatedIcon: original animations (Hack Design) on Lucide icon paths (ISC, lucide.dev), inspired by
// lucide-animated. Each icon moves once when its button is hovered, focused or pressed, to show what the
// action does: the bell rings, the arrow nudges, refresh turns, the heart pops, copy becomes a tick.
// Reduced motion: icons stay still; the copy tick still swaps without movement.
import * as React from "react";
import { motion, useReducedMotionConfig, type Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, spring } from "@/lib/motion";

type IconName = "bell" | "arrow-right" | "refresh" | "heart" | "copy" | "send";
type AnimatedIconProps = { name: IconName; size?: number; className?: string; /** Swaps copy to a tick. */ done?: boolean };

const paths: Record<IconName, string[]> = {
  bell: ["M10.268 21a2 2 0 0 0 3.464 0", "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"],
  "arrow-right": ["M5 12h14", "m12 5 7 7-7 7"],
  refresh: ["M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", "M21 3v5h-5", "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", "M8 16H3v5"],
  heart: ["M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"],
  copy: ["M8 4h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z", "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"],
  send: ["M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z", "m21.854 2.147-10.94 10.939"],
};
const motions: Record<IconName, Variants> = {
  bell: { rest: { rotate: 0 }, active: { rotate: [0, -14, 12, -8, 5, 0], transition: { duration: duration.deliberate * 1.4 } } },
  "arrow-right": { rest: { x: 0 }, active: { x: [0, 3, 0], transition: { duration: duration.slow, ease: ease.emphasized } } },
  refresh: { rest: { rotate: 0 }, active: { rotate: 180, transition: { duration: duration.deliberate, ease: ease.emphasized } } },
  heart: { rest: { scale: 1 }, active: { scale: [1, 1.22, 0.94, 1], transition: { duration: duration.slow } } },
  copy: { rest: { y: 0 }, active: { y: [0, -1.5, 0], transition: { duration: duration.base } } },
  send: { rest: { x: 0, y: 0 }, active: { x: [0, 3, 0], y: [0, -3, 0], transition: { duration: duration.slow, ease: ease.emphasized } } },
};

function AnimatedIcon({ name, size = 16, className, done }: AnimatedIconProps) {
  const reduced = useReducedMotionConfig();
  const show = name === "copy" && done ? ["M20 6 9 17l-5-5"] : paths[name];
  return (
    <motion.svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden
      className={cn("shrink-0 overflow-visible", className)} variants={reduced ? undefined : motions[name]} style={{ originX: name === "bell" ? "50%" : undefined, originY: name === "bell" ? "10%" : undefined }}>
      {show.map((d) => (
        <motion.path key={d} d={d} initial={name === "copy" && done && !reduced ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={spring.snappy} />
      ))}
    </motion.svg>
  );
}

type AnimatedIconButtonProps = Omit<React.ComponentProps<typeof motion.button>, "children"> & { icon: IconName; children?: React.ReactNode; done?: boolean };

/** A plain motion.button that plays its icon's motion on hover, focus and press. Style it like any button. */
function AnimatedIconButton({ icon, children, done, className, ...props }: AnimatedIconButtonProps) {
  return (
    <motion.button type="button" initial="rest" animate="rest" whileHover="active" whileFocus="active" whileTap="active"
      className={cn("inline-flex items-center gap-2 rounded-md border border-input bg-card px-3 py-2 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring", className)} {...props}>
      <AnimatedIcon name={icon} done={done} />
      {children}
    </motion.button>
  );
}

export { AnimatedIcon, AnimatedIconButton, type AnimatedIconProps, type AnimatedIconButtonProps, type IconName };
