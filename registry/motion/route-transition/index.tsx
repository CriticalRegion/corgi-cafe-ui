// RouteTransition + useViewTransition — original (Hack Design), inspired by Motion's AnimatePresence
// "wait" example (MIT, https://github.com/motiondivision/motion, dev/react/src/examples/AnimatePresence-wait.tsx)
// and the React Router view-transition pattern. Two ways to animate a page/route change while the
// layout (nav, sidebar) stays put:
//   1. <RouteTransition routeKey={pathname}>: Motion AnimatePresence, works everywhere.
//   2. useViewTransition(): wraps a state update in document.startViewTransition (native snapshot
//      crossfade, also animates shared elements via view-transition-name); falls back to a plain update.
// Both respect reduced motion. Focus moves to the new page's heading so keyboard and screen-reader
// users land on the new content.
import * as React from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { distance, duration, ease } from "@/lib/motion";
import "./route-transition.css";

type RouteTransitionProps = {
  /** Usually the pathname. A change triggers exit-then-enter. */
  routeKey: string;
  children: React.ReactNode;
  className?: string;
  /** Move focus to the first h1/h2 (or [data-route-focus]) of the new page. Default true. */
  manageFocus?: boolean;
};

function focusHeading(root: HTMLElement | null) {
  const el = root?.querySelector<HTMLElement>("[data-route-focus], h1, h2");
  if (!el) return;
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

function RouteTransition({ routeKey, children, className, manageFocus = true }: RouteTransitionProps) {
  const reduced = useReducedMotionConfig();
  const ref = React.useRef<HTMLDivElement>(null);
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        ref={ref}
        className={className}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.small }}
        animate={{ opacity: 1, y: 0, transition: { duration: reduced ? duration.fast : duration.base, ease: ease.emphasized } }}
        exit={reduced ? { opacity: 0, transition: { duration: duration.instant } } : { opacity: 0, y: -distance.nudge, transition: { duration: duration.fast, ease: ease.exit } }}
        // Fires for enter and exit; only the enter target has opacity 1.
        onAnimationComplete={(def) => manageFocus && (def as { opacity?: number }).opacity === 1 && focusHeading(ref.current)}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Returns `transition(update)`: runs a React state update inside a View Transition when supported and
 * motion is allowed, otherwise runs it directly. Give the animated region `style={{ viewTransitionName: "hd-route" }}`
 * (or spread `viewTransitionRegion`) to get the token timings from route-transition.css.
 */
function useViewTransition() {
  const reduced = useReducedMotionConfig();
  const supported = typeof document !== "undefined" && "startViewTransition" in document;
  const transition = React.useCallback(
    (update: () => void) => {
      if (!supported || reduced) {
        update();
        return;
      }
      document.startViewTransition(() => flushSync(update));
    },
    [supported, reduced],
  );
  return { transition, supported };
}

const viewTransitionRegion = { style: { viewTransitionName: "hd-route" } } as const;

export { RouteTransition, useViewTransition, viewTransitionRegion, type RouteTransitionProps };
