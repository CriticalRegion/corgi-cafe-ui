import { WaitlistForm } from "@/registry/marketing/waitlist-form";
import type { Demo } from "@/registry/types";

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

const join = async (email: string) => {
  await wait(1100);
  if (email.endsWith("@mailinator.com")) throw new Error("Disposable addresses can't join. Use your work email.");
  if (email.startsWith("priya")) return { alreadyJoined: true, position: 212, referralUrl: "https://loom.cards/r/priya-8k2f" };
  return { position: 1284, referralUrl: "https://loom.cards/r/ama-3x9q" };
};

const copy = {
  eyebrow: "Private beta · spring 2026",
  title: "Loom Cards turns meeting notes into decisions your team can find",
  description: "We're letting in 50 teams a week. Join the list and we'll send your invite with a 20-minute setup call.",
  helper: "3,180 teams waiting. Work emails get invited first. No newsletters.",
  onSubmit: join,
};

export const demos: Demo[] = [
  {
    name: "Default",
    description: "Try a bad address, an @mailinator.com address (server error) or one starting with priya (already joined).",
    layout: "padded",
    render: () => <WaitlistForm {...copy} />,
  },
  {
    name: "Success",
    description: "Queue position and a copyable referral link replace the form.",
    layout: "padded",
    render: () => (
      <WaitlistForm {...copy} defaultSuccess={{ email: "ama@paperfold.co", position: 1284, referralUrl: "https://loom.cards/r/ama-3x9q" }} />
    ),
  },
  {
    name: "Centred",
    layout: "center",
    render: () => <WaitlistForm {...copy} align="center" eyebrow={undefined} description={undefined} />,
  },
];
