import { ArrowUpRightIcon } from "lucide-react";
import { RollText } from "@/registry/text/roll-text";
import type { Demo } from "@/registry/types";

const links = ["Product", "Customers", "Pricing", "Changelog"];

export const demos: Demo[] = [
  {
    name: "Navigation",
    description: "Hover or Tab through the links. group/roll sits on each anchor.",
    render: () => (
      <nav aria-label="Main" className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
        {links.map((label) => (
          <a key={label} href="#/" className="group/roll rounded-sm text-foreground outline-offset-4">
            <RollText text={label} />
          </a>
        ))}
      </nav>
    ),
  },
  {
    name: "Call to action",
    description: "Whole-label roll into the primary colour, paired with a nudging arrow.",
    render: () => (
      <a
        href="#/"
        className="group/roll inline-flex items-center gap-2 rounded-full border border-input bg-background px-5 py-2.5 text-sm font-medium shadow-raised"
      >
        <RollText text="Book a 20-minute demo" stagger="none" rollClassName="text-primary" />
        <ArrowUpRightIcon
          aria-hidden="true"
          className="size-4 transition-transform duration-200 ease-emphasized group-hover/roll:translate-x-0.5 group-hover/roll:-translate-y-0.5 motion-reduce:transition-none"
        />
      </a>
    ),
  },
  {
    name: "Display footer link",
    description: "Tighter per-character stagger at display size.",
    render: () => (
      <a href="#/" className="group/roll font-display text-5xl font-semibold tracking-tight">
        <RollText text="hello@kestrel.studio" stagger="character" staggerMs={12} durationMs={420} />
      </a>
    ),
  },
];
