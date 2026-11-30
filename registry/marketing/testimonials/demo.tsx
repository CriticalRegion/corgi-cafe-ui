import { Testimonials, type Testimonial } from "@/registry/marketing/testimonials";
import type { Demo } from "@/registry/types";

const face = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=96&h=96&q=70`;

const featured: Testimonial = {
  quote:
    "We used to lose the first week of every month to bank recs. Now the matching is done before stand-up and my team spends close week on the three accounts that actually moved.",
  name: "Priya Raman",
  role: "Financial Controller",
  company: "Oakline Logistics",
  avatar: face("1494790108377-be9c29b29330"),
  source: "Customer story · Feb 2026",
  href: "#/",
  metric: { value: "3 days", label: "to close the books, down from 9" },
};

const items: Testimonial[] = [
  {
    quote: "Our auditors asked for the approval trail on 40 bills. I exported it in two clicks instead of digging through Slack.",
    name: "Tomás Ibarra",
    role: "CFO",
    company: "Brightwell Clinics",
    avatar: face("1507003211169-0a1dd7228f2d"),
    source: "G2 review · Jan 2026",
    href: "#/",
  },
  {
    quote: "Setup took an afternoon. It matched 11,000 historical lines on day one and got the Stripe payout splits right.",
    name: "Ama Owusu",
    role: "Head of Finance",
    company: "Paperfold",
    source: "on LinkedIn",
  },
  {
    quote:
      "The flux notes are what sold the board. Every variance over 10% comes with the transactions behind it, so the questions in the meeting got a lot shorter.",
    name: "Kenji Okafor",
    role: "VP Finance",
    company: "Lumen Robotics",
    avatar: face("1500648767791-00dcc994a43e"),
    source: "Capterra · Dec 2025",
  },
  {
    quote: "We closed 4 entities in 3 currencies last quarter without a single consolidation spreadsheet.",
    name: "Sofie Lindqvist",
    role: "Group Accountant",
    company: "Nordhavn Foods",
  },
  {
    quote: "Support answered a VAT question at 11pm on the last day of the quarter. That alone renewed us.",
    name: "Daniel Mbeki",
    role: "Finance Manager",
    company: "Kestrel & Co",
    source: "G2 review · Nov 2025",
  },
];

export const demos: Demo[] = [
  {
    name: "Featured and wall",
    description: "One outcome-led quote, then a masonry wall with full attribution.",
    layout: "full",
    render: () => (
      <Testimonials
        title="Controllers stopped dreading the first week"
        description="From 2,400 finance teams, in their own words."
        featured={featured}
        items={items}
      />
    ),
  },
  {
    name: "Wall only",
    layout: "full",
    render: () => <Testimonials items={items.slice(0, 3)} />,
  },
  {
    name: "Featured",
    layout: "full",
    render: () => (
      <Testimonials featured={featured} />
    ),
  },
];
