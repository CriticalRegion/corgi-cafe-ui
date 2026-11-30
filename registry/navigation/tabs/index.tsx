// Tabs — adapted from shadcn/ui (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/tabs.tsx) on Radix Tabs. Changes: a shared-layout indicator that
// glides between triggers with Motion (layoutId, a snappy spring from lib/motion, instant under
// reduced motion), two variants (underline and segmented), tokenised colours, a scrollable list for
// narrow screens, and a `value` mirrored into context so the indicator knows the active trigger in
// both controlled and uncontrolled use. Radix gives roving focus, Left/Right/Home/End, automatic
// activation and the tablist/tab/tabpanel roles and aria-controls wiring.
import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";
import "./tabs.css";

type Variant = "underline" | "segmented";

const TabsContext = React.createContext<{ value: string | undefined; id: string; variant: Variant }>({
  value: undefined,
  id: "",
  variant: "underline",
});

type TabsProps = React.ComponentProps<typeof TabsPrimitive.Root> & { variant?: Variant };

function Tabs({ className, variant = "underline", value, defaultValue, onValueChange, ...props }: TabsProps) {
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultValue);
  const current = value ?? inner;
  return (
    <TabsContext.Provider value={{ value: current, id, variant }}>
      <TabsPrimitive.Root
        data-slot="tabs"
        value={current}
        onValueChange={(v) => {
          setInner(v);
          onValueChange?.(v);
        }}
        className={cn("flex flex-col gap-4", className)}
        {...props}
      />
    </TabsContext.Provider>
  );
}

function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const { variant } = React.useContext(TabsContext);
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(
        "flex max-w-full items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        variant === "underline" && "gap-5 border-b",
        variant === "segmented" && "w-fit gap-1 rounded-lg bg-muted p-1",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, children, value, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { value: active, id, variant } = React.useContext(TabsContext);
  const reduce = useReducedMotionConfig();
  const selected = active === value;
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 ease-standard",
        "hover:text-foreground data-[state=active]:text-foreground disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        variant === "underline" && "-mb-px py-2.5 outline-offset-[-2px]",
        variant === "segmented" && "rounded-md px-3 py-1.5 outline-offset-[-2px]",
        className,
      )}
      {...props}
    >
      {selected && (
        <motion.span
          layoutId={`${id}-indicator`}
          aria-hidden="true"
          data-slot="tabs-indicator"
          transition={reduce ? { duration: 0 } : spring.snappy}
          className={cn(
            "absolute",
            variant === "underline" && "inset-x-0 -bottom-px h-0.5 rounded-full bg-primary",
            variant === "segmented" && "inset-0 rounded-md bg-background shadow-raised",
          )}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </TabsPrimitive.Trigger>
  );
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 rounded-md outline-offset-4 data-[state=active]:animate-[tabs-in_var(--duration-base)_var(--ease-emphasized)]", className)}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
