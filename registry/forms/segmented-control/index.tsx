// Segmented control — adapted from coss ui (MIT, https://github.com/cosscom/ui,
// apps/ui/registry/default/ui/segmented-control.tsx). Semantics changed to a Base UI RadioGroup (one value is
// always selected, arrow keys move and select, Tab leaves) and the measured indicator replaced by a shared
// `layoutId` pill from Motion that springs between segments and snaps under reduced motion.
import * as React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { LayoutGroup, motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";

type Size = "sm" | "default" | "lg";

const Context = React.createContext<{ value: string | undefined; size: Size; groupId: string; reduced: boolean }>({
  value: undefined,
  size: "default",
  groupId: "",
  reduced: false,
});

const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-xs",
  default: "h-8 px-3 text-sm",
  lg: "h-10 px-4 text-sm",
};

type SegmentedControlProps = Omit<React.ComponentProps<typeof RadioGroupPrimitive>, "value" | "defaultValue" | "onValueChange"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: Size;
  /** Stretch segments to share the full width equally. */
  fill?: boolean;
  /** Required unless an element labelled by `aria-labelledby` names the group. */
  "aria-label"?: string;
};

function SegmentedControl({
  className,
  value,
  defaultValue,
  onValueChange,
  size = "default",
  fill,
  children,
  ...props
}: SegmentedControlProps) {
  const groupId = React.useId();
  const reduced = useReducedMotionConfig() ?? false;
  const [inner, setInner] = React.useState(defaultValue);
  const current = value ?? inner;

  return (
    <Context.Provider value={{ value: current, size, groupId, reduced }}>
      <LayoutGroup id={groupId}>
        <RadioGroupPrimitive
          data-slot="segmented-control"
          value={current}
          onValueChange={(next) => {
            setInner(String(next));
            onValueChange?.(String(next));
          }}
          className={cn(
            "relative z-0 inline-flex items-center gap-0.5 rounded-lg border border-border bg-muted p-0.5",
            fill && "flex w-full",
            className,
          )}
          {...props}
        >
          {children}
        </RadioGroupPrimitive>
      </LayoutGroup>
    </Context.Provider>
  );
}

type SegmentedControlItemProps = Omit<React.ComponentProps<typeof RadioPrimitive.Root>, "value"> & { value: string };

function SegmentedControlItem({ className, value, children, ...props }: SegmentedControlItemProps) {
  const { value: current, size, reduced } = React.useContext(Context);
  const active = current === value;
  return (
    <RadioPrimitive.Root
      data-slot="segmented-control-item"
      value={value}
      className={cn(
        "relative z-0 inline-flex flex-1 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium",
        "text-muted-foreground transition-colors duration-150 ease-standard hover:text-foreground",
        "data-[checked]:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        sizes[size],
        className,
      )}
      {...props}
    >
      {active && (
        <motion.span
          layoutId="segment-pill"
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-md border border-border bg-card shadow-raised dark:bg-accent"
          transition={reduced ? { duration: 0 } : spring.snappy}
        />
      )}
      {children}
    </RadioPrimitive.Root>
  );
}

export { SegmentedControl, SegmentedControlItem, type SegmentedControlItemProps, type SegmentedControlProps };
