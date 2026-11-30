// Particles — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/particles.tsx). Changes: colour is a token re-read on theme change
// (the upstream hex parser could not take var()), the pointer is tracked with one passive listener
// in a ref instead of React state on every mousemove, ResizeObserver instead of window resize,
// DPR capped at 2, the loop stops when off-screen or the tab is hidden, an optional `twinkle` for a
// starfield, and reduced motion draws one still frame.
import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { useShouldAnimate, useTokenColors } from "./use-canvas-env";

export interface ParticlesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of particles. Scale it with area: about 1 per 6,000px² is calm. */
  quantity?: number;
  /** Higher = particles react less to the pointer. 0 disables the pointer effect. */
  staticity?: number;
  /** Higher = slower easing toward the pointer offset. */
  ease?: number;
  /** Base radius in px. */
  size?: number;
  /** Any CSS colour; defaults to the foreground token. */
  color?: string;
  /** Constant drift per frame (px). */
  vx?: number;
  vy?: number;
  /** Starfield mode: particles slowly pulse their brightness. */
  twinkle?: boolean;
}

type Dot = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  r: number;
  alpha: number;
  target: number;
  dx: number;
  dy: number;
  magnetism: number;
  phase: number;
};

function Particles({
  quantity = 80,
  staticity = 50,
  ease = 50,
  size = 0.4,
  color = "var(--foreground)",
  vx = 0,
  vy = 0,
  twinkle = false,
  className,
  ...props
}: ParticlesProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotionConfig();
  const active = useShouldAnimate(containerRef);
  const colors = useTokenColors(containerRef, [color]);
  const pointer = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    if (!staticity) return;
    const onMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      if (Math.abs(x) < r.width / 2 && Math.abs(y) < r.height / 2) pointer.current = { x, y };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [staticity]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !container || !ctx || !colors) return;
    const [cr, cg, cb] = colors[0];
    let w = 0;
    let h = 0;
    let dots: Dot[] = [];
    let raf = 0;

    const make = (): Dot => ({
      x: Math.random() * w,
      y: Math.random() * h,
      tx: 0,
      ty: 0,
      r: Math.floor(Math.random() * 2) + size,
      alpha: reduced ? 1 : 0,
      target: Number((Math.random() * 0.6 + 0.1).toFixed(2)),
      dx: (Math.random() - 0.5) * 0.1,
      dy: (Math.random() - 0.5) * 0.1,
      magnetism: 0.1 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
    });

    const setup = () => {
      w = container.clientWidth;
      h = container.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = Array.from({ length: quantity }, make);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const a = twinkle ? d.alpha * (0.55 + 0.45 * Math.sin(time / 900 + d.phase)) : d.alpha;
        ctx.beginPath();
        ctx.arc(d.x + d.tx, d.y + d.ty, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${reduced ? d.target : a})`;
        ctx.fill();
      }
    };

    const step = () => {
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const edge = Math.min(d.x + d.tx - d.r, w - d.x - d.tx - d.r, d.y + d.ty - d.r, h - d.y - d.ty - d.r);
        const fade = Math.max(0, edge / 20);
        if (fade > 1) d.alpha = Math.min(d.target, d.alpha + 0.02);
        else d.alpha = d.target * fade;
        d.x += d.dx + vx;
        d.y += d.dy + vy;
        if (staticity) {
          d.tx += (pointer.current.x / (staticity / d.magnetism) - d.tx) / ease;
          d.ty += (pointer.current.y / (staticity / d.magnetism) - d.ty) / ease;
        }
        if (d.x < -d.r || d.x > w + d.r || d.y < -d.r || d.y > h + d.r) dots[i] = make();
      }
    };

    const tick = (time: number) => {
      step();
      draw(time);
      raf = requestAnimationFrame(tick);
    };

    setup();
    draw(performance.now());
    const ro = new ResizeObserver(() => {
      setup();
      draw(performance.now());
    });
    ro.observe(container);
    if (active && !reduced) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [colors, quantity, staticity, ease, size, vx, vy, twinkle, active, reduced]);

  return (
    <div ref={containerRef} aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)} {...props}>
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}

export { Particles };
