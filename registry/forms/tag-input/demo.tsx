import { useState } from "react";
import { TagInput } from "@/registry/forms/tag-input";
import type { Demo } from "@/registry/types";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Recipients() {
  const [emails, setEmails] = useState(["priya.raman@northwind.co", "tomas.ibarra@halden-freight.com"]);
  return (
    <TagInput
      label="Send invoice to"
      noun="recipient"
      value={emails}
      onValueChange={setEmails}
      placeholder="name@company.com"
      delimiters={[",", ";", " "]}
      validate={(tag) => (emailPattern.test(tag) ? null : `${tag} is not a valid email address.`)}
      hint="Press Enter, comma or space to add. Paste a list to add several."
      error={emails.length === 0 ? "Add at least one recipient." : undefined}
      required
    />
  );
}

function Labels() {
  const [labels, setLabels] = useState(["billing", "q4-close"]);
  return (
    <TagInput
      label="Labels"
      optional
      maxTags={5}
      value={labels}
      onValueChange={setLabels}
      placeholder="Add a label"
      suggestions={["billing", "urgent", "refund", "q4-close", "vat", "dispute"]}
      hint="Up to 5. Backspace removes the last label; Left Arrow selects tags."
    />
  );
}

export const demos: Demo[] = [
  {
    name: "Email recipients with validation",
    description: "Try pasting 'a@x.co, b@y.com, nope' to add two and reject one. Duplicates are ignored and announced.",
    render: () => (
      <div className="w-[26rem] max-w-full">
        <Recipients />
      </div>
    ),
  },
  {
    name: "Labels with suggestions and a limit",
    render: () => (
      <div className="w-[26rem] max-w-full">
        <Labels />
      </div>
    ),
  },
  {
    name: "Empty and disabled",
    render: () => (
      <div className="flex w-[26rem] max-w-full flex-col gap-5">
        <TagInput label="Allowed domains" placeholder="example.com" hint="Sign-ups from these domains join automatically." />
        <TagInput label="Blocked countries" disabled defaultValue={["Russia", "North Korea"]} hint="Managed by compliance." />
      </div>
    ),
  },
];
