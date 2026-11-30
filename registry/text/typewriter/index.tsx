// Typewriter — adapted from Magic UI (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/typing-animation.tsx). Changes: one timer-driven state machine with
// cleanup, a token-coloured cursor (bar, block or underscore) that blinks with Motion instead of a
// global keyframe, screen readers get the full text once (typed glyphs are aria-hidden), and
// reduced motion shows whole words, swapping them without typing or blinking.
import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

type TypewriterTag = "span" | "p" | "div" | "h1" | "h2" | "h3";

export type TypewriterProps = {
  /** One string to type. Ignored when `words` is set. */
  children?: string;
  /** Several strings: types one, pauses, deletes, types the next. */
  words?: string[];
  as?: TypewriterTag;
  className?: string;
  /** ms per typed character. */
  typeSpeed?: number;
  /** ms per deleted character (default half of typeSpeed). */
  deleteSpeed?: number;
  /** ms before the first character. */
  delay?: number;
  /** ms a finished word stays before deleting. */
  pauseDelay?: number;
  /** Keep cycling after the last word (default true when there are several words). */
  loop?: boolean;
  /** Start only once the element is in view. */
  startOnView?: boolean;
  showCursor?: boolean;
  cursor?: "bar" | "block" | "underscore";
  /** Hide the cursor after a single string finishes typing. */
  hideCursorOnComplete?: boolean;
  cursorClassName?: string;
  onComplete?: () => void;
};

type Phase = "typing" | "pause" | "deleting" | "done";

function Typewriter({
  children,
  words,
  as: Tag = "span",
  className,
  typeSpeed = 70,
  deleteSpeed,
  delay = 0,
  pauseDelay = 1600,
  loop,
  startOnView = true,
  showCursor = true,
  cursor = "bar",
  hideCursorOnComplete = false,
  cursorClassName,
  onComplete,
}: TypewriterProps) {
  const reduced = useReducedMotionConfig();
  const ref = React.useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const list = React.useMemo(() => words ?? (children ? [children] : []), [words, children]);
  const listKey = list.join("\u0000");
  const cycles = loop ?? list.length > 1;
  const started = startOnView ? inView : true;

  const [wordIndex, setWordIndex] = React.useState(0);
  const [count, setCount] = React.useState(0);
  const [phase, setPhase] = React.useState<Phase>("typing");
  const [prevKey, setPrevKey] = React.useState(listKey);
  if (prevKey !== listKey) {
    setPrevKey(listKey);
    setWordIndex(0);
    setCount(0);
    setPhase("typing");
  }

  const onCompleteRef = React.useRef(onComplete);
  React.useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const glyphs = Array.from(list[wordIndex] ?? "");

  React.useEffect(() => {
    if (!started || list.length === 0 || phase === "done") return;
    const isLast = wordIndex === list.length - 1;

    // Reduced motion: whole words only, swapped after the pause.
    if (reduced) {
      if (count !== glyphs.length) setCount(glyphs.length);
      if (!cycles && isLast) {
        setPhase("done");
        onCompleteRef.current?.();
        return;
      }
      const t = window.setTimeout(() => {
        setWordIndex((i) => (i + 1) % list.length);
        setCount(Array.from(list[(wordIndex + 1) % list.length]).length);
      }, pauseDelay + 600);
      return () => window.clearTimeout(t);
    }

    const wait =
      count === 0 && phase === "typing" && wordIndex === 0 && delay > 0
        ? delay
        : phase === "typing"
          ? typeSpeed
          : phase === "deleting"
            ? (deleteSpeed ?? typeSpeed / 2)
            : pauseDelay;

    const t = window.setTimeout(() => {
      if (phase === "typing") {
        if (count < glyphs.length) setCount(count + 1);
        else if (!cycles && isLast) {
          setPhase("done");
          onCompleteRef.current?.();
        } else setPhase("pause");
      } else if (phase === "pause") {
        setPhase("deleting");
      } else if (phase === "deleting") {
        if (count > 0) setCount(count - 1);
        else {
          setWordIndex((i) => (i + 1) % list.length);
          setPhase("typing");
        }
      }
    }, wait);
    return () => window.clearTimeout(t);
  }, [started, list, phase, count, wordIndex, glyphs.length, cycles, reduced, typeSpeed, deleteSpeed, pauseDelay, delay]);

  const text = glyphs.slice(0, count).join("");
  const cursorVisible = showCursor && !(hideCursorOnComplete && phase === "done");
  const blinking = !reduced && (phase === "pause" || phase === "done" || !started);

  return (
    <Tag ref={ref as React.Ref<never>} className={cn("whitespace-pre-wrap", className)}>
      <span className="sr-only">{list.join(", ")}</span>
      <span aria-hidden="true">{text}</span>
      {cursorVisible && (
        <motion.span
          aria-hidden="true"
          className={cn(
            "ml-[0.06em] inline-block bg-primary align-baseline",
            cursor === "bar" && "h-[1em] w-[0.08em] min-w-0.5 translate-y-[0.14em]",
            cursor === "block" && "h-[1em] w-[0.55em] translate-y-[0.14em] opacity-80",
            cursor === "underscore" && "h-[0.1em] min-h-0.5 w-[0.6em]",
            cursorClassName,
          )}
          animate={blinking ? { opacity: [1, 1, 0, 0] } : { opacity: 1 }}
          transition={blinking ? { duration: 1.06, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: "linear" } : { duration: 0 }}
        />
      )}
    </Tag>
  );
}

export { Typewriter };
