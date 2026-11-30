// Date picker — adapted from shadcn/ui's Calendar + Date Picker (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/calendar.tsx) on react-day-picker (MIT, https://github.com/gpbl/react-day-picker)
// with a Base UI Popover. Changes: Hack Design tokens with no dependency on a Button, a labelled `DatePicker` and
// `DateRangePicker` field (hint, error, clear, hidden form input, min/max, disabled days), Intl formatting instead
// of date-fns, a selection that never relies on colour alone (filled day + ring), and the popover closes on pick.
import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { DayPicker, type DateRange, type Matcher } from "react-day-picker";
import { cn } from "@/lib/utils";
import { controlClasses, Field, FieldDescription, FieldError, labelClasses } from "@/registry/forms/text-field";

const dayButton =
  "flex size-9 w-full items-center justify-center rounded-md text-sm tabular-nums outline-none transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring";

type CalendarProps = React.ComponentProps<typeof DayPicker>;

/** The themed month grid. Arrow keys move by day/week, PageUp/PageDown by month, Shift+PageUp/Down by year, Home/End to week edges. */
function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        root: "w-fit",
        months: "relative flex flex-col gap-4 sm:flex-row",
        month: "flex w-full flex-col gap-3 max-sm:[&:nth-of-type(n+2)]:hidden",
        nav: "absolute inset-x-0 top-0 flex items-center justify-between",
        button_previous:
          "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 aria-disabled:opacity-40",
        button_next:
          "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 aria-disabled:opacity-40",
        month_caption: "flex h-8 items-center justify-center px-9",
        caption_label: "text-sm font-medium select-none",
        dropdowns: "flex items-center justify-center gap-1.5 text-sm font-medium",
        dropdown_root: "relative rounded-md border border-input has-focus:border-ring",
        dropdown: "absolute inset-0 cursor-pointer opacity-0",
        month_grid: "w-full border-collapse",
        weekdays: "",
        weekday: "h-8 w-9 text-xs font-normal text-muted-foreground select-none",
        week: "",
        day: "p-0 text-center",
        day_button: dayButton,
        selected: "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground [&>button]:font-medium",
        today: "[&>button]:font-semibold [&>button]:ring-1 [&>button]:ring-inset [&>button]:ring-input",
        outside: "text-muted-foreground/60 [&>button]:text-muted-foreground/60",
        disabled: "[&>button]:pointer-events-none [&>button]:opacity-35",
        hidden: "invisible",
        range_start: "[&>button]:rounded-r-none",
        range_end: "[&>button]:rounded-l-none",
        range_middle:
          "[&>button]:rounded-none [&>button]:bg-primary/15! [&>button]:text-foreground! [&>button]:hover:bg-primary/25! [&>button]:font-normal!",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClass }) => {
          const Icon = orientation === "left" ? ChevronLeftIcon : orientation === "right" ? ChevronRightIcon : ChevronDownIcon;
          return <Icon aria-hidden="true" className={cn("size-4", chevronClass)} />;
        },
      }}
      {...props}
    />
  );
}

function formatDate(date: Date | undefined, locale: string) {
  return date ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(date) : "";
}

