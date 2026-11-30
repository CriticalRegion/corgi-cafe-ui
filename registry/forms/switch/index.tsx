// Switch — adapted from coss ui (MIT, https://github.com/cosscom/ui, apps/ui/registry/default/ui/switch.tsx) on
// Base UI Switch. Changes: Hack Design tokens, a thumb that stretches on press using the emphasized ease (none
// under reduced motion), a `SwitchField` row (label, description, switch on the right) tied through Field,
// and a loading/pending state for settings that save over the network.
import * as React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/forms/text-field";

type SwitchProps = React.ComponentProps<typeof SwitchPrimitive.Root> & {
  /** Show a pending state while a setting saves. Keeps the switch focusable but ignores clicks. */
  pending?: boolean;
};

function Switch({ className, pending, disabled, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-pending={pending || undefined}
      aria-busy={pending || undefined}
      readOnly={pending || props.readOnly}
      disabled={disabled}
      className={cn(
        "group/switch relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border border-transparent p-0.5",
        "bg-input transition-colors duration-150 ease-standard data-[checked]:bg-primary",
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[pending]:cursor-progress data-[pending]:opacity-80",
        "data-[invalid]:ring-2 data-[invalid]:ring-destructive",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block h-5 w-5 rounded-full bg-background shadow-raised",
          "transition-[translate,width] duration-200 ease-emphasized motion-reduce:transition-none",
          "data-[checked]:translate-x-4 group-active/switch:w-6 group-data-[checked]/switch:group-active/switch:translate-x-3",
          "group-data-[disabled]/switch:group-active/switch:w-5 group-data-[pending]/switch:animate-pulse-soft",
          "data-[checked]:bg-primary-foreground",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

type SwitchFieldProps = Omit<SwitchProps, "className"> & {
  label: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  className?: string;
};

/** Label and description on the left, switch on the right. Clicking the text toggles it. */
function SwitchField({ label, description, error, className, disabled, ...props }: SwitchFieldProps) {
  return (
    <Field invalid={error ? true : undefined} disabled={disabled} className={className}>
      <div className="flex w-full items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <FieldLabel className="cursor-pointer">{label}</FieldLabel>
          {description && <FieldDescription>{description}</FieldDescription>}
        </div>
        <Switch disabled={disabled} className="mt-px" {...props} />
      </div>
      {error && <FieldError match>{error}</FieldError>}
    </Field>
  );
}

export { Switch, SwitchField, type SwitchFieldProps, type SwitchProps };
