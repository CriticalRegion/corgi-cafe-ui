// Managed claim demo: an auto-filled operator-style claim form built from the selected journey.
// Everything after "Simulate submission" is a local, timed simulation. Nothing is sent anywhere,
// and the saved Claim keeps its "draft" status.
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2Icon, CircleIcon, PlayIcon, RotateCcwIcon, SendIcon, XIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { StatusBadge } from "@/registry/data/status-badge";
import type { Claim } from "@/app/lib/types";
import { describeDemoPayout, type DemoProfile } from "@/app/lib/demo-profile";
import { DemoPayoutCard } from "./DemoPayoutCard";

export type PassengerProfile = Pick<DemoProfile, "name" | "email" | "payoutPreference" | "demoCard">;

export const DEMO_PROFILE: PassengerProfile = { name: "Demo passenger", email: "passenger@example.com", payoutPreference: "operator-managed" };

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const STEP_MS = 1100;

const STEPS = [
  { label: "Form prepared", status: "Simulated: ready" },
  { label: "Submission simulated", status: "Simulated: received" },
  { label: "Customer update simulated", status: "Simulated: update sent" },
  { label: "Follow-up simulated", status: "Simulated: chased" },
  { label: "Approval and payout simulated", status: "Simulated: approved" },
];

function formText(claim: Claim, profile: PassengerProfile) {
  return [
    `Passenger name: ${profile.name || "(not entered)"}`,
    `Contact email: ${profile.email || "(not entered)"}`,
    `Sample payout preference: ${describeDemoPayout(profile)} (demo choice only; no real payment)`,
    `Not a real payment: this demo does not collect account details or move money.`,
    "",
    claim.body,
  ].join("\n");
}

