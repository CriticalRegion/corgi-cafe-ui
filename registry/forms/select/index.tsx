// Select — adapted from coss ui (MIT, https://github.com/cosscom/ui, apps/ui/registry/default/ui/select.tsx) on
// Base UI Select. Changes: Hack Design tokens, shared control recipe, a `SelectField` that wires label, hint,
// error and required, grouped options with descriptions, and entry/exit scale that is dropped for reduced motion.
import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, ChevronsUpDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses, Field, FieldDescription, FieldError, labelClasses } from "@/registry/forms/text-field";

const Select = SelectPrimitive.Root;

function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        controlClasses,
        "flex h-9 cursor-pointer select-none items-center justify-between gap-2 px-3 text-left",
        "data-[popup-open]:border-ring data-[invalid]:border-destructive",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="text-muted-foreground">
        <ChevronsUpDownIcon className="size-4" aria-hidden="true" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectValue({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("min-w-0 flex-1 truncate data-[placeholder]:text-muted-foreground", className)}
      {...props}
    />
  );
}

function SelectContent({
  className,
  children,
  sideOffset = 4,
  alignItemWithTrigger = false,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Popup> & { sideOffset?: number; alignItemWithTrigger?: boolean }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        sideOffset={sideOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="z-50 select-none outline-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-overlay outline-none",
            "transition-[scale,opacity] duration-150 ease-standard motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100",
            className,
          )}
          {...props}
        >
          <SelectPrimitive.ScrollUpArrow className="flex h-5 w-full cursor-default items-center justify-center text-muted-foreground">
            <ChevronUpIcon className="size-4" aria-hidden="true" />
          </SelectPrimitive.ScrollUpArrow>
          <SelectPrimitive.List className="max-h-(--available-height) overflow-y-auto p-1">{children}</SelectPrimitive.List>
          <SelectPrimitive.ScrollDownArrow className="flex h-5 w-full cursor-default items-center justify-center text-muted-foreground">
            <ChevronDownIcon className="size-4" aria-hidden="true" />
          </SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({
  className,
  children,
  description,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & { description?: React.ReactNode }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "grid cursor-default grid-cols-[1rem_1fr] items-center gap-x-2 rounded-sm py-1.5 pr-3 pl-2 text-sm outline-none select-none",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemIndicator className="col-start-1 row-start-1">
        <CheckIcon className="size-4" aria-hidden="true" />
      </SelectPrimitive.ItemIndicator>
      <SelectPrimitive.ItemText className="col-start-2 row-start-1 truncate">{children}</SelectPrimitive.ItemText>
      {description && <span className="col-start-2 row-start-2 truncate text-xs text-muted-foreground">{description}</span>}
    </SelectPrimitive.Item>
  );
}

function SelectGroup(props: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

function SelectGroupLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.GroupLabel>) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator className={cn("mx-2 my-1 h-px bg-border", className)} {...props} />;
}

type SelectOption = { value: string; label: string; description?: string; disabled?: boolean };
type SelectGroupDef = { label: string; options: SelectOption[] };

type SelectFieldProps = {
  label: React.ReactNode;
  /** Flat options, or groups of options. */
  options: SelectOption[] | SelectGroupDef[];
  placeholder?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  className?: string;
  triggerClassName?: string;
};

const isGroups = (options: SelectOption[] | SelectGroupDef[]): options is SelectGroupDef[] =>
  options.length > 0 && "options" in options[0]!;

/** Label + trigger + popup + hint/error in one call. Keyboard: Space, Enter or arrows open; type-ahead; Escape closes. */
function SelectField({
  label,
  options,
  placeholder = "Select an option",
  hint,
  error,
  optional,
  required,
  disabled,
  name,
  value,
  defaultValue,
  onValueChange,
  className,
  triggerClassName,
}: SelectFieldProps) {
  const flat = isGroups(options) ? options.flatMap((group) => group.options) : options;
  const items = flat.map(({ value: v, label: l }) => ({ value: v, label: l }));
  const renderItem = (option: SelectOption) => (
    <SelectItem key={option.value} value={option.value} disabled={option.disabled} description={option.description}>
      {option.label}
    </SelectItem>
  );

  return (
    <Field name={name} invalid={error ? true : undefined} disabled={disabled} className={className}>
      <Select
        items={items}
        required={required}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      >
        <SelectPrimitive.Label className={labelClasses}>
          {label}
          {required && (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          )}
          {optional && <span className="text-xs font-normal text-muted-foreground">Optional</span>}
        </SelectPrimitive.Label>
        <SelectTrigger className={triggerClassName} aria-invalid={error ? true : undefined}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {isGroups(options)
            ? options.map((group, index) => (
                <React.Fragment key={group.label}>
                  {index > 0 && <SelectSeparator />}
                  <SelectGroup>
                    <SelectGroupLabel>{group.label}</SelectGroupLabel>
                    {group.options.map(renderItem)}
                  </SelectGroup>
                </React.Fragment>
              ))
            : options.map(renderItem)}
        </SelectContent>
      </Select>
      {error ? <FieldError match>{error}</FieldError> : hint ? <FieldDescription>{hint}</FieldDescription> : null}
    </Field>
  );
}

export {
  Select,
  SelectContent,
  SelectField,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectFieldProps,
  type SelectGroupDef,
  type SelectOption,
};
