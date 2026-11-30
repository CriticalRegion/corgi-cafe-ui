// Choice cards — a selectable-card radio/checkbox group. Pattern follows shadcn/ui's radio-card examples
// (MIT, https://github.com/shadcn-ui/ui) and coss ui's checkbox/radio groups (MIT, https://github.com/cosscom/ui),
// rebuilt on Base UI Radio/Checkbox so the whole card is the control (role=radio/checkbox, hidden native input)
// with an explicit name, description and checked marker. Original composition: Hack Design tokens, a ring that
// is not colour-only (a check badge appears), and reduced-motion-safe transitions.
import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Field, FieldDescription, FieldError } from "@/registry/forms/text-field";

type ChoiceCardOption = {
  value: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Right-aligned detail such as a price. */
  meta?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
};

const cardClasses = [
  "group/card relative flex w-full cursor-pointer items-start rounded-lg border border-input bg-card p-4 text-left text-card-foreground shadow-raised",
  "transition-[border-color,background-color,box-shadow] duration-150 ease-standard",
  "hover:border-foreground/40 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[checked]:border-primary data-[checked]:bg-accent data-[checked]:shadow-none data-[checked]:ring-1 data-[checked]:ring-primary",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:shadow-none data-[disabled]:hover:border-input",
  "data-[invalid]:border-destructive",
].join(" ");

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-5 shrink-0 items-center justify-center rounded-full border border-input bg-background text-transparent transition-colors duration-150 group-data-[checked]/card:border-primary group-data-[checked]/card:bg-primary group-data-[checked]/card:text-primary-foreground"
    >
      {children}
    </span>
  );
}

function CardBody({ option, id }: { option: ChoiceCardOption; id: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
      <span className="flex items-center gap-3">
        {option.icon && (
          <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground [&_svg]:size-4">
            {option.icon}
          </span>
        )}
        <span id={`${id}-title`} className="min-w-0 flex-1 text-sm leading-5 font-medium">
          {option.title}
        </span>
        {option.meta && <span className="shrink-0 text-sm font-medium tabular-nums">{option.meta}</span>}
        <Badge>
          <CheckIcon className="size-3" strokeWidth={3} />
        </Badge>
      </span>
      {option.description && (
        <span id={`${id}-desc`} className="text-xs leading-5 text-muted-foreground">
          {option.description}
        </span>
      )}
    </span>
  );
}

type ChoiceCardsBase = {
  legend: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  options: ChoiceCardOption[];
  disabled?: boolean;
  required?: boolean;
  name?: string;
  /** Grid columns from the sm breakpoint up. Default 1. */
  columns?: 1 | 2 | 3;
  className?: string;
};

type ChoiceCardsProps = ChoiceCardsBase &
  (
    | { multiple?: false; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
    | { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );

const gridCols = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" } as const;

/**
 * A fieldset of selectable cards. Single mode is a radio group (arrows move and select); `multiple` is a checkbox
 * group (Tab between cards, Space toggles). The legend names the group; hint and error attach to it.
 */
function ChoiceCards(props: ChoiceCardsProps) {
  const { legend, hint, error, options, disabled, required, name, columns = 1, className } = props;
  const baseId = React.useId();
  const grid = cn("grid grid-cols-1 gap-3", gridCols[columns]);

  const cards = options.map((option) => {
    const id = `${baseId}-${option.value}`;
    const aria = {
      "aria-labelledby": `${id}-title`,
      "aria-describedby": option.description ? `${id}-desc` : undefined,
    };
    return props.multiple ? (
      <CheckboxPrimitive.Root
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        data-slot="choice-card"
        className={cardClasses}
        {...aria}
      >
        <CardBody option={option} id={id} />
      </CheckboxPrimitive.Root>
    ) : (
      <RadioPrimitive.Root
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        data-slot="choice-card"
        className={cardClasses}
        {...aria}
      >
        <CardBody option={option} id={id} />
      </RadioPrimitive.Root>
    );
  });

  const rootProps = { disabled, name, className: "w-full border-0 p-0" };

  return (
    <Field invalid={error ? true : undefined} className={className}>
      <FieldsetPrimitive.Root
        {...rootProps}
        render={
          props.multiple ? (
            <CheckboxGroupPrimitive
              value={props.value}
              defaultValue={props.defaultValue}
              onValueChange={(next) => props.onValueChange?.(next as string[])}
            />
          ) : (
            <RadioGroupPrimitive
              required={required}
              value={props.value}
              defaultValue={props.defaultValue}
              onValueChange={(next) => props.onValueChange?.(String(next))}
            />
          )
        }
      >
        <FieldsetPrimitive.Legend className="mb-2 text-sm leading-5 font-medium text-foreground">{legend}</FieldsetPrimitive.Legend>
        {hint && !error && <FieldDescription className="-mt-1 mb-2">{hint}</FieldDescription>}
        <div className={grid}>{cards}</div>
      </FieldsetPrimitive.Root>
      {error && <FieldError match>{error}</FieldError>}
    </Field>
  );
}

export { ChoiceCards, type ChoiceCardOption, type ChoiceCardsProps };
