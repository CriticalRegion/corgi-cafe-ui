import { CopyButton, CopyField } from "@/registry/actions/copy-button";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Labelled button",
    description: "Click: the icon swaps to a check, the label reads Copied for 2 seconds and a screen reader hears it.",
    render: () => (
      <div className="flex flex-wrap items-center gap-3">
        <CopyButton value="https://northwind.app/invoices/INV-2041?token=sh_9F3kQ2xLm8">Copy invoice link</CopyButton>
        <CopyButton variant="secondary" size="sm" value="INV-2041">
          Copy number
        </CopyButton>
        <CopyButton variant="ghost" value="acct_9F3kQ2xLm8" copiedLabel="ID copied">
          Copy account ID
        </CopyButton>
      </div>
    ),
  },
  {
    name: "Icon only",
    description: "Icon-only buttons take a label, which becomes the accessible name and flips to Copied.",
    render: () => (
      <div className="flex items-center gap-3">
        <CopyButton value="sk_test_51Nw...redacted" label="Copy API key" />
        <CopyButton variant="ghost" size="icon-sm" value="eu-west-2" label="Copy region" />
      </div>
    ),
  },
  {
    name: "Copy field",
    description: "A read-only value that selects itself on focus, with a copy button attached.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-md">
        <CopyField label="Webhook endpoint" value="https://api.northwind.app/hooks/payments/9f3kq2" />
      </div>
    ),
  },
  {
    name: "Install command block",
    render: () => (
      <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-lg border border-border bg-card py-2 pr-2 pl-4">
        <code className="min-w-0 truncate font-mono text-sm text-foreground">
          <span className="text-muted-foreground">$ </span>npm install @northwind/sdk
        </code>
        <CopyButton variant="ghost" size="icon-sm" value="npm install @northwind/sdk" label="Copy install command" />
      </div>
    ),
  },
];
