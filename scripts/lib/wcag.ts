// Pure WCAG helpers and the contrast pairs every theme must pass. No Node imports, so the
// gallery (browser) and scripts/lib/themes.ts (Node) share one source of truth.
// ---- colour maths -----------------------------------------------------------

export function hexToRgb(value: string): [number, number, number] | null {
  const hex = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

function luminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a: string, b: string): number | null {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  if (!ra || !rb) return null;
  const [hi, lo] = [luminance(ra), luminance(rb)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** [foreground token, background token, minimum ratio, why] */
export const CONTRAST_PAIRS: Array<[string, string, number, string]> = [
  ["--foreground", "--background", 4.5, "body text"],
  ["--foreground", "--muted", 4.5, "text on muted panels"],
  ["--foreground", "--highlight", 4.5, "highlighted text"],
  ["--card-foreground", "--card", 4.5, "card text"],
  ["--popover-foreground", "--popover", 4.5, "menu text"],
  ["--muted-foreground", "--background", 4.5, "secondary text on page"],
  ["--muted-foreground", "--card", 4.5, "secondary text on cards"],
  ["--muted-foreground", "--muted", 4.5, "secondary text on muted panels"],
  ["--primary-foreground", "--primary", 4.5, "primary button label"],
  ["--primary", "--background", 4.5, "primary used as link text"],
  ["--primary", "--card", 4.5, "primary used as link text on cards"],
  ["--secondary-foreground", "--secondary", 4.5, "secondary button label"],
  ["--accent-foreground", "--accent", 4.5, "hovered or selected row text"],
  ["--destructive-foreground", "--destructive", 4.5, "destructive button label"],
  ["--destructive", "--card", 4.5, "error text"],
  ["--destructive", "--destructive-soft", 4.5, "error callout text"],
  ["--success-foreground", "--success", 4.5, "success fill label"],
  ["--success", "--card", 4.5, "success text"],
  ["--success", "--success-soft", 4.5, "success callout text"],
  ["--warning-foreground", "--warning", 4.5, "warning fill label"],
  ["--warning", "--card", 4.5, "warning text"],
  ["--warning", "--warning-soft", 4.5, "warning callout text"],
  ["--info-foreground", "--info", 4.5, "info fill label"],
  ["--info", "--card", 4.5, "info text"],
  ["--info", "--info-soft", 4.5, "info callout text"],
  ["--sidebar-foreground", "--sidebar", 4.5, "sidebar text"],
  ["--sidebar-accent-foreground", "--sidebar-accent", 4.5, "active sidebar item"],
  ["--input", "--background", 3, "control boundary (WCAG 1.4.11)"],
  ["--input", "--card", 3, "control boundary on cards"],
  ["--ring", "--background", 3, "focus ring"],
  ["--ring", "--card", 3, "focus ring on cards"],
  ["--chart-1", "--card", 3, "chart series"],
  ["--chart-2", "--card", 3, "chart series"],
  ["--chart-3", "--card", 3, "chart series"],
  ["--chart-4", "--card", 3, "chart series"],
  ["--chart-5", "--card", 3, "chart series"],
];
