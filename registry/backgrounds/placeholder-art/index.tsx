// PlaceholderArt: original (Hack Design). Seeded, theme-coloured scene art for product, listing and
// article images before the real photos exist, so cards never start as grey boxes. <PlaceholderArt>
// draws inline SVG with theme tokens (follows theme and dark mode); placeholderSrc() returns a data URI
// for components that need an <img src>, with token colours read at call time.
import { cn } from "@/lib/utils";

type Scene = "hills" | "coast" | "city" | "peaks" | "abstract";
type Palette = { sky: string; far: string; near: string; accent: string; light: string };
type PlaceholderArtProps = { seed: number; scene?: Scene; label?: string; className?: string; ratio?: string };

const rng = (seed: number) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); };
const ridge = (r: () => number, y: number, amp: number, steps: number, w: number, h: number) => {
  let d = `M0 ${h} L0 ${y}`;
  for (let i = 1; i <= steps; i++) d += ` L${((w * i) / steps).toFixed(1)} ${(y - r() * amp + amp / 3).toFixed(1)}`;
  return `${d} L${w} ${h} Z`;
};

function svgString(seed: number, scene: Scene, p: Palette, w = 400, h = 300) {
  const r = rng(seed), out: string[] = [`<rect width="${w}" height="${h}" fill="${p.sky}"/>`];
  if (scene === "abstract") {
    for (let i = 0; i < 6; i++) out.push(`<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(30 + r() * 90).toFixed(0)}" fill="${[p.far, p.near, p.accent][i % 3]}" opacity="${(0.35 + r() * 0.4).toFixed(2)}"/>`);
    return out.join("");
  }
  out.push(`<circle cx="${(w * (0.6 + r() * 0.25)).toFixed(0)}" cy="${(h * (0.2 + r() * 0.1)).toFixed(0)}" r="${(h * 0.09).toFixed(0)}" fill="${p.light}"/>`);
  const amp = { hills: 40, coast: 18, city: 20, peaks: 110 }[scene];
  out.push(`<path d="${ridge(r, h * 0.62, amp, scene === "peaks" ? 8 : 12, w, h)}" fill="${p.far}"/>`);
  if (scene === "city") { let x = 0; while (x < w) { const bw = 14 + r() * 22, bh = 20 + r() * 70; out.push(`<rect x="${x.toFixed(0)}" y="${(h * 0.7 - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" fill="${p.near}"/>`); x += bw + 3; } }
  if (scene === "coast") out.push(`<rect y="${h * 0.7}" width="${w}" height="${h * 0.3}" fill="${p.accent}" opacity="0.55"/>`);
  out.push(`<path d="${ridge(r, h * 0.82, amp * 0.3, 10, w, h)}" fill="${p.near}"/>`);
  return out.join("");
}

const tokenPalette = (el?: Element | null): Palette => {
  const s = getComputedStyle(el ?? document.documentElement), t = (n: string) => s.getPropertyValue(n).trim();
  return { sky: t("--muted"), far: t("--secondary"), near: t("--muted-foreground"), accent: t("--primary"), light: t("--card") };
};

/** A data URI for <img src>, coloured from the current theme. Call it in the browser (it reads computed tokens). */
function placeholderSrc(seed: number, scene: Scene = "hills", el?: Element | null, w = 400, h = 300) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${svgString(seed, scene, tokenPalette(el), w, h)}</svg>`)}`;
}

/** Inline, theme-following placeholder art. Same seed, same picture. */
function PlaceholderArt({ seed, scene = "hills", label = "", className, ratio = "4/3" }: PlaceholderArtProps) {
  const vars: Palette = { sky: "var(--muted)", far: "var(--secondary)", near: "var(--muted-foreground)", accent: "var(--primary)", light: "var(--card)" };
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}
      className={cn("w-full overflow-hidden rounded-lg", className)} style={{ aspectRatio: ratio }} dangerouslySetInnerHTML={{ __html: svgString(seed, scene, vars) }} />
  );
}

export { PlaceholderArt, placeholderSrc, type PlaceholderArtProps, type Scene as PlaceholderScene };
