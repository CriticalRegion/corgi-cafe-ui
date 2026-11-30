import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BlocksIcon, ExternalLinkIcon, HomeIcon, MoonIcon, PaletteIcon, SearchIcon, SunIcon, TrainFrontIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { CopyButton } from "@/registry/actions/copy-button";
import { StatusBadge } from "@/registry/data/status-badge";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/feedback/empty-state";
import { Toaster, toast } from "@/registry/feedback/toast-sonner";
import { SelectField } from "@/registry/forms/select";
import { SegmentedControl, SegmentedControlItem } from "@/registry/forms/segmented-control";
import { Input } from "@/registry/forms/text-field";
import { PageHeader } from "@/registry/layout/page-header";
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
  SidebarTrigger,
} from "@/registry/navigation/app-shell";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  useCommandHotkey,
} from "@/registry/navigation/command-palette";
import { categories, entries, galleryHref, importLine, loadExports, matches, type KitEntry } from "./kit";
import { THEMES, useTheme, type Mode } from "./theme";

// ---- tiny hash router: #/ (home), #/kit, #/kit/<category> ------------------------------------
const subscribe = (cb: () => void) => (window.addEventListener("hashchange", cb), () => window.removeEventListener("hashchange", cb));
function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash.replace(/^#\/?/, ""), () => "");
}

const NAV = [
  { id: "", label: "Home", icon: HomeIcon },
  { id: "kit", label: "UI kit", icon: BlocksIcon, badge: String(entries.length) },
];

