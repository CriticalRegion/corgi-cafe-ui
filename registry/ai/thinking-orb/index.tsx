// ThinkingOrb: original (Hack Design), inspired by Jakub Antalik's thinking orbs. A ring of dots that
// breathe in sequence while an agent works, with the step it is on as text. Settles to a solid ring when
// done and to the destructive token on error. Reduced motion: static dots, the text still updates.
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

type ThinkingOrbProps = {
  state?: "thinking" | "done" | "error";
  /** What the agent is doing, e.g. "Searching 14 documents". Announced politely. */
  label: string;
  /** px. Default 28. */
  size?: number;
  dots?: number;
  className?: string;
};

function ThinkingOrb({ state = "thinking", label, size = 28, dots = 10, className }: ThinkingOrbProps) {
  const reduced = useReducedMotionConfig();
  const r = size / 2 - 3, tone = state === "error" ? "text-destructive" : state === "done" ? "text-success" : "text-primary";
  return (
    <div role="status" aria-live="polite" className={cn("inline-flex items-center gap-3", className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className={cn("shrink-0", tone)}>
        {Array.from({ length: dots }, (_, i) => {
          const a = (i / dots) * Math.PI * 2 - Math.PI / 2, cx = size / 2 + r * Math.cos(a), cy = size / 2 + r * Math.sin(a);
          const animate = state === "thinking" && !reduced;
          return (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={size / 14}
              fill="currentColor"
              initial={false}
              animate={animate ? { opacity: [0.2, 1, 0.2], scale: [0.8, 1.15, 0.8] } : { opacity: state === "thinking" ? 0.5 : 1, scale: 1 }}
              transition={animate ? { duration: 1.4, repeat: Infinity, delay: (i / dots) * 1.4, ease: "easeInOut" } : { duration: 0.2 }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            />
          );
        })}
      </svg>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

export { ThinkingOrb, type ThinkingOrbProps };
