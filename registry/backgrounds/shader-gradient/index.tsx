// ShaderGradient: adapted wrapper (Hack Design) over Paper Shaders' MeshGradient (Apache-2.0, Paper).
// A slow GPU mesh gradient with grain for one hero, coloured from the theme's tokens at runtime so every
// theme and mode recolours it. Reduced motion: a still frame.
import { MeshGradient } from "@paper-design/shaders-react";
import { useReducedMotionConfig } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

type ShaderGradientProps = {
  /** Tokens to blend, in order. Default primary, chart-2, chart-3, background. */
  tokens?: string[];
  /** 0 is still. Default 0.25. */
  speed?: number;
  distortion?: number;
  swirl?: number;
  /** Film grain on top, 0-1. Default 0.15. */
  grain?: number;
  className?: string;
  children?: React.ReactNode;
};

function ShaderGradient({ tokens = ["--primary", "--chart-2", "--chart-3", "--background"], speed = 0.25, distortion = 0.8, swirl = 0.3, grain = 0.15, className, children }: ShaderGradientProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionConfig();
  const [colors, setColors] = React.useState<string[] | null>(null);
  React.useEffect(() => {
    const read = () => { const s = getComputedStyle(ref.current ?? document.documentElement); setColors(tokens.map((t) => s.getPropertyValue(t).trim()).filter(Boolean)); };
    read();
    const mo = new MutationObserver(read);   // theme or dark-mode switches on <html>
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => mo.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the token names, not the array identity
  }, [tokens.join(",")]);
  return (
    <div ref={ref} className={cn("relative isolate overflow-hidden bg-background", className)}>
      {colors && <MeshGradient aria-hidden className="absolute inset-0 -z-10 size-full" colors={colors} speed={reduced ? 0 : speed} distortion={distortion} swirl={swirl} grainOverlay={grain} />}
      {children}
    </div>
  );
}

export { ShaderGradient, type ShaderGradientProps };
