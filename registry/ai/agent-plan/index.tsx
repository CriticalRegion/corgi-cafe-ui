// Adapted from Vercel AI Elements `chain-of-thought.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Kept: a vertical list of steps with an icon column, a connector line, label, description and
// optional children (search result chips, images). Changed: explicit step statuses (pending,
// active, done, failed, skipped) with token colours and icons, a header with "3 of 6" progress
// and a thin progress bar, per-step timing, an ordered list with aria-current on the active
// step, grid-rows height transition instead of tw-animate, and reduced-motion-safe spinners.
import * as React from "react";
import { CheckIcon, ChevronRightIcon, LoaderCircleIcon, MinusIcon, XIcon } from "lucide-react";
import { Collapsible } from "radix-ui";
import { cn } from "@/lib/utils";

type StepStatus = "pending" | "active" | "done" | "failed" | "skipped";

interface PlanStep {
  id: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  status: StepStatus;
  /** Right-aligned meta such as "2.4s" or "12 files". */
  meta?: React.ReactNode;
  /** Extra content under the step: chips, a small table, a tool-call card. */
  children?: React.ReactNode;
}

function StepIcon({ status }: { status: StepStatus }) {
  const base = "relative z-10 flex size-5 items-center justify-center rounded-full [&_svg]:size-3";
  switch (status) {
    case "done":
      return (
        <span className={cn(base, "bg-primary text-primary-foreground")}>
          <CheckIcon strokeWidth={3} />
        </span>
      );
    case "active":
      return (
        <span className={cn(base, "bg-card text-primary ring-1 ring-primary")}>
          <LoaderCircleIcon className="animate-spin motion-reduce:animate-none" strokeWidth={2.5} />
        </span>
      );
    case "failed":
      return (
        <span className={cn(base, "bg-destructive text-destructive-foreground")}>
          <XIcon strokeWidth={3} />
        </span>
      );
    case "skipped":
      return (
        <span className={cn(base, "bg-muted text-muted-foreground")}>
          <MinusIcon strokeWidth={3} />
        </span>
      );
    default:
      return <span className={cn(base, "bg-card ring-1 ring-border ring-inset")} />;
  }
}

const STATUS_TEXT: Record<StepStatus, string> = {
  pending: "Not started",
  active: "In progress",
  done: "Done",
  failed: "Failed",
  skipped: "Skipped",
};

type AgentPlanProps = Omit<React.ComponentProps<typeof Collapsible.Root>, "children"> & {
  title?: React.ReactNode;
  steps: PlanStep[];
  /** Hide the collapse control and always show the steps. */
  static?: boolean;
};

function AgentPlan({ title = "Plan", steps, static: isStatic = false, defaultOpen = true, open: openProp, onOpenChange, className, ...props }: AgentPlanProps) {
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const open = isStatic || (openProp ?? innerOpen);
  const done = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const failed = steps.some((s) => s.status === "failed");
  const running = steps.some((s) => s.status === "active");
  const progress = steps.length ? done / steps.length : 0;
  const summary = failed ? "Stopped" : running ? `${done} of ${steps.length}` : done === steps.length ? "Complete" : `${done} of ${steps.length}`;

  return (
    <Collapsible.Root
      data-slot="agent-plan"
      open={open}
      onOpenChange={(next) => {
        if (openProp === undefined) setInnerOpen(next);
        onOpenChange?.(next);
      }}
      className={cn("w-full rounded-xl border border-border bg-card text-card-foreground", className)}
      {...props}
    >
      <div className="px-4 pt-3.5 pb-3">
        <div className="flex items-center gap-3">
          <Collapsible.Trigger
            disabled={isStatic}
            className="-mx-1 flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-1 py-0.5 text-left text-sm font-medium disabled:cursor-default"
          >
            <span className="truncate">{title}</span>
            {!isStatic && (
              <ChevronRightIcon
                aria-hidden="true"
                className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-standard", open && "rotate-90")}
              />
            )}
          </Collapsible.Trigger>
          <span className={cn("shrink-0 text-xs tabular-nums", failed ? "text-destructive" : "text-muted-foreground")}>{summary}</span>
        </div>
        <div
          role="progressbar"
          aria-label="Plan progress"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={done}
          className="mt-2.5 h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className={cn("h-full rounded-full transition-[width] duration-500 ease-emphasized motion-reduce:transition-none", failed ? "bg-destructive" : "bg-primary")}
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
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
          <ol className="border-t border-border px-4 py-3">
            {steps.map((step, i) => (
              <li
                key={step.id}
                aria-current={step.status === "active" ? "step" : undefined}
                className="relative flex gap-3 pb-4 last:pb-0"
              >
                {i < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn("absolute top-6 bottom-0.5 left-[9.5px] w-px", step.status === "done" ? "bg-primary/40" : "bg-border")}
                  />
                )}
                <span className="pt-px">
                  <StepIcon status={step.status} />
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline gap-3">
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-sm",
                        step.status === "active" && "font-medium text-foreground",
                        step.status === "done" && "text-foreground",
                        step.status === "pending" && "text-muted-foreground",
                        step.status === "skipped" && "text-muted-foreground line-through decoration-border",
                        step.status === "failed" && "font-medium text-destructive",
                      )}
                    >
                      {step.label}
                      <span className="sr-only"> ({STATUS_TEXT[step.status]})</span>
                    </span>
                    {step.meta && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{step.meta}</span>}
                  </div>
                  {step.description && <p className="text-xs leading-relaxed text-muted-foreground">{step.description}</p>}
                  {step.children}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

/** Small source chips for a search step. */
function PlanChips({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {items.map((item) => (
        <li key={item} className="rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted-foreground">
          {item}
        </li>
      ))}
    </ul>
  );
}

export { AgentPlan, PlanChips, type AgentPlanProps, type PlanStep, type StepStatus };
