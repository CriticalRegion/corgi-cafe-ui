// Variant picker — adapted from Next.js Commerce "components/product/variant-selector.tsx" (MIT,
// https://github.com/vercel/commerce). Keeps its core rule: a value is available only if some
// in-stock variant matches it together with the other current selections. Changes: React state
// instead of URL params, each option is a Radix RadioGroup (arrow keys, one tab stop), colour
// swatches, the chosen value shown beside the option name, a struck-through unavailable state
// that stays focusable-but-disabled, a low-stock note, and theme tokens only.
import * as React from "react";
import { RadioGroup } from "radix-ui";
import { cn } from "@/lib/utils";

type OptionValue = { value: string; /** CSS colour for swatch options. */ swatch?: string };
type ProductOption = { name: string; values: OptionValue[] };
type Selection = Record<string, string>;
type ProductVariant = { id: string; options: Selection; available: boolean; /** Units left, for a low-stock note. */ stock?: number };

type VariantPickerProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  options: ProductOption[];
  variants: ProductVariant[];
  value?: Selection;
  defaultValue?: Selection;
  /** Called with the new selection and the matching variant (undefined until every option is chosen). */
  onChange?: (selection: Selection, variant: ProductVariant | undefined) => void;
  /** Show "Only N left" when the selected variant's stock is at or below this. */
  lowStockAt?: number;
  /** Extra content per option row, e.g. a size-guide link for "Size". */
  optionAside?: Partial<Record<string, React.ReactNode>>;
};

/** Is `value` for `name` purchasable together with the other current selections? */
function isAvailable(variants: ProductVariant[], selection: Selection, name: string, value: string) {
  const wanted = { ...selection, [name]: value };
  return variants.some((v) => v.available && Object.entries(wanted).every(([k, val]) => v.options[k] === val));
}

/** Selections for the options before position `i`. Earlier options constrain later ones, never the reverse,
 *  so a shopper can always switch colour even if the current size is not stocked in it. */
function prior(options: ProductOption[], selection: Selection, i: number): Selection {
  const out: Selection = {};
  for (const o of options.slice(0, i)) if (selection[o.name]) out[o.name] = selection[o.name];
  return out;
}

function findVariant(variants: ProductVariant[], options: ProductOption[], selection: Selection) {
  if (options.some((o) => !selection[o.name])) return undefined;
  return variants.find((v) => options.every((o) => v.options[o.name] === selection[o.name]));
}

function VariantPicker({
  options,
  variants,
  value,
  defaultValue = {},
  onChange,
  lowStockAt = 3,
  optionAside,
  className,
  ...props
}: VariantPickerProps) {
  const [inner, setInner] = React.useState<Selection>(defaultValue);
  const selection = value ?? inner;
  const variant = findVariant(variants, options, selection);

  const select = (name: string, val: string) => {
    const next: Selection = { ...selection, [name]: val };
    // A later choice that the new value makes impossible is cleared rather than left as a dead combination.
    options.forEach((o, i) => {
      if (next[o.name] && !isAvailable(variants, prior(options, next, i), o.name, next[o.name])) delete next[o.name];
    });
    if (value === undefined) setInner(next);
    onChange?.(next, findVariant(variants, options, next));
  };

  if (!options.length || (options.length === 1 && options[0].values.length === 1)) return null;

  return (
    <div data-slot="variant-picker" className={cn("space-y-6", className)} {...props}>
      {options.map((option, optionIndex) => {
        const isSwatch = option.values.some((v) => v.swatch);
        const labelId = `variant-${option.name.toLowerCase().replace(/\W+/g, "-")}`;
        return (
          <div key={option.name}>
            <div className="mb-2.5 flex items-baseline justify-between gap-3 text-sm">
              <p id={labelId}>
                <span className="font-medium">{option.name}</span>
                {selection[option.name] && <span className="text-muted-foreground">: {selection[option.name]}</span>}
              </p>
              {optionAside?.[option.name]}
            </div>
            <RadioGroup.Root
              aria-labelledby={labelId}
              value={selection[option.name] ?? ""}
              onValueChange={(v) => select(option.name, v)}
              className="flex flex-wrap gap-2"
              orientation="horizontal"
            >
              {option.values.map(({ value: val, swatch }) => {
                const ok = isAvailable(variants, prior(options, selection, optionIndex), option.name, val);
                return (
                  <RadioGroup.Item
                    key={val}
                    value={val}
                    disabled={!ok}
                    aria-label={`${val}${ok ? "" : ", sold out"}`}
                    title={`${val}${ok ? "" : " (sold out)"}`}
                    className={cn(
                      "relative cursor-pointer overflow-hidden outline-none transition-[box-shadow,border-color,background-color] duration-150",
                      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      "disabled:cursor-not-allowed",
                      isSwatch
                        ? "size-9 rounded-full ring-offset-2 ring-offset-background data-[state=checked]:ring-2 data-[state=checked]:ring-foreground"
                        : "h-10 min-w-12 rounded-md border border-input bg-card px-3 text-sm hover:border-foreground data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background",
                      !ok && !isSwatch && "border-border text-muted-foreground hover:border-border",
                      // The diagonal strike for unavailable values (from Next.js Commerce).
                      !ok &&
                        "after:absolute after:top-1/2 after:left-[-10%] after:h-px after:w-[120%] after:-rotate-[24deg] after:bg-muted-foreground/60",
                    )}
                    style={isSwatch ? { background: swatch } : undefined}
                  >
                    {isSwatch ? <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-foreground/10" aria-hidden="true" /> : val}
                  </RadioGroup.Item>
                );
              })}
            </RadioGroup.Root>
          </div>
        );
      })}
      {variant?.available && variant.stock !== undefined && variant.stock <= lowStockAt && (
        <p className="text-sm text-warning" role="status">
          Only {variant.stock} left in {options.map((o) => selection[o.name]).join(" / ")}
        </p>
      )}
    </div>
  );
}

export { VariantPicker, isAvailable, findVariant, type VariantPickerProps, type ProductOption, type ProductVariant, type Selection };
