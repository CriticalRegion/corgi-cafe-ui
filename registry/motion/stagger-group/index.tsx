// StaggerGroup — adapted from motion-primitives (MIT, https://github.com/ibelick/motion-primitives,
// components/core/animated-group.tsx). Changes: presets trimmed to the four that read as product UI,
// timings from lib/motion, reduced motion collapses to a plain fade with no stagger, a replayKey
// to re-run the entrance, stable keys taken from child keys, and a max total stagger cap.
import * as React from "react";
import { motion, useReducedMotionConfig, type Variants } from "motion/react";
import { distance, duration, ease } from "@/lib/motion";

type StaggerPreset = "fade" | "slide" | "scale" | "blur-slide";

const presets: Record<StaggerPreset, Variants> = {
  fade: { hidden: { opacity: 0 }, visible: { opacity: 1 } },
  slide: { hidden: { opacity: 0, y: distance.small }, visible: { opacity: 1, y: 0 } },
  scale: { hidden: { opacity: 0, scale: 0.96 }, visible: { opacity: 1, scale: 1 } },
  "blur-slide": {
    hidden: { opacity: 0, y: distance.small, filter: "blur(4px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)" },
  },
};

type Tag = "div" | "ul" | "ol" | "section";
type ItemTag = "div" | "li" | "article";

type StaggerGroupProps = {
  children: React.ReactNode;
  className?: string;
  itemClassName?: string;
  /** Entrance style for each child. Default "slide" (8px rise + fade). */
  preset?: StaggerPreset;
  /** Seconds between children. Default 0.04. */
  stagger?: number;
  /** The whole cascade never takes longer than this many seconds, however many children. */
  maxStagger?: number;
  /** Delay before the first child, seconds. */
  delay?: number;
  /** Change this value to replay the entrance (e.g. after a filter or refetch). */
  replayKey?: React.Key;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
  as?: Tag;
  itemAs?: ItemTag;
  /** Override the item variants entirely (must define hidden and visible). */
  variants?: Variants;
};

function StaggerGroup({
  children,
  className,
  itemClassName,
  preset = "slide",
  stagger = 0.04,
  maxStagger = 0.4,
  delay = 0,
  replayKey,
  inView = false,
  as = "div",
  itemAs = "div",
  variants,
}: StaggerGroupProps) {
  const reduced = useReducedMotionConfig();
  const items = React.Children.toArray(children);
  const step = reduced ? 0 : Math.min(stagger, maxStagger / Math.max(items.length, 1));
  const itemVariants = reduced ? presets.fade : (variants ?? presets[preset]);

  const Container = motion[as];
  const Item = motion[itemAs];
  const trigger = inView
    ? { whileInView: "visible", viewport: { once: true, margin: "0px 0px -10% 0px" } }
    : { animate: "visible" };

  return (
    <Container
      key={replayKey}
      className={className}
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: step, delayChildren: delay } } }}
    >
      {items.map((child, i) => (
        <Item
          key={React.isValidElement(child) && child.key != null ? child.key : i}
          className={itemClassName}
          variants={itemVariants}
          transition={{ duration: reduced ? duration.fast : duration.slow, ease: ease.emphasized }}
        >
          {child}
        </Item>
      ))}
    </Container>
  );
}

export { StaggerGroup, type StaggerGroupProps, type StaggerPreset };
