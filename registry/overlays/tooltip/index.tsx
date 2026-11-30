// Tooltip — adapted from shadcn/ui (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/tooltip.tsx), built on Radix Tooltip. Changes: theme tokens, CSS
// keyframes in tooltip.css (fade only under reduced motion), a 200ms open delay that is skipped when
// moving between neighbouring triggers, an optional keyboard-shortcut chip and an arrow.
// Radix shows it on hover and keyboard focus, hides it on Escape and on pointer down.
import * as React from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import "./tooltip.css";

function TooltipProvider({
  delayDuration = 200,
  skipDelayDuration = 300,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
      {...props}
    />
  );
}

/** Wraps its own provider so a single tooltip works without app-level setup. */
function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipProvider>
  );
}

function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  sideOffset = 6,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 flex w-fit max-w-64 origin-(--radix-tooltip-content-transform-origin) items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs leading-snug font-medium text-balance text-background",
          "data-[state=delayed-open]:animate-[tooltip-in_var(--duration-fast)_var(--ease-emphasized)] data-[state=instant-open]:animate-[tooltip-in_var(--duration-instant)_var(--ease-emphasized)]",
          "data-[state=closed]:animate-[tooltip-out_var(--duration-instant)_var(--ease-exit)_forwards]",
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="fill-foreground" width={10} height={5} />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

/** Keyboard hint inside a tooltip: Search followed by a TooltipKbd containing the shortcut. */
function TooltipKbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn("rounded-xs bg-background/20 px-1 font-mono text-[10px] font-medium tracking-wide", className)}
      {...props}
    />
  );
}

export { Tooltip, TooltipContent, TooltipKbd, TooltipProvider, TooltipTrigger };
