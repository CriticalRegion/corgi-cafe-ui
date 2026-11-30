import { ArrowRightIcon, BellIcon, SearchIcon, SettingsIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { Magnetic, Pressable } from "@/registry/motion/magnetic";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Hero CTA",
    description: "Move the pointer near the button. It leans toward the cursor and springs back. Touch devices never drift.",
    render: () => (
      <div className="flex flex-col items-center gap-3 py-8">
        <h3 className="font-display text-2xl font-semibold">Close your books in a day, not a week</h3>
        <p className="text-sm text-muted-foreground">Reconciliation for teams of 5 to 500.</p>
        <Magnetic className="mt-4">
          <Pressable>
            <Button size="lg">
              Start a 14-day trial
              <ArrowRightIcon />
            </Button>
          </Pressable>
        </Magnetic>
      </div>
    ),
  },
  {
    name: "Icon toolbar",
    description: "Lower intensity for small targets. Each icon is pulled only within its own field.",
    render: () => (
      <div className="flex items-center gap-2 rounded-full border border-border bg-card p-2">
        {[
          { icon: SearchIcon, label: "Search" },
          { icon: BellIcon, label: "Notifications" },
          { icon: SettingsIcon, label: "Settings" },
        ].map(({ icon: Icon, label }) => (
          <Magnetic key={label} intensity={0.25} range={12}>
            <Pressable pressScale={0.9}>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label={label}>
                <Icon />
              </Button>
            </Pressable>
          </Magnetic>
        ))}
      </div>
    ),
  },
  {
    name: "Press only",
    description: "Pressable alone: hold the mouse down on the card.",
    render: () => (
      <Pressable pressScale={0.985}>
        <button
          type="button"
          className="w-72 cursor-pointer rounded-lg border border-border bg-card p-4 text-left outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
        >
          <p className="text-sm font-medium">Quarterly VAT return</p>
          <p className="text-xs text-muted-foreground">Due 7 Feb · 3 transactions need a receipt</p>
        </button>
      </Pressable>
    ),
  },
];
