// HandwritingText: original (Hack Design). A short phrase is outlined stroke by stroke in the display
// font, then filled, as if written. Pure SVG text with stroke-dashoffset, so any font works.
// Reduced motion: the filled text fades in.
import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";

type HandwritingTextProps = {
  /** Keep it short: a name, a signature, two or three words. */
  text: string;
  /** Seconds for the outline. Default 1.6. */
  writeDuration?: number;
  trigger?: "inView" | "mount";
  /** Font size in px. Default 56. */
  size?: number;
  className?: string;
  replayKey?: React.Key;
};

function HandwritingText({ text, writeDuration = 1.6, trigger = "inView", size = 56, className, replayKey }: HandwritingTextProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotionConfig();
  const go = trigger === "mount" || inView;
  const width = Math.ceil(text.length * size * 0.62) + 8, height = Math.ceil(size * 1.35);
  const common = { x: 4, y: size, fontSize: size, className: "font-display" } as const;
  return (
    <span className={cn("inline-block text-foreground", className)}>
      <span className="sr-only">{text}</span>
      <svg ref={ref} key={replayKey} viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden className="max-w-full overflow-visible">
        {!reduced && (
          <motion.text
            {...common}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.2}
            strokeDasharray={size * 12}
            initial={{ strokeDashoffset: size * 12, opacity: 1 }}
            animate={go ? { strokeDashoffset: 0, opacity: 0 } : undefined}
            transition={{ strokeDashoffset: { duration: writeDuration, ease: ease.standard }, opacity: { delay: writeDuration, duration: duration.base } }}
          >
            {text}
          </motion.text>
        )}
        <motion.text
          {...common}
          fill="currentColor"
          initial={{ opacity: 0 }}
          animate={go ? { opacity: 1 } : undefined}
          transition={{ delay: reduced ? 0 : writeDuration * 0.8, duration: reduced ? duration.base : duration.slow, ease: ease.standard }}
        >
          {text}
        </motion.text>
      </svg>
    </span>
  );
}

export { HandwritingText, type HandwritingTextProps };
