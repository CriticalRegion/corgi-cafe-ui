// MorphButton — original (Hack Design), inspired by Magic UI Animated Subscribe Button (MIT,
// https://github.com/magicuidesign/magicui, apps/www/registry/magicui/animated-subscribe-button.tsx)
// and Smooth UI's state buttons. One button that morphs between idle, loading, success and error:
// the width springs to fit each label, the label/icon slides vertically, colour follows the state.
// Uses the button entry's variants so it matches every other action on the page.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { CheckIcon, LoaderCircleIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { duration, ease, spring } from "@/lib/motion";
import { buttonVariants } from "@/registry/actions/button";

type MorphStatus = "idle" | "loading" | "success" | "error";

type MorphButtonProps = Omit<React.ComponentProps<typeof motion.button>, "children"> & {
  status: MorphStatus;
  /** Labels per state. loading/success/error fall back to sensible defaults. */
  labels: { idle: React.ReactNode; loading?: React.ReactNode; success?: React.ReactNode; error?: React.ReactNode };
  /** Leading icon in the idle state. */
  icon?: React.ReactNode;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline" | "secondary";
};

const stateClass: Record<MorphStatus, string> = {
  idle: "",
  loading: "cursor-progress",
  success: "bg-success text-success-foreground hover:bg-success hover:text-success-foreground border-transparent",
  error: "bg-destructive text-destructive-foreground hover:bg-destructive hover:text-destructive-foreground border-transparent",
};

function MorphButton({ status, labels, icon, size = "default", variant = "default", className, onClick, disabled, ...props }: MorphButtonProps) {
  const reduced = useReducedMotionConfig();
  const content: Record<MorphStatus, React.ReactNode> = {
    idle: (
      <>
        {icon}
        {labels.idle}
      </>
    ),
    loading: (
      <>
        <LoaderCircleIcon className="animate-spin motion-reduce:animate-none" aria-hidden />
        {labels.loading ?? "Working…"}
      </>
    ),
    success: (
      <>
        <CheckIcon aria-hidden />
        {labels.success ?? "Done"}
      </>
    ),
    error: (
      <>
        <TriangleAlertIcon aria-hidden />
        {labels.error ?? "Try again"}
      </>
    ),
  };
  const busy = status === "loading";
  return (
    <motion.button
      layout={reduced ? false : "size"}
      transition={spring.snappy}
      style={{ borderRadius: 8 }}
      aria-busy={busy || undefined}
      aria-live="polite"
      disabled={disabled}
      onClick={busy ? (e) => e.preventDefault() : onClick}
      className={cn(buttonVariants({ variant, size }), "overflow-hidden transition-colors", stateClass[status], className)}
      {...props}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
          className="inline-flex items-center gap-2 [&_svg]:size-4"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -12, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: duration.base, ease: ease.emphasized } }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12, filter: "blur(2px)", transition: { duration: duration.fast, ease: ease.exit } }}
        >
          {content[status]}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/** Runs an async action and drives the status: loading, then success or error, then back to idle. */
function useMorphStatus(resetAfter = 2000) {
  const [status, setStatus] = React.useState<MorphStatus>("idle");
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const run = React.useCallback(
    async (action: () => Promise<unknown>) => {
      window.clearTimeout(timer.current);
      setStatus("loading");
      try {
        await action();
        setStatus("success");
      } catch {
        setStatus("error");
      }
      timer.current = window.setTimeout(() => setStatus("idle"), resetAfter);
    },
    [resetAfter],
  );
  return { status, setStatus, run };
}

export { MorphButton, useMorphStatus, type MorphButtonProps, type MorphStatus };
