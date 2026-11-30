// Number stepper — adapted from coss ui (MIT, https://github.com/cosscom/ui, apps/ui/registry/default/ui/number-field.tsx)
// on Base UI NumberField. Changes: Hack Design tokens, a joined [-] value [+] control that shares the text-field
// recipe, locale/currency/unit formatting passthrough, label/hint/error through Field, 44px touch targets on
// coarse pointers, and Shift-for-large-step documented in the demos.
import * as React from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { MinusIcon, PlusIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses, FieldDescription, FieldError, FieldLabel, Field } from "@/registry/forms/text-field";

const stepButton = [
  "relative flex w-9 shrink-0 cursor-pointer items-center justify-center text-muted-foreground",
  "transition-colors duration-150 ease-standard hover:bg-accent hover:text-accent-foreground active:bg-secondary",
  "focus-visible:z-10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-40 pointer-coarse:w-11 [&_svg]:size-4",
].join(" ");

type NumberStepperProps = Omit<React.ComponentProps<typeof NumberFieldPrimitive.Root>, "className" | "children"> & {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  className?: string;
  /** Class for the joined control (width, etc). */
  controlClassName?: string;
  /** Unit or symbol shown after the number, outside the input. */
  suffix?: React.ReactNode;
};

/**
 * A number input with - and + buttons. ArrowUp/Down step, Shift+Arrow takes `largeStep` (default 10x), PageUp/Down also
 * take the large step, Home/End jump to min/max. Pass `format` (Intl.NumberFormat options) for currency or units.
 */
function NumberStepper({
  label,
  hint,
  error,
  optional,
  className,
  controlClassName,
  suffix,
  disabled,
  required,
  ...props
}: NumberStepperProps) {
  return (
    <Field invalid={error ? true : undefined} disabled={disabled} className={className}>
    <NumberFieldPrimitive.Root
      data-slot="number-stepper"
      disabled={disabled}
      required={required}
      className="flex w-full flex-col items-start gap-1.5"
      {...props}
    >
      <FieldLabel optional={optional} required={required}>
        {label}
      </FieldLabel>
      <NumberFieldPrimitive.Group
        className={cn(
          controlClasses,
          "flex h-9 items-stretch overflow-hidden focus-within:border-ring focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring",
          "has-[[aria-invalid=true]]:border-destructive data-[disabled]:opacity-50",
          controlClassName,
        )}
      >
        <NumberFieldPrimitive.Decrement aria-label="Decrease" className={cn(stepButton, "border-r border-border")}>
          <MinusIcon aria-hidden="true" />
        </NumberFieldPrimitive.Decrement>
        <NumberFieldPrimitive.Input className="min-w-0 flex-1 bg-transparent px-2 text-center text-sm tabular-nums text-foreground outline-none placeholder:text-muted-foreground" />
        {suffix && <span className="flex items-center pr-3 text-sm text-muted-foreground">{suffix}</span>}
        <NumberFieldPrimitive.Increment aria-label="Increase" className={cn(stepButton, "border-l border-border")}>
          <PlusIcon aria-hidden="true" />
        </NumberFieldPrimitive.Increment>
      </NumberFieldPrimitive.Group>
      {error ? <FieldError match>{error}</FieldError> : hint ? <FieldDescription>{hint}</FieldDescription> : null}
    </NumberFieldPrimitive.Root>
    </Field>
  );
}

export { NumberStepper, type NumberStepperProps };
