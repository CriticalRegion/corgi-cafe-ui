import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2Icon, ShieldCheckIcon, XIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { createDemoCard, isValidDemoEmail, type DemoProfile, type PayoutPreference } from "@/app/lib/demo-profile";
import { DemoPayoutCard } from "./DemoPayoutCard";

const SAMPLE_PROFILE = { name: "Demo passenger", email: "passenger@example.com" };

export function PassengerOnboarding({
  profile,
  storageNotice,
  onContinue,
  onCancel,
  onAllowStorage,
}: {
  profile: DemoProfile | null;
  storageNotice?: string;
  onContinue: (profile: DemoProfile, startDemo?: boolean) => void;
  onCancel?: () => void;
  onAllowStorage?: () => void;
}) {
  const [name, setName] = useState(profile?.name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [payoutPreference, setPayoutPreference] = useState<PayoutPreference>(profile?.payoutPreference ?? "demo-card");
  const [demoCard, setDemoCard] = useState(() => profile?.demoCard ?? createDemoCard());
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [simulating, setSimulating] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const simulationTimer = useRef<number | null>(null);
  const editing = profile !== null;

  useEffect(() => {
    formRef.current?.querySelector<HTMLInputElement>("#passenger-name")?.focus();
    return () => {
      if (simulationTimer.current !== null) window.clearTimeout(simulationTimer.current);
    };
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) { setError("Enter your full name to prepare the demo."); return; }
    if (!isValidDemoEmail(trimmedEmail)) { setError("Enter a valid email address for the example claim."); return; }
    if (payoutPreference !== "operator-managed" && payoutPreference !== "bank-transfer" && payoutPreference !== "demo-card") { setError("Choose a sample payout preference."); return; }
    if (!consent) { setError("Confirm the demo permission before continuing."); return; }
    onContinue({ version: 1, name: trimmedName, email: trimmedEmail, payoutPreference, consent: true, ...(payoutPreference === "demo-card" ? { demoCard } : {}) });
  }

  function simulateSignUp() {
    if (simulating) return;
    setName(SAMPLE_PROFILE.name);
    setEmail(SAMPLE_PROFILE.email);
    const sampleCard = createDemoCard();
    setDemoCard(sampleCard);
    setPayoutPreference("demo-card");
    setConsent(false);
    setError("");
    setSimulating(true);
    simulationTimer.current = window.setTimeout(() => {
      simulationTimer.current = null;
      onContinue({
        version: 1,
        ...SAMPLE_PROFILE,
        payoutPreference: "demo-card",
        demoCard: sampleCard,
        consent: true,
      }, true);
    }, 600);
  }

  return (
    <section aria-labelledby="passenger-onboarding-title" className="rounded-xl border border-primary/20 bg-card p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary"><ShieldCheckIcon className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">{editing ? "Passenger details" : "A quick demo setup"}</p>
          <h2 id="passenger-onboarding-title" className="mt-1 font-display text-xl font-semibold tracking-tight">{editing ? "Edit your details" : "Make the claim feel like yours"}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Use sample details for presentation. This is not account signup, and no claim, email or payment is sent.</p>
        </div>
        {onCancel && <Button type="button" size="icon-sm" variant="ghost" aria-label="Cancel details editing" onClick={onCancel}><XIcon /></Button>}
      </div>

      <form ref={formRef} className="space-y-4" onSubmit={submit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="block text-sm font-medium">Full name <span className="text-destructive">*</span></span>
            <input id="passenger-name" data-testid="input-passenger-name" required autoComplete="name" disabled={simulating} value={name} onChange={(event) => { setName(event.target.value); setError(""); }} className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30" />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium">Email for the example claim <span className="text-destructive">*</span></span>
            <input id="passenger-email" data-testid="input-passenger-email" required type="email" autoComplete="email" disabled={simulating} value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30" />
          </label>
        </div>

        <div className="space-y-2">
          <label htmlFor="payout-preference" className="block text-sm font-medium">Sample payout preference <span className="text-destructive">*</span></label>
          <select id="payout-preference" data-testid="select-payout-preference" required disabled={simulating} value={payoutPreference} onChange={(event) => setPayoutPreference(event.target.value as PayoutPreference)} className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30">
            <option value="demo-card">Demo card · simulated payout</option>
            <option value="operator-managed">Operator-managed / direct payout</option>
            <option value="bank-transfer">Bank transfer preference</option>
          </select>
          <p className="text-xs text-muted-foreground">Demo choice only. Do not enter bank or account details; no money moves.</p>
          {payoutPreference === "demo-card" && (
            <div className="space-y-2 pt-2">
              <DemoPayoutCard card={demoCard} name={name} />
              <Button type="button" size="sm" variant="ghost" disabled={simulating} onClick={() => setDemoCard(createDemoCard())}>Generate another demo card</Button>
            </div>
          )}
        </div>

        <Button type="button" variant="outline" size="sm" disabled={simulating} onClick={() => { setName(SAMPLE_PROFILE.name); setEmail(SAMPLE_PROFILE.email); setError(""); }}>
          <CheckCircle2Icon />Use demo details
        </Button>
        <div className="rounded-lg border border-primary/15 bg-accent/40 p-3">
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Simulate setup with sample passenger details. This only prepares the demo claim in this browser; there is no real account, authorisation, submission, email or payment.</p>
          <Button data-testid="button-simulate-signup" type="button" disabled={simulating} className="mt-3 w-full sm:w-auto" onClick={simulateSignUp}>
            {simulating ? "Simulating…" : "Simulate sign-up with sample details"}
          </Button>
          <p role="status" aria-live="polite" className="mt-2 text-xs text-muted-foreground">
            {simulating ? "Simulating sample setup. No account or external action is taking place." : ""}
          </p>
        </div>

        <label className="flex items-start gap-3 rounded-lg border bg-muted/40 p-3 text-sm leading-relaxed">
          <input data-testid="checkbox-demo-consent" type="checkbox" required disabled={simulating} checked={consent} onChange={(event) => { setConsent(event.target.checked); setError(""); }} className="mt-1 size-4 shrink-0 accent-primary" />
          <span>I authorise preparation of this demo claim using these details, and understand this is a simulation: no real claim is submitted and no emails or payments are made.</span>
        </label>

        <p className="text-xs leading-relaxed text-muted-foreground">Your validated demo details are saved only in this browser. They are separate from your ticket wallet and claim drafts.</p>
        {storageNotice && (
          <div className="space-y-2 rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm" role="status">
            <p>{storageNotice}</p>
            {onAllowStorage && <Button type="button" size="sm" variant="outline" onClick={onAllowStorage}>Try saving / replace saved demo details</Button>}
          </div>
        )}
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
          <Button data-testid="button-continue-onboarding" type="submit" disabled={simulating} className="w-full sm:w-auto">Continue to demo</Button>
        </div>
      </form>
    </section>
  );
}
