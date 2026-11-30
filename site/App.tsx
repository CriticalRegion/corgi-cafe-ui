import { useEffect } from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { href, plural, useRoute, useStored } from "./lib";
import { entries, themes } from "./registry";
import { ElementPage } from "./pages/ElementPage";
import { Frame } from "./pages/Frame";
import { Home } from "./pages/Home";
import { ThemesPage } from "./pages/ThemesPage";

export type ChromeMode = "light" | "dark";

export function App() {
  const route = useRoute();
  if (route.name === "frame") return <Frame id={route.id} demo={route.demo} params={route.params} />;
  return <Chrome route={route} />;
}

function Chrome({ route }: { route: ReturnType<typeof useRoute> }) {
  const [mode, setMode] = useStored<ChromeMode>(
    "hd-mode",
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.theme = "ledger";
    html.classList.toggle("dark", mode === "dark");
  }, [mode]);

  useEffect(() => {
    const title =
      route.name === "element" ? `${route.id} · Hack Design` : route.name === "themes" ? "Themes · Hack Design" : "Hack Design · registry";
    document.title = title;
    window.scrollTo(0, 0);
  }, [route.name, route.name === "element" ? route.id : ""]);

  const nav = [
    { label: "Catalog", to: href.home(), active: route.name === "home" || route.name === "element", count: entries.length },
    { label: "Themes", to: href.themes(), active: route.name === "themes", count: themes.length },
  ];

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
        className="sr-only z-50 rounded-sm bg-primary px-3 py-2 text-sm text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex h-11 max-w-[1440px] items-center gap-6 px-4 sm:px-6">
          <a href={href.home()} className="group flex items-baseline gap-2 rounded-xs">
            <span className="text-[0.9375rem] font-semibold tracking-tight">Hack Design</span>
            <span className="hidden font-mono text-[0.6875rem] text-muted-foreground sm:inline">registry</span>
          </a>
          <nav aria-label="Primary" className="flex h-full items-stretch">
            {nav.map((n) => (
              <a
                key={n.label}
                href={n.to}
                aria-current={n.active ? "page" : undefined}
                className={cn(
                  "-mb-px flex items-center gap-1.5 border-b-2 px-3 text-sm",
                  n.active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {n.label}
                <span className="font-mono text-[0.6875rem] text-muted-foreground">{n.count}</span>
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden font-mono text-[0.6875rem] text-muted-foreground lg:inline">
              {plural(entries.length, "entry", "entries")} · agents read CATALOG.md
            </span>
            <button
              type="button"
              onClick={() => setMode(mode === "dark" ? "light" : "dark")}
              aria-label={`Switch gallery to ${mode === "dark" ? "light" : "dark"} mode`}
              className="inline-flex size-7 items-center justify-center rounded-sm border border-input bg-card text-foreground hover:bg-accent"
            >
              {mode === "dark" ? <SunIcon className="size-3.5" aria-hidden /> : <MoonIcon className="size-3.5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-16 outline-none sm:px-6">
        {route.name === "home" && <Home />}
        {route.name === "element" && <ElementPage id={route.id} tab={route.tab} />}
        {route.name === "themes" && <ThemesPage />}
        {route.name === "missing" && (
          <div className="py-16">
            <h1 className="text-xl font-semibold">Nothing at {route.hash}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              <a className="underline underline-offset-4" href={href.home()}>
                Back to the catalog
              </a>
            </p>
          </div>
        )}
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1440px] flex-wrap gap-x-6 gap-y-1 px-4 py-3 font-mono text-[0.6875rem] text-muted-foreground sm:px-6">
          <span>Copy from registry/&lt;category&gt;/&lt;id&gt;/ · keep the attribution in THIRD_PARTY_NOTICES.md</span>
          <span className="ml-auto">npm run check · npm run catalog</span>
        </div>
      </footer>
    </div>
  );
}
