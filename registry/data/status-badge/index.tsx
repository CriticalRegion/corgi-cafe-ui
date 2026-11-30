// StatusBadge — adapted from shadcn/ui Badge (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/badge.tsx). Changes: semantic tones on the soft status tokens
// (success, warning, info, destructive), a leading dot or icon so status is never colour only,
// an optional "live" pulse that stops under reduced motion, two sizes, and an outline style.
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-transparent font-medium leading-none [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        primary: "bg-primary/10 text-primary",
        success: "bg-success-soft text-success",
        warning: "bg-warning-soft text-warning",
        info: "bg-info-soft text-info",
        danger: "bg-destructive-soft text-destructive",
      },
      size: {
        sm: "h-5 px-2 text-[0.6875rem]",
        md: "h-6 px-2.5 text-xs",
      },
      outline: { true: "border-current/25 bg-transparent", false: "" },
    },
    defaultVariants: { tone: "neutral", size: "md", outline: false },
  },
);

export type StatusTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

export interface StatusBadgeProps extends Omit<React.ComponentProps<"span">, "children">, VariantProps<typeof badgeVariants> {
  children: React.ReactNode;
  /** Leading dot in the tone colour. On by default; pass a custom icon with `icon` instead to replace it. */
  dot?: boolean;
  /** Replaces the dot, e.g. a 12px lucide icon. */
  icon?: React.ReactNode;
  /** Soft pulse on the dot for things that are happening now (Live, Syncing). */
  live?: boolean;
}

export function StatusBadge({ tone, size, outline, dot = true, icon, live = false, className, children, ...props }: StatusBadgeProps) {
  return (
    <span data-slot="status-badge" data-tone={tone ?? "neutral"} className={cn(badgeVariants({ tone, size, outline }), className)} {...props}>
      {icon ??
        (dot && (
          <span aria-hidden className="relative flex size-1.5">
            {live && <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60 motion-reduce:hidden" />}
            <span className="relative inline-flex size-1.5 rounded-full bg-current" />
          </span>
        ))}
      {children}
    </span>
  );
}

/** Common workflow statuses mapped to tones, so the same word always has the same colour. */
export const statusTone: Record<string, StatusTone> = {
  paid: "success",
  active: "success",
  healthy: "success",
  approved: "success",
  pending: "warning",
  "in review": "warning",
  overdue: "danger",
  failed: "danger",
  rejected: "danger",
  draft: "neutral",
  archived: "neutral",
  scheduled: "info",
  syncing: "info",
};
