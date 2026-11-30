// TiltCard — adapted from motion-primitives Tilt and Spotlight (MIT, https://github.com/ibelick/motion-primitives,
// components/core/tilt.tsx, components/core/spotlight.tsx). Changes: one component with both effects,
// a 6deg default (was 15), a soft radial spotlight in the primary token instead of a white blur blob,
// a 1px border highlight that follows the pointer, fine pointers only, reduced motion = flat card.
import * as React from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotionConfig, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

type TiltCardProps = {
  children: React.ReactNode;
  className?: string;
  /** Max rotation in degrees. 4-8 reads as depth; more reads as a gimmick. */
  maxTilt?: number;
  /** Show the pointer-following light. */
  spotlight?: boolean;
  /** Spotlight radius in px. */
  spotlightSize?: number;
};

function TiltCard({ children, className, maxTilt = 6, spotlight = true, spotlightSize = 260 }: TiltCardProps) {
  const reduced = useReducedMotionConfig();
  const ref = React.useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const hover = useMotionValue(0);
  const springCfg = { visualDuration: 0.35, bounce: 0.15 };
  const sx = useSpring(px, springCfg);
  const sy = useSpring(py, springCfg);
  const sHover = useSpring(hover, { visualDuration: 0.25, bounce: 0 });
  const rotateX = useTransform(sy, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(sx, [0, 1], [-maxTilt, maxTilt]);
  const lx = useTransform(px, (v) => `${v * 100}%`);
  const ly = useTransform(py, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${lx} ${ly}, color-mix(in oklab, var(--primary) 12%, transparent), transparent 70%)`;
  const edge = useMotionTemplate`radial-gradient(${spotlightSize * 0.8}px circle at ${lx} ${ly}, color-mix(in oklab, var(--primary) 55%, transparent), transparent 70%)`;

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
    hover.set(1);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    hover.set(0);
  };

  return (
    <div style={{ perspective: 900 }} className={cn("group/tilt", className)}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative h-full rounded-xl border border-border bg-card text-card-foreground shadow-raised"
      >
        {spotlight && (
          <>
            {/* Border highlight: a masked gradient only visible on the 1px border ring. */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute -inset-px rounded-[inherit] p-px"
              style={{
                background: edge,
                opacity: sHover,
                mask: "linear-gradient(black, black) content-box exclude, linear-gradient(black, black)",
              }}
            />
            <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: light, opacity: sHover }} />
          </>
        )}
        <div className="relative">{children}</div>
      </motion.div>
    </div>
  );
}

export { TiltCard, type TiltCardProps };