export function App() {
  const hash = useHash();
  const [page, sub] = hash.split("/");
  const { theme, setTheme, mode, setMode } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  useCommandHotkey(() => setPaletteOpen((o) => !o));

  return (
    <SidebarProvider className="h-dvh min-h-0">
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Corgi Cafe" asChild>
                <a href="#/">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                    <TrainFrontIcon />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col leading-tight">
                    <span className="truncate font-display text-sm font-semibold">Corgi Cafe</span>
                    <span className="truncate text-xs text-sidebar-foreground/60">Delay Repay Bot</span>
                  </span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Product</SidebarGroupLabel>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.id}>
                  <SidebarMenuButton isActive={page === n.id} tooltip={n.label} asChild>
                    <a href={`#/${n.id}`}>
                      <n.icon />
                      <span>{n.label}</span>
                    </a>
                  </SidebarMenuButton>
                  {n.badge && <SidebarMenuBadge>{n.badge}</SidebarMenuBadge>}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Component gallery" asChild>
                <a href={galleryHref()} target="_blank" rel="noreferrer">
                  <PaletteIcon />
                  <span>Component gallery</span>
                  <ExternalLinkIcon className="ml-auto opacity-60" />
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-h-0 overflow-y-auto">
        <AppTopbar>
          <SidebarTrigger />
          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
          <span className="min-w-0 truncate text-sm font-medium">{page === "kit" ? "UI kit" : "Home"}</span>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" className="text-muted-foreground" onClick={() => setPaletteOpen(true)}>
              <SearchIcon />
              <span className="hidden sm:inline">Find a component</span>
              <kbd className="hidden rounded-sm border bg-muted px-1 font-mono text-[10px] sm:inline">⌘K</kbd>
            </Button>
            <SegmentedControl aria-label="Colour mode" value={mode} onValueChange={(v) => v && setMode(v as Mode)}>
              <SegmentedControlItem value="light" aria-label="Light mode">
                <SunIcon />
              </SegmentedControlItem>
              <SegmentedControlItem value="dark" aria-label="Dark mode">
                <MoonIcon />
              </SegmentedControlItem>
            </SegmentedControl>
          </div>
        </AppTopbar>

        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
          {page === "kit" ? (
            <KitPage category={sub} theme={theme} setTheme={setTheme} />
          ) : (
            <HomePage />
          )}
        </div>
      </SidebarInset>

      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen} title="Find a component">
        <CommandInput placeholder={`Search ${entries.length} components, animations and blocks…`} />
        <CommandList>
          <CommandEmpty>Nothing matches. Try a broader word, like "table" or "toast".</CommandEmpty>
          {categories.map((c) => (
            <CommandGroup key={c.id} heading={c.id}>
              {entries
                .filter((e) => e.category === c.id)
                .map((e) => (
                  <CommandItem
                    key={e.id}
                    value={`${e.name} ${e.id} ${e.category} ${(e.tags ?? []).join(" ")}`}
                    onSelect={() => {
                      setPaletteOpen(false);
                      window.location.hash = `#/kit/${e.category}?q=${encodeURIComponent(e.id)}`;
                    }}
                  >
                    <span className="truncate">{e.name}</span>
                    <span className="ml-auto truncate text-xs text-muted-foreground">{e.import}</span>
                  </CommandItem>
                ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
      <Toaster />
    </SidebarProvider>
  );
}

// ---- Home: where the product gets built ---------------------------------------------------------
function HomePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Delay Repay Bot"
        description="UK rail passengers are owed money for delayed trains and almost nobody claims it. This is where the product gets built."
        actions={
          <Button asChild variant="outline">
            <a href="#/kit">
              <BlocksIcon />
              Browse the UI kit
            </a>
          </Button>
        }
      />
      <Empty className="rounded-xl border border-dashed bg-card/50 py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TrainFrontIcon />
          </EmptyMedia>
          <EmptyTitle>Build the first screen here</EmptyTitle>
          <EmptyDescription>
            Replace <code className="rounded bg-muted px-1 font-mono text-xs">HomePage</code> in{" "}
            <code className="rounded bg-muted px-1 font-mono text-xs">app/App.tsx</code> with the ticket wallet. Shared types are in{" "}
            <code className="rounded bg-muted px-1 font-mono text-xs">app/lib/types.ts</code>; every component imports straight from{" "}
            <code className="rounded bg-muted px-1 font-mono text-xs">@/registry/…</code>.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={() => toast.success("Toasts work", { description: "Theme, fonts and registry components are wired up." })}>
            Check the wiring
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}

// ---- UI kit: every registry entry, searchable, with the import to paste -----------------------
function KitPage({ category, theme, setTheme }: { category?: string; theme: string; setTheme: (t: string) => void }) {
  const [cat, query0] = (category ?? "").split("?");
  const [q, setQ] = useState(() => new URLSearchParams(query0 ?? "").get("q") ?? "");
  const active = cat && categories.some((c) => c.id === cat) ? cat : "all";
  const list = useMemo(() => entries.filter((e) => (active === "all" || e.category === active) && matches(e, q)), [active, q]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="UI kit"
        description={`${entries.length} components, animations and page blocks from Hack Design. Import any of them from @/registry/… — no copying needed.`}
        actions={
          <Button asChild variant="outline">
            <a href={galleryHref()} target="_blank" rel="noreferrer">
              <PaletteIcon />
              Live gallery
            </a>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_14rem] sm:items-end">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Search</span>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="table, toast, upload, chart, hero…" aria-label="Search components" />
        </label>
        <SelectField
          label="Theme"
          value={theme}
          onValueChange={(v) => v && setTheme(v)}
          options={THEMES.map((t) => ({ value: t.id, label: t.name, description: t.useFor }))}
        />
      </div>

      <nav aria-label="Categories" className="flex flex-wrap gap-1.5">
        {[{ id: "all", count: entries.length }, ...categories].map((c) => (
          <Button key={c.id} asChild size="sm" variant={active === c.id ? "default" : "ghost"}>
            <a href={c.id === "all" ? "#/kit" : `#/kit/${c.id}`} aria-current={active === c.id ? "page" : undefined}>
              {c.id}
              <span className="tabular-nums opacity-60">{c.count}</span>
            </a>
          </Button>
        ))}
      </nav>

      {list.length === 0 ? (
        <Empty className="rounded-xl border border-dashed py-12">
          <EmptyHeader>
            <EmptyTitle>No component matches “{q}”</EmptyTitle>
            <EmptyDescription>Try a broader word, or clear the category filter.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => setQ("")}>
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.map((e) => (
            <KitCard key={e.id} entry={e} />
          ))}
        </ul>
      )}
    </div>
  );
}

function KitCard({ entry: e }: { entry: KitEntry }) {
  const [names, setNames] = useState<string[]>();
  useEffect(() => {
    let live = true;
    loadExports(e).then((n) => live && setNames(n));
    return () => {
      live = false;
    };
  }, [e]);
  const line = importLine(e, names);
  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display font-semibold">{e.name}</h3>
          <p className="text-xs text-muted-foreground">
            {e.category} · {e.kind}
          </p>
        </div>
        <StatusBadge tone={e.tone === "expressive" ? "warning" : "neutral"} size="sm">
          {e.tone === "expressive" ? "hero only" : e.tone}
        </StatusBadge>
      </div>
      <p className="text-sm text-muted-foreground">{e.summary}</p>
      <div className="mt-auto flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
        <code className="min-w-0 flex-1 truncate font-mono text-xs" title={line}>
          {line}
        </code>
        <CopyButton value={line} label={`Copy import for ${e.name}`} size="icon-sm" variant="ghost" />
      </div>
      <div className="flex gap-2">
        <Button asChild size="sm" variant="outline">
          <a href={galleryHref(e.id)} target="_blank" rel="noreferrer">
            Live demo
            <ExternalLinkIcon />
          </a>
        </Button>
        {e.requires?.length ? (
          <span className="self-center truncate text-xs text-muted-foreground">uses {e.requires.join(", ")}</span>
        ) : null}
      </div>
    </li>
  );
}
