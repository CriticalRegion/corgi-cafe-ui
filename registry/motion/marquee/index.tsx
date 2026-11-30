// Marquee — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/marquee.tsx). Changes: keyframes shipped beside the component (marquee.css)
// instead of a global Tailwind config, duplicate copies are aria-hidden and inert, pauses on hover AND
// keyboard focus, optional pause button (WCAG 2.2.2), soft edge fade via mask, and reduced motion renders
// a single static, horizontally scrollable row.
import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { PauseIcon, PlayIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import "./marquee.css";

type MarqueeProps = {
  children: React.ReactNode;
  className?: string;
  /** Seconds for one full loop of the content. Default 40. */
  duration?: number;
  /** Gap between items and between copies, CSS length. Default 1rem. */
  gap?: string;
  reverse?: boolean;
  vertical?: boolean;
  pauseOnHover?: boolean;
  /** Copies of the content in the track. Raise it if the content is narrower than the container. */
  repeat?: number;
  /** Fade the edges with a mask. */
  fade?: boolean;
  /** Show a pause/play button (recommended when it runs next to reading content). */
  controls?: boolean;
  /** Accessible name for the region, e.g. "Customer logos". */
  label: string;
};

function Marquee({
  children,
  className,
  duration = 40,
  gap = "1rem",
  reverse = false,
  vertical = false,
  pauseOnHover = true,
  repeat = 2,
  fade = true,
  controls = false,
  label,
}: MarqueeProps) {
  const reduced = useReducedMotionConfig();
  const [paused, setPaused] = React.useState(false);
  const style = { "--duration": `${duration}s`, "--gap": gap } as React.CSSProperties;
  const mask = fade
    ? vertical
      ? "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)"
      : "linear-gradient(to right, transparent, black 8%, black 92%, transparent)"
    : undefined;

  if (reduced) {
    return (
      <section aria-label={label} className={cn("overflow-auto", className)} style={style}>
        <div className={cn("flex w-max gap-(--gap) p-2", vertical && "flex-col")}>{children}</div>
      </section>
    );
  }

  return (
    <section aria-label={label} className={cn("flex flex-col", className)}>
      <div
        className={cn("hd-marquee flex gap-(--gap) overflow-hidden p-2", vertical ? "h-full flex-col" : "flex-row")}
        style={{ ...style, maskImage: mask, WebkitMaskImage: mask }}
        data-vertical={vertical || undefined}
        data-reverse={reverse || undefined}
        data-pause-on-hover={pauseOnHover || undefined}
        data-paused={paused || undefined}
      >
        {Array.from({ length: repeat }, (_, i) => (
          <div
            key={i}
            aria-hidden={i > 0 || undefined}
            inert={i > 0 || undefined}
            className={cn("hd-marquee-track flex shrink-0 justify-around gap-(--gap)", vertical ? "flex-col" : "flex-row")}
          >
            {children}
          </div>
        ))}
      </div>
      {controls && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play scrolling content" : "Pause scrolling content"}
          className="mt-1 mr-2 grid size-7 self-end cursor-pointer place-items-center rounded-full border border-border bg-background/90 text-muted-foreground outline-none hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
        >
          {paused ? <PlayIcon className="size-3.5" /> : <PauseIcon className="size-3.5" />}
        </button>
      )}
    </section>
  );
}

export { Marquee, type MarqueeProps };
