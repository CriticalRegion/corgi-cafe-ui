// Gradient Orbs — original code, inspired by Animata's Blurry Blob (MIT, https://github.com/codse/animata,
// animata/background/blurry-blob.tsx). Written around theme tokens (primary, chart-2,
// chart-3 by default, never a purple-pink pair), three orbs with slow independent drift instead of
// two pulsing blobs, an intensity prop, the drift stops when reduced motion is on, and the layer is
// a positioned background rather than a centred demo box.
import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

export interface GradientOrbsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Up to four CSS colours. Defaults to tokens: primary, chart-2, chart-3. */
  colors?: string[];
  /** 0-1: how saturated the orbs are against the background. */
  intensity?: number;
  /** Blur radius in px. Larger reads softer and more "mesh". */
  blur?: number;
  /** Seconds for one drift cycle. */
  speed?: number;
  /** Set false for a still mesh. */
  animate?: boolean;
}

const layout = [
  { left: "-10%", top: "-20%", size: "60%", path: { x: ["0%", "12%", "-4%", "0%"], y: ["0%", "8%", "14%", "0%"] } },
  { left: "45%", top: "-10%", size: "55%", path: { x: ["0%", "-10%", "6%", "0%"], y: ["0%", "12%", "-6%", "0%"] } },
  { left: "20%", top: "40%", size: "50%", path: { x: ["0%", "8%", "-12%", "0%"], y: ["0%", "-10%", "4%", "0%"] } },
  { left: "65%", top: "45%", size: "45%", path: { x: ["0%", "-8%", "4%", "0%"], y: ["0%", "-6%", "-12%", "0%"] } },
];

function GradientOrbs({
  colors = ["var(--primary)", "var(--chart-2)", "var(--chart-3)"],
  intensity = 0.35,
  blur = 80,
  speed = 24,
  animate = true,
  className,
  ...props
}: GradientOrbsProps) {
  const reduced = useReducedMotionConfig();
  const moving = animate && !reduced;
  const pct = Math.round(Math.min(Math.max(intensity, 0), 1) * 100);

  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} {...props}>
      {colors.slice(0, 4).map((color, i) => {
        const o = layout[i];
        return (
          <motion.div
            key={i}
            className="absolute aspect-square rounded-full"
            style={{
              left: o.left,
              top: o.top,
              width: o.size,
              background: `radial-gradient(circle at center, color-mix(in oklab, ${color} ${pct}%, transparent) 0%, transparent 68%)`,
              filter: `blur(${blur}px)`,
              willChange: moving ? "transform" : undefined,
            }}
            animate={moving ? o.path : { x: "0%", y: "0%" }}
            transition={moving ? { duration: speed + i * 4, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
          />
        );
      })}
    </div>
  );
}

export { GradientOrbs };
