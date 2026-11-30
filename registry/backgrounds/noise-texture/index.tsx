// Noise Texture — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/noise-texture.tsx). Changes: the grain is painted in currentColor
// (feFlood + feComposite) instead of grey-on-black, so text-foreground grain works in light and
// dark themes alike; opacity and contrast props replace the slope/dark-mode opacity hack; and an
// optional mix-blend mode for laying grain over gradients and images.
import * as React from "react";
import { cn } from "@/lib/utils";

export interface NoiseTextureProps extends React.ComponentProps<"svg"> {
  /** feTurbulence baseFrequency. Higher = finer grain. 0.6-0.9 reads as film grain. */
  frequency?: number;
  /** feTurbulence numOctaves. More = more detail, more cost. */
  octaves?: number;
  /** How hard the grain is clipped. 1 = soft haze, 3-4 = crisp specks. */
  contrast?: number;
  /** Overall strength. Keep it between 0.04 and 0.15. */
  opacity?: number;
  /** CSS mix-blend-mode for grain over colour or images (e.g. "overlay", "soft-light"). */
  blend?: React.CSSProperties["mixBlendMode"];
  className?: string;
}

function NoiseTexture({
  frequency = 0.75,
  octaves = 3,
  contrast = 3,
  opacity = 0.08,
  blend,
  className,
  style,
  ...props
}: NoiseTextureProps) {
  const id = React.useId();
  const intercept = -(contrast - 1) * 0.5;

  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none absolute inset-0 size-full text-foreground select-none", className)}
      style={{ opacity, mixBlendMode: blend, ...style }}
      {...props}
    >
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves={octaves} stitchTiles="stitch" result="noise" />
        <feColorMatrix
          in="noise"
          type="matrix"
          values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${contrast} 0 0 0 ${intercept}`}
          result="grain"
        />
        <feFlood floodColor="currentColor" result="ink" />
        <feComposite in="ink" in2="grain" operator="in" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

export { NoiseTexture };
