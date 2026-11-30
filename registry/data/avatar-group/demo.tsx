import { AvatarGroup, PersonAvatar, type Person } from "@/registry/data/avatar-group";
import type { Demo } from "@/registry/types";

const team: Person[] = [
  { name: "Priya Raman", presence: "online" },
  { name: "Tomás Ibarra", presence: "away" },
  { name: "Amara Okafor", presence: "busy" },
  { name: "Lucía Fernández", presence: "online" },
  { name: "Kenji Watanabe", presence: "offline" },
  { name: "Ingrid Solheim", presence: "online" },
  { name: "Mateo Rossi", presence: "offline" },
];

export const demos: Demo[] = [
  {
    name: "Presence stack with overflow",
    description: "Four visible, the rest collapse to +3. The group's accessible name includes how many are online.",
    render: () => (
      <div className="flex items-center gap-4">
        <AvatarGroup label="Editing now" people={team} max={4} />
        <span className="text-sm text-muted-foreground">4 online</span>
      </div>
    ),
  },
  {
    name: "Sizes",
    render: () => (
      <div className="flex flex-wrap items-center gap-6">
        {(["xs", "sm", "md", "lg"] as const).map((s) => (
          <AvatarGroup key={s} label={`Reviewers (${s})`} people={team.slice(0, 3)} size={s} />
        ))}
      </div>
    ),
  },
  {
    name: "Single avatars and presence states",
    render: () => (
      <div className="flex flex-wrap items-center gap-8">
        {team.slice(0, 4).map((p) => (
          <div key={p.name} className="flex items-center gap-3">
            <PersonAvatar person={p} />
            <div className="text-sm">
              <p className="font-medium text-foreground">{p.name}</p>
              <p className="capitalize text-muted-foreground">{p.presence}</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    name: "Without presence",
    description: "Assignees and authors have no live state: turn the dots off.",
    render: () => <AvatarGroup label="Assignees" people={team.slice(0, 3)} showPresence={false} />,
  },
];
