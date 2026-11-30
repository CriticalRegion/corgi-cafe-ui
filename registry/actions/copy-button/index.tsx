// Copy button — original Hack Design component. Idea from the copy affordances in shadcn/ui docs and Vercel's
// code blocks (visible confirmation that is also announced). The clipboard call has a textarea fallback for
// insecure contexts, failure is surfaced instead of swallowed, and the icon swap uses Motion with no travel
// under reduced motion.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { CheckIcon, CopyIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";
import { Button, type ButtonProps } from "@/registry/actions/button";

type CopyState = "idle" | "copied" | "error";

async function writeToClipboard(text: string) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback for http origins and older webviews.
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("copy failed");
}

/** Copy logic on its own: `copy()` resolves the state to "copied" or "error" and resets after `timeout` ms. */
function useCopy(timeout = 2000) {
  const [state, setState] = React.useState<CopyState>("idle");
  const timer = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = React.useCallback(
    async (text: string) => {
      window.clearTimeout(timer.current);
      try {
        await writeToClipboard(text);
        setState("copied");
      } catch {
        setState("error");
      }
      timer.current = window.setTimeout(() => setState("idle"), timeout);
    },
    [timeout],
  );

  return { state, copy };
}

type CopyButtonProps = Omit<ButtonProps, "onClick" | "children" | "value"> & {
  /** The text to copy, or a function that returns it at click time. */
  value: string | (() => string);
  /** Visible label. Omit for an icon-only button (then pass aria-label via `label`). */
  children?: React.ReactNode;
  /** Accessible name for icon-only buttons, e.g. "Copy API key". */
  label?: string;
  /** Text shown (and announced) after copying. Default "Copied". */
  copiedLabel?: string;
  /** How long the confirmation stays, in ms. Default 2000. */
  timeout?: number;
  onCopied?: (value: string) => void;
};

/** Click to copy. The icon becomes a check and a polite live region says "Copied"; failures say "Copy failed". */
function CopyButton({
  value,
  children,
  label,
  copiedLabel = "Copied",
  timeout,
  onCopied,
  variant = "outline",
  size,
  className,
  ...props
}: CopyButtonProps) {
  const { state, copy } = useCopy(timeout);
  const reduced = useReducedMotionConfig();
  const iconOnly = children === undefined;
  const resolvedSize = size ?? (iconOnly ? "icon" : "default");

  const Icon = state === "copied" ? CheckIcon : state === "error" ? TriangleAlertIcon : CopyIcon;
  const text = state === "copied" ? copiedLabel : state === "error" ? "Copy failed" : children;

  return (
    <span className="relative inline-flex">
      <Button
        type="button"
        variant={variant}
        size={resolvedSize}
        aria-label={iconOnly ? (state === "idle" ? label : state === "copied" ? copiedLabel : "Copy failed") : undefined}
        data-state={state}
        className={cn(
          "data-[state=copied]:text-success data-[state=error]:text-destructive focus-visible:outline-solid",
          className,
        )}
        onClick={async () => {
          const resolved = typeof value === "function" ? value() : value;
          await copy(resolved);
          onCopied?.(resolved);
        }}
        {...props}
      >
        <span className="relative inline-flex size-4 items-center justify-center" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={state}
              className="inline-flex"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
              transition={{ duration: reduced ? duration.instant : duration.fast, ease: ease.emphasized }}
            >
              <Icon className="size-4" />
            </motion.span>
          </AnimatePresence>
        </span>
        {!iconOnly && <span>{text}</span>}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {state === "copied" ? copiedLabel : state === "error" ? "Copy failed" : ""}
      </span>
    </span>
  );
}

type CopyFieldProps = {
  value: string;
  label: string;
  className?: string;
};

/** A read-only value (URL, ID, command) with a copy button attached. The value stays selectable. */
function CopyField({ value, label, className }: CopyFieldProps) {
  const id = React.useId();
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm leading-5 font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-stretch gap-2">
        <input
          id={id}
          readOnly
          value={value}
          onFocus={(event) => event.currentTarget.select()}
          className="h-9 min-w-0 flex-1 rounded-md border border-input bg-muted px-3 font-mono text-sm text-foreground outline-none focus-visible:border-ring focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
        <CopyButton value={value} label={`Copy ${label.toLowerCase()}`} />
      </div>
    </div>
  );
}

export { CopyButton, CopyField, useCopy, type CopyButtonProps, type CopyFieldProps };
