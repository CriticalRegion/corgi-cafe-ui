// ScrollDrivenReveal: original (Hack Design). Elements fade, rise or scale in as they cross the viewport
// using CSS scroll-driven animations (animation-timeline: view()), so it runs off the main thread with
// no JavaScript observers. Browsers without support, and reduced motion, show the content as it is.
import * as React from "react";
import { cn } from "@/lib/utils";

type Preset = "fade" | "rise" | "scale" | "slide-left" | "slide-right";
type ScrollDrivenRevealProps = React.ComponentProps<"div"> & {
  preset?: Preset;
  /** Where in the element's trip through the viewport the reveal happens. Default "entry 0% cover 30%". */
  range?: string;
  as?: "div" | "section" | "li" | "figure" | "article";
};

const css = `
@keyframes hd-sdr-fade { from { opacity: 0 } }
@keyframes hd-sdr-rise { from { opacity: 0; translate: 0 var(--hd-sdr-distance, 24px) } }
@keyframes hd-sdr-scale { from { opacity: 0; scale: 0.94 } }
@keyframes hd-sdr-slide-left { from { opacity: 0; translate: calc(var(--hd-sdr-distance, 24px) * -1) 0 } }
@keyframes hd-sdr-slide-right { from { opacity: 0; translate: var(--hd-sdr-distance, 24px) 0 } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    [data-hd-sdr] { animation: var(--hd-sdr-name) linear both; animation-timeline: view(); animation-range: var(--hd-sdr-range, entry 0% cover 30%); }
  }
}`;

function ScrollDrivenReveal({ preset = "rise", range, as = "div", className, style, children, ...props }: ScrollDrivenRevealProps) {
  const Tag = as as "div";   // same props for every allowed tag
  return (
    <>
      <style href="hd-scroll-driven-reveal" precedence="default">{css}</style>
      <Tag
        data-hd-sdr=""
        className={cn(className)}
        style={{ ...style, ["--hd-sdr-name" as string]: `hd-sdr-${preset}`, ...(range ? { ["--hd-sdr-range" as string]: range } : {}) }}
        {...props}
      >
        {children}
      </Tag>
    </>
  );
}

export { ScrollDrivenReveal, type ScrollDrivenRevealProps };
