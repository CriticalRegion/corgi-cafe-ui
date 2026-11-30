// Light Rays — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/light-rays.tsx). Changes: colour is a token (primary by default) mixed
// with color-mix instead of a hardcoded rgba, normal blending so it also shows on light themes
// (mix-blend-screen vanished there), rays seeded once on mount and started mid-cycle (negative delay) so the hero is never empty, an `origin` prop for where the light
// comes from, and reduced motion renders the rays still at a fixed strength.
import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

export interface LightRaysProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of rays. 5-9 looks natural. */
  count?: number;
  /** Any CSS colour; defaults to the primary token. */
  color?: string;
  /** 0-1: peak strength of each ray. */
  intensity?: number;
  /** Blur in px. */
  blur?: number;
  /** Seconds per sway-and-fade cycle. */
  speed?: number;
  /** Ray length as a CSS length. */
  length?: string;
  /** Horizontal position of the light source, as a percentage. */
  origin?: number;
}

type Ray = { left: number; rotate: number; width: number; swing: number; delay: number; duration: number; peak: number };

function makeRays(count: number, cycle: number, origin: number): Ray[] {
  return Array.from({ length: count }, (_, i) => {
    const spread = (i / Math.max(count - 1, 1) - 0.5) * 2; // -1..1, evenly fanned
    return {
      left: Math.min(92, Math.max(8, origin + spread * 30 + (Math.random() - 0.5) * 10)),
      rotate: spread * 24 + (Math.random() - 0.5) * 8,
      width: 120 + Math.random() * 140,
      swing: 0.8 + Math.random() * 1.6,
      delay: Math.random() * cycle,
      duration: cycle * (0.75 + Math.random() * 0.5),
      peak: 0.6 + Math.random() * 0.4,
    };
  });
}

function LightRays({
  count = 7,
  color = "var(--primary)",
  intensity = 0.45,
  blur = 36,
  speed = 14,
  length = "75%",
  origin = 50,
  className,
  style,
  ...props
}: LightRaysProps) {
  const reduced = useReducedMotionConfig();
  const [rays] = React.useState(() => makeRays(count, Math.max(speed, 1), origin));
  const strong = `color-mix(in oklab, ${color} ${Math.round(intensity * 100)}%, transparent)`;
  const glow = `color-mix(in oklab, ${color} ${Math.round(intensity * 45)}%, transparent)`;

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 isolate overflow-hidden rounded-[inherit]", className)}
      style={style}
      {...props}
    >
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(ellipse 60% 45% at ${origin}% -5%, ${glow}, transparent 70%)` }}
      />
      {rays.map((ray, i) => (
        <motion.div
          key={i}
          className="absolute -top-[10%] origin-top -translate-x-1/2 rounded-full"
          style={{
            left: `${ray.left}%`,
            width: ray.width,
            height: length,
            background: `linear-gradient(to bottom, ${strong}, transparent)`,
            filter: `blur(${blur}px)`,
          }}
          initial={{ rotate: ray.rotate, opacity: reduced ? ray.peak * 0.45 : ray.peak * 0.5 }}
          animate={
            reduced
              ? { rotate: ray.rotate, opacity: ray.peak * 0.45 }
              : { opacity: [0, ray.peak, 0], rotate: [ray.rotate - ray.swing, ray.rotate + ray.swing, ray.rotate - ray.swing] }
          }
          transition={
            reduced
              ? { duration: 0 }
              : { duration: ray.duration, delay: -ray.delay, repeat: Infinity, repeatDelay: ray.duration * 0.1, ease: "easeInOut" }
          }
        />
      ))}
    </div>
  );
}

export { LightRays };
