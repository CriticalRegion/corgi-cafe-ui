import { PlaceholderArt } from "@/registry/backgrounds/placeholder-art";
import type { Demo } from "@/registry/types";

const listings = [
  { seed: 4, scene: "coast" as const, title: "Fisherman's loft, St Ives", meta: "Sleeps 4, from £148 a night" },
  { seed: 9, scene: "peaks" as const, title: "Bothy above Glen Coe", meta: "Sleeps 2, from £64 a night" },
  { seed: 15, scene: "city" as const, title: "Warehouse flat, Ancoats", meta: "Sleeps 3, from £112 a night" },
  { seed: 21, scene: "hills" as const, title: "Shepherd's hut, Hay-on-Wye", meta: "Sleeps 2, from £89 a night" },
];

export const demos: Demo[] = [
  {
    name: "Listing cards before the photos",
    description: "Same seed, same picture; colours follow the theme and dark mode.",
    layout: "padded",
    render: () => (
      <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
        {listings.map((l) => (
          <article key={l.title}>
            <PlaceholderArt seed={l.seed} scene={l.scene} />
            <h3 className="mt-3 font-medium">{l.title}</h3>
            <p className="text-sm text-muted-foreground">{l.meta}</p>
          </article>
        ))}
      </div>
    ),
  },
  { name: "Abstract", render: () => <PlaceholderArt seed={7} scene="abstract" className="w-80" ratio="16/9" /> },
];
