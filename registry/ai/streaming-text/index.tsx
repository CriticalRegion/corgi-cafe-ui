// Streaming text with a caret, plus a timer-driven stream hook for demos and prototypes.
// Original. The shimmer label is adapted from Vercel AI Elements `shimmer.tsx` (Apache-2.0):
// rewritten as a CSS-only sweep on tokens, and it stops (plain muted text) under reduced motion.
import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

type StreamStatus = "idle" | "streaming" | "done";

interface SimulatedStreamOptions {
  /** Milliseconds between chunks. Default 28. */
  interval?: number;
  /** Characters per chunk; a range makes the cadence feel like real tokens. Default [2, 7]. */
  chunk?: [number, number];
  /** Milliseconds before the first chunk (time to first token). Default 350. */
  delay?: number;
  /** Start as soon as the hook mounts. Default true. */
  autoStart?: boolean;
  onDone?: () => void;
}

/**
 * Replays `text` chunk by chunk on a timer, like a model streaming tokens. No network.
 * Returns the visible text, a status and controls. Under reduced motion it still streams
 * (that is content, not decoration) but in larger chunks so it settles quickly.
 */
function useSimulatedStream(text: string, options: SimulatedStreamOptions = {}) {
  const { interval = 28, chunk = [2, 7], delay = 350, autoStart = true, onDone } = options;
  const reduced = useReducedMotionConfig();
  const [shown, setShown] = React.useState(0);
  const [status, setStatus] = React.useState<StreamStatus>(autoStart ? "streaming" : "idle");
  const [runId, setRunId] = React.useState(0);
  const onDoneRef = React.useRef(onDone);
  onDoneRef.current = onDone;

  React.useEffect(() => {
    if (status !== "streaming") return;
    let position = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const [min, max] = chunk;
      const size = (reduced ? 6 : 1) * (min + Math.floor(Math.random() * (max - min + 1)));
      position = Math.min(text.length, position + size);
      setShown(position);
      if (position >= text.length) {
        setStatus("done");
        onDoneRef.current?.();
        return;
      }
      timer = setTimeout(tick, interval);
    };
    setShown(0);
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
    // chunk is a tuple literal at most call sites; compare by value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, runId, text, interval, delay, reduced, chunk[0], chunk[1]]);

  const start = React.useCallback(() => {
    setShown(0);
    setStatus("streaming");
    setRunId((id) => id + 1);
  }, []);
  const stop = React.useCallback(() => setStatus((s) => (s === "streaming" ? "done" : s)), []);
  const reset = React.useCallback(() => {
    setShown(0);
    setStatus("idle");
  }, []);

  return {
    text: status === "idle" ? "" : text.slice(0, shown),
    status,
    isStreaming: status === "streaming",
    start,
    stop,
    reset,
  };
}

/** The blinking block caret. Static (no blink) under reduced motion. */
function StreamingCaret({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      className={cn(
        "ml-0.5 inline-block h-[1.05em] w-[0.5ch] translate-y-[0.15em] rounded-[1px] bg-foreground/70",
        "animate-[caret-blink_1.1s_steps(1)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      <style>{"@keyframes caret-blink{0%,55%{opacity:1}56%,100%{opacity:0}}"}</style>
    </span>
  );
}

type StreamingTextProps = React.ComponentProps<"div"> & {
  /** The text so far. Pass children instead to stream rendered markdown. */
  text?: string;
  /** Shows the caret and sets aria-busy. */
  streaming?: boolean;
  /** Use the display (prose) font. Default true: model output reads as writing, not UI. */
  prose?: boolean;
};

/**
 * Renders model output as it arrives. The caret sits inline at the end of the last line, and
 * aria-busy tells assistive tech the region is still changing (it is not a live region, so a
 * screen reader is not interrupted by every token; announce completion separately if needed).
 */
function StreamingText({ text, streaming = false, prose = true, className, children, ...props }: StreamingTextProps) {
  return (
    <div
      data-slot="streaming-text"
      data-streaming={streaming || undefined}
      aria-busy={streaming || undefined}
      className={cn(
        "whitespace-pre-wrap text-pretty text-foreground",
        prose && "font-display text-[1.0625rem] leading-relaxed",
        className,
      )}
      {...props}
    >
      {children ?? text}
      {streaming && <StreamingCaret />}
    </div>
  );
}

type ThinkingLabelProps = React.ComponentProps<"span"> & {
  /** Seconds per sweep. Default 1.8. */
  duration?: number;
};

/** "Thinking…" with a soft light sweep across muted text. Plain muted text under reduced motion. */
function ThinkingLabel({ children = "Thinking…", duration = 1.8, className, style, ...props }: ThinkingLabelProps) {
  const reduced = useReducedMotionConfig();
  return (
    <span
      data-slot="thinking-label"
      className={cn(
        "inline-block text-muted-foreground",
        !reduced &&
          "bg-[linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)] bg-[length:250%_100%] bg-clip-text text-transparent animate-[thinking-sweep_var(--sweep)_linear_infinite]",
        className,
      )}
      style={{ "--sweep": `${duration}s`, ...style } as React.CSSProperties}
      {...props}
    >
      {children}
      {!reduced && <style>{"@keyframes thinking-sweep{from{background-position:100% 0}to{background-position:-50% 0}}"}</style>}
    </span>
  );
}

export {
  StreamingText,
  StreamingCaret,
  ThinkingLabel,
  useSimulatedStream,
  type StreamingTextProps,
  type SimulatedStreamOptions,
  type StreamStatus,
};
