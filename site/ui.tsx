// Gallery chrome primitives. Dense, typographic, ledger-themed; not part of the registry.
import { useId, type ReactNode } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCopy } from "./lib";

export function Label({ children, className, htmlFor }: { children: ReactNode; className?: string; htmlFor?: string }) {
  const cls = cn("font-mono text-[0.6875rem] font-medium tracking-[0.08em] text-muted-foreground uppercase", className);
  return htmlFor ? (
    <label htmlFor={htmlFor} className={cls}>
      {children}
    </label>
  ) : (
    <span className={cls}>{children}</span>
  );
}

/** A radiogroup of small buttons. Arrow keys move the selection. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  hideLabel,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: ReactNode; title?: string }>;
  onChange: (v: T) => void;
  hideLabel?: boolean;
}) {
  const id = useId();
  const index = options.findIndex((o) => o.value === value);
  const move = (delta: number) => {
    const next = options[(index + delta + options.length) % options.length];
    onChange(next.value);
    requestAnimationFrame(() => document.getElementById(`${id}-${next.value}`)?.focus());
  };
  return (
    <div className="flex flex-col gap-1">
      <Label className={hideLabel ? "sr-only" : undefined}>
        <span id={`${id}-label`}>{label}</span>
      </Label>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className="inline-flex h-7 items-stretch rounded-sm border border-input bg-card p-px"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") (e.preventDefault(), move(1));
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") (e.preventDefault(), move(-1));
        }}
      >
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              id={`${id}-${o.value}`}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              title={o.title}
              onClick={() => onChange(o.value)}
              className={cn(
                "inline-flex items-center gap-1 rounded-xs px-2 text-xs whitespace-nowrap transition-colors duration-100",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Tag({ children, tone = "plain", className }: { children: ReactNode; tone?: "plain" | "strong" | "warn" | "ok" | "info"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-xs border px-1.5 font-mono text-[0.6875rem] leading-none whitespace-nowrap",
        tone === "plain" && "border-border bg-card text-muted-foreground",
        tone === "strong" && "border-primary bg-primary text-primary-foreground",
        tone === "warn" && "border-transparent bg-warning-soft text-warning",
        tone === "ok" && "border-transparent bg-success-soft text-success",
        tone === "info" && "border-transparent bg-info-soft text-info",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function CopyButton({ text, label = "Copy", className }: { text: string; label?: string; className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-xs border border-input bg-card px-1.5 text-[0.6875rem] font-medium text-foreground hover:bg-accent",
        className,
      )}
    >
      {copied ? <CheckIcon className="size-3 text-success" aria-hidden /> : <CopyIcon className="size-3" aria-hidden />}
      <span>{copied ? "Copied" : label}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </button>
  );
}

export function Command({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-2 rounded-sm border border-border bg-muted py-1 pr-1 pl-2">
      <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap">
        <span className="text-muted-foreground select-none">$ </span>
        {children}
      </code>
      <CopyButton text={children} />
    </div>
  );
}

export function Rule({ className }: { className?: string }) {
  return <hr className={cn("border-border", className)} />;
}
