// Checkbox, radio group and grouped fields — adapted from coss ui (MIT, https://github.com/cosscom/ui,
// apps/ui/registry/default/ui/{checkbox,radio-group,checkbox-group,fieldset}.tsx) on Base UI. Changes: Hack
// Design tokens (no black/white literals, no inset shadow hacks), 3:1 `border-input` boundaries, an indicator
// that eases in (and not under reduced motion), a label+description row, and `*GroupField` helpers that wrap a
// Fieldset legend, hint and error so a group is announced as one question.
import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { CheckIcon, MinusIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Field, FieldDescription, FieldError } from "@/registry/forms/text-field";

const boxBase = [
  "relative inline-flex size-[1.125rem] shrink-0 items-center justify-center border border-input bg-background text-primary-foreground shadow-raised",
  "transition-[background-color,border-color,box-shadow] duration-150 ease-standard",
  "hover:border-foreground/50 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:shadow-none",
  "data-[invalid]:border-destructive aria-invalid:border-destructive",
  "data-[checked]:border-primary data-[checked]:bg-primary data-[indeterminate]:border-primary data-[indeterminate]:bg-primary",
].join(" ");

const indicatorMotion =
  "flex items-center justify-center transition-[scale,opacity] duration-150 ease-emphasized data-[starting-style]:scale-50 data-[starting-style]:opacity-0 data-[ending-style]:scale-75 data-[ending-style]:opacity-0 motion-reduce:transition-none";

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root data-slot="checkbox" className={cn(boxBase, "rounded-[0.3125rem]", className)} {...props}>
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className={indicatorMotion}
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? (
              <MinusIcon className="size-3.5" strokeWidth={3} aria-hidden="true" />
            ) : (
              <CheckIcon className="size-3.5" strokeWidth={3} aria-hidden="true" />
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

function Radio({ className, ...props }: React.ComponentProps<typeof RadioPrimitive.Root>) {
  return (
    <RadioPrimitive.Root data-slot="radio" className={cn(boxBase, "rounded-full", className)} {...props}>
      <RadioPrimitive.Indicator
        data-slot="radio-indicator"
        className={cn(indicatorMotion, "size-full before:size-1.5 before:rounded-full before:bg-primary-foreground")}
      />
    </RadioPrimitive.Root>
  );
}

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive>) {
  return <RadioGroupPrimitive data-slot="radio-group" className={cn("flex flex-col gap-3", className)} {...props} />;
}

function CheckboxGroup({ className, ...props }: React.ComponentProps<typeof CheckboxGroupPrimitive>) {
  return <CheckboxGroupPrimitive data-slot="checkbox-group" className={cn("flex flex-col gap-3", className)} {...props} />;
}

type ChoiceLabelProps = {
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
};

/** A control + label (+ description) row. The whole row is the click target. */
function ChoiceRow({ label, description, disabled, className, children }: ChoiceLabelProps) {
  return (
    <FieldPrimitive.Item disabled={disabled} className={cn("flex", className)}>
      <FieldPrimitive.Label
        className={cn(
          "group/choice flex cursor-pointer items-start gap-3 text-sm leading-5 text-foreground data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        )}
      >
        <span className="mt-px flex h-5 items-center">{children}</span>
        <span className="flex min-w-0 flex-col">
          <span className="font-medium">{label}</span>
          {description && <span className="text-xs leading-5 font-normal text-muted-foreground">{description}</span>}
        </span>
      </FieldPrimitive.Label>
    </FieldPrimitive.Item>
  );
}

type CheckboxFieldProps = Omit<React.ComponentProps<typeof CheckboxPrimitive.Root>, "children" | "className"> & {
  className?: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
};

/** A single labelled checkbox with optional description and error (e.g. "I agree to the terms"). */
function CheckboxField({ label, description, error, disabled, className, ...props }: CheckboxFieldProps) {
  return (
    <Field invalid={error ? true : undefined} disabled={disabled} className={className}>
      <ChoiceRow label={label} description={description} disabled={disabled}>
        <Checkbox disabled={disabled} {...props} />
      </ChoiceRow>
      {error && <FieldError match>{error}</FieldError>}
    </Field>
  );
}

type Option = { value: string; label: React.ReactNode; description?: React.ReactNode; disabled?: boolean };

type GroupFieldBase = {
  legend: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  options: Option[];
  disabled?: boolean;
  name?: string;
  className?: string;
  /** Lay options in a row instead of a column. */
  inline?: boolean;
};

function GroupShell({
  legend,
  hint,
  error,
  className,
  inline,
  render,
  children,
}: Pick<GroupFieldBase, "legend" | "hint" | "error" | "className" | "inline"> & {
  render: React.ReactElement;
  children: React.ReactNode;
}) {
  return (
    <Field invalid={error ? true : undefined} className={className}>
      <FieldsetPrimitive.Root render={render} className="w-full border-0 p-0">
        <FieldsetPrimitive.Legend className="mb-1 text-sm leading-5 font-medium text-foreground">{legend}</FieldsetPrimitive.Legend>
        {hint && !error && <FieldDescription className="-mt-1 mb-1">{hint}</FieldDescription>}
        <div className={cn("flex flex-col gap-3", inline && "flex-row flex-wrap gap-x-6 gap-y-3")}>{children}</div>
      </FieldsetPrimitive.Root>
      {error && <FieldError match>{error}</FieldError>}
    </Field>
  );
}

type RadioGroupFieldProps = GroupFieldBase & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  required?: boolean;
};

/** A fieldset with a legend, hint, error and a radio per option. Arrow keys move and select; Tab leaves the group. */
function RadioGroupField({ legend, hint, error, options, inline, className, onValueChange, ...rootProps }: RadioGroupFieldProps) {
  return (
    <GroupShell
      legend={legend}
      hint={hint}
      error={error}
      className={className}
      inline={inline}
      render={
        <RadioGroup
          onValueChange={(next) => onValueChange?.(String(next))}
          {...rootProps}
        />
      }
    >
      {options.map((option) => (
        <ChoiceRow key={option.value} label={option.label} description={option.description} disabled={option.disabled}>
          <Radio value={option.value} disabled={option.disabled} />
        </ChoiceRow>
      ))}
    </GroupShell>
  );
}

type CheckboxGroupFieldProps = GroupFieldBase & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

/** A fieldset of checkboxes that share one value array. */
function CheckboxGroupField({ legend, hint, error, options, inline, className, onValueChange, ...rootProps }: CheckboxGroupFieldProps) {
  return (
    <GroupShell
      legend={legend}
      hint={hint}
      error={error}
      className={className}
      inline={inline}
      render={
        <CheckboxGroup
          onValueChange={(next) => onValueChange?.(next as string[])}
          {...rootProps}
        />
      }
    >
      {options.map((option) => (
        <ChoiceRow key={option.value} label={option.label} description={option.description} disabled={option.disabled}>
          <Checkbox value={option.value} disabled={option.disabled} />
        </ChoiceRow>
      ))}
    </GroupShell>
  );
}

export {
  Checkbox,
  CheckboxField,
  CheckboxGroup,
  CheckboxGroupField,
  ChoiceRow,
  Radio,
  RadioGroup,
  RadioGroupField,
  type CheckboxFieldProps,
  type CheckboxGroupFieldProps,
  type Option as ChoiceOption,
  type RadioGroupFieldProps,
};
