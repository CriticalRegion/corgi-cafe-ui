import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  ChartContainer,
  ChartFigure,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/registry/charts/chart-container";
import type { Demo } from "@/registry/types";

const config = {
  web: { label: "Web checkout" },
  mobile: { label: "Mobile app" },
} satisfies ChartConfig;

const orders = [
  { week: "W36", web: 1840, mobile: 1210 },
  { week: "W37", web: 1920, mobile: 1380 },
  { week: "W38", web: 1765, mobile: 1494 },
  { week: "W39", web: 2010, mobile: 1602 },
  { week: "W40", web: 2145, mobile: 1788 },
  { week: "W41", web: 2090, mobile: 1931 },
];

function Plot() {
  return (
    <ChartContainer config={config}>
      <BarChart accessibilityLayer data={orders}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="web" fill="var(--color-web)" radius={[3, 3, 0, 0]} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

export const demos: Demo[] = [
  {
    name: "ChartFigure around a raw Recharts chart",
    description: "The wrapper to use when you write Recharts yourself: colour variables, tooltip, legend, summary and data table.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl">
        <ChartFigure
          title="Orders per week"
          description="Web checkout and mobile app, weeks 36 to 41"
          summary="Mobile orders grew from 1,210 in week 36 to 1,931 in week 41 and nearly caught up with web checkout at 2,090."
          table={{
            columns: ["Week", "Web checkout", "Mobile app"],
            rows: orders.map((o) => [o.week, o.web.toLocaleString(), o.mobile.toLocaleString()]),
          }}
          height={240}
        >
          <Plot />
        </ChartFigure>
      </div>
    ),
  },
  {
    name: "Loading and empty",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        <ChartFigure title="Orders per week" description="Loading" loading height={180}>
          <Plot />
        </ChartFigure>
        <ChartFigure title="Orders per week" description="No orders yet" empty emptyMessage="No orders this period" height={180}>
          <Plot />
        </ChartFigure>
      </div>
    ),
  },
];
