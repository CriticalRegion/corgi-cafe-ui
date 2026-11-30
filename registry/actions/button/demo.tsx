import { useState } from "react";
import { ArrowRightIcon, DownloadIcon, PlusIcon, SettingsIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";

function LoadingDemo() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1800);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading={saving} loadingText="Saving changes…" onClick={save}>
        Save changes
      </Button>
      <Button variant="outline" loading>
        <DownloadIcon />
        Exporting CSV
      </Button>
      <Button variant="secondary" size="icon" loading aria-label="Refresh settings">
        <SettingsIcon />
      </Button>
      <Button disabled>Payout locked</Button>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Variants",
    description: "One primary action per view; secondary and outline for the rest.",
    render: () => (
      <div className="flex flex-wrap items-center gap-3">
        <Button>Approve invoice</Button>
        <Button variant="secondary">Save draft</Button>
        <Button variant="outline">Preview</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">Void payment</Button>
        <Button variant="link">View audit log</Button>
      </div>
    ),
  },
  {
    name: "Sizes",
    render: () => (
      <div className="flex flex-wrap items-center gap-3">
        <Button size="xs">Filter</Button>
        <Button size="sm">Add row</Button>
        <Button>Create project</Button>
        <Button size="lg">
          Start free trial
          <ArrowRightIcon />
        </Button>
      </div>
    ),
  },
  {
    name: "Loading and disabled",
    description: "Click the first button. The spinner replaces any leading icon and aria-busy is set.",
    render: () => <LoadingDemo />,
  },
  {
    name: "With icons",
    description: "Icon-only buttons always carry an aria-label.",
    render: () => (
      <div className="flex flex-wrap items-center gap-3">
        <Button>
          <PlusIcon />
          New transfer
        </Button>
        <Button variant="outline">
          <DownloadIcon />
          Download statement
        </Button>
        <Button variant="outline" size="icon" aria-label="Settings">
          <SettingsIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Delete row">
          <Trash2Icon />
        </Button>
        <Button variant="destructive" size="icon-lg" aria-label="Delete workspace">
          <Trash2Icon />
        </Button>
      </div>
    ),
  },
  {
    name: "As a link",
    description: "asChild renders the child element (here an anchor) with button styles.",
    render: () => (
      <Button asChild variant="outline">
        <a href="#/">
          Back to catalog
        </a>
      </Button>
    ),
  },
];
