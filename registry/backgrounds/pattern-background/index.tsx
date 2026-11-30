// Pattern Background — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/dot-pattern.tsx and grid-pattern.tsx). Changes: one component for dots,
// grid and dashed grid; dots use a single SVG <pattern> instead of one animated <circle> per dot
// (thousands of nodes upstream), so it is static and costs nothing after first paint; colour comes
// from tokens via currentColor (muted-foreground for dots, border for grids); a built-in mask fade (radial, top, bottom, edges); and the
// grid's highlighted squares are kept, tinted with the primary token.
import * as React from "react";
import { cn } from "@/lib/utils";

export type PatternFade = "none" | "radial" | "ellipse" | "top" | "bottom" | "edges";

export interface PatternBackgroundProps extends Omit<React.SVGProps<SVGSVGElement>, "width" | "height" | "offset"> {
  variant?: "dots" | "grid" | "dashed-grid";
  /** Cell size in px. */
  size?: number;
  /** Dot radius in px (dots only). */
  radius?: number;
  /** Offsets the whole pattern so it can line up with your layout grid. */
  offset?: [x: number, y: number];
  /** Grid cells to fill, as [column, row] (grid variants only). */
  squares?: Array<[x: number, y: number]>;
  /** Where the pattern fades out. */
  fade?: PatternFade;
  className?: string;
}

const fades: Record<PatternFade, string | undefined> = {
  none: undefined,
  radial: "radial-gradient(circle at center, black 0%, transparent 70%)",
  ellipse: "radial-gradient(ellipse 60% 55% at 50% 40%, black 20%, transparent 100%)",
  top: "linear-gradient(to bottom, black 0%, transparent 85%)",
  bottom: "linear-gradient(to top, black 0%, transparent 85%)",
  edges: "radial-gradient(ellipse at center, black 45%, transparent 85%)",
};

function PatternBackground({
  variant = "dots",
  size = variant === "dots" ? 16 : 40,
  radius = 1,
  offset = [0, 0],
  squares,
  fade = "radial",
  className,
  style,
  ...props
}: PatternBackgroundProps) {
  const id = React.useId();
  const mask = fades[fade];
  const [ox, oy] = offset;

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 size-full",
        variant === "dots" ? "text-muted-foreground/35" : "text-border",
        className,
      )}
      style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
      {...props}
    >
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" x={ox} y={oy}>
          {variant === "dots" ? (
            <circle cx={size / 2} cy={size / 2} r={radius} fill="currentColor" />
          ) : (
            <path
              d={`M.5 ${size}V.5H${size}`}
              fill="none"
              stroke="currentColor"
              strokeDasharray={variant === "dashed-grid" ? "4 3" : undefined}
            />
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      {variant !== "dots" && squares && (
        <svg x={ox} y={oy} className="overflow-visible">
          {squares.map(([x, y]) => (
            <rect
              key={`${x}-${y}`}
              width={size - 1}
              height={size - 1}
              x={x * size + 1}
              y={y * size + 1}
              className="fill-primary/8"
            />
          ))}
        </svg>
      )}
    </svg>
  );
}

export { PatternBackground };
