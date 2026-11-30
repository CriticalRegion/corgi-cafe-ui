// Helpers for canvas/WebGL backgrounds: read theme tokens as numbers, and know when to animate.
import * as React from "react";

export type RGBA = [r: number, g: number, b: number, a: number];

let probeCtx: CanvasRenderingContext2D | null | undefined;

/** Resolve any CSS colour (including var(--token) and color-mix) to 0-255 RGBA, in the context of `el`. */
export function resolveColor(el: HTMLElement, color: string): RGBA {
  const probe = document.createElement("span");
  probe.style.color = color;
  probe.style.display = "none";
  el.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  if (probeCtx === undefined) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    probeCtx = c.getContext("2d", { willReadFrequently: true });
  }
  if (!probeCtx) return [128, 128, 128, 1];
  probeCtx.clearRect(0, 0, 1, 1);
  probeCtx.fillStyle = computed;
  probeCtx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a / 255];
}

/** Re-resolves `colors` whenever the theme (data-theme / class on <html>) changes. */
export function useTokenColors(ref: React.RefObject<HTMLElement | null>, colors: string[]): RGBA[] | null {
  const [resolved, setResolved] = React.useState<RGBA[] | null>(null);
  const key = colors.join("|");
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setResolved(key.split("|").map((c) => resolveColor(el, c)));
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    return () => mo.disconnect();
  }, [ref, key]);
  return resolved;
}

/** True while the element is on screen and the tab is visible. */
export function useShouldAnimate(ref: React.RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = React.useState(false);
  const [pageVisible, setPageVisible] = React.useState(true);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false), { threshold: 0 });
    io.observe(el);
    const onVis = () => setPageVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ref]);
  return inView && pageVisible;
}