const toIso = (date: Date | undefined) =>
  date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` : "";

type PickerBase = {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  /** Earliest selectable day. */
  min?: Date;
  /** Latest selectable day. */
  max?: Date;
  /** Extra disabled days: a Date, array, range or function (see react-day-picker Matcher). */
  disabledDays?: Matcher | Matcher[];
  /** BCP 47 tag used for the trigger text. Default en-US. */
  locale?: string;
  name?: string;
  className?: string;
  /** Show month and year dropdowns, handy for birth dates. */
  dropdowns?: boolean;
};

function PickerShell({
  label,
  hint,
  error,
  optional,
  required,
  disabled,
  className,
  text,
  placeholder,
  hasValue,
  onClear,
  hiddenInputs,
  open,
  onOpenChange,
  children,
}: Pick<PickerBase, "label" | "hint" | "error" | "optional" | "required" | "disabled" | "className"> & {
  text: string;
  placeholder: string;
  hasValue: boolean;
  onClear: () => void;
  hiddenInputs: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const id = React.useId();
  const messageId = `${id}-message`;
  const popupRef = React.useRef<HTMLDivElement>(null);
  return (
    <Field data-slot="date-picker" invalid={error ? true : undefined} disabled={disabled} className={className}>
      <label htmlFor={id} className={labelClasses}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
        {optional && <span className="text-xs font-normal text-muted-foreground">Optional</span>}
      </label>
      <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
        <div className="relative w-full">
          <PopoverPrimitive.Trigger
            id={id}
            disabled={disabled}
            aria-describedby={hint || error ? messageId : undefined}
            data-invalid={error ? "" : undefined}
            className={cn(
              controlClasses,
              "flex h-9 cursor-pointer items-center gap-2 px-3 text-left data-[popup-open]:border-ring data-[invalid]:border-destructive",
              hasValue && "pr-9",
            )}
          >
            <CalendarIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <span className={cn("min-w-0 flex-1 truncate tabular-nums", !hasValue && "text-muted-foreground")}>{hasValue ? text : placeholder}</span>
          </PopoverPrimitive.Trigger>
          {hasValue && !disabled && (
            <button
              type="button"
              aria-label="Clear date"
              onClick={onClear}
              className="absolute top-1/2 right-1.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
            >
              <XIcon aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner sideOffset={6} align="start" className="z-50 outline-none">
            <PopoverPrimitive.Popup
              ref={popupRef}
              // Land on the selected day (or today / the first focusable day) instead of the month arrows.
              initialFocus={() =>
                popupRef.current?.querySelector<HTMLElement>("[aria-selected=true] button, td button[tabindex='0']") ?? true
              }
              aria-label={typeof label === "string" ? `Choose ${label.toLowerCase()}` : "Choose a date"}
              className={cn(
                "origin-(--transform-origin) rounded-lg border border-border bg-popover text-popover-foreground shadow-overlay outline-none",
                "transition-[scale,opacity] duration-150 ease-standard motion-reduce:transition-none",
                "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
                "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100",
              )}
            >
              {children}
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      {hiddenInputs}
      <div id={messageId} className="empty:hidden">
        {error ? <FieldError match render={<p role="alert" />}>{error}</FieldError> : hint ? <FieldDescription>{hint}</FieldDescription> : null}
      </div>
    </Field>
  );
}

function calendarBounds({ min, max, dropdowns }: Pick<PickerBase, "min" | "max" | "dropdowns">) {
  const now = new Date();
  return {
    ...(dropdowns
      ? {
          captionLayout: "dropdown" as const,
          startMonth: min ?? new Date(now.getFullYear() - 100, 0),
          endMonth: max ?? new Date(now.getFullYear() + 10, 11),
        }
      : { startMonth: min, endMonth: max }),
  };
}

type DatePickerProps = PickerBase & {
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (date: Date | undefined) => void;
};

/** A labelled single-date field. Enter/Space opens the calendar, Escape closes and returns focus to the field. */
function DatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select a date",
  locale = "en-US",
  min,
  max,
  disabledDays,
  name,
  dropdowns,
  ...shell
}: DatePickerProps) {
  const [inner, setInner] = React.useState<Date | undefined>(defaultValue);
  const [open, setOpen] = React.useState(false);
  const date = value ?? inner;
  const set = (next: Date | undefined) => {
    setInner(next);
    onValueChange?.(next);
  };
  const disabled: Matcher[] = [
    ...(min ? [{ before: min }] : []),
    ...(max ? [{ after: max }] : []),
    ...(Array.isArray(disabledDays) ? disabledDays : disabledDays ? [disabledDays] : []),
  ];

  return (
    <PickerShell
      {...shell}
      text={formatDate(date, locale)}
      placeholder={placeholder}
      hasValue={Boolean(date)}
      onClear={() => set(undefined)}
      open={open}
      onOpenChange={setOpen}
      hiddenInputs={name ? <input type="hidden" name={name} value={toIso(date)} /> : null}
    >
      <Calendar
        mode="single"
        selected={date}
        defaultMonth={date ?? min}
        onSelect={(next) => {
          set(next);
          setOpen(false);
        }}
        disabled={disabled}
        {...calendarBounds({ min, max, dropdowns })}
      />
    </PickerShell>
  );
}

type DateRangePickerProps = PickerBase & {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange | undefined) => void;
  /** Months shown side by side from the sm breakpoint. Default 2. */
  numberOfMonths?: 1 | 2;
};

/** A labelled date-range field: pick a start, then an end. The popover stays open until both are chosen. */
function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select dates",
  locale = "en-US",
  min,
  max,
  disabledDays,
  name,
  numberOfMonths = 2,
  dropdowns,
  ...shell
}: DateRangePickerProps) {
  const [inner, setInner] = React.useState<DateRange | undefined>(defaultValue);
  const [open, setOpen] = React.useState(false);
  const range = value ?? inner;
  const set = (next: DateRange | undefined) => {
    setInner(next);
    onValueChange?.(next);
  };
  const disabled: Matcher[] = [
    ...(min ? [{ before: min }] : []),
    ...(max ? [{ after: max }] : []),
    ...(Array.isArray(disabledDays) ? disabledDays : disabledDays ? [disabledDays] : []),
  ];
  const text = range?.from
    ? range.to
      ? `${formatDate(range.from, locale)} to ${formatDate(range.to, locale)}`
      : `${formatDate(range.from, locale)} to ...`
    : "";

  return (
    <PickerShell
      {...shell}
      text={text}
      placeholder={placeholder}
      hasValue={Boolean(range?.from)}
      onClear={() => set(undefined)}
      open={open}
      onOpenChange={setOpen}
      hiddenInputs={
        name ? (
          <>
            <input type="hidden" name={`${name}-start`} value={toIso(range?.from)} />
            <input type="hidden" name={`${name}-end`} value={toIso(range?.to)} />
          </>
        ) : null
      }
    >
      <Calendar
        mode="range"
        numberOfMonths={numberOfMonths}
        selected={range}
        defaultMonth={range?.from ?? min}
        onSelect={(next) => {
          set(next);
          if (next?.from && next.to && next.from.getTime() !== next.to.getTime()) setOpen(false);
        }}
        disabled={disabled}
        {...calendarBounds({ min, max, dropdowns })}
      />
    </PickerShell>
  );
}

export { Calendar, DatePicker, DateRangePicker, formatDate, type DatePickerProps, type DateRange, type DateRangePickerProps };
