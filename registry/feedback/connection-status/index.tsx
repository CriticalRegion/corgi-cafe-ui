// Connection status pill: original work for this registry (Hack Design).
// One small pill for realtime links (websocket, sync, device): live, connecting, degraded, offline.
import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

type ConnectionState = "online" | "connecting" | "degraded" | "offline";

const pill = cva("inline-flex h-7 items-center gap-2 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap", {
  variants: {
    state: {
      online: "border-success/25 bg-success-soft text-success [--dot:var(--success)]",
      connecting: "border-border bg-muted text-foreground [--dot:var(--muted-foreground)]",
      degraded: "border-warning/30 bg-warning-soft text-warning [--dot:var(--warning)]",
      offline: "border-destructive/25 bg-destructive-soft text-destructive [--dot:var(--destructive)]",
    },
  },
});

const defaults: Record<ConnectionState, string> = {
  online: "Live",
  connecting: "Reconnecting",
  degraded: "Slow connection",
  offline: "Offline",
};

type ConnectionStatusProps = Omit<React.ComponentProps<"div">, "children"> & {
  state: ConnectionState;
  /** Visible text. Defaults per state. */
  label?: string;
  /** Extra context, shown after the label and spoken with it, e.g. "retry in 8 s" or "212 ms". */
  detail?: string;
  /** Dot only, for tight toolbars. The label stays available to screen readers and as a tooltip. */
  compact?: boolean;
  /** Renders a Retry button when offline. */
  onRetry?: () => void;
};

function ConnectionStatus({ state, label, detail, compact = false, onRetry, className, ...props }: ConnectionStatusProps) {
  const text = label ?? defaults[state];
  const full = detail ? `${text}, ${detail}` : text;
  return (
    <div className={cn("inline-flex items-center gap-2", className)} {...props}>
      <div data-slot="connection-status" data-state={state} role="status" title={compact ? full : undefined} className={cn(pill({ state }), compact && "size-7 justify-center px-0")}>
        <span className="relative flex size-2 shrink-0" aria-hidden>
          {state === "online" && <span className="absolute inset-0 rounded-full bg-(--dot) opacity-40 motion-safe:animate-ping" />}
          <span className={cn("relative size-2 rounded-full bg-(--dot)", state === "connecting" && "motion-safe:animate-pulse-soft")} />
        </span>
        {compact ? (
          <span className="sr-only">{full}</span>
        ) : (
          <span>
            {text}
            {detail && <span className="ml-1.5 font-normal opacity-80 tabular-nums">{detail}</span>}
          </span>
        )}
      </div>
      {state === "offline" && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md px-1.5 py-0.5 text-xs font-medium text-foreground underline underline-offset-4 outline-none hover:text-primary focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
        >
          Retry now
        </button>
      )}
    </div>
  );
}

/** Browser online/offline events as a boolean. A coarse signal: confirm with a real request for "live". */
function useOnlineStatus(): boolean {
  const [online, setOnline] = React.useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  React.useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  return online;
}

export { ConnectionStatus, useOnlineStatus };
export type { ConnectionState };
