import { useState } from "react";
import { Switch, SwitchField } from "@/registry/forms/switch";
import type { Demo } from "@/registry/types";

function AutoSave() {
  const [on, setOn] = useState(true);
  const [pending, setPending] = useState(false);
  const toggle = (next: boolean) => {
    setPending(true);
    window.setTimeout(() => {
      setOn(next);
      setPending(false);
    }, 1200);
  };
  return (
    <SwitchField
      label="Auto-send payment reminders"
      description="Emails a customer 3 days before and 1 day after an invoice is due."
      checked={on}
      pending={pending}
      onCheckedChange={toggle}
    />
  );
}

function Settings() {
  const [s, setS] = useState({ twofa: true, digest: false, beta: false });
  return (
    <div className="flex w-96 max-w-full flex-col gap-5 rounded-lg border border-border bg-card p-5">
      <SwitchField
        label="Two-factor authentication"
        description="Require a code from your authenticator app at sign-in."
        checked={s.twofa}
        onCheckedChange={(v) => setS({ ...s, twofa: v })}
      />
      <SwitchField
        label="Weekly digest"
        description="Monday summary of overdue invoices."
        checked={s.digest}
        onCheckedChange={(v) => setS({ ...s, digest: v })}
      />
      <SwitchField
        label="Early access features"
        description="Try ledger exports before they ship."
        checked={s.beta}
        onCheckedChange={(v) => setS({ ...s, beta: v })}
      />
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Settings list",
    description: "Space toggles when focused; clicking the label does too. Press and hold to see the thumb stretch.",
    render: () => <Settings />,
  },
  {
    name: "Pending save",
    description: "Toggle it: the switch shows a pulse and ignores clicks for 1.2s while the change saves.",
    render: () => (
      <div className="w-96 max-w-full">
        <AutoSave />
      </div>
    ),
  },
  {
    name: "Bare switch and disabled",
    render: () => (
      <div className="flex items-center gap-6">
        <Switch defaultChecked aria-label="Maintenance mode" />
        <Switch aria-label="Public status page" />
        <Switch disabled defaultChecked aria-label="SSO enforced by your admin" />
        <Switch disabled aria-label="Audit log export (Enterprise)" />
      </div>
    ),
  },
  {
    name: "With error",
    render: () => (
      <div className="w-96 max-w-full">
        <SwitchField
          label="Share usage data"
          description="Required by your organisation's data policy."
          error="Your admin requires this to be on."
          defaultChecked={false}
        />
      </div>
    ),
  },
];