export function ManagedClaimDemo({
  claim,
  profile,
  onProfileChange,
  onClose,
}: {
  claim: Claim;
  profile: PassengerProfile;
  onProfileChange: (profile: PassengerProfile) => void;
  onClose: () => void;
}) {
  const t = claim.journey.ticket;
  const generated = useMemo(() => formText(claim, profile), [claim, profile]);
  const [override, setOverride] = useState<string | null>(null);
  const text = override ?? generated;
  const [step, setStep] = useState(-1); // -1 = not started
  const timers = useRef<number[]>([]);
  const done = step >= STEPS.length - 1;
  const running = step >= 0 && !done;

  function clearTimers() {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }
  useEffect(() => clearTimers, []);

  function simulate() {
    clearTimers();
    setStep(0);
    for (let i = 1; i < STEPS.length; i++) {
      timers.current.push(window.setTimeout(() => setStep(i), i * STEP_MS));
    }
  }

  const firstName = profile.name.trim().split(/\s+/)[0] || "there";
  const ref = `SIM-${t.bookingRef}`;
  const field = "rounded-md border bg-muted/40 px-3 py-2 text-sm tabular-nums";
  const input = "w-full rounded-md border bg-background px-3 py-2 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30";
  const readOnly: [string, string][] = [
    ["Operator", t.operator],
    ["From", `${t.fromName} (${t.from})`],
    ["To", `${t.toName} (${t.to})`],
    ["Travel date", t.departs.slice(0, 10)],
    ["Scheduled times", `${t.departs.slice(11, 16)} – ${t.arrives.slice(11, 16)}`],
    ["Booking reference", t.bookingRef],
    ["Fare paid", gbp.format(t.pricePence / 100)],
    ["Minutes late", String(claim.journey.delay.minutesLate)],
    ["Estimated compensation", gbp.format(claim.journey.owedPence / 100)],
    ["Sample payout preference", `${describeDemoPayout(profile)} · demo only`],
  ];

  return (
    <section id="managed-claim" tabIndex={-1} aria-labelledby="managed-claim-title" className="claim-panel space-y-5 rounded-xl border border-primary/20 bg-card p-4 text-card-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 sm:p-6">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-[.12em] text-primary">03 · Get your claim ready</div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="managed-claim-title" className="font-display text-lg font-semibold tracking-tight">Review your claim</h2>
              <StatusBadge tone="info" size="sm">Preview</StatusBadge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{t.fromName} → {t.toName}</p>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">We’ve filled this in from your ticket. Check the details, make any edits, then try the simulated steps.</p>
        </div>
        <Button type="button" size="icon-sm" variant="ghost" aria-label="Close claim form" onClick={() => { clearTimers(); onClose(); }}>
          <XIcon />
        </Button>
      </div>

      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); simulate(); }}>
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-[.1em] text-muted-foreground">Your details · editable</legend>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium">Passenger name</span>
            <input data-testid="input-claim-passenger-name" required autoComplete="name" value={profile.name} onChange={(e) => onProfileChange({ ...profile, name: e.target.value })} className={input} />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium">Email</span>
            <input data-testid="input-claim-passenger-email" required type="email" autoComplete="email" value={profile.email} onChange={(e) => onProfileChange({ ...profile, email: e.target.value })} className={input} />
          </label>
        </fieldset>

        {profile.payoutPreference === "demo-card" && profile.demoCard && (
          <DemoPayoutCard card={profile.demoCard} name={profile.name} />
        )}
        <fieldset>
          <legend className="mb-2 text-xs font-semibold uppercase tracking-[.1em] text-muted-foreground">Journey details · from your ticket</legend>
          <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {readOnly.map(([k, v]) => (
              <div key={k} className="space-y-1">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className={field}>{v}</dd>
              </div>
            ))}
          </dl>
        </fieldset>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="managed-claim-text" className="text-sm font-medium">Claim text</label>
            {override !== null && <Button type="button" size="sm" variant="ghost" onClick={() => setOverride(null)}>Regenerate from details</Button>}
          </div>
          <textarea id="managed-claim-text" value={text} onChange={(e) => setOverride(e.target.value)} rows={12} className={`${input} resize-y font-mono text-xs leading-relaxed`} />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button type="submit" disabled={running} className="w-full sm:w-auto">
            {done ? <RotateCcwIcon /> : <SendIcon />}
            {done ? "Replay demo" : running ? "Simulating…" : "Simulate submission"}
          </Button>
          <p className="text-xs text-muted-foreground">Preview only. Payout choice is illustrative; no claim, email or payment is sent.</p>
        </div>
      </form>

      {step >= 0 && (
        <div role="region" aria-label="Simulation" className="simulation-panel space-y-4 rounded-xl border border-primary/15 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">Demo progress</p>
            <span className="text-xs text-muted-foreground">All steps are simulated</span>
          </div>
          <ol className="space-y-2" aria-live="polite">
            {STEPS.map((s, i) => {
              const reached = i <= step;
              return (
                <li key={s.label} className={`flex items-center gap-3 text-sm transition-opacity ${reached ? "opacity-100" : "opacity-40"}`}>
                  {reached ? <CheckCircle2Icon className="size-4 shrink-0 text-primary" /> : <CircleIcon className="size-4 shrink-0 text-muted-foreground" />}
                  <span className="flex-1">{s.label}</span>
                  {reached && <StatusBadge tone={i === STEPS.length - 1 ? "success" : "info"} size="sm">{s.status}</StatusBadge>}
                </li>
              );
            })}
          </ol>
          {step >= 2 && (
            <div className="rounded-md bg-muted p-3 text-sm leading-relaxed">
              <p className="mb-1 text-xs font-semibold text-muted-foreground">Example customer update (simulated, not sent to {profile.email || "anyone"})</p>
              <p>Hi {firstName}, we have received your Delay Repay claim {ref} for {t.fromName} to {t.toName} on {t.departs.slice(0, 10)}. {step >= 4 ? `It has been approved and ${gbp.format(claim.journey.owedPence / 100)} is on its way.` : "We will update you as it progresses."}</p>
            </div>
          )}
          {done && profile.payoutPreference === "demo-card" && profile.demoCard && (
            <p role="status" className="rounded-md border border-primary/20 bg-accent/40 p-3 text-sm">
              Simulated payout: {gbp.format(claim.journey.owedPence / 100)} to demo card ending {profile.demoCard.lastFour}. No money has moved.
            </p>
          )}
          {done && (
            <Button type="button" size="sm" variant="outline" onClick={simulate}>
              <PlayIcon />
              Replay demo
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
