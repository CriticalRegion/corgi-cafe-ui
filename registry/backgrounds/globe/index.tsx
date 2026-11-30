// Globe — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/globe.tsx), rendered with cobe (MIT, Shu Ding). Changes: ported to
// cobe 2 (our own requestAnimationFrame loop calling globe.update instead of onRender), base, marker
// and glow colours are read from theme tokens and the light/dark switch is derived from the
// background luminance (both re-read on theme change), sized with a ResizeObserver, the loop stops
// when off-screen or the tab is hidden, drag-to-spin uses pointer capture (mouse, pen and touch),
// keyboard arrows rotate it when focusable, and reduced motion keeps it still unless dragged.
import * as React from "react";
import createGlobe from "cobe";
import type { Arc, Marker } from "cobe";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { useShouldAnimate, useTokenColors } from "./use-canvas-env";

export type GlobeMarker = { location: [lat: number, lng: number]; size?: number };
export type GlobeArc = { from: [lat: number, lng: number]; to: [lat: number, lng: number] };

export interface GlobeProps {
  markers?: GlobeMarker[];
  arcs?: GlobeArc[];
  /** Base (land dot) colour; any CSS colour. Defaults to the muted-foreground token. */
  baseColor?: string;
  /** Marker and arc colour. Defaults to the primary token. */
  markerColor?: string;
  /** Atmosphere glow. Defaults to the background token. */
  glowColor?: string;
  /** Radians per frame of idle spin. */
  speed?: number;
  /** Tilt toward the viewer, radians. */
  theta?: number;
  /** Starting rotation, radians. Use it to face a region (about -1.8 faces Europe). */
  phi?: number;
  /** Map dot density. 16,000 looks crisp; 8,000 halves the cost. */
  mapSamples?: number;
  /** Pass stable arrays (module constants or useMemo): a new array rebuilds the globe. */
  /** Accessible description; when set the globe is focusable and arrow keys rotate it. */
  label?: string;
  className?: string;
}

const NO_MARKERS: GlobeMarker[] = [];
const NO_ARCS: GlobeArc[] = [];

const toUnit = (c: number[]) => [c[0] / 255, c[1] / 255, c[2] / 255] as [number, number, number];
const luminance = (c: number[]) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;

function Globe({
  markers = NO_MARKERS,
  arcs = NO_ARCS,
  baseColor = "var(--muted-foreground)",
  markerColor = "var(--primary)",
  glowColor = "var(--background)",
  speed = 0.003,
  theta = 0.3,
  phi = 0,
  mapSamples = 16000,
  label,
  className,
}: GlobeProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotionConfig();
  const active = useShouldAnimate(wrapRef);
  const colors = useTokenColors(wrapRef, [baseColor, markerColor, glowColor, "var(--background)"]);
  const rotation = React.useRef(phi);
  const drag = React.useRef<{ x: number; start: number } | null>(null);
  const redraw = React.useRef<() => void>(() => {});
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || !colors) return;
    const [base, marker, glow, bg] = colors;
    const dark = luminance(bg) < 0.5;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = wrap.clientWidth;

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: width * dpr,
      height: width * dpr,
      phi: rotation.current,
      theta,
      dark: dark ? 1 : 0,
      diffuse: dark ? 1.2 : 1.6,
      mapSamples,
      mapBrightness: dark ? 4 : 8,
      mapBaseBrightness: 0,
      baseColor: dark ? toUnit(base).map((v) => v * 0.6) as [number, number, number] : [1, 1, 1],
      markerColor: toUnit(marker),
      glowColor: toUnit(glow),
      arcColor: toUnit(marker),
      arcWidth: 0.6,
      arcHeight: 0.25,
      markers: markers.map<Marker>((m) => ({ location: m.location, size: m.size ?? 0.05 })),
      arcs: arcs.map<Arc>((a) => ({ from: a.from, to: a.to })),
      opacity: 0.9,
    });
    const draw = () => globe.update({ phi: rotation.current, width: width * dpr, height: width * dpr });
    redraw.current = draw;

    const ro = new ResizeObserver(() => {
      width = wrap.clientWidth;
      draw();
    });
    ro.observe(wrap);
    setReady(true);

    let raf = 0;
    const tick = () => {
      if (!drag.current) rotation.current += speed;
      draw();
      raf = requestAnimationFrame(tick);
    };
    if (active && !reduced) raf = requestAnimationFrame(tick);
    else draw();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      globe.destroy();
      redraw.current = () => {};
    };
  }, [colors, markers, arcs, theta, mapSamples, speed, active, reduced]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, start: rotation.current };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return;
    rotation.current = drag.current.start + (e.clientX - drag.current.x) / 200;
    if (reduced || !active) redraw.current();
  };
  const endDrag = () => {
    drag.current = null;
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    rotation.current += e.key === "ArrowLeft" ? -0.15 : 0.15;
    redraw.current();
  };

  return (
    <div ref={wrapRef} className={cn("relative mx-auto aspect-square w-full max-w-[600px]", className)}>
      <canvas
        ref={canvasRef}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        tabIndex={label ? 0 : undefined}
        className={cn(
          "size-full cursor-grab touch-pan-y rounded-full transition-opacity duration-500 ease-standard active:cursor-grabbing [contain:layout_paint_size]",
          ready ? "opacity-100" : "opacity-0",
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={label ? onKeyDown : undefined}
      />
    </div>
  );
}

export { Globe };
