// StickyStory + Parallax — original (Hack Design), inspired by Motion's scroll-linked examples
// (https://motion.dev/examples, useScroll/useTransform) and the "scrollytelling" pattern.
// StickyStory: text steps scroll past a sticky visual that crossfades to match the active step.
// Parallax: a layer that drifts slower or faster than scroll. Both accept a scroll container ref.
// Reduced motion: no drift, and the visual swaps with a short fade.
import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotionConfig, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";

type Step = { id: string; title: React.ReactNode; body: React.ReactNode; visual: React.ReactNode };

type StickyStoryProps = {
  steps: Step[];
  /** Scroll container. Omit when the page scrolls. */
  container?: React.RefObject<HTMLElement | null>;
  className?: string;
  /** Called when the active step changes. */
  onStepChange?: (index: number) => void;
};

function StepBlock({ step, index, container, onActive, active }: { step: Step; index: number; container?: React.RefObject<HTMLElement | null>; onActive: (i: number) => void; active: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null);
  // Active when the block crosses the middle band of the viewport/container.
  const inView = useInView(ref, { root: container as React.RefObject<Element> | undefined, margin: "-45% 0px -45% 0px" });
  React.useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);
  return (
    <div ref={ref} className={cn("flex flex-col justify-center py-16", container ? "min-h-[70%]" : "min-h-[70vh]")} aria-current={active ? "step" : undefined}>
      <div className={cn("transition-opacity duration-300 ease-standard motion-reduce:transition-none", active ? "opacity-100" : "opacity-70")}>
        <h4 className="font-display text-xl font-semibold">{step.title}</h4>
        <div className="mt-2 text-sm text-muted-foreground">{step.body}</div>
      </div>
    </div>
  );
}

function StickyStory({ steps, container, className, onStepChange }: StickyStoryProps) {
  const reduced = useReducedMotionConfig();
  const [active, setActive] = React.useState(0);
  const onActive = React.useCallback(
    (i: number) => {
      setActive(i);
      onStepChange?.(i);
    },
    [onStepChange],
  );
  return (
    <div className={cn("grid grid-cols-1 gap-8 md:grid-cols-2", className)}>
      <div className="order-2 md:order-1">
        {steps.map((s, i) => (
          <StepBlock key={s.id} step={s} index={i} container={container} onActive={onActive} active={i === active} />
        ))}
      </div>
      <div className="order-1 md:order-2">
        <div className="sticky top-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-card">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={steps[active]?.id}
                className="absolute inset-0"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: duration.slow, ease: ease.emphasized } }}
                exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
              >
                {steps[active]?.visual}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
            {steps.map((s, i) => (
              <span key={s.id} className={cn("h-1 rounded-full transition-all duration-300 ease-standard motion-reduce:transition-none", i === active ? "w-6 bg-primary" : "w-1.5 bg-border")} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

type ParallaxProps = {
  children: React.ReactNode;
  /** Fraction of scroll distance to drift. Positive drifts up (slower than scroll), negative down. 0.1-0.3 is tasteful. */
  speed?: number;
  container?: React.RefObject<HTMLElement | null>;
  className?: string;
};

function Parallax({ children, speed = 0.2, container, className }: ParallaxProps) {
  const reduced = useReducedMotionConfig();
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, container, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${speed * 100}%`, `${-speed * 100}%`]);
  return (
    <motion.div ref={ref} className={className} style={reduced ? undefined : { y }}>
      {children}
    </motion.div>
  );
}

export { StickyStory, Parallax, type StickyStoryProps, type ParallaxProps, type Step as StickyStoryStep };
