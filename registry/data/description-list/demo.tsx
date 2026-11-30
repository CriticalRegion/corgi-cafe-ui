import { DescriptionList } from "@/registry/data/description-list";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Customer details",
    description: "Inline on wide, stacked under 28rem. Ids are monospaced with a copy button; missing values read Not set.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-raised">
        <h2 className="mb-4 font-display text-sm font-semibold text-foreground">Customer</h2>
        <DescriptionList
          aria-label="Customer details"
          items={[
            { term: "Company", value: "Northwind Freight GmbH" },
            { term: "Customer ID", value: "cus_9fK2mQx4TzP1", mono: true, copy: "cus_9fK2mQx4TzP1" },
            { term: "Billing contact", value: <a className="underline underline-offset-4 decoration-border hover:decoration-foreground" href="mailto:priya.raman@northwind.example">priya.raman@northwind.example</a> },
            { term: "Plan", value: "Scale, billed annually" },
            { term: "VAT number", value: "DE 318 442 907", mono: true },
            { term: "Purchase order", value: null },
            { term: "Customer since", value: "14 March 2023" },
          ]}
        />
      </div>
    ),
  },
  {
    name: "Stacked and loading",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-sm gap-6">
        <DescriptionList
          layout="stacked"
          aria-label="Deployment"
          items={[
            { term: "Commit", value: "a41f9c2", mono: true, copy: "a41f9c2e7b0d3318c5d90a6f1b24e8fd7730ac15" },
            { term: "Branch", value: "release/2026.11" },
            { term: "Deployed by", value: "Tomás Ibarra" },
          ]}
        />
        <DescriptionList
          layout="stacked"
          aria-label="Deployment (loading)"
          loading
          items={[{ term: "Commit" }, { term: "Branch" }, { term: "Deployed by" }]}
        />
      </div>
    ),
  },
];
