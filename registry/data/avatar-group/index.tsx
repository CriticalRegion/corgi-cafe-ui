// AvatarGroup — adapted from shadcn/ui Avatar (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/avatar.tsx), built on Radix Avatar. Changes: initials fallback
// tinted from the chart tokens, overlapping stack with a +N overflow, and a presence dot that is
// also spelled out in the accessible name (never colour only).
import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export type Presence = "online" | "away" | "busy" | "offline";

export interface Person {
  name: string;
  /** Image URL. Falls back to initials if missing or broken. */
  src?: string;
  presence?: Presence;
}

const presenceLabel: Record<Presence, string> = { online: "online", away: "away", busy: "busy", offline: "offline" };
const presenceColor: Record<Presence, string> = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-destructive",
  offline: "bg-muted-foreground",
};

const sizes = {
  xs: { box: "size-6 text-[0.625rem]", dot: "size-2", ring: "ring-2" },
  sm: { box: "size-8 text-xs", dot: "size-2.5", ring: "ring-2" },
  md: { box: "size-10 text-sm", dot: "size-3", ring: "ring-2" },
  lg: { box: "size-14 text-base", dot: "size-3.5", ring: "ring-[3px]" },
} as const;
export type AvatarSize = keyof typeof sizes;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

const hue = (name: string) => (name.split("").reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 5) + 1;

export function PersonAvatar({ person, size = "md", showPresence = true, className, style }: { person: Person; size?: AvatarSize; showPresence?: boolean; className?: string; style?: React.CSSProperties }) {
  const s = sizes[size];
  const label = person.presence && showPresence ? `${person.name}, ${presenceLabel[person.presence]}` : person.name;
  return (
    <span role="img" aria-label={label} title={label} style={style} className={cn("relative inline-flex shrink-0", className)}>
      <AvatarPrimitive.Root className={cn("relative flex shrink-0 overflow-hidden rounded-full", s.box)}>
        <AvatarPrimitive.Image src={person.src} alt="" className="aspect-square size-full object-cover" />
        <AvatarPrimitive.Fallback
          delayMs={person.src ? 300 : 0}
          className="flex size-full items-center justify-center font-medium text-foreground"
          style={{ background: `color-mix(in oklab, var(--chart-${hue(person.name)}) 22%, var(--card))` }}
        >
          {initials(person.name)}
        </AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
      {person.presence && showPresence && (
        <span aria-hidden className={cn("absolute bottom-0 right-0 rounded-full ring-card", s.dot, s.ring, presenceColor[person.presence])} />
      )}
    </span>
  );
}

export interface AvatarGroupProps extends Omit<React.ComponentProps<"div">, "children"> {
  people: Person[];
  /** How many avatars to show before collapsing the rest into +N. */
  max?: number;
  size?: AvatarSize;
  /** Show presence dots. Off for groups where presence is meaningless (authors, assignees). */
  showPresence?: boolean;
  /** Group name for screen readers: "Reviewers". */
  label: string;
}

export function AvatarGroup({ people, max = 4, size = "md", showPresence = true, label, className, ...props }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.slice(max);
  const s = sizes[size];
  const online = people.filter((p) => p.presence === "online").length;
  return (
    <div
      role="group"
      aria-label={`${label}: ${people.length} ${people.length === 1 ? "person" : "people"}${showPresence ? `, ${online} online` : ""}`}
      className={cn("flex items-center -space-x-2", className)}
      {...props}
    >
      {shown.map((p, i) => (
        <PersonAvatar
          key={p.name}
          person={p}
          size={size}
          showPresence={showPresence}
          className={cn("rounded-full ring-card", s.ring)}
          style={{ zIndex: shown.length - i }}
        />
      ))}
      {rest.length > 0 && (
        <span
          role="img"
          aria-label={`${rest.length} more: ${rest.map((r) => r.name).join(", ")}`}
          title={rest.map((r) => r.name).join(", ")}
          className={cn("relative inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium tabular-nums text-muted-foreground ring-card", s.box, s.ring)}
        >
          +{rest.length}
        </span>
      )}
    </div>
  );
}
