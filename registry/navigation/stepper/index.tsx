// Stepper — original to Hack Design. A data-driven progress-steps component for checkout,
// onboarding and multi-step forms, informed by the patterns in Origin UI and Untitled UI steppers
// (not copied). Three variants: `default` (numbered circles joined by connectors, horizontal or
// vertical), and `bars` (segmented bars with a "Step 2 of 4" caption, the right choice on phones).
// Connector fill animates with a Motion transform (a 220ms tween, none under reduced motion).
// Semantics: an ordered list; the current item has aria-current="step"; each item carries a
// visually hidden status ("completed", "current", "error"); completed items become buttons only
// when `onStepClick` is provided.
import * as React from "react";
import { CheckIcon, TriangleAlertIcon } from "lucide-react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";

interface StepperStep {
  id: string;
  title: string;
  description?: string;
  /** Marks the step as optional in the label. */
  optional?: boolean;
}

type StepperProps = Omit<React.ComponentProps<"nav">, "children"> & {
  steps: StepperStep[];
  /** Zero-based index of the current step. Use steps.length for "all done". */
  current: number;
  orientation?: "horizontal" | "vertical";
  variant?: "default" | "bars";
  /** Zero-based index of a step that has a problem. Shown with a warning icon instead of a number. */
  errorIndex?: number;
  /** Makes completed steps clickable (go back). Receives the zero-based index. */
  onStepClick?: (index: number) => void;
};

type Status = "complete" | "current" | "upcoming" | "error";

function statusOf(i: number, current: number, errorIndex?: number): Status {
  if (i === errorIndex) return "error";
  if (i < current) return "complete";
  if (i === current) return "current";
  return "upcoming";
}

const statusLabel: Record<Status, string> = {
  complete: "completed",
  current: "current step",
  upcoming: "not started",
  error: "needs attention",
};

function Connector({ filled, vertical, reduce }: { filled: boolean; vertical: boolean; reduce: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative overflow-hidden rounded-full bg-border", vertical ? "mx-auto min-h-6 w-0.5 flex-1" : "h-0.5 min-w-4 flex-1")}
    >
      <motion.span
        className={cn("absolute inset-0 bg-primary", vertical ? "origin-top" : "origin-left")}
        initial={false}
        animate={vertical ? { scaleY: filled ? 1 : 0 } : { scaleX: filled ? 1 : 0 }}
        transition={reduce ? { duration: 0 } : { duration: duration.base, ease: ease.standard }}
      />
    </span>
  );
}

function Marker({ status, index }: { status: Status; index: number }) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold tabular-nums transition-colors duration-200 ease-standard motion-reduce:transition-none",
        status === "complete" && "border-primary bg-primary text-primary-foreground",
        status === "current" && "border-primary bg-background text-primary",
        status === "upcoming" && "border-border bg-background text-muted-foreground",
        status === "error" && "border-destructive bg-destructive-soft text-destructive",
      )}
    >
      {status === "complete" ? <CheckIcon className="size-4" aria-hidden="true" /> : status === "error" ? <TriangleAlertIcon className="size-4" aria-hidden="true" /> : index + 1}
    </span>
  );
}

function Stepper({
  steps,
  current,
  orientation = "horizontal",
  variant = "default",
  errorIndex,
  onStepClick,
  className,
  ...props
}: StepperProps) {
  const reduce = !!useReducedMotionConfig();
  const vertical = orientation === "vertical";

  if (variant === "bars") {
    const shown = Math.min(current, steps.length - 1);
    return (
      <nav aria-label="Progress" data-slot="stepper" className={cn("w-full", className)} {...props}>
        <ol className="flex gap-1.5">
          {steps.map((s, i) => {
            const status = statusOf(i, current, errorIndex);
            return (
              <li key={s.id} aria-current={status === "current" ? "step" : undefined} className="flex-1">
                <span className="sr-only">
                  {s.title}, {statusLabel[status]}
                </span>
                <span aria-hidden="true" className="relative block h-1.5 overflow-hidden rounded-full bg-border">
                  <motion.span
                    className={cn("absolute inset-0 origin-left", status === "error" ? "bg-destructive" : "bg-primary")}
                    initial={false}
                    animate={{ scaleX: status === "upcoming" ? 0 : 1 }}
                    transition={reduce ? { duration: 0 } : { duration: duration.base, ease: ease.standard }}
                  />
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 flex items-baseline justify-between text-sm" aria-live="polite">
          <span className="font-medium">{steps[shown]?.title}</span>
          <span className="text-muted-foreground tabular-nums">
            Step {Math.min(current + 1, steps.length)} of {steps.length}
          </span>
        </p>
      </nav>
    );
  }

  return (
    <nav aria-label="Progress" data-slot="stepper" className={cn("w-full", className)} {...props}>
      <ol className={cn("flex", vertical ? "flex-col" : "items-start")}>
        {steps.map((s, i) => {
          const status = statusOf(i, current, errorIndex);
          const last = i === steps.length - 1;
          const clickable = !!onStepClick && status === "complete";
          const label = (
            <>
              <span className={cn("text-sm font-medium", status === "upcoming" ? "text-muted-foreground" : "text-foreground", status === "error" && "text-destructive")}>
                {s.title}
                {s.optional && <span className="ml-1.5 text-xs font-normal text-muted-foreground">Optional</span>}
              </span>
              {s.description && <span className="text-xs text-muted-foreground">{s.description}</span>}
            </>
          );
          const body = (
            <>
              <Marker status={status} index={i} />
              <span className={cn("flex min-w-0 flex-col", vertical ? "pb-1 text-left" : "items-center text-center", !vertical && status !== "current" && "max-sm:hidden")}>
                <span className="sr-only">{statusLabel[status]}: </span>
                {label}
              </span>
            </>
          );
          return (
            <li
              key={s.id}
              aria-current={status === "current" ? "step" : undefined}
              className={cn("flex", vertical ? "gap-3" : "min-w-0 flex-1 flex-col items-center",)}
            >
              {vertical ? (
                <>
                  <div className="flex flex-col items-center">
                    <Marker status={status} index={i} />
                    {!last && <Connector filled={i < current} vertical reduce={reduce} />}
                  </div>
                  <div className={cn("min-w-0 flex-1", !last && "pb-6")}>
                    {clickable ? (
                      <button type="button" onClick={() => onStepClick(i)} className="flex flex-col rounded-sm text-left">
                        <span className="sr-only">{statusLabel[status]}: </span>
                        {label}
                      </button>
                    ) : (
                      <span className="flex flex-col">
                        <span className="sr-only">{statusLabel[status]}: </span>
                        {label}
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex w-full items-center">
                  <span className={cn("mt-[15px] flex flex-1 items-center self-start", i === 0 && "invisible")}>
                    {i > 0 && <Connector filled={i <= current} vertical={false} reduce={reduce} />}
                  </span>
                  {clickable ? (
                    <button type="button" onClick={() => onStepClick(i)} className="flex flex-col items-center gap-2 rounded-md px-1">
                      {body}
                    </button>
                  ) : (
                    <span className="flex flex-col items-center gap-2 px-1">{body}</span>
                  )}
                  <span className={cn("mt-[15px] flex flex-1 items-center self-start", last && "invisible")}>
                    {!last && <Connector filled={i < current} vertical={false} reduce={reduce} />}
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export { Stepper, type StepperProps, type StepperStep };
