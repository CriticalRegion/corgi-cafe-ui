// Combobox — adapted from coss ui (MIT, https://github.com/cosscom/ui, apps/ui/registry/default/ui/combobox.tsx)
// and the Base UI combobox examples (MIT, https://github.com/mui/base-ui). Real ARIA 1.2 combobox: a text input
// filters a listbox. Changes: Hack Design tokens, a string-valued `ComboboxField` (single or multiple with chips),
// option descriptions, label/hint/error wiring through Field, and reduced-motion-safe popup transitions.
import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses, Field, FieldDescription, FieldError, FieldLabel } from "@/registry/forms/text-field";

type ComboboxOption = { value: string; label: string; description?: string; disabled?: boolean };

const itemToStringLabel = (item: ComboboxOption) => item.label;
const itemToStringValue = (item: ComboboxOption) => item.value;
const isItemEqualToValue = (a: ComboboxOption, b: ComboboxOption) => a.value === b.value;

const iconButton =
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-9";

function ComboboxPopup({ className, children, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Popup>) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner sideOffset={4} className="z-50 outline-none">
        <ComboboxPrimitive.Popup
          data-slot="combobox-popup"
          className={cn(
            "w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-overlay",
            "transition-[scale,opacity] duration-150 ease-standard motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100",
            className,
          )}
          {...props}
        >
          {children}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxEmpty({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.Empty>) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn("px-3 py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
      {...props}
    />
  );
}

function ComboboxList({ className, ...props }: React.ComponentProps<typeof ComboboxPrimitive.List>) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn("max-h-[min(18rem,var(--available-height))] overflow-y-auto overscroll-contain p-1 outline-none data-[empty]:p-0", className)}
      {...props}
    />
  );
}

function ComboboxItem({
  option,
  className,
  ...props
}: Omit<React.ComponentProps<typeof ComboboxPrimitive.Item>, "value"> & { option: ComboboxOption }) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      value={option}
      disabled={option.disabled}
      className={cn(
        "grid cursor-default grid-cols-[1rem_1fr] items-center gap-x-2 rounded-sm py-1.5 pr-3 pl-2 text-sm outline-none select-none",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <ComboboxPrimitive.ItemIndicator className="col-start-1 row-start-1">
        <CheckIcon className="size-4" aria-hidden="true" />
      </ComboboxPrimitive.ItemIndicator>
      <span className="col-start-2 row-start-1 truncate">{option.label}</span>
      {option.description && <span className="col-start-2 row-start-2 truncate text-xs text-muted-foreground">{option.description}</span>}
    </ComboboxPrimitive.Item>
  );
}

type ComboboxFieldCommon = {
  label: React.ReactNode;
  options: ComboboxOption[];
  placeholder?: string;
  /** Text in the popup when nothing matches. */
  emptyText?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
};

