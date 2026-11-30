// Flickering Grid — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/flickering-grid.tsx). Changes: colour comes from a token (re-read when
// the theme changes), an optional accent token for a few brighter cells, DPR capped at 2, frames
// throttled to `fps`, the loop stops when off-screen or the tab is hidden, reduced motion draws one
// static frame, and the whole thing renders from one effect instead of re-subscribing every frame.
import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { useShouldAnimate, useTokenColors } from "./use-canvas-env";

export interface FlickeringGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Square size in px. */
  squareSize?: number;
  /** Gap between squares in px. */
  gridGap?: number;
  /** Chance per square per second of picking a new opacity. */
  flickerChance?: number;
  /** Any CSS colour; defaults to the muted-foreground token. */
  color?: string;
  /** Optional second colour for a small share of cells (e.g. var(--primary)). */
  accentColor?: string;
  /** Share of cells (0-1) drawn in accentColor. */
  accentShare?: number;
  /** Highest square opacity. */
  maxOpacity?: number;
  /** Frame cap. 24 is plenty for flicker and halves the cost of 60. */
  fps?: number;
}

function FlickeringGrid({
  squareSize = 4,
  gridGap = 6,
  flickerChance = 0.3,
  color = "var(--muted-foreground)",
  accentColor,
  accentShare = 0.04,
  maxOpacity = 0.3,
  fps = 24,
  className,
  ...props
}: FlickeringGridProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotionConfig();
  const active = useShouldAnimate(containerRef);
  const colors = useTokenColors(containerRef, accentColor ? [color, accentColor] : [color]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !container || !ctx || !colors) return;

    const [base, accent] = colors;
    const rgb = (c: number[]) => `${c[0]}, ${c[1]}, ${c[2]}`;
    const baseRgb = rgb(base);
    const accentRgb = accent ? rgb(accent) : baseRgb;
    const step = squareSize + gridGap;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let squares = new Float32Array(0);
    let isAccent = new Uint8Array(0);
    let raf = 0;
    let last = 0;

    const setup = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      cols = Math.ceil(w / step);
      rows = Math.ceil(h / step);
      squares = new Float32Array(cols * rows);
      isAccent = new Uint8Array(cols * rows);
      for (let i = 0; i < squares.length; i++) {
        squares[i] = Math.random() * maxOpacity;
        isAccent[i] = accent && Math.random() < accentShare ? 1 : 0;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const s = squareSize * dpr;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const k = i * rows + j;
          const o = isAccent[k] ? Math.min(1, squares[k] * 2.2) : squares[k];
          ctx.fillStyle = `rgba(${isAccent[k] ? accentRgb : baseRgb}, ${o})`;
          ctx.fillRect(i * step * dpr, j * step * dpr, s, s);
        }
      }
    };

    const tick = (time: number) => {
      raf = requestAnimationFrame(tick);
      const dt = (time - last) / 1000;
      if (dt < 1 / fps) return;
      last = time;
      const chance = flickerChance * Math.min(dt, 0.25);
      for (let i = 0; i < squares.length; i++) {
        if (Math.random() < chance) squares[i] = Math.random() * maxOpacity;
      }
      draw();
    };

    setup();
    draw();
    const ro = new ResizeObserver(() => {
      setup();
      draw();
    });
    ro.observe(container);
    if (active && !reduced) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [colors, squareSize, gridGap, flickerChance, maxOpacity, accentShare, fps, active, reduced]);

  return (
    <div ref={containerRef} aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)} {...props}>
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}

export { FlickeringGrid };
