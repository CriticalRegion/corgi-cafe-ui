import { useState } from "react";
import {
  BanknoteIcon,
  BuildingIcon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  ReceiptIcon,
  SearchIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import {
  AppTopbar,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@/registry/navigation/app-shell";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { id: "invoices", label: "Invoices", icon: ReceiptIcon, badge: "2" },
  { id: "customers", label: "Customers", icon: UsersIcon },
  { id: "payouts", label: "Payouts", icon: BanknoteIcon },
];

const SETTINGS = [
  { id: "billing", label: "Billing", icon: CreditCardIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

const INVOICES = [
  ["INV-2041", "Northwind Logistics", "$12,480.00", "Overdue"],
  ["INV-2040", "Kestrel Marine", "$3,215.50", "Sent"],
  ["INV-2039", "Halden & Reyes LLP", "$980.00", "Paid"],
  ["INV-2038", "Ostrava Cold Storage", "$7,640.25", "Viewed"],
  ["INV-2037", "Brightwater Dental", "$412.00", "Paid"],
  ["INV-2036", "Solano Vineyards", "$21,900.00", "Sent"],
];

function Shell({ defaultOpen = true, collapsible = "icon" }: { defaultOpen?: boolean; collapsible?: "icon" | "offcanvas" }) {
  const [active, setActive] = useState("invoices");
  const current = [...NAV, ...SETTINGS].find((n) => n.id === active)!;
  const item = (n: (typeof NAV)[number] & { badge?: string }) => (
    <SidebarMenuItem key={n.id}>
      <SidebarMenuButton isActive={active === n.id} tooltip={n.label} onClick={() => setActive(n.id)}>
        <n.icon />
        <span>{n.label}</span>
      </SidebarMenuButton>
      {n.badge && <SidebarMenuBadge>{n.badge}</SidebarMenuBadge>}
    </SidebarMenuItem>
  );
  return (
    <SidebarProvider defaultOpen={defaultOpen} className="h-[34rem] min-h-0 w-full overflow-hidden rounded-lg border">
      <Sidebar collapsible={collapsible} className="h-full">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Acme Freight">
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                  <BuildingIcon />
                </span>
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate font-display text-sm font-semibold">Acme Freight</span>
                  <span className="truncate text-xs text-sidebar-foreground/60">Team plan</span>
                </span>
                <ChevronsUpDownIcon className="ml-auto" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>{NAV.map(item)}</SidebarMenu>
          </SidebarGroup>
          <SidebarSeparator />
          <SidebarGroup>
            <SidebarGroupLabel>Account</SidebarGroupLabel>
            <SidebarMenu>{SETTINGS.map(item)}</SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Help and support">
                <LifeBuoyIcon />
                <span>Help and support</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Priya Raman">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">PR</span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-sm font-medium">Priya Raman</span>
                  <span className="truncate text-xs text-sidebar-foreground/60">priya.raman@acmefreight.co</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-h-0 overflow-y-auto">
        <AppTopbar>
          <SidebarTrigger />
          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
          <nav aria-label="Breadcrumb" className="min-w-0 text-sm text-muted-foreground">
            <span className="hidden sm:inline">Acme Freight / </span>
            <span className="font-medium text-foreground">{current.label}</span>
          </nav>
          <Button variant="outline" size="sm" className="ml-auto text-muted-foreground">
            <SearchIcon />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded-sm border bg-muted px-1 font-mono text-[10px] sm:inline">⌘K</kbd>
          </Button>
        </AppTopbar>
        <div className="space-y-5 p-4 sm:p-6">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight">{current.label}</h2>
            <p className="text-sm text-muted-foreground">Press Ctrl or Cmd + B to {defaultOpen ? "collapse" : "expand"} the sidebar.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["Outstanding", "$96,402.10"],
              ["Overdue", "$15,640.00"],
              ["Paid this month", "$81,935.00"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border bg-card p-4">
                <p className="text-xs text-muted-foreground">{k}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{v}</p>
              </div>
            ))}
          </div>
          <div className="divide-y rounded-lg border text-sm">
            {INVOICES.map(([id, who, amt, st]) => (
              <div key={id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="w-20 font-mono text-xs text-muted-foreground">{id}</span>
                <span className="min-w-0 flex-1 truncate">{who}</span>
                <span className="tabular-nums">{amt}</span>
                <span className="hidden w-16 text-right text-muted-foreground md:block">{st}</span>
              </div>
            ))}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export const demos: Demo[] = [
  {
    name: "Expanded shell",
    description: "Sidebar, sticky top bar and content. Click the trigger or press Ctrl or Cmd + B to collapse to the icon rail; below 768px it becomes a sheet.",
    layout: "padded",
    render: () => <Shell />,
  },
  {
    name: "Icon rail with tooltips",
    description: "Starts collapsed. Hover or focus an icon for its label; the group headings fold away.",
    layout: "padded",
    render: () => <Shell defaultOpen={false} />,
  },
  {
    name: "Off-canvas",
    description: "collapsible=offcanvas hides the sidebar entirely and gives the content the full width.",
    layout: "padded",
    render: () => <Shell collapsible="offcanvas" defaultOpen={false} />,
  },
];
