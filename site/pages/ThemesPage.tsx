import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { CONTRAST_PAIRS, contrast } from "../../scripts/lib/wcag.ts";
import { themes, type ThemeInfo } from "../registry";
import { Label, Tag } from "../ui";

const GROUPS: Array<{ title: string; tokens: string[] }> = [
  { title: "Surfaces", tokens: ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "muted", "muted-foreground"] },
  { title: "Actions", tokens: ["primary", "primary-foreground", "secondary", "secondary-foreground", "accent", "accent-foreground"] },
  {
    title: "Status",
    tokens: [
      "destructive", "destructive-foreground", "destructive-soft",
      "success", "success-foreground", "success-soft",
      "warning", "warning-foreground", "warning-soft",
      "info", "info-foreground", "info-soft",
    ],
  },
  { title: "Lines and focus", tokens: ["border", "input", "ring", "highlight"] },
  { title: "Charts", tokens: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] },
];
const ALL = [...new Set([...GROUPS.flatMap((g) => g.tokens), ...CONTRAST_PAIRS.flatMap(([a, b]) => [a.slice(2), b.slice(2)])])];

type Values = Record<string, string>;

/** Reads resolved token values from a hidden themed element, so the page shows what the CSS really does. */
function useTokens(theme: string, mode: "light" | "dark"): [RefObject<HTMLDivElement | null>, Values] {
  const ref = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Values>({});
  useLayoutEffect(() => {
    if (!ref.current) return;
    const cs = getComputedStyle(ref.current);
    const out: Values = {};
    for (const t of [...ALL, "radius", "font-body", "font-heading", "font-code"]) out[t] = cs.getPropertyValue(`--${t}`).trim();
    setValues(out);
  }, [theme, mode]);
  return [ref, values];
}

export function ThemesPage() {
  return (
    <div className="pt-6">
      <h1 className="text-2xl font-semibold tracking-tight">Themes</h1>
      <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">
        Six themes on one set of shadcn-compatible tokens. Put <code className="font-mono text-xs">data-theme</code> and the optional{" "}
        <code className="font-mono text-xs">dark</code> class on the same element. Every pair below is checked by{" "}
        <code className="font-mono text-xs">npm run contrast</code>.
      </p>
      <nav aria-label="Themes" className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-b border-foreground pb-3 font-mono text-xs">
        {themes.map((t) => (
          <a key={t.id} href={`#/themes`} onClick={(e) => (e.preventDefault(), document.getElementById(`theme-${t.id}`)?.scrollIntoView())} className="hover:underline hover:underline-offset-4">
            {t.id}
          </a>
        ))}
      </nav>
      <div className="flex flex-col">
        {themes.map((t) => (
          <ThemeSection key={t.id} theme={t} />
        ))}
      </div>
    </div>
  );
}

