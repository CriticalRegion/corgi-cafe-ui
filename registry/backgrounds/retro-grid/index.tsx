// Retro Grid — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/retro-grid.tsx). Upstream renders a WebGL shader with a CSS fallback;
// this keeps only the CSS path (perspective + rotateX + a scrolling line gradient), which is a
// fraction of the code, needs no GL context and is composited by the browser. Changes: line colour
// comes from tokens instead of gray, the white/black overlay is replaced by a mask that fades the
// grid out toward the horizon (works on any background), and
// reduced motion stops the scroll (also via the gallery's MotionConfig).
import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

export interface RetroGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Tilt of the floor in degrees. */
  angle?: number;
  /** Cell size in px. */
  cellSize?: number;
  /** Line colour; defaults to the border token mixed toward foreground so it shows in every theme. */
  lineColor?: string;
  /** Overall opacity. */
  opacity?: number;
  /** Seconds for one cell-height scroll loop. */
  speed?: number;
}

const KEYFRAMES = `@keyframes hd-retro-grid-scroll { from { transform: translateY(-50%); } to { transform: translateY(0); } }`;

function RetroGrid({
  angle = 65,
  cellSize = 60,
  lineColor = "color-mix(in oklab, var(--border) 55%, var(--foreground))",
  opacity = 0.5,
  speed = 15,
  className,
  style,
  ...props
}: RetroGridProps) {
  const reduced = useReducedMotionConfig();

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden [perspective:200px]", className)}
      style={{
        opacity,
        maskImage: "linear-gradient(to bottom, transparent 35%, black 75%)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent 35%, black 75%)",
        ...style,
      }}
      {...props}
    >
      <style>{KEYFRAMES}</style>
      <div className="absolute inset-0" style={{ transform: `rotateX(${angle}deg)` }}>
        <div
          className="absolute inset-[0%_0px] ml-[-200%] h-[300vh] w-[600vw] origin-[100%_0_0] motion-reduce:animate-none"
          style={{
            backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 0), linear-gradient(to bottom, ${lineColor} 1px, transparent 0)`,
            backgroundSize: `${cellSize}px ${cellSize}px`,
            backgroundRepeat: "repeat",
            transform: "translateY(-50%)",
            animation: reduced ? "none" : `hd-retro-grid-scroll ${speed}s linear infinite`,
          }}
        />
      </div>
    </div>
  );
}

export { RetroGrid };
