// Slider — adapted from coss ui (MIT, https://github.com/cosscom/ui, apps/ui/registry/default/ui/slider.tsx) on
// Base UI Slider. Changes: Hack Design tokens, a thumb with a real 3:1 boundary and focus ring, optional tick
// marks, formatted live value, range (two thumbs) with per-thumb labels, and a `SliderField` that supplies the
// visible label, hint and error.
import * as React from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "@/lib/utils";
import { Field, FieldDescription, FieldError, labelClasses } from "@/registry/forms/text-field";

type SliderValue = number | readonly number[];

type SliderProps = Omit<React.ComponentProps<typeof SliderPrimitive.Root>, "className"> & {
  className?: string;
  /** Accessible name per thumb, e.g. ["Minimum price", "Maximum price"]. */
  thumbLabels?: string[];
  /** Draw tick marks at these values. */
  marks?: number[];
};

function Slider({ className, thumbLabels, marks, min = 0, max = 100, value, defaultValue, children, ...props }: SliderProps) {
  const count = React.useMemo(() => {
    const v = value ?? defaultValue;
    return Array.isArray(v) ? v.length : 1;
  }, [value, defaultValue]);

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      min={min}
      max={max}
      value={value}
      defaultValue={defaultValue ?? (value === undefined ? min : undefined)}
      thumbAlignment="edge"
      className={cn("w-full data-[disabled]:opacity-50", className)}
      {...props}
    >
      {children}
      <SliderPrimitive.Control className="flex h-6 w-full cursor-pointer touch-none items-center select-none data-[disabled]:cursor-not-allowed">
        <SliderPrimitive.Track className="relative h-1.5 w-full rounded-full bg-input/50 select-none">
          <SliderPrimitive.Indicator className="rounded-full bg-primary" />
          {marks?.map((mark) => (
            <span
              key={mark}
              aria-hidden="true"
              className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-border"
              style={{ left: `${((mark - min) / (max - min)) * 100}%` }}
            />
          ))}
          {Array.from({ length: count }, (_, index) => (
            <SliderPrimitive.Thumb
              key={index}
              index={index}
              getAriaLabel={thumbLabels ? () => thumbLabels[index] ?? "" : undefined}
              className={cn(
                "block size-5 rounded-full border-2 border-primary bg-background shadow-raised",
                "transition-[scale,box-shadow] duration-150 ease-standard motion-reduce:transition-none",
                "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                "data-[dragging]:scale-110",
              )}
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

type SliderFieldProps = Omit<SliderProps, "children" | "className" | "aria-label" | "aria-labelledby"> & {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  /** Format the value shown beside the label. */
  formatValue?: (value: number[]) => string;
  className?: string;
};

/** Label, live value, slider and hint/error. Arrow keys step, Home/End jump, PageUp/PageDown move by 10 steps. */
function SliderField({ label, hint, error, formatValue, className, disabled, thumbLabels, ...props }: SliderFieldProps) {
  const id = React.useId();
  const [inner, setInner] = React.useState<SliderValue>(props.defaultValue ?? props.min ?? 0);
  const current = props.value ?? inner;
  const list = Array.isArray(current) ? [...current] : [current as number];
  const text = formatValue ? formatValue(list) : list.join(" – ");

  return (
    <Field invalid={error ? true : undefined} disabled={disabled} className={className}>
      <div className="flex w-full items-baseline justify-between gap-3">
        <span id={`${id}-label`} className={labelClasses}>
          {label}
        </span>
        <output htmlFor={id} className="text-sm font-medium tabular-nums text-foreground">
          {text}
        </output>
      </div>
      <Slider
        {...props}
        id={id}
        disabled={disabled}
        aria-labelledby={`${id}-label`}
        thumbLabels={thumbLabels ?? (list.length > 1 ? ["Minimum", "Maximum"] : undefined)}
        onValueChange={(next, details) => {
          setInner(next);
          props.onValueChange?.(next, details);
        }}
        className="mt-1"
      />
      {error ? <FieldError match>{error}</FieldError> : hint ? <FieldDescription>{hint}</FieldDescription> : null}
    </Field>
  );
}

export { Slider, SliderField, type SliderFieldProps, type SliderProps };
