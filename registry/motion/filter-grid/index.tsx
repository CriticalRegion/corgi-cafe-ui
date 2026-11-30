// FlipGrid / FlipItem — original (Hack Design), inspired by Motion's layout and AnimatePresence
// popLayout examples (MIT, https://github.com/motiondivision/motion, dev/react/src/examples/
// AnimatePresence-layout-animations-siblings.tsx). FLIP for filtered, sorted or shuffled collections:
// surviving items glide to their new cell, removed items pop out of flow so siblings move immediately.
import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, spring } from "@/lib/motion";

type FlipGridProps = {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol";
  /** Shown (with a fade) when there are no children. */
  empty?: React.ReactNode;
};

function FlipGrid({ children, className, as = "div", empty }: FlipGridProps) {
  const Comp = as;
  const count = React.Children.count(children);
  return (
    <LayoutGroup>
      <Comp className={cn("relative", className)}>
        <AnimatePresence mode="popLayout" initial={false}>
          {children}
        </AnimatePresence>
      </Comp>
      <AnimatePresence initial={false}>
        {count === 0 && empty != null && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: duration.base, ease: ease.standard, delay: duration.fast } }}
            exit={{ opacity: 0, transition: { duration: duration.instant } }}
          >
            {empty}
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}

type FlipItemProps = Omit<React.ComponentProps<typeof motion.div>, "layout" | "children"> & {
  children: React.ReactNode;
  as?: "div" | "li";
};

function FlipItem({ children, className, as = "div", ref, ...props }: FlipItemProps) {
  const reduced = useReducedMotionConfig();
  const Comp = as === "li" ? motion.li : motion.div;
  return (
    <Comp
      ref={ref as never}
      layout={reduced ? false : "position"}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1, transition: reduced ? { duration: duration.fast } : spring.smooth }}
      exit={reduced ? { opacity: 0, transition: { duration: duration.instant } } : { opacity: 0, scale: 0.92, transition: { duration: duration.fast, ease: ease.exit } }}
      transition={spring.smooth}
      className={className}
      {...(props as object)}
    >
      {children}
    </Comp>
  );
}

export { FlipGrid, FlipItem, type FlipGridProps, type FlipItemProps };
