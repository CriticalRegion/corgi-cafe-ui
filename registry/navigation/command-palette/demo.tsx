import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeftIcon,
  BuildingIcon,
  CornerDownLeftIcon,
  CreditCardIcon,
  FileTextIcon,
  LoaderCircleIcon,
  PlusIcon,
  ReceiptIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import {
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandKbd,
  CommandList,
  CommandLoading,
  CommandSeparator,
  CommandShortcut,
  useCommandHotkey,
} from "@/registry/navigation/command-palette";

function Stage({ children, height = 440 }: { children: (container: HTMLElement | null) => ReactNode; height?: number }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setEl} className="relative w-full max-w-3xl overflow-hidden rounded-lg border bg-background" style={{ height }}>
      {children(el)}
    </div>
  );
}

function Hints() {
  return (
    <CommandFooter>
      <span className="flex items-center gap-1.5">
        <CommandKbd>↑</CommandKbd>
        <CommandKbd>↓</CommandKbd> navigate
      </span>
      <span className="flex items-center gap-1.5">
        <CommandKbd>
          <CornerDownLeftIcon className="size-3" />
        </CommandKbd>{" "}
        select
      </span>
      <span className="ml-auto flex items-center gap-1.5">
        <CommandKbd>esc</CommandKbd> close
      </span>
    </CommandFooter>
  );
}

function MainDemo() {
  const [open, setOpen] = useState(true);
  useCommandHotkey(() => setOpen((o) => !o));
  const run = () => setOpen(false);
  return (
    <Stage>
      {(container) => (
        <>
          <div className="flex items-center justify-between gap-3 p-6">
            <div>
              <p className="font-display text-base font-semibold">Acme Freight · Billing</p>
              <p className="text-sm text-muted-foreground">Press Cmd or Ctrl + K anywhere to jump.</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
              Search
              <CommandKbd className="ml-1">⌘K</CommandKbd>
            </Button>
          </div>
          <CommandDialog open={open} onOpenChange={setOpen} portalContainer={container} overlayClassName="absolute" className="absolute">
            <CommandInput placeholder="Search invoices, customers, settings…" />
            <CommandList>
              <CommandEmpty>
                <span className="font-medium text-foreground">No results</span>
                Try an invoice number like INV-2041 or a customer name.
              </CommandEmpty>
              <CommandGroup heading="Suggestions">
                <CommandItem value="Invoice INV-2041 Northwind Logistics" onSelect={run}>
                  <ReceiptIcon />
                  INV-2041 · Northwind Logistics
                  <CommandShortcut>$12,480.00</CommandShortcut>
                </CommandItem>
                <CommandItem value="Invoice INV-2040 Kestrel Marine" onSelect={run}>
                  <ReceiptIcon />
                  INV-2040 · Kestrel Marine
                  <CommandShortcut>$3,215.50</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Actions">
                <CommandItem value="Create invoice" keywords={["new", "add"]} onSelect={run}>
                  <PlusIcon />
                  Create invoice
                  <CommandShortcut>
                    <CommandKbd>C</CommandKbd>
                  </CommandShortcut>
                </CommandItem>
                <CommandItem value="Invite teammate" keywords={["user", "member"]} onSelect={run}>
                  <UsersIcon />
                  Invite teammate
                </CommandItem>
                <CommandItem value="Export audit log" keywords={["csv", "download"]} disabled>
                  <FileTextIcon />
                  Export audit log
                  <CommandShortcut>Admins only</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Go to">
                <CommandItem value="Billing settings" onSelect={run}>
                  <CreditCardIcon />
                  Billing
                  <CommandShortcut>G then B</CommandShortcut>
                </CommandItem>
                <CommandItem value="Account settings" onSelect={run}>
                  <SettingsIcon />
                  Settings
                  <CommandShortcut>G then S</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
            <Hints />
          </CommandDialog>
        </>
      )}
    </Stage>
  );
}

const WORKSPACES = ["Acme Freight", "Lisbon Ops", "Harbor Ledger", "Kestrel Marine"];

