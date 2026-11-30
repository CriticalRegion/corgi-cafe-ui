// Adapted from Vercel AI Elements `reasoning.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Kept: opens by itself while the model thinks, closes once (1s after) when it finishes unless
// the reader has taken control, and reports "Thought for Ns". Changed: Radix Collapsible from
// the unified package with a CSS grid-rows height transition (no tw-animate), content is inert
// while closed, plain-text content (pass any node), the ThinkingLabel shimmer, a left rule in
// place of the brain icon chrome, and a live elapsed counter while thinking.
import * as React from "react";
import { ChevronRightIcon } from "lucide-react";
import { Collapsible } from "radix-ui";
import { cn } from "@/lib/utils";
import { ThinkingLabel } from "@/registry/ai/streaming-text";

const AUTO_CLOSE_DELAY = 1000;

interface ReasoningContextValue {
  streaming: boolean;
  open: boolean;
  seconds: number | undefined;
}
const ReasoningContext = React.createContext<ReasoningContextValue | null>(null);
const useReasoning = () => {
  const ctx = React.useContext(ReasoningContext);
  if (!ctx) throw new Error("Reasoning parts must be used inside <Reasoning>");
  return ctx;
};

type ReasoningProps = Omit<React.ComponentProps<typeof Collapsible.Root>, "open" | "defaultOpen" | "onOpenChange"> & {
  /** True while reasoning tokens are arriving. */
  streaming?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Seconds spent thinking, when you already know it (e.g. a reloaded transcript). */
  duration?: number;
};

function Reasoning({
  streaming = false,
  open: openProp,
  defaultOpen,
  onOpenChange,
  duration,
  className,
  children,
  ...props
}: ReasoningProps) {
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen ?? streaming);
  const open = openProp ?? innerOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const [measured, setMeasured] = React.useState<number | undefined>(undefined);
  const [elapsed, setElapsed] = React.useState(0);
  const startRef = React.useRef<number | null>(null);
  const everStreamed = React.useRef(streaming);
  const userToggled = React.useRef(false);
  const autoClosed = React.useRef(false);

  React.useEffect(() => {
    if (streaming) {
      everStreamed.current = true;
      startRef.current ??= Date.now();
      if (!open && defaultOpen !== false && !userToggled.current) setOpen(true);
      const id = setInterval(() => setElapsed(Math.floor((Date.now() - (startRef.current ?? Date.now())) / 1000)), 1000);
      return () => clearInterval(id);
    }
    if (startRef.current !== null) {
      setMeasured(Math.max(1, Math.round((Date.now() - startRef.current) / 1000)));
      startRef.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streaming]);

  React.useEffect(() => {
    if (!everStreamed.current || streaming || !open || autoClosed.current || userToggled.current) return;
    const id = setTimeout(() => {
      autoClosed.current = true;
      setOpen(false);
    }, AUTO_CLOSE_DELAY);
    return () => clearTimeout(id);
  }, [streaming, open, setOpen]);

  const value = React.useMemo(
    () => ({ streaming, open, seconds: duration ?? (streaming ? elapsed : measured) }),
    [streaming, open, duration, elapsed, measured],
  );

  return (
    <ReasoningContext.Provider value={value}>
      <Collapsible.Root
        data-slot="reasoning"
        open={open}
        onOpenChange={(next) => {
          userToggled.current = true;
          setOpen(next);
        }}
        className={cn("w-full", className)}
        {...props}
      >
        {children}
      </Collapsible.Root>
    </ReasoningContext.Provider>
  );
}

type ReasoningTriggerProps = React.ComponentProps<typeof Collapsible.Trigger> & {
  /** Custom label. Receives streaming state and seconds. */
  label?: (streaming: boolean, seconds: number | undefined) => React.ReactNode;
};

const defaultLabel = (streaming: boolean, seconds: number | undefined) =>
  streaming ? (
    <>
      <ThinkingLabel>Thinking</ThinkingLabel>
      {seconds ? <span className="text-muted-foreground tabular-nums">{seconds}s</span> : null}
    </>
  ) : seconds === undefined ? (
    "Thought for a few seconds"
  ) : (
    `Thought for ${seconds} second${seconds === 1 ? "" : "s"}`
  );

function ReasoningTrigger({ className, children, label = defaultLabel, ...props }: ReasoningTriggerProps) {
  const { streaming, open, seconds } = useReasoning();
  return (
    <Collapsible.Trigger
      className={cn(
        "group/trigger -mx-1.5 flex items-center gap-1.5 rounded-md px-1.5 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <span className="flex items-center gap-1.5">{label(streaming, seconds)}</span>
          <ChevronRightIcon
            aria-hidden="true"
            className={cn("size-3.5 transition-transform duration-200 ease-standard", open && "rotate-90")}
          />
        </>
      )}
    </Collapsible.Trigger>
  );
}

type ReasoningContentProps = React.ComponentProps<typeof Collapsible.Content>;

/** Stays mounted so the height can animate; inert (unfocusable, hidden from AT) while closed. */
function ReasoningContent({ className, children, ...props }: ReasoningContentProps) {
  const { open, streaming } = useReasoning();
  return (
    <Collapsible.Content
      forceMount
      inert={!open}
      aria-hidden={!open || undefined}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-emphasized motion-reduce:transition-none",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          aria-busy={streaming || undefined}
          className={cn(
            "mt-2 border-l-2 border-border pl-4 font-display text-[0.9375rem] leading-relaxed whitespace-pre-wrap text-muted-foreground",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </Collapsible.Content>
  );
}

export { Reasoning, ReasoningTrigger, ReasoningContent, useReasoning, type ReasoningProps };