type ComboboxFieldProps = ComboboxFieldCommon &
  (
    | { multiple?: false; value?: string | null; defaultValue?: string | null; onValueChange?: (value: string | null) => void }
    | { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );

/**
 * Searchable select. Single mode shows the chosen label in the input; `multiple` shows chips and keeps typing.
 * Keyboard: type to filter, Up/Down to move, Enter to choose, Escape to close, Left Arrow from the start to reach chips.
 */
function ComboboxField(props: ComboboxFieldProps) {
  const { label, options, placeholder, emptyText = "No matches.", hint, error, optional, required, disabled, name, className } = props;
  const byValue = React.useMemo(() => new Map(options.map((option) => [option.value, option])), [options]);
  const toOption = (value: string | null | undefined) => (value ? (byValue.get(value) ?? null) : null);
  const common = { items: options, itemToStringLabel, itemToStringValue, isItemEqualToValue, disabled, required, name, autoHighlight: true };

  const popup = (
    <ComboboxPopup>
      <ComboboxEmpty>{emptyText}</ComboboxEmpty>
      <ComboboxList>{(option: ComboboxOption) => <ComboboxItem key={option.value} option={option} />}</ComboboxList>
    </ComboboxPopup>
  );

  const message = error ? <FieldError match>{error}</FieldError> : hint ? <FieldDescription>{hint}</FieldDescription> : null;

  if (props.multiple) {
    const { value, defaultValue, onValueChange } = props;
    return (
      <Field invalid={error ? true : undefined} disabled={disabled} className={className}>
        <ComboboxPrimitive.Root
          {...common}
          multiple
          value={value ? value.map(toOption).filter((o): o is ComboboxOption => !!o) : undefined}
          defaultValue={defaultValue ? defaultValue.map(toOption).filter((o): o is ComboboxOption => !!o) : undefined}
          onValueChange={(next) => onValueChange?.((next as ComboboxOption[]).map((o) => o.value))}
        >
          <FieldLabel optional={optional} required={required}>
            {label}
          </FieldLabel>
          <ComboboxPrimitive.InputGroup
            className={cn(controlClasses, "flex min-h-9 cursor-text flex-wrap items-center gap-1 px-1.5 py-1 focus-within:border-ring focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring has-[[aria-invalid=true]]:border-destructive")}
          >
            <ComboboxPrimitive.Value>
              {(selected: ComboboxOption[]) => (
                <ComboboxPrimitive.Chips className="flex w-full flex-wrap items-center gap-1" aria-label={selected.length ? "Selected" : undefined}>
                  {selected.map((option) => (
                    <ComboboxPrimitive.Chip
                      key={option.value}
                      aria-label={option.label}
                      className="group inline-flex h-6 items-center gap-1 rounded-sm bg-secondary pr-0.5 pl-2 text-xs font-medium text-secondary-foreground outline-none data-[highlighted]:bg-primary data-[highlighted]:text-primary-foreground focus-within:bg-primary focus-within:text-primary-foreground"
                    >
                      {option.label}
                      <ComboboxPrimitive.ChipRemove
                        aria-label={`Remove ${option.label}`}
                        className="inline-flex size-5 items-center justify-center rounded-sm text-inherit opacity-70 outline-none hover:opacity-100"
                      >
                        <XIcon className="size-3" aria-hidden="true" />
                      </ComboboxPrimitive.ChipRemove>
                    </ComboboxPrimitive.Chip>
                  ))}
                  <ComboboxPrimitive.Input
                    placeholder={selected.length ? "" : placeholder}
                    className="h-6 min-w-16 flex-1 bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  />
                </ComboboxPrimitive.Chips>
              )}
            </ComboboxPrimitive.Value>
          </ComboboxPrimitive.InputGroup>
          {popup}
        </ComboboxPrimitive.Root>
        {message}
      </Field>
    );
  }

  const { value, defaultValue, onValueChange } = props;
  return (
    <Field invalid={error ? true : undefined} disabled={disabled} className={className}>
      <ComboboxPrimitive.Root
        {...common}
        value={value === undefined ? undefined : toOption(value)}
        defaultValue={defaultValue === undefined ? undefined : toOption(defaultValue)}
        onValueChange={(next) => onValueChange?.((next as ComboboxOption | null)?.value ?? null)}
      >
        <FieldLabel optional={optional} required={required}>
            {label}
          </FieldLabel>
        <ComboboxPrimitive.InputGroup
          className={cn(controlClasses, "relative flex h-9 items-center focus-within:border-ring focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring has-[[aria-invalid=true]]:border-destructive")}
        >
          <ComboboxPrimitive.Input
            placeholder={placeholder}
            className="h-full min-w-0 flex-1 bg-transparent pr-1 pl-3 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
          <ComboboxPrimitive.Clear aria-label="Clear selection" className={cn(iconButton, "data-[popup-open]:hidden not-data-[value]:hidden")}>
            <XIcon className="size-4" aria-hidden="true" />
          </ComboboxPrimitive.Clear>
          <ComboboxPrimitive.Trigger aria-label="Show options" className={cn(iconButton, "mr-1")}>
            <ChevronsUpDownIcon className="size-4" aria-hidden="true" />
          </ComboboxPrimitive.Trigger>
        </ComboboxPrimitive.InputGroup>
        {popup}
      </ComboboxPrimitive.Root>
      {message}
    </Field>
  );
}

export {
  ComboboxEmpty,
  ComboboxField,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  type ComboboxFieldProps,
  type ComboboxOption,
};