function NestedDemo() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState<"root" | "workspaces">("root");
  const [search, setSearch] = useState("");
  const [current, setCurrent] = useState("Acme Freight");
  const close = (o: boolean) => {
    setOpen(o);
    if (!o) {
      setPage("root");
      setSearch("");
    }
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Workspace: {current}
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={close}
        commandProps={{
          onKeyDown: (e) => {
            if (page !== "root" && (e.key === "Backspace" && !search)) {
              e.preventDefault();
              setPage("root");
            }
          },
        }}
      >
        <CommandInput
          placeholder={page === "root" ? "Type a command…" : "Find a workspace…"}
          value={search}
          onValueChange={setSearch}
        />
        <CommandList>
          <CommandEmpty>No matches for “{search}”.</CommandEmpty>
          {page === "root" ? (
            <CommandGroup heading="Workspace">
              <CommandItem
                onSelect={() => {
                  setPage("workspaces");
                  setSearch("");
                }}
              >
                <BuildingIcon />
                Switch workspace…
              </CommandItem>
              <CommandItem onSelect={() => close(false)}>
                <SettingsIcon />
                Workspace settings
              </CommandItem>
            </CommandGroup>
          ) : (
            <CommandGroup heading="Switch to">
              {WORKSPACES.map((w) => (
                <CommandItem
                  key={w}
                  onSelect={() => {
                    setCurrent(w);
                    close(false);
                  }}
                >
                  <BuildingIcon />
                  {w}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
        <CommandFooter>
          {page !== "root" && (
            <span className="flex items-center gap-1.5">
              <ArrowLeftIcon className="size-3" /> <CommandKbd>⌫</CommandKbd> on an empty field goes back
            </span>
          )}
          <span className="ml-auto flex items-center gap-1.5">
            <CommandKbd>esc</CommandKbd> close
          </span>
        </CommandFooter>
      </CommandDialog>
    </div>
  );
}

const CUSTOMERS = [
  "Northwind Logistics", "Kestrel Marine", "Halden & Reyes LLP", "Ostrava Cold Storage", "Brightwater Dental",
  "Solano Vineyards", "Eastgate Couriers", "Mirador Hotels", "Lindqvist Studio", "Cobalt Robotics",
];

function AsyncDemo() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const t = window.setTimeout(() => {
      setResults(CUSTOMERS.filter((c) => c.toLowerCase().includes(q.trim().toLowerCase())));
      setLoading(false);
    }, 450);
    return () => window.clearTimeout(t);
  }, [q, open]);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Find customer
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} commandProps={{ shouldFilter: false }}>
        <CommandInput placeholder="Search 1,204 customers…" value={q} onValueChange={setQ} />
        <CommandList aria-busy={loading}>
          {loading ? (
            <CommandLoading>
              <LoaderCircleIcon className="size-4 animate-spin" aria-hidden="true" />
              Searching…
            </CommandLoading>
          ) : results.length === 0 ? (
            <CommandEmpty>
              <span className="font-medium text-foreground">No customer matches “{q}”</span>
              Check the spelling or search by invoice number.
            </CommandEmpty>
          ) : (
            <CommandGroup heading={q ? `${results.length} matches` : "Recent customers"}>
              {results.map((c) => (
                <CommandItem key={c} value={c} onSelect={() => setOpen(false)}>
                  <BuildingIcon />
                  {c}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}

export const demos: Demo[] = [
  {
    name: "Grouped palette with shortcuts",
    description: "Shown open in a preview frame. Type to filter (keywords match too), arrows move, Enter runs, Escape closes, Cmd or Ctrl + K toggles.",
    layout: "padded",
    render: () => <MainDemo />,
  },
  {
    name: "Nested pages",
    description: "Selecting Switch workspace swaps the list; Backspace on an empty input goes back one page.",
    render: () => <NestedDemo />,
  },
  {
    name: "Async results: loading and empty",
    description: "Type a name to see the loading row, then results. Try xyz for the empty state.",
    render: () => <AsyncDemo />,
  },
];
