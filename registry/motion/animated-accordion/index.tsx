// AnimatedAccordion — original (Hack Design), inspired by motion-primitives Accordion (MIT,
// https://github.com/ibelick/motion-primitives, components/core/accordion.tsx) which animates
// height: 0 -> "auto". Built on Radix Accordion instead, so keyboard (Arrow/Home/End between
// triggers), aria-expanded/controls and region roles are correct, and the height-to-auto animation
// uses Radix's measured --radix-accordion-content-height (Radix keeps content mounted until the
// close animation finishes). Timings come from the --duration-* and --ease-* tokens.
import * as React from "react";
import { Accordion as A } from "radix-ui";
import { ChevronDownIcon, PlusIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import "./accordion.css";

type AnimatedAccordionProps = React.ComponentProps<typeof A.Root>;

function AnimatedAccordion({ className, ...props }: AnimatedAccordionProps) {
  return <A.Root data-slot="accordion" className={cn("w-full", className)} {...props} />;
}

function AnimatedAccordionItem({ className, ...props }: React.ComponentProps<typeof A.Item>) {
  return <A.Item className={cn("border-b border-border last:border-b-0", className)} {...props} />;
}

type TriggerProps = React.ComponentProps<typeof A.Trigger> & {
  /** chevron rotates 180deg; plus turns into a cross (45deg). */
  icon?: "chevron" | "plus";
};

function AnimatedAccordionTrigger({ className, children, icon = "chevron", ...props }: TriggerProps) {
  const Icon = icon === "plus" ? PlusIcon : ChevronDownIcon;
  return (
    <A.Header className="flex">
      <A.Trigger
        className={cn(
          "group flex flex-1 cursor-pointer items-center justify-between gap-4 rounded-md py-4 text-left text-sm font-medium",
          "outline-none hover:underline hover:decoration-border hover:underline-offset-4 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
        <Icon
          aria-hidden
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-emphasized motion-reduce:transition-none",
            icon === "plus" ? "group-data-[state=open]:rotate-45" : "group-data-[state=open]:rotate-180",
          )}
        />
      </A.Trigger>
    </A.Header>
  );
}

function AnimatedAccordionContent({ className, children, ...props }: React.ComponentProps<typeof A.Content>) {
  return (
    <A.Content className="hd-accordion-content overflow-hidden text-sm motion-reduce:animate-none" {...props}>
      <div className={cn("pb-4 text-muted-foreground", className)}>{children}</div>
    </A.Content>
  );
}

export { AnimatedAccordion, AnimatedAccordionItem, AnimatedAccordionTrigger, AnimatedAccordionContent };
