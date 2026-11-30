// Adapted from Vercel AI Elements `tool.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Kept: a collapsible card per tool call with a status badge, Parameters and Result/Error panes.
// Changed: plain state names (pending, running, done, error, cancelled) instead of AI SDK part
// states, token colours for every status (no yellow-600/green-600), a duration readout, a
// one-line input summary in the header, error output on destructive-soft, grid-rows height
// transition with the body inert while closed, and a ToolCallGroup for consecutive calls.
import * as React from "react";
import {
  BanIcon,
  CheckIcon,
  ChevronRightIcon,
  CircleDashedIcon,
  LoaderCircleIcon,
  WrenchIcon,
  XIcon,
} from "lucide-react";
import { Collapsible } from "radix-ui";
import { cn } from "@/lib/utils";

type ToolCallState = "pending" | "running" | "done" | "error" | "cancelled";

const STATUS: Record<ToolCallState, { label: string; className: string; icon: React.ReactNode }> = {
  pending: {
    label: "Preparing",
    className: "bg-muted text-muted-foreground",
    icon: <CircleDashedIcon className="size-3" />,
  },
  running: {
    label: "Running",
    className: "bg-info-soft text-info",
    icon: <LoaderCircleIcon className="size-3 animate-spin motion-reduce:animate-none" />,
  },
  done: {
    label: "Done",
    className: "bg-success-soft text-success",
    icon: <CheckIcon className="size-3" />,
  },
  error: {
    label: "Failed",
    className: "bg-destructive-soft text-destructive",
    icon: <XIcon className="size-3" />,
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-muted text-muted-foreground",
    icon: <BanIcon className="size-3" />,
  },
};

const formatDuration = (ms: number) => (ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s`);

const summarise = (input: unknown): string | undefined => {
  if (input == null) return undefined;
  if (typeof input === "string") return input;
  if (typeof input === "object") {
    const first = Object.values(input as Record<string, unknown>).find((v) => typeof v === "string" || typeof v === "number");
    return first === undefined ? undefined : String(first);
  }
  return String(input);
};

function Payload({ value, tone = "default" }: { value: unknown; tone?: "default" | "error" }) {
  const body =
    typeof value === "string" ? value : React.isValidElement(value) ? null : JSON.stringify(value, null, 2);
  return (
    <div
      className={cn(
        "max-h-64 overflow-auto rounded-md border text-xs",
        tone === "error" ? "border-destructive/20 bg-destructive-soft text-destructive" : "border-border bg-muted/50 text-foreground",
      )}
    >
      {body === null ? (
        <div className="p-3">{value as React.ReactNode}</div>
      ) : (
        <pre className="w-max min-w-full p-3 font-mono leading-5 whitespace-pre">{body}</pre>
      )}
    </div>
  );
}

type ToolCallProps = Omit<React.ComponentProps<typeof Collapsible.Root>, "children"> & {
  /** The tool's function name, e.g. "search_tickets". */
  name: string;
  /** Plain-words title, e.g. "Search support tickets". Falls back to the name. */
  title?: string;
  state: ToolCallState;
  /** Arguments (object or string). Shown as JSON. */
  input?: unknown;
  /** Result: an object (JSON), a string, or a React node (e.g. a small table). */
  output?: unknown;
  /** Error message when state is "error". */
  error?: React.ReactNode;
  /** Milliseconds the call took. */
  duration?: number;
  icon?: React.ReactNode;
  /** Extra content under the result (Retry button, links). */
  footer?: React.ReactNode;
};

function ToolCall({
  name,
  title,
  state,
  input,
  output,
  error,
  duration,
  icon,
  footer,
  defaultOpen,
  open: openProp,
  onOpenChange,
  className,
  ...props
}: ToolCallProps) {
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen ?? state === "error");
  const open = openProp ?? innerOpen;
  const status = STATUS[state];
  const summary = summarise(input);
  const hasBody = input !== undefined || output !== undefined || error !== undefined;

  return (
    <Collapsible.Root
      data-slot="tool-call"
      data-state-name={state}
      open={open}
      onOpenChange={(next) => {
        if (openProp === undefined) setInnerOpen(next);
        onOpenChange?.(next);
      }}
      className={cn("w-full overflow-hidden rounded-lg border border-border bg-card text-card-foreground", className)}
      {...props}
    >
      <Collapsible.Trigger
        disabled={!hasBody}
        className="group/tool flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors outline-none hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default disabled:hover:bg-transparent"
      >
        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-3.5">
          {icon ?? <WrenchIcon />}
        </span>
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className="shrink-0 text-sm font-medium">{title ?? name}</span>
          {summary && <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">{summary}</span>}
        </span>
        {duration !== undefined && (state === "done" || state === "error") && (
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatDuration(duration)}</span>
        )}
        <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", status.className)}>
          {status.icon}
          {status.label}
        </span>
        {hasBody && (
          <ChevronRightIcon
            aria-hidden="true"
            className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-standard", open && "rotate-90")}
          />
        )}
      </Collapsible.Trigger>
      <Collapsible.Content
        forceMount
        inert={!open}
        aria-hidden={!open || undefined}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-emphasized motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-3 border-t border-border px-3 pt-3 pb-3">
            <p className="font-mono text-[0.6875rem] text-muted-foreground">{name}</p>
            {input !== undefined && (
              <section className="space-y-1.5">
                <h4 className="text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase">Input</h4>
                <Payload value={input} />
              </section>
            )}
            {state === "error" && error !== undefined ? (
              <section className="space-y-1.5">
                <h4 className="text-[0.6875rem] font-medium tracking-wide text-destructive uppercase">Error</h4>
                <Payload value={error} tone="error" />
              </section>
            ) : output !== undefined ? (
              <section className="space-y-1.5">
                <h4 className="text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase">Output</h4>
                <Payload value={output} />
              </section>
            ) : state === "running" || state === "pending" ? (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <LoaderCircleIcon aria-hidden="true" className="size-3 animate-spin motion-reduce:animate-none" />
                Waiting for output…
              </p>
            ) : null}
            {footer}
          </div>
        </div>
      </Collapsible.Content>
      <span role="status" className="sr-only">
        {state === "done" ? `${title ?? name} finished` : state === "error" ? `${title ?? name} failed` : ""}
      </span>
    </Collapsible.Root>
  );
}

/** Stacks consecutive tool calls with tight spacing. */
function ToolCallGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="tool-call-group" className={cn("flex w-full flex-col gap-2", className)} {...props} />;
}

export { ToolCall, ToolCallGroup, type ToolCallProps, type ToolCallState };
