// FilterBar — original (Hack Design), informed by the add-filter menus in shadcn/ui data-table
// recipes and Linear-style chips. A controlled bar: "Add filter" menu (Radix dropdown with
// sub-menus per field), removable chips that say "Field: value", Clear all, and a live count.
import * as React from "react";
import { DropdownMenu } from "radix-ui";
import { CheckIcon, ChevronRightIcon, ListFilterIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterField {
  id: string;
  label: string;
  options: { value: string; label: string }[];
}

/** One active filter. A field holds at most one value; picking another replaces it. */
export interface ActiveFilter {
  field: string;
  value: string;
}

export interface FilterBarProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  fields: FilterField[];
  filters: ActiveFilter[];
  onChange: (filters: ActiveFilter[]) => void;
  /** Number of results after filtering, announced to screen readers when it changes. */
  resultCount?: number;
  /** Noun for the count, e.g. "invoices". */
  resultNoun?: string;
  disabled?: boolean;
}

export function FilterBar({ fields, filters, onChange, resultCount, resultNoun = "results", disabled = false, className, ...props }: FilterBarProps) {
  const fieldOf = (id: string) => fields.find((f) => f.id === id);
  const labelOf = (f: ActiveFilter) => {
    const field = fieldOf(f.field);
    return { field: field?.label ?? f.field, value: field?.options.find((o) => o.value === f.value)?.label ?? f.value };
  };

  const set = (field: string, value: string) => {
    const existing = filters.find((f) => f.field === field);
    if (existing?.value === value) return onChange(filters.filter((f) => f.field !== field));
    onChange([...filters.filter((f) => f.field !== field), { field, value }]);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          disabled={disabled}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-input bg-background px-2.5 text-sm font-medium text-foreground outline-none transition-colors duration-150 ease-standard hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        >
          <ListFilterIcon aria-hidden className="size-4" />
          Add filter
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={6} className="z-50 min-w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-overlay">
            {fields.map((field) => {
              const current = filters.find((f) => f.field === field.id)?.value;
              return (
                <DropdownMenu.Sub key={field.id}>
                  <DropdownMenu.SubTrigger className="flex cursor-pointer select-none items-center justify-between gap-6 rounded-md px-2 py-1.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[state=open]:bg-accent">
                    {field.label}
                    <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
                  </DropdownMenu.SubTrigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.SubContent sideOffset={4} className="z-50 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-overlay">
                      {field.options.map((o) => (
                        <DropdownMenu.CheckboxItem
                          key={o.value}
                          checked={current === o.value}
                          onCheckedChange={() => set(field.id, o.value)}
                          className="relative flex cursor-pointer select-none items-center rounded-md py-1.5 pl-8 pr-2 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                        >
                          <DropdownMenu.ItemIndicator className="absolute left-2 inline-flex">
                            <CheckIcon className="size-4" />
                          </DropdownMenu.ItemIndicator>
                          {o.label}
                        </DropdownMenu.CheckboxItem>
                      ))}
                    </DropdownMenu.SubContent>
                  </DropdownMenu.Portal>
                </DropdownMenu.Sub>
              );
            })}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <ul aria-label="Active filters" className="contents">
        {filters.map((f) => {
          const l = labelOf(f);
          return (
            <li key={f.field} className="inline-flex h-8 items-center overflow-hidden rounded-md border border-input bg-card text-sm shadow-raised">
              <span className="pl-2.5 pr-1.5 text-muted-foreground">{l.field}</span>
              <span className="pr-1 font-medium text-foreground">{l.value}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(filters.filter((x) => x.field !== f.field))}
                aria-label={`Remove filter ${l.field}: ${l.value}`}
                className="mr-1 flex size-6 cursor-pointer items-center justify-center rounded-sm text-muted-foreground outline-none transition-colors duration-150 ease-standard hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none"
              >
                <XIcon aria-hidden className="size-3.5" />
              </button>
            </li>
          );
        })}
      </ul>

      {filters.length > 0 && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange([])}
          className="h-8 cursor-pointer rounded-md px-2 text-sm text-muted-foreground outline-none transition-colors duration-150 ease-standard hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
        >
          Clear all
        </button>
      )}

      {resultCount !== undefined && (
        <p role="status" className="ml-auto text-sm tabular-nums text-muted-foreground">
          {resultCount} {resultCount === 1 ? resultNoun.replace(/s$/, "") : resultNoun}
        </p>
      )}
    </div>
  );
}

/** Keep rows whose field value equals every active filter. Fields without a filter match everything. */
export function applyFilters<T extends Record<string, unknown>>(rows: T[], filters: ActiveFilter[]): T[] {
  return rows.filter((row) => filters.every((f) => String(row[f.field]) === f.value));
}