function ThemeSection({ theme }: { theme: ThemeInfo }) {
  const [lightRef, light] = useTokens(theme.id, "light");
  const [darkRef, dark] = useTokens(theme.id, "dark");
  const rows = CONTRAST_PAIRS.map(([fg, bg, min, why]) => {
    const l = light[fg.slice(2)] && light[bg.slice(2)] ? contrast(light[fg.slice(2)], light[bg.slice(2)]) : null;
    const d = dark[fg.slice(2)] && dark[bg.slice(2)] ? contrast(dark[fg.slice(2)], dark[bg.slice(2)]) : null;
    return { fg, bg, min, why, l, d };
  });
  const passed = rows.reduce((n, r) => n + Number((r.l ?? 0) >= r.min) + Number((r.d ?? 0) >= r.min), 0);

  return (
    <section id={`theme-${theme.id}`} aria-labelledby={`theme-${theme.id}-title`} className="scroll-mt-14 border-b border-border py-8">
      <div ref={lightRef} data-theme={theme.id} className="hidden" />
      <div ref={darkRef} data-theme={theme.id} className="dark hidden" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id={`theme-${theme.id}-title`} className="text-lg font-semibold">
          {theme.name} <span className="font-mono text-xs font-normal text-muted-foreground">themes/{theme.id}.css</span>
        </h2>
        <Tag tone={passed === rows.length * 2 ? "ok" : "warn"}>
          contrast {passed}/{rows.length * 2}
        </Tag>
      </div>
      <p className="mt-1 max-w-[72ch] text-sm">{theme.description}</p>
      <dl className="mt-2 grid gap-x-6 gap-y-1 text-[0.8125rem] sm:grid-cols-[6rem_minmax(0,1fr)]">
        <dt className="text-muted-foreground">Use for</dt>
        <dd>{theme.useFor}</dd>
        <dt className="text-muted-foreground">Feel</dt>
        <dd>{theme.meta}</dd>
        <dt className="text-muted-foreground">Fonts</dt>
        <dd className="font-mono text-xs">{theme.fonts}</dd>
      </dl>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => (
          <Specimen key={mode} theme={theme.id} mode={mode} values={mode === "light" ? light : dark} />
        ))}
      </div>

      <details className="mt-4 group">
        <summary className="cursor-pointer text-sm font-medium select-none">Contrast table ({rows.length} pairs × 2 modes)</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-[0.8125rem]">
            <caption className="sr-only">WCAG contrast ratios for {theme.name}</caption>
            <thead>
              <tr className="border-b border-foreground text-left">
                <th scope="col" className="py-1 pr-3 font-medium">Text / mark</th>
                <th scope="col" className="py-1 pr-3 font-medium">On</th>
                <th scope="col" className="py-1 pr-3 font-medium">Why</th>
                <th scope="col" className="py-1 pr-3 text-right font-medium">Min</th>
                <th scope="col" className="py-1 pr-3 text-right font-medium">Light</th>
                <th scope="col" className="py-1 text-right font-medium">Dark</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.fg}${r.bg}`} className="border-b border-border">
                  <td className="py-1 pr-3 font-mono text-xs">{r.fg}</td>
                  <td className="py-1 pr-3 font-mono text-xs">{r.bg}</td>
                  <td className="py-1 pr-3 text-muted-foreground">{r.why}</td>
                  <td className="py-1 pr-3 text-right font-mono text-xs">{r.min}</td>
                  {[r.l, r.d].map((v, i) => (
                    <td key={i} className={cn("py-1 text-right font-mono text-xs", i === 0 && "pr-3", v !== null && v < r.min && "font-semibold text-destructive")}>
                      {v === null ? "n/a" : v.toFixed(2)}
                      {v !== null && v < r.min ? " ✗" : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

/** A themed specimen: real token swatches rendered inside the theme itself. */
function Specimen({ theme, mode, values }: { theme: string; mode: "light" | "dark"; values: Values }) {
  return (
    <div data-theme={theme} className={cn("rounded-lg border border-border p-4", mode === "dark" && "dark")}>
      <div className="flex items-baseline justify-between">
        <span className="font-display text-xl font-semibold">Aa {theme}</span>
        <span className="font-mono text-xs text-muted-foreground">{mode}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Settled 1,284 payouts worth <span className="font-mono text-foreground">$482,910.40</span> before 09:00.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground">Primary</span>
        <span className="inline-flex h-8 items-center rounded-md bg-secondary px-3 text-sm text-secondary-foreground">Secondary</span>
        <span className="inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-sm">Outline</span>
        <span className="inline-flex h-6 items-center rounded-sm bg-success-soft px-2 text-xs text-success">Paid</span>
        <span className="inline-flex h-6 items-center rounded-sm bg-warning-soft px-2 text-xs text-warning">Pending</span>
        <span className="inline-flex h-6 items-center rounded-sm bg-destructive-soft px-2 text-xs text-destructive">Failed</span>
        <span className="inline-flex h-6 items-center rounded-sm bg-info-soft px-2 text-xs text-info">Info</span>
      </div>
      <div className="mt-4 flex flex-col gap-3">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <Label>{g.title}</Label>
            <ul className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3">
              {g.tokens.map((t) => (
                <li key={t} className="flex min-w-0 items-center gap-2">
                  <span className="size-5 shrink-0 rounded-xs border border-border" style={{ background: `var(--${t})` }} aria-hidden />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-xs">{t}</span>
                    <span className="block font-mono text-[0.6875rem] text-muted-foreground">{values[t] || "…"}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
