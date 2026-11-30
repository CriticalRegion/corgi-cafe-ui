import { InlineCitation, type CitationSource } from "@/registry/ai/inline-citation";
import type { Demo } from "@/registry/types";

const HEAT_PUMPS: CitationSource[] = [
  {
    title: "Heat pumps in cold climates: field trial results from 2023 to 2025",
    url: "https://www.energysavingtrust.org.uk/research/heat-pump-field-trial",
    site: "Energy Saving Trust",
    date: "4 Feb 2026",
    excerpt: "Across 742 homes, the median seasonal performance factor was 2.94, and properties with radiator upgrades averaged 3.2.",
  },
  {
    title: "Seasonal performance of air-source heat pumps in Nordic housing",
    url: "https://www.sintef.no/en/publications/ashp-nordic-performance",
    site: "SINTEF",
    date: "18 Sep 2025",
    excerpt: "Even at outdoor temperatures of −15 °C, units delivered a coefficient of performance above 2.0.",
  },
];

const GRANT: CitationSource[] = [
  {
    title: "Boiler Upgrade Scheme: how much you can get",
    url: "https://www.gov.uk/apply-boiler-upgrade-scheme/what-you-can-get",
    site: "GOV.UK",
    date: "1 Apr 2026",
    excerpt: "You can get £7,500 off the cost and installation of an air source heat pump.",
  },
];

function Answer({ open = false }: { open?: boolean }) {
  return (
    <p className="max-w-xl font-display text-[1.0625rem] leading-relaxed text-foreground">
      Yes, a heat pump will keep a well-insulated house warm in a British winter.{" "}
      <InlineCitation index={1} sources={HEAT_PUMPS} defaultOpen={open}>
        In a large UK field trial the typical system delivered almost three units of heat per unit of electricity
      </InlineCitation>
      , and output holds up well below freezing. The up-front cost is the bigger hurdle, though{" "}
      <InlineCitation index={2} sources={GRANT}>
        the government grant covers £7,500 of it
      </InlineCitation>
      .
    </p>
  );
}

export const demos: Demo[] = [
  {
    name: "Cited answer",
    description: "Hover or Tab to a marker: the claim is marked and the excerpt appears. The first marker has two sources to page through.",
    layout: "padded",
    render: () => <Answer />,
  },
  {
    name: "Card open",
    layout: "padded",
    render: () => (
      <div className="pt-56">
        <Answer open />
      </div>
    ),
  },
];
