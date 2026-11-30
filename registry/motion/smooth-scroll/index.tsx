// SmoothScroll: adapted wrapper (Hack Design) over Lenis (MIT, darkroom.engineering). Eases wheel and
// trackpad scrolling for scroll-story landing pages while keeping native scroll, anchors and keyboard
// scrolling. Off under reduced motion and on touch devices (native scrolling is better there).
import Lenis from "lenis";
import { useReducedMotionConfig } from "motion/react";
import * as React from "react";

type SmoothScrollProps = {
  /** Lerp factor, 0-1. Lower is smoother and slower. Default 0.12. */
  lerp?: number;
  /** Scroll a container instead of the page. */
  wrapper?: React.RefObject<HTMLElement | null>;
  children?: React.ReactNode;
};

const SmoothScrollContext = React.createContext<Lenis | null>(null);
/** The running Lenis instance (null when off), e.g. to scrollTo("#pricing"). */
const useSmoothScroll = () => React.useContext(SmoothScrollContext);

function SmoothScroll({ lerp = 0.12, wrapper, children }: SmoothScrollProps) {
  const reduced = useReducedMotionConfig();
  const [lenis, setLenis] = React.useState<Lenis | null>(null);
  React.useEffect(() => {
    if (reduced || window.matchMedia("(pointer: coarse)").matches) return;
    const instance = new Lenis({ lerp, anchors: true, ...(wrapper?.current ? { wrapper: wrapper.current, content: wrapper.current.firstElementChild as HTMLElement } : {}) });
    let frame = requestAnimationFrame(function raf(t) { instance.raf(t); frame = requestAnimationFrame(raf); });
    setLenis(instance);
    return () => { cancelAnimationFrame(frame); instance.destroy(); setLenis(null); };
  }, [reduced, lerp, wrapper]);
  return <SmoothScrollContext.Provider value={lenis}>{children}</SmoothScrollContext.Provider>;
}

export { SmoothScroll, useSmoothScroll, type SmoothScrollProps };
