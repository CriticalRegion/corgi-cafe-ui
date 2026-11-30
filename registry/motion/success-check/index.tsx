// SuccessCheck — original (Hack Design). An SVG mark that draws itself: the ring sweeps, then the tick
// (or cross) strokes in with pathLength. Inspired by the classic "animated checkmark" pattern.
// Reduced motion: the final mark appears with a short fade.
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";

type SuccessCheckProps = {
  /** success draws a tick, error draws a cross. */
  variant?: "success" | "error";
  /** px. Default 56. */
  size?: number;
  /** Change to replay the drawing. */
  replayKey?: React.Key;
  /** Accessible label. Pass "" if the surrounding text already says it. */
  label?: string;
  className?: string;
  /** Stroke width in viewBox units (viewBox is 52). */
  strokeWidth?: number;
};

function SuccessCheck({ variant = "success", size = 56, replayKey, label, className, strokeWidth = 3 }: SuccessCheckProps) {
  const reduced = useReducedMotionConfig();
  const tone = variant === "success" ? "text-success" : "text-destructive";
  const a11y = label === "" ? { "aria-hidden": true } : { role: "img", "aria-label": label ?? (variant === "success" ? "Success" : "Failed") };
  const draw = (delay: number, d: number) =>
    reduced
      ? { initial: { pathLength: 1, opacity: 0 }, animate: { pathLength: 1, opacity: 1, transition: { duration: duration.fast } } }
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: {
            pathLength: 1,
            opacity: 1,
            transition: { pathLength: { duration: d, ease: ease.emphasized, delay }, opacity: { duration: 0.01, delay } },
          },
        };
  return (
    <motion.svg
      key={replayKey}
      viewBox="0 0 52 52"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(tone, "shrink-0", className)}
      {...a11y}
    >
      <motion.circle
        cx="26"
        cy="26"
        r="24"
        fill="currentColor"
        stroke="none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.12, transition: { duration: duration.slow, delay: reduced ? 0 : 0.25 } }}
      />
      <motion.circle cx="26" cy="26" r="24" style={{ rotate: -90 }} {...draw(0, duration.deliberate)} />
      {variant === "success" ? (
        <motion.path d="M15 27 l7.5 7.5 L37 19" {...draw(0.38, duration.slow)} />
      ) : (
        <>
          <motion.path d="M18 18 L34 34" {...draw(0.38, duration.base)} />
          <motion.path d="M34 18 L18 34" {...draw(0.5, duration.base)} />
        </>
      )}
    </motion.svg>
  );
}

export { SuccessCheck, type SuccessCheckProps };
