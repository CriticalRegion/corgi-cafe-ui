// Text Effect — adapted from motion-primitives (MIT, https://github.com/ibelick/motion-primitives,
// components/core/text-effect.tsx). Changes: motion tokens, a masked "rise" preset (line or word
// slides up out of a clipping box, editorial style), an `inView` trigger that waits until the text
// scrolls into view (once), a reduced-motion path that becomes a single short fade, and the full
// string is always exposed to screen readers while the animated segments are aria-hidden.
import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotionConfig } from "motion/react";
import type { TargetAndTransition, Transition, Variant, Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease } from "@/lib/motion";

export type TextEffectPreset = "fade" | "slide" | "blur" | "fade-in-blur" | "rise";
export type TextEffectPer = "word" | "char" | "line";

type TextEffectTag = "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "li" | "blockquote";

export type TextEffectProps = {
  /** The text. With per="line", separate lines with \n. */
  children: string;
  /** Split granularity. Lines read best for headlines, words for sentences, chars for 1-3 words. */
  per?: TextEffectPer;
  as?: TextEffectTag;
  preset?: TextEffectPreset;
  variants?: { container?: Variants; item?: Variants };
  className?: string;
  /** Seconds before the first segment starts. */
  delay?: number;
  /** Multiplies the stagger speed (2 = segments start twice as fast). */
  speedReveal?: number;
  /** Multiplies each segment's own speed. */
  speedSegment?: number;
  /** Controlled visibility: false plays the exit, true plays the entrance. */
  trigger?: boolean;
  /** Wait until the element scrolls into view, then play once. */
  inView?: boolean;
  /** Extra classes on each segment's wrapper (the "rise" preset adds overflow clipping itself). */
  segmentWrapperClassName?: string;
  containerTransition?: Transition;
  segmentTransition?: Transition;
  onAnimationComplete?: () => void;
  onAnimationStart?: () => void;
  style?: React.CSSProperties;
};

const staggerTimes: Record<TextEffectPer, number> = { char: 0.025, word: 0.05, line: 0.12 };

const container: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
  exit: { transition: { staggerChildren: 0.05, staggerDirection: -1 } },
};

const presets: Record<TextEffectPreset, { container: Variants; item: Variants }> = {
  fade: {
    container,
    item: { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } },
  },
  slide: {
    container,
    item: {
      hidden: { opacity: 0, y: distance.medium },
      visible: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: distance.medium },
    },
  },
  blur: {
    container,
    item: {
      hidden: { opacity: 0, filter: "blur(10px)" },
      visible: { opacity: 1, filter: "blur(0px)" },
      exit: { opacity: 0, filter: "blur(10px)" },
    },
  },
  "fade-in-blur": {
    container,
    item: {
      hidden: { opacity: 0, y: distance.small, filter: "blur(10px)" },
      visible: { opacity: 1, y: 0, filter: "blur(0px)" },
      exit: { opacity: 0, y: distance.small, filter: "blur(10px)" },
    },
  },
  rise: {
    container,
    item: { hidden: { y: "105%" }, visible: { y: "0%" }, exit: { y: "105%" } },
  },
};

const reducedVariants = {
  container: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: duration.fast } },
    exit: { opacity: 0, transition: { duration: duration.fast } },
  } satisfies Variants,
  item: { hidden: {}, visible: {}, exit: {} } satisfies Variants,
};

const hasTransition = (v?: Variant): v is TargetAndTransition & { transition?: Transition } =>
  !!v && typeof v === "object" && "transition" in v;

function withTransition(base: Variants, transition?: Transition): Variants {
  if (!transition) return base;
  return {
    ...base,
    visible: {
      ...base.visible,
      transition: { ...(hasTransition(base.visible) ? base.visible.transition : {}), ...transition },
    } as Variant,
    exit: {
      ...base.exit,
      transition: {
        ...(hasTransition(base.exit) ? base.exit.transition : {}),
        ...transition,
        staggerDirection: -1,
      },
    } as Variant,
  };
}

const Segment = React.memo(function Segment({
  segment,
  variants,
  per,
  wrapperClassName,
}: {
  segment: string;
  variants: Variants;
  per: TextEffectPer;
  wrapperClassName?: string;
}) {
  const content =
    per === "line" ? (
      <motion.span variants={variants} className="block">
        {segment}
      </motion.span>
    ) : per === "word" ? (
      <motion.span aria-hidden="true" variants={variants} className="inline-block whitespace-pre">
        {segment}
      </motion.span>
    ) : (
      <span aria-hidden="true" className="inline-block whitespace-pre">
        {segment.split("").map((char, i) => (
          <motion.span key={i} variants={variants} className="inline-block whitespace-pre">
            {char}
          </motion.span>
        ))}
      </span>
    );

  if (!wrapperClassName) return content;
  return <span className={cn(per === "line" ? "block" : "inline-block", wrapperClassName)}>{content}</span>;
});

const split = (text: string, per: TextEffectPer) => (per === "line" ? text.split("\n") : text.split(/(\s+)/));

function TextEffect({
  children,
  per = "word",
  as = "p",
  preset = "fade",
  variants,
  className,
  delay = 0,
  speedReveal = 1,
  speedSegment = 1,
  trigger = true,
  inView = false,
  segmentWrapperClassName,
  containerTransition,
  segmentTransition,
  onAnimationComplete,
  onAnimationStart,
  style,
}: TextEffectProps) {
  const reduced = useReducedMotionConfig();
  const ref = React.useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const segments = split(children, per);
  const MotionTag = motion[as] as typeof motion.p;
  const base = presets[preset];
  const stagger = staggerTimes[per] / speedReveal;

  const customStagger = hasTransition(variants?.container?.visible)
    ? variants.container.visible.transition?.staggerChildren
    : undefined;
  const customDelay = hasTransition(variants?.container?.visible)
    ? variants.container.visible.transition?.delayChildren
    : undefined;

  const computed = reduced
    ? reducedVariants
    : {
        container: withTransition(variants?.container ?? base.container, {
          staggerChildren: customStagger ?? stagger,
          delayChildren: customDelay ?? delay,
          ...containerTransition,
        }),
        item: withTransition(variants?.item ?? base.item, {
          duration: (preset === "rise" ? duration.deliberate : duration.slow) / speedSegment,
          ease: ease.emphasized,
          ...segmentTransition,
        }),
      };

  // "rise" clips each segment so it slides up from behind a baseline. pb keeps descenders visible.
  const wrapper = cn(preset === "rise" && !reduced && "overflow-hidden pb-[0.08em] -mb-[0.08em]", segmentWrapperClassName);
  const play = trigger && (!inView || seen);

  // In inView mode the element must exist (invisible) before it plays, so the observer can see it.
  if (inView && !seen) {
    const Tag = as;
    return (
      <Tag ref={ref as React.Ref<never>} className={cn(className, "opacity-0")} style={style}>
        {children}
      </Tag>
    );
  }

  return (
    <AnimatePresence mode="popLayout">
      {play && (
        <MotionTag
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={computed.container}
          className={className}
          onAnimationComplete={onAnimationComplete}
          onAnimationStart={onAnimationStart}
          style={style}
        >
          {per !== "line" ? <span className="sr-only">{children}</span> : null}
          {segments.map((segment, i) => (
            <Segment
              key={`${per}-${i}-${segment}`}
              segment={segment}
              variants={computed.item}
              per={per}
              wrapperClassName={wrapper || undefined}
            />
          ))}
        </MotionTag>
      )}
    </AnimatePresence>
  );
}

export { TextEffect };
