import { SourcesList, type SourceItem } from "@/registry/ai/sources-list";
import type { Demo } from "@/registry/types";

const SOURCES: SourceItem[] = [
  {
    title: "Heat pumps in cold climates: field trial results from 2023 to 2025",
    url: "https://www.energysavingtrust.org.uk/research/heat-pump-field-trial",
    site: "Energy Saving Trust",
    date: "4 Feb 2026",
    snippet: "Across 742 homes, the median seasonal performance factor was 2.94, and properties with radiator upgrades averaged 3.2.",
  },
  {
    title: "Seasonal performance of air-source heat pumps in Nordic housing",
    url: "https://www.sintef.no/en/publications/ashp-nordic-performance",
    site: "SINTEF",
    date: "18 Sep 2025",
    snippet: "Even at outdoor temperatures of −15 °C, units delivered a coefficient of performance above 2.0.",
  },
  {
    title: "Boiler Upgrade Scheme: how much you can get",
    url: "https://www.gov.uk/apply-boiler-upgrade-scheme/what-you-can-get",
    site: "GOV.UK",
    date: "1 Apr 2026",
  },
  {
    title: "What running costs to expect from a heat pump",
    url: "https://www.which.co.uk/reviews/air-source-heat-pumps/article/running-costs",
    site: "Which?",
    date: "22 Oct 2026",
    snippet: "On a heat-pump tariff, a typical three-bed semi spends £1,050 to £1,250 a year on heating and hot water.",
  },
];

export const demos: Demo[] = [
  {
    name: "Under an answer",
    description: "Collapsed by default; the stacked monograms hint at the mix of sites.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl space-y-3">
        <p className="font-display text-[1.0625rem] leading-relaxed">
          Yes. A typical UK system delivers almost three units of heat per unit of electricity, and the £7,500 grant covers a large part of the
          installation.
        </p>
        <SourcesList sources={SOURCES} />
      </div>
    ),
  },
  {
    name: "Expanded",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl">
        <SourcesList sources={SOURCES} defaultOpen />
      </div>
    ),
  },
  {
    name: "Cards strip",
    description: "Always visible, scrolls sideways. Good above a search-style answer.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <SourcesList variant="cards" sources={SOURCES} />
      </div>
    ),
  },
];
