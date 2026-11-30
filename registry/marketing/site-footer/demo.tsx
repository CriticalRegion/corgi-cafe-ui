import { SiteFooter, type FooterLinkGroup } from "@/registry/marketing/site-footer";
import type { Demo } from "@/registry/types";

const groups: FooterLinkGroup[] = [
  {
    title: "Product",
    links: [
      { label: "Reconciliation", href: "#/" },
      { label: "Approvals", href: "#/" },
      { label: "Flux analysis", href: "#/" },
      { label: "Consolidation", href: "#/", badge: "Beta" },
      { label: "Pricing", href: "#/" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Close checklist template", href: "#/" },
      { label: "Changelog", href: "#/" },
      { label: "API docs", href: "#/" },
      { label: "Help centre", href: "#/" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#/" },
      { label: "Careers", href: "#/", badge: "4 open" },
      { label: "Security", href: "#/" },
      { label: "Contact", href: "#/" },
    ],
  },
];

const legal = [
  { label: "Privacy", href: "#/" },
  { label: "Terms", href: "#/" },
  { label: "DPA", href: "#/" },
  { label: "Cookie settings", href: "#/" },
];

const Brand = () => (
  <a href="#/" className="font-display text-xl font-semibold tracking-tight">
    Tally
  </a>
);

export const demos: Demo[] = [
  {
    name: "Full",
    layout: "full",
    render: () => (
      <SiteFooter
        brand={<Brand />}
        blurb="Month-end close software for finance teams who would rather review exceptions than spreadsheets."
        status={{ state: "operational", label: "All systems operational", href: "#/" }}
        groups={groups}
        copyright={<>&copy; 2026 Tally Finance Ltd. Registered in England, no. 13820455.</>}
        legal={legal}
      />
    ),
  },
  {
    name: "Degraded status",
    layout: "full",
    render: () => (
      <SiteFooter
        brand={<Brand />}
        status={{ state: "degraded", label: "Bank feeds delayed (Monzo)" }}
        groups={groups.slice(0, 2)}
        copyright={<>&copy; 2026 Tally Finance Ltd.</>}
        legal={legal.slice(0, 2)}
      />
    ),
  },
];
