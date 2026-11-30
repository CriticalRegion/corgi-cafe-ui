// DataTable — adapted from the shadcn/ui Data Table recipe (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/content/docs/components/radix/data-table.mdx) on TanStack Table v9 (MIT,
// https://github.com/TanStack/table, examples/react/kitchen-sink-shadcn-radix). Changes: one
// self-contained component, row selection, column visibility menu, a density switch, search,
// aria-sort headers, loading skeleton rows, empty and no-results states, a pagination footer.
import * as React from "react";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowSelectionState,
} from "@tanstack/react-table";
import { Checkbox, DropdownMenu } from "radix-ui";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ChevronsUpDownIcon,
  Columns3Icon,
  RowsIcon,
  SearchIcon,
  StretchHorizontalIcon,
  MinusIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/actions/button";

export interface DataTableColumnMeta {
  /** Human label used in the Columns menu (defaults to the column id). */
  label?: string;
  /** Right-align numbers and money. */
  align?: "left" | "right";
}

export const features = tableFeatures({
  columnFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  columnMeta: metaHelper<DataTableColumnMeta>(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
  filterFns: { includesString: filterFn_includesString },
});

/** Column definition type for this table. Build columns with `createColumnHelper<typeof features, Row>()`. */
export type DataTableColumn<TData extends object> = ColumnDef<typeof features, TData>;
export { createColumnHelper };

export type Density = "comfortable" | "compact";

export interface DataTableProps<TData extends object> {
  data: TData[];
  columns: DataTableColumn<TData>[];
  /** Accessible table name, also shown to screen readers as the caption. */
  caption: string;
  /** Stable id per row so selection survives sorting and paging. */
  getRowId?: (row: TData) => string;
  selectable?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  defaultDensity?: Density;
  pageSize?: number;
  pageSizeOptions?: number[];
  loading?: boolean;
  /** Shown when data is empty (not loading). */
  emptyState?: React.ReactNode;
  /** Slot in the toolbar shown while rows are selected, e.g. bulk actions. Receives selected rows. */
  bulkActions?: (selected: TData[]) => React.ReactNode;
  className?: string;
}

const cellPad: Record<Density, string> = { comfortable: "px-4 py-3", compact: "px-3 py-1.5 text-[0.8125rem]" };

function RowCheckbox({ checked, indeterminate, onChange, label }: { checked: boolean; indeterminate?: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Checkbox.Root
      checked={indeterminate ? "indeterminate" : checked}
      onCheckedChange={(v) => onChange(v === true)}
      aria-label={label}
      className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-input bg-background outline-none transition-colors duration-150 ease-standard data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Checkbox.Indicator className="text-primary-foreground">
        {indeterminate ? <MinusIcon className="size-3" strokeWidth={3} /> : <CheckIcon className="size-3" strokeWidth={3} />}
      </Checkbox.Indicator>
    </Checkbox.Root>
  );
}

export function DataTable<TData extends object>({
  data,
  columns,
  caption,
  getRowId,
  selectable = false,
  searchable = true,
  searchPlaceholder = "Search all columns",
  defaultDensity = "comfortable",
  pageSize = 8,
  pageSizeOptions = [8, 16, 32],
  loading = false,
  emptyState,
  bulkActions,
  className,
}: DataTableProps<TData>) {
  const [density, setDensity] = React.useState<Density>(defaultDensity);
  const searchId = React.useId();

  const allColumns = React.useMemo<DataTableColumn<TData>[]>(() => {
    if (!selectable) return columns;
    const select: DataTableColumn<TData> = {
      id: "__select",
      enableSorting: false,
      enableHiding: false,
      header: () => null,
      cell: () => null,
    };
    return [select, ...columns];
  }, [columns, selectable]);

  const table = useTable({
    features,
    columns: allColumns,
    data,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    initialState: { pagination: { pageIndex: 0, pageSize } },
    globalFilterFn: "includesString",
  });

  const state = table.state;
  const pageRows = table.getRowModel().rows;
  const filteredCount = table.getFilteredRowModel().rows.length;
  const selection = (state.rowSelection ?? {}) as RowSelectionState;
  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original);
  const selectedCount = Object.values(selection).filter(Boolean).length;
  const visibleCols = table.getVisibleLeafColumns();
  const query = (state.globalFilter as string | undefined) ?? "";
  const pageCount = Math.max(table.getPageCount(), 1);
  const pageIndex = state.pagination.pageIndex;
  const size = state.pagination.pageSize;
  const from = filteredCount === 0 ? 0 : pageIndex * size + 1;
  const to = Math.min(filteredCount, (pageIndex + 1) * size);

  const hideable = table.getAllLeafColumns().filter((c) => c.getCanHide());

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {searchable && (
          <div className="relative min-w-48 flex-1 sm:max-w-72">
            <label htmlFor={searchId} className="sr-only">
              Search {caption}
            </label>
            <SearchIcon aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => table.setGlobalFilter(e.target.value)}
              placeholder={searchPlaceholder}
              disabled={loading}
              className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
            />
          </div>
        )}

        <div className="ml-auto flex items-center gap-2">
          {selectable && selectedCount > 0 && (
            <div className="mr-1 flex items-center gap-2" role="group" aria-label="Bulk actions">
              <span className="text-sm text-muted-foreground" aria-live="polite">
                {selectedCount} selected
              </span>
              {bulkActions?.(selectedRows)}
            </div>
          )}

          <div role="group" aria-label="Row density" className="flex rounded-md border border-input bg-background p-0.5">
            {(
              [
                ["comfortable", "Comfortable rows", StretchHorizontalIcon],
                ["compact", "Compact rows", RowsIcon],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={density === value}
                onClick={() => setDensity(value)}
                className={cn(
                  "flex size-7 cursor-pointer items-center justify-center rounded-[5px] text-muted-foreground outline-none transition-colors duration-150 ease-standard hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring",
                  density === value && "bg-accent text-accent-foreground",
                )}
              >
                <Icon className="size-4" />
              </button>
            ))}
          </div>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button variant="outline" size="sm">
                <Columns3Icon />
                Columns
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className="z-50 min-w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-overlay"
              >
                <DropdownMenu.Label className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Show columns</DropdownMenu.Label>
                {hideable.map((col) => (
                  <DropdownMenu.CheckboxItem
                    key={col.id}
                    checked={col.getIsVisible()}
                    onCheckedChange={(v) => col.toggleVisibility(Boolean(v))}
                    onSelect={(e) => e.preventDefault()}
                    className="relative flex cursor-pointer select-none items-center rounded-md py-1.5 pl-8 pr-2 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                  >
                    <DropdownMenu.ItemIndicator className="absolute left-2 inline-flex">
                      <CheckIcon className="size-4" />
                    </DropdownMenu.ItemIndicator>
                    {col.columnDef.meta?.label ?? col.id}
                  </DropdownMenu.CheckboxItem>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>

      {/* Table */}
      <div className="relative overflow-x-auto rounded-xl border border-border bg-card shadow-raised">
        <table aria-busy={loading || undefined} className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-muted/60 text-xs text-muted-foreground">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-border">
                {hg.headers.map((header) => {
                  const col = header.column;
                  const sorted = col.getIsSorted();
                  const right = col.columnDef.meta?.align === "right";
                  if (col.id === "__select") {
                    return (
                      <th key={header.id} scope="col" className="w-10 py-2 pl-4 pr-0">
                        <RowCheckbox
                          label="Select all rows on this page"
                          checked={table.getIsAllPageRowsSelected()}
                          indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
                          onChange={(v) => table.toggleAllPageRowsSelected(v)}
                        />
                      </th>
                    );
                  }
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : col.getCanSort() ? "none" : undefined}
                      className={cn("whitespace-nowrap px-4 py-2 font-medium", right && "text-right")}
                    >
                      {header.isPlaceholder ? null : col.getCanSort() ? (
                        <button
                          type="button"
                          onClick={col.getToggleSortingHandler()}
                          className={cn(
                            "-mx-2 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 outline-none transition-colors duration-150 ease-standard hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring",
                            right && "flex-row-reverse",
                            sorted && "text-foreground",
                          )}
                        >
                          <table.FlexRender header={header} />
                          {sorted === "asc" ? <ArrowUpIcon className="size-3.5" /> : sorted === "desc" ? <ArrowDownIcon className="size-3.5" /> : <ChevronsUpDownIcon className="size-3.5 opacity-50" />}
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              Array.from({ length: Math.min(size, 6) }).map((_, r) => (
                <tr key={r} aria-hidden>
                  {visibleCols.map((c, i) => (
                    <td key={c.id} className={cellPad[density]}>
                      <div
                        className="h-3.5 animate-pulse-soft rounded-sm bg-muted motion-reduce:animate-none"
                        style={{ width: c.id === "__select" ? 16 : `${[78, 54, 66, 42, 60][(r + i) % 5]}%` }}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : pageRows.length === 0 ? (
              <tr>
                <td colSpan={visibleCols.length} className="px-4 py-14 text-center">
                  {data.length === 0 ? (
                    (emptyState ?? <p className="text-sm text-muted-foreground">Nothing here yet.</p>)
                  ) : (
                    <div className="grid gap-1">
                      <p className="text-sm font-medium text-foreground">No results for &ldquo;{query}&rdquo;</p>
                      <p className="text-sm text-muted-foreground">Check the spelling or clear the search.</p>
                      <div className="mt-2">
                        <Button size="sm" variant="outline" onClick={() => table.setGlobalFilter("")}>
                          Clear search
                        </Button>
                      </div>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="transition-colors duration-150 ease-standard hover:bg-muted/40 data-[state=selected]:bg-accent"
                >
                  {row.getVisibleCells().map((cell) => {
                    if (cell.column.id === "__select") {
                      return (
                        <td key={cell.id} className={cn("w-10 pr-0", cellPad[density], "pr-0")}>
                          <RowCheckbox
                            label={`Select row ${row.index + 1 + pageIndex * size}`}
                            checked={row.getIsSelected()}
                            onChange={(v) => row.toggleSelected(v)}
                          />
                        </td>
                      );
                    }
                    return (
                      <td
                        key={cell.id}
                        className={cn(cellPad[density], "text-foreground", cell.column.columnDef.meta?.align === "right" && "text-right tabular-nums")}
                      >
                        <table.FlexRender cell={cell} />
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <p aria-live="polite">
          {loading
            ? "Loading rows"
            : selectable && selectedCount > 0
              ? `${selectedCount} of ${filteredCount} selected`
              : filteredCount === 0
                ? "0 rows"
                : `${from} to ${to} of ${filteredCount}`}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex items-center gap-2">
            Rows per page
            <select
              value={size}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              disabled={loading}
              className="h-8 rounded-md border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
            >
              {pageSizeOptions.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <span className="tabular-nums" aria-live="polite">
            Page {pageIndex + 1} of {pageCount}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon-sm" aria-label="First page" onClick={() => table.setPageIndex(0)} disabled={loading || !table.getCanPreviousPage()}>
              <ChevronsLeftIcon />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Previous page" onClick={() => table.previousPage()} disabled={loading || !table.getCanPreviousPage()}>
              <ChevronLeftIcon />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Next page" onClick={() => table.nextPage()} disabled={loading || !table.getCanNextPage()}>
              <ChevronRightIcon />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Last page" onClick={() => table.setPageIndex(pageCount - 1)} disabled={loading || !table.getCanNextPage()}>
              <ChevronsRightIcon />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
