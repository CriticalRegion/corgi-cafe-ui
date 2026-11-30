// Text Scramble — adapted from motion-primitives (MIT, https://github.com/ibelick/motion-primitives,
// components/core/text-scramble.tsx). Changes: no motion.create() during render (it remounted the
// element every frame), the interval is cleaned up on unmount, the text re-decodes whenever
// `children` changes, screen readers get the final text only, reduced motion skips straight to
// the final text, and `trigger` can be bumped to replay (e.g. on hover).
import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

const DEFAULT_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

type ScrambleTag = "p" | "span" | "div" | "h1" | "h2" | "h3" | "code";

export type TextScrambleProps = {
  /** The final text. Changing it decodes the new value. */
  children: string;
  /** Total seconds from first scramble to fully decoded. */
  duration?: number;
  /** Seconds between frames. 0.04 is about 25fps, which reads as "terminal", not "glitch". */
  speed?: number;
  /** Characters used for the noise. Match the case of your text. */
  characterSet?: string;
  as?: ScrambleTag;
  className?: string;
  /** Any change replays the effect; false holds the plain text. */
  trigger?: boolean | number;
  onScrambleComplete?: () => void;
} & Omit<React.HTMLAttributes<HTMLElement>, "children">;

function TextScramble({
  children,
  duration = 0.8,
  speed = 0.04,
  characterSet = DEFAULT_CHARS,
  as: Tag = "p",
  className,
  trigger = true,
  onScrambleComplete,
  ...props
}: TextScrambleProps) {
  const reduced = useReducedMotionConfig();
  const [display, setDisplay] = React.useState<string | null>(null);
  const onDone = React.useRef(onScrambleComplete);
  React.useEffect(() => {
    onDone.current = onScrambleComplete;
  });

  React.useEffect(() => {
    if (trigger === false || reduced) {
      setDisplay(null);
      return;
    }
    const text = children;
    const steps = Math.max(1, Math.round(duration / speed));
    let step = 0;
    const id = window.setInterval(() => {
      const progress = step / steps;
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || progress * text.length > i) out += ch;
        else out += characterSet[Math.floor(Math.random() * characterSet.length)];
      }
      setDisplay(out);
      step++;
      if (step > steps) {
        window.clearInterval(id);
        setDisplay(null);
        onDone.current?.();
      }
    }, speed * 1000);
    return () => window.clearInterval(id);
  }, [children, duration, speed, characterSet, trigger, reduced]);

  return (
    <Tag className={cn(className)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">{display ?? children}</span>
    </Tag>
  );
}

export { TextScramble };
