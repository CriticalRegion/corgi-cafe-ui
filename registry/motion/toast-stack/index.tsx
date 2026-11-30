// ToastStack — original (Hack Design), inspired by Sonner (MIT, Emil Kowalski, https://github.com/emilkowalski/sonner).
// A spring-driven notification stack: toasts pile up behind the newest one (scaled and offset), fan out
// on hover or keyboard focus, auto-dismiss with the timer paused while expanded, and swipe right to dismiss.
// For a production toast system with promises and a global API, prefer the feedback/toast-sonner entry;
// this is the motion recipe, small enough to read and restyle.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { duration, ease, spring } from "@/lib/motion";

type ToastTone = "default" | "success" | "error";
type Toast = {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  action?: { label: string; onClick: () => void };
  /** ms before auto-dismiss. 0 keeps it until dismissed. Default 5000. */
  duration?: number;
};

function useToastStack(max = 5) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const push = React.useCallback(
    (t: Omit<Toast, "id">) => {
      const id = Math.random().toString(36).slice(2, 9);
      setToasts((all) => [...all, { ...t, id }].slice(-max));
      return id;
    },
    [max],
  );
  const dismiss = React.useCallback((id: string) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  return { toasts, push, dismiss, clear: () => setToasts([]) };
}

const toneIcon = { default: InfoIcon, success: CircleCheckIcon, error: CircleAlertIcon } as const;
const toneClass = { default: "text-muted-foreground", success: "text-success", error: "text-destructive" } as const;

const GAP = 8;
const PEEK = 10;
const VISIBLE = 3;

type ToastStackProps = {
  toasts: Toast[];
  onDismiss: (id: string) => void;
  /** fixed = viewport corner (default); absolute = corner of the nearest positioned parent. */
  position?: "fixed" | "absolute";
  className?: string;
};

function ToastStack({ toasts, onDismiss, position = "fixed", className }: ToastStackProps) {
  const reduced = useReducedMotionConfig();
  const [expanded, setExpanded] = React.useState(false);
  const [heights, setHeights] = React.useState<Record<string, number>>({});
  const ordered = [...toasts].reverse(); // newest first
  const setHeight = React.useCallback((id: string, h: number) => setHeights((m) => (m[id] === h ? m : { ...m, [id]: h })), []);

  const offsetOf = (i: number) => {
    if (!expanded) return i * PEEK;
    let y = 0;
    for (let k = 0; k < i; k++) y += (heights[ordered[k].id] ?? 64) + GAP;
    return y;
  };
  const front = heights[ordered[0]?.id] ?? 64;
  const height = ordered.length === 0 ? 0 : expanded ? offsetOf(ordered.length - 1) + (heights[ordered[ordered.length - 1].id] ?? 64) : front + Math.min(ordered.length - 1, VISIBLE - 1) * PEEK;

  return (
    <section
      aria-label="Notifications"
      className={cn(position, "right-4 bottom-4 z-50 w-[min(22rem,calc(100%-2rem))]", className)}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setExpanded(false)}
    >
      <motion.ol className="relative" animate={{ height }} transition={reduced ? { duration: 0 } : spring.smooth}>
        <AnimatePresence initial={false}>
          {ordered.map((t, i) => (
            <ToastItem
              key={t.id}
              toast={t}
              index={i}
              offset={offsetOf(i)}
              expanded={expanded}
              reduced={!!reduced}
              onDismiss={onDismiss}
              onHeight={setHeight}
            />
          ))}
        </AnimatePresence>
      </motion.ol>
    </section>
  );
}

type ItemProps = {
  toast: Toast;
  index: number;
  offset: number;
  expanded: boolean;
  reduced: boolean;
  onDismiss: (id: string) => void;
  onHeight: (id: string, h: number) => void;
};

function ToastItem({ toast, index, offset, expanded, reduced, onDismiss, onHeight }: ItemProps) {
  const ref = React.useRef<HTMLLIElement>(null);
  const tone = toast.tone ?? "default";
  const Icon = toneIcon[tone];
  const hidden = !expanded && index >= VISIBLE;

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => onHeight(toast.id, el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [toast.id, onHeight]);

  // Auto-dismiss, paused while the stack is expanded (hovered or focused).
  React.useEffect(() => {
    const ms = toast.duration ?? 5000;
    if (!ms || expanded) return;
    const t = window.setTimeout(() => onDismiss(toast.id), ms);
    return () => window.clearTimeout(t);
  }, [toast.id, toast.duration, expanded, onDismiss]);

  const scale = expanded || reduced ? 1 : 1 - index * 0.05;
  return (
    <motion.li
      ref={ref}
      role={tone === "error" ? "alert" : "status"}
      aria-hidden={hidden || undefined}
      layout={false}
      drag={reduced ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0.05, right: 0.9 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 90 || info.velocity.x > 500) onDismiss(toast.id);
      }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: hidden ? 0 : 1, y: -offset, scale, zIndex: 100 - index }}
      exit={reduced ? { opacity: 0, transition: { duration: duration.fast } } : { opacity: 0, x: 40, transition: { duration: duration.fast, ease: ease.exit } }}
      transition={reduced ? { duration: duration.fast } : spring.smooth}
      style={{ transformOrigin: "50% 0%" }}
      className={cn(
        "absolute inset-x-0 bottom-0 flex cursor-grab touch-pan-y items-start gap-3 rounded-lg border border-border bg-popover p-3 pr-9 text-sm text-popover-foreground shadow-overlay active:cursor-grabbing",
        hidden && "pointer-events-none",
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", toneClass[tone])} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-muted-foreground">{toast.description}</p>}
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action?.onClick();
              onDismiss(toast.id);
            }}
            className="mt-2 cursor-pointer rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        className="absolute top-2 right-2 grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
      >
        <XIcon className="size-3.5" />
      </button>
    </motion.li>
  );
}

export { ToastStack, useToastStack, type Toast, type ToastTone, type ToastStackProps };
