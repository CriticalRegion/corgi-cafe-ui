import { HexagonIcon, LeafIcon, OrbitIcon, TriangleIcon, WindIcon, WavesIcon } from "lucide-react";
import { LogoStrip, type Logo } from "@/registry/marketing/logo-strip";
import type { Demo } from "@/registry/types";

// Fictional wordmarks set in type so the demo carries no third-party trademarks.
// In a real project pass each customer's SVG logo (fill="currentColor").
const logos: Logo[] = [
  {
    name: "Northwind",
    logo: (
      <span className="flex items-center gap-1.5 text-lg font-semibold tracking-tight">
        <WindIcon className="size-5!" /> Northwind
      </span>
    ),
  },
  { name: "Halcyon", logo: <span className="font-display text-xl italic">Halcyon</span> },
  { name: "Orbital", logo: <span className="flex items-center gap-1.5 font-mono text-base font-semibold tracking-[0.2em] uppercase"><OrbitIcon className="size-5!" />Orbital</span> },
  { name: "fernhill", logo: <span className="flex items-center gap-1 text-xl font-bold tracking-tighter lowercase"><LeafIcon className="size-5!" />fernhill</span> },
  { name: "Kestrel & Co", logo: <span className="font-display text-lg font-medium tracking-wide">Kestrel &amp; Co</span> },
  { name: "Parallax", logo: <span className="flex items-center gap-1.5 text-lg font-medium"><TriangleIcon className="size-4! fill-current" />Parallax</span> },
  { name: "Quanta", logo: <span className="flex items-center gap-1.5 text-lg font-semibold"><HexagonIcon className="size-5!" />quanta</span> },
  { name: "Tidewater Health", logo: <span className="flex items-center gap-1.5 text-base font-semibold"><WavesIcon className="size-5!" />Tidewater Health</span> },
];

export const demos: Demo[] = [
  {
    name: "Static with stat",
    description: "The default: wraps on small screens, no motion.",
    layout: "full",
    render: () => <LogoStrip stat="2,400 finance teams" label="close their books with Tally, including" logos={logos.slice(0, 6)} />,
  },
  {
    name: "Marquee",
    description: "Edge-faded loop for 8+ logos. Pauses on hover and focus; static under reduced motion.",
    layout: "full",
    render: () => <LogoStrip label="Trusted by operations teams at" logos={logos} marquee speed={36} />,
  },
  {
    name: "Five logos",
    layout: "full",
    render: () => (
      <LogoStrip label="Backed by teams at" logos={logos.slice(0, 5)} />
    ),
  },
];
