import { Globe, type GlobeArc, type GlobeMarker } from "@/registry/backgrounds/globe";
import type { Demo } from "@/registry/types";

const offices: GlobeMarker[] = [
  { location: [51.5072, -0.1276], size: 0.08 }, // London
  { location: [40.7128, -74.006], size: 0.08 }, // New York
  { location: [1.3521, 103.8198], size: 0.06 }, // Singapore
  { location: [-33.8688, 151.2093], size: 0.05 }, // Sydney
  { location: [19.076, 72.8777], size: 0.07 }, // Mumbai
  { location: [-23.5505, -46.6333], size: 0.06 }, // São Paulo
  { location: [35.6762, 139.6503], size: 0.06 }, // Tokyo
];

const routes: GlobeArc[] = [
  { from: [51.5072, -0.1276], to: [40.7128, -74.006] },
  { from: [51.5072, -0.1276], to: [19.076, 72.8777] },
  { from: [1.3521, 103.8198], to: [35.6762, 139.6503] },
];

export const demos: Demo[] = [
  {
    name: "Global coverage section",
    description: "Drag to spin. Markers and arcs use the primary token; the globe follows light and dark.",
    layout: "full",
    render: () => (
      <section className="relative grid min-h-[520px] items-center gap-8 overflow-hidden px-8 py-10 md:grid-cols-2">
        <div className="max-w-md space-y-3">
          <p className="text-sm font-medium text-primary">Payouts in 46 currencies</p>
          <h2 className="font-display text-4xl font-semibold tracking-tight text-balance">
            Pay contractors anywhere, settle in a day
          </h2>
          <p className="text-muted-foreground">
            Local rails in London, New York, Mumbai, Singapore, Tokyo, Sydney and São Paulo.
          </p>
        </div>
        <Globe
          markers={offices}
          arcs={routes}
          phi={-0.4}
          label="Globe showing payout hubs in seven cities"
          className="max-w-[460px]"
        />
      </section>
    ),
  },
  {
    name: "Half-cropped hero globe",
    description: "A large globe rising from the bottom edge; overflow-hidden on the section does the cropping.",
    layout: "full",
    render: () => (
      <section className="relative flex h-[460px] flex-col items-center overflow-hidden pt-12 text-center">
        <h1 className="relative z-10 max-w-xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          One API for every market you ship to
        </h1>
        <div className="absolute top-40 w-[640px] max-w-[120%]">
          <Globe markers={offices} mapSamples={12000} />
        </div>
      </section>
    ),
  },
];
