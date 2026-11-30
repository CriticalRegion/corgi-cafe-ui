// Progress status: adapted from shadcn/ui Progress (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/progress.tsx) on Radix Progress. Changes: a segmented track that
// names the current step ("Step 3 of 5: Reconciling ledger"), an honest indeterminate mode that never
// fakes a percentage, done and error states, a throttled live region that announces step changes
// (not every percent) and a Spinner. Original composition.
import * as React from "react";
import { CircleCheckIcon, LoaderCircleIcon, OctagonXIcon } from "lucide-react";
import { motion, useReducedMotionConfig } from "motion/react";
import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";

/** Unknown-length work: a sweeping segment, or a static faint bar under reduced motion. */
function Sweep() {
  const reduce = useReducedMotionConfig();
  return reduce ? (
    <div className="absolute inset-0 rounded-full bg-primary opacity-40" />
  ) : (
    <motion.div
      className="absolute inset-y-0 w-2/5 rounded-full bg-primary"
      initial={{ left: "-40%" }}
      animate={{ left: "100%" }}
      transition={{ duration: 1.3, ease: ease.standard, repeat: Infinity }}
    />
  );
}

/** Inline spinner. Pass `label` to make it a status region; otherwise it is decorative. */
function Spinner({ className, label, ...props }: React.ComponentProps<"svg"> & { label?: string }) {
  return (
    <>
      <LoaderCircleIcon
        aria-hidden
        className={cn("size-4 animate-spin text-muted-foreground motion-reduce:animate-none", className)}
        {...props}
      />
      {label && (
        <span role="status" className="sr-only">
          {label}
        </span>
      )}
    </>
  );
}

type ProgressStatusProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Ordered step names, shown one at a time. */
  steps: string[];
  /** Zero-based index of the step that is running. */
  current: number;
  /** 0 to 100 within the current step. Leave undefined when the step has no measurable progress. */
  value?: number;
  /** Small line under the bar, e.g. "812 of 1,284 rows". */
  detail?: React.ReactNode;
  status?: "running" | "done" | "error";
  /** Replaces the step name when status is "done" or "error". */
  message?: string;
  /** Right-aligned control such as a Cancel button. */
  action?: React.ReactNode;
};

function ProgressStatus({ steps, current, value, detail, status = "running", message, action, className, ...props }: ProgressStatusProps) {
  const total = steps.length;
  const done = status === "done";
  const failed = status === "error";
  const indeterminate = status === "running" && value === undefined;
  const stepName = steps[Math.min(current, total - 1)];
  const within = Math.min(100, Math.max(0, value ?? 0));
  const overall = done ? 100 : Math.round(((current + within / 100) / total) * 100);
  const headline = done || failed ? (message ?? (done ? "Complete" : "Failed")) : stepName;
  const stepText = done ? "Done" : failed ? `Stopped at step ${current + 1} of ${total}` : `Step ${current + 1} of ${total}`;

  // Announce when the step changes or the job ends, never on every percent.
  const spoken = done || failed ? `${headline}.` : `${stepText}: ${stepName}.`;

  return (
    <div data-slot="progress-status" data-status={status} className={cn("flex w-full flex-col gap-2.5", className)} {...props}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <div className="flex min-w-0 items-start gap-2 [&>svg]:mt-0.5">
          {done ? (
            <CircleCheckIcon className="size-4 shrink-0 text-success" aria-hidden />
          ) : failed ? (
            <OctagonXIcon className="size-4 shrink-0 text-destructive" aria-hidden />
          ) : (
            <Spinner className="shrink-0" />
          )}
          <span className="line-clamp-2 font-medium">{headline}</span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-xs text-muted-foreground tabular-nums">{stepText}</span>
          {action}
        </div>
      </div>

      <ProgressPrimitive.Root
        value={indeterminate ? null : overall}
        aria-label={`${headline} progress`}
        aria-valuetext={indeterminate ? `${stepText}: ${stepName}, in progress` : `${stepText}: ${headline}, ${overall}% overall`}
        className="flex h-1.5 w-full gap-1"
      >
        {steps.map((name, i) => {
          const complete = done || i < current;
          const active = i === current && !done;
          const fill = complete ? 100 : active && !indeterminate ? within : 0;
          return (
            <div key={name} className="relative h-full flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "absolute inset-y-0 left-0 rounded-full transition-[width] duration-300 ease-standard motion-reduce:transition-none",
                  failed && active ? "bg-destructive" : done ? "bg-success" : "bg-primary",
                )}
                style={{ width: `${fill}%` }}
              />
              {active && indeterminate && <Sweep />}
            </div>
          );
        })}
      </ProgressPrimitive.Root>

      <div className="flex min-h-4 items-center justify-between text-xs text-muted-foreground">
        <span className="tabular-nums">{detail}</span>
        {!indeterminate && !failed && <span className="tabular-nums">{overall}%</span>}
      </div>

      <span role="status" className="sr-only">
        {spoken}
      </span>
    </div>
  );
}

export { ProgressStatus, Spinner };
export type { ProgressStatusProps };
