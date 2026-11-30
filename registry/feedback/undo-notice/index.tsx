// Undo notice: original work for this registry (Hack Design). The confirmation-with-undo pattern:
// do the action immediately, say what happened, and keep Undo reachable for a few seconds. The timer
// pauses on hover and keyboard focus, then commits via onExpire. No confirm dialog needed.
import * as React from "react";
import { Undo2Icon } from "lucide-react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

type UndoNoticeProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What happened, in past tense: "Invoice INV-2041 archived". */
  message: React.ReactNode;
  /** Reverse the action. The notice should then be removed by the parent. */
  onUndo: () => void;
  /** Called once when the time runs out: commit the action for real here. */
  onExpire: () => void;
  /** Milliseconds before commit. 5000 to 10000 feels right. Default 6000. */
  duration?: number;
  undoLabel?: string;
};

function UndoNotice({ message, onUndo, onExpire, duration = 6000, undoLabel = "Undo", className, ...props }: UndoNoticeProps) {
  const reduce = useReducedMotionConfig();
  const [remaining, setRemaining] = React.useState(duration);
  const paused = React.useRef(false);
  const expire = React.useRef(onExpire);
  expire.current = onExpire;

  React.useEffect(() => {
    let left = duration;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (!paused.current) left -= now - last;
      last = now;
      setRemaining(Math.max(0, left));
      if (left <= 0) {
        expire.current();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration]);

  const seconds = Math.ceil(remaining / 1000);
  return (
    <div
      data-slot="undo-notice"
      role="status"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
      className={cn("relative flex items-center gap-3 overflow-hidden rounded-lg border bg-popover px-4 py-2.5 text-sm text-popover-foreground shadow-raised", className)}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm font-medium text-primary outline-none transition-colors duration-150 ease-standard hover:bg-accent focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Undo2Icon className="size-3.5" aria-hidden />
        {undoLabel}
        <span className="font-normal text-muted-foreground tabular-nums" aria-hidden>
          {seconds}s
        </span>
      </button>
      {!reduce && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-muted">
          <span className="block h-full origin-left bg-primary" style={{ transform: `scaleX(${remaining / duration})` }} />
        </span>
      )}
    </div>
  );
}

export { UndoNotice };
export type { UndoNoticeProps };
