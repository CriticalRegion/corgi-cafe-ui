// Banner: original work for this registry (Hack Design). A full-width, page-level status strip for
// state that is true of the whole screen: sample data, offline, scheduled maintenance, a trial ending.
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { CloudOffIcon, FlaskConicalIcon, InfoIcon, WrenchIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";

const bannerVariants = cva("flex w-full flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2 text-sm text-foreground sm:px-6", {
  variants: {
    tone: {
      neutral: "border-border bg-muted [--banner-accent:var(--foreground)]",
      info: "border-info/25 bg-info-soft [--banner-accent:var(--info)]",
      warning: "border-warning/30 bg-warning-soft [--banner-accent:var(--warning)]",
      danger: "border-destructive/25 bg-destructive-soft [--banner-accent:var(--destructive)]",
    },
  },
  defaultVariants: { tone: "neutral" },
});

type BannerPreset = "sample-data" | "offline" | "maintenance" | "info";

const presetIcon: Record<BannerPreset, React.ReactNode> = {
  "sample-data": <FlaskConicalIcon />,
  offline: <CloudOffIcon />,
  maintenance: <WrenchIcon />,
  info: <InfoIcon />,
};

type BannerProps = Omit<React.ComponentProps<"div">, "title" | "role"> &
  VariantProps<typeof bannerVariants> & {
    /** Picks a default icon. The tone is still yours to set. */
    preset?: BannerPreset;
    icon?: React.ReactNode;
    /** Bold lead-in, followed by the children. */
    title?: React.ReactNode;
    /** Button or link shown at the end of the strip. */
    action?: React.ReactNode;
    /** Renders a dismiss button. Do not offer it for offline or error states that are still true. */
    onDismiss?: () => void;
    /** Mount and unmount with a height transition. Default true. */
    open?: boolean;
    /** "status" (polite) by default. Use "alert" only when the state just became urgent. */
    role?: "status" | "alert";
  };

function Banner({
  className,
  tone = "neutral",
  preset = "info",
  icon,
  title,
  action,
  onDismiss,
  open = true,
  role = "status",
  children,
  ...props
}: BannerProps) {
  const reduce = useReducedMotionConfig();
  const t = reduce ? { duration: 0 } : { duration: duration.base, ease: ease.standard };
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="banner"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1, transition: t }}
          exit={{ height: 0, opacity: 0, transition: reduce ? { duration: 0 } : { duration: duration.fast, ease: ease.exit } }}
          className="overflow-hidden"
        >
          <div data-slot="banner" data-tone={tone} role={role} className={cn(bannerVariants({ tone }), className)} {...props}>
            <span className="flex shrink-0 text-(--banner-accent) [&_svg]:size-4" aria-hidden>
              {icon ?? presetIcon[preset]}
            </span>
            <p className="min-w-48 flex-1 text-pretty leading-snug">
              {title && <strong className="mr-1.5 font-medium">{title}</strong>}
              <span className="text-foreground/80">{children}</span>
            </p>
            {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss"
                className="-mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-foreground/70 outline-none transition-colors duration-150 ease-standard hover:bg-foreground/10 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
              >
                <XIcon className="size-4" aria-hidden />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { Banner, bannerVariants };
export type { BannerPreset };
