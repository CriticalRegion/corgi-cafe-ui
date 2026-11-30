// AlertDialog — adapted from shadcn/ui (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/alert-dialog.tsx), built on Radix AlertDialog. Changes: theme tokens,
// CSS keyframes in alert-dialog.css (reduced motion keeps a fade), a tonal Media tile (destructive /
// warning / info), Action and Cancel that accept `loading`, `portalContainer` + `overlayClassName`
// for preview frames. Radix behaviour kept: focus lands on Cancel, Escape cancels, a click on the
// scrim does NOT dismiss, focus returns to the trigger.
import * as React from "react";
import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "@/registry/actions/button";
import { cn } from "@/lib/utils";
import "./alert-dialog.css";

function AlertDialog(props: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}

function AlertDialogTrigger(props: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

function AlertDialogPortal(props: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />;
}

function AlertDialogOverlay({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-foreground/35 backdrop-blur-[1px] dark:bg-background/75",
        "data-[state=open]:animate-[alert-dialog-overlay-in_var(--duration-base)_var(--ease-standard)]",
        "data-[state=closed]:animate-[alert-dialog-overlay-out_var(--duration-fast)_var(--ease-exit)_forwards]",
        className,
      )}
      {...props}
    />
  );
}

type AlertDialogContentProps = React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
  /** sm is a compact two-button confirm; default is the roomy layout with a media tile. */
  size?: "default" | "sm";
  portalContainer?: HTMLElement | null;
  overlayClassName?: string;
};

function AlertDialogContent({
  className,
  size = "default",
  portalContainer,
  overlayClassName,
  ...props
}: AlertDialogContentProps) {
  return (
    <AlertDialogPortal container={portalContainer}>
      <AlertDialogOverlay className={overlayClassName} />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        data-size={size}
        className={cn(
          "group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-popover p-6 text-popover-foreground shadow-overlay outline-none",
          "data-[size=default]:sm:max-w-lg data-[size=sm]:max-w-xs",
          "data-[state=open]:animate-[alert-dialog-content-in_var(--duration-base)_var(--ease-emphasized)]",
          "data-[state=closed]:animate-[alert-dialog-content-out_var(--duration-fast)_var(--ease-exit)_forwards]",
          className,
        )}
        {...props}
      />
    </AlertDialogPortal>
  );
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center",
        "sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left",
        "has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr]",
        "sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-cols-[auto_1fr] sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr] sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:gap-x-4",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        "group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn(
        "font-display text-lg leading-snug font-semibold tracking-tight",
        "sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn(
        "text-sm text-muted-foreground",
        "sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2",
        className,
      )}
      {...props}
    />
  );
}

const mediaVariants = cva(
  "mb-2 inline-flex size-12 shrink-0 items-center justify-center rounded-full sm:group-data-[size=default]/alert-dialog-content:row-span-2 sm:group-data-[size=default]/alert-dialog-content:mb-0 [&_svg:not([class*='size-'])]:size-6",
  {
    variants: {
      tone: {
        destructive: "bg-destructive-soft text-destructive",
        warning: "bg-warning-soft text-warning",
        info: "bg-info-soft text-info",
        neutral: "bg-muted text-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

/** Icon tile that tells the user what kind of decision this is before they read. Decorative. */
function AlertDialogMedia({
  className,
  tone,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof mediaVariants>) {
  return (
    <div
      data-slot="alert-dialog-media"
      aria-hidden="true"
      className={cn(mediaVariants({ tone }), className)}
      {...props}
    />
  );
}

type ActionProps = React.ComponentProps<typeof AlertDialogPrimitive.Action> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "loading" | "loadingText">;

/** The confirming button. Closes the dialog on click unless you preventDefault (async confirm). */
function AlertDialogAction({ className, variant = "default", size = "default", loading, loadingText, children, ...props }: ActionProps) {
  return (
    <Button variant={variant} size={size} loading={loading} loadingText={loadingText} asChild>
      <AlertDialogPrimitive.Action data-slot="alert-dialog-action" className={className} {...props}>
        {children}
      </AlertDialogPrimitive.Action>
    </Button>
  );
}

function AlertDialogCancel({
  className,
  variant = "outline",
  size = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> & Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <Button variant={variant} size={size} asChild>
      <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" className={className} {...props} />
    </Button>
  );
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
};
