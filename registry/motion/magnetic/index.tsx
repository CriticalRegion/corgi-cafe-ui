// Magnetic + Pressable — Magnetic adapted from motion-primitives (MIT, https://github.com/ibelick/motion-primitives,
// components/core/magnetic.tsx). Changes: pointer-move on the element (no document listener per instance),
// fine pointers only (touch never drifts), reduced motion disables the pull, default strength lowered to a
// subtle 0.3, spring from lib/motion. Pressable is original: a tiny scale-down on press for any element.
import * as React from "react";
import { motion, useMotionValue, useReducedMotionConfig, useSpring, type SpringOptions } from "motion/react";
import { cn } from "@/lib/utils";

type MagneticProps = {
  children: React.ReactNode;
  /** Fraction of the pointer offset the child follows. 0.2-0.4 is tasteful. */
  intensity?: number;
  /** Extra hit area in px around the child where the pull starts. */
  range?: number;
  springOptions?: SpringOptions;
  className?: string;
};

const MAGNET_SPRING: SpringOptions = { visualDuration: 0.3, bounce: 0.3 };

function useFinePointer() {
  const [fine, setFine] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setFine(mq.matches);
    const on = () => setFine(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return fine;
}

function Magnetic({ children, intensity = 0.3, range = 24, springOptions = MAGNET_SPRING, className }: MagneticProps) {
  const reduced = useReducedMotionConfig();
  const fine = useFinePointer();
  const active = fine && !reduced;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, springOptions);
  const sy = useSpring(y, springOptions);
  const inner = React.useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (!active || !inner.current) return;
    const r = inner.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * intensity);
    y.set((e.clientY - (r.top + r.height / 2)) * intensity);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    // The padded wrapper is the magnetic field; negative margin keeps layout unchanged.
    <div
      className={cn("inline-block", className)}
      style={{ padding: range, margin: -range }}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      <motion.div ref={inner} className="inline-block" style={active ? { x: sx, y: sy } : undefined}>
        {children}
      </motion.div>
    </div>
  );
}

type PressableProps = React.ComponentProps<typeof motion.div> & {
  /** Scale while pressed. 0.97 for buttons, 0.985 for large cards. */
  pressScale?: number;
};

/** Wrap any clickable element to give it a small physical press on pointer down. */
function Pressable({ pressScale = 0.97, className, children, ...props }: PressableProps) {
  const reduced = useReducedMotionConfig();
  return (
    <motion.div
      className={cn("inline-block", className)}
      whileTap={reduced ? undefined : { scale: pressScale }}
      transition={{ type: "spring", visualDuration: 0.15, bounce: 0.2 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export { Magnetic, Pressable, type MagneticProps, type PressableProps };
