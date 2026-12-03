import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { Segmented } from "@/components/shared/Segmented";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { NeedsAttention } from "@/components/dashboard/NeedsAttention";
import { PortfolioMap } from "@/components/dashboard/PortfolioMap";
import { UpcomingActivity } from "@/components/dashboard/UpcomingActivity";
import { PropertyPerformanceTable } from "@/components/dashboard/PropertyPerformanceTable";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { useData } from "@/lib/store";
import {
  needsAttention,
  performanceSeries,
  portfolioMetrics,
  propertyRows,
  recentActivity,
  upcomingEvents,
} from "@/lib/calculations";
import { formatMoney } from "@/lib/currency";
import { percent } from "@/lib/format";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Portfolio Overview — FIELDSTONE" }] }),
  component: OverviewPage,
});

const PERIOD_OPTIONS = [
  { value: 3, label: "3M" },
  { value: 6, label: "6M" },
  { value: 12, label: "12M" },
];

function LegendItem({ color, label, dashed }) {
  return (
    <span className="flex items-center gap-2">
      <span
        className="h-[2px] w-4 rounded-full"
        style={{ background: dashed ? `repeating-linear-gradient(to right, ${color} 0 3px, transparent 3px 6px)` : color }}
      />
      {label}
    </span>
  );
}

function OverviewPage() {
  const { data, currency, settings, updateSettings } = useData();
  const period = settings.period || 6;

  const metrics = portfolioMetrics(data, currency);
  const series = performanceSeries(data.payments, data.expenses, period, currency);
  const rows = propertyRows(data, currency);
  const attention = needsAttention(data);
  const events = upcomingEvents(data);
  const activity = recentActivity(data, currency);

  const cities = new Set(data.properties.map((p) => p.city)).size;
  const assetClasses = new Set(data.properties.map((p) => p.type)).size;
  const overdueCount = data.payments.filter(
    (p) => p.status === "Overdue" || (p.status === "Partial" && p.dueDate < new Date().toISOString().slice(0, 10))
  ).length;
  const periodIncome = series.reduce((sum, row) => sum + row.income, 0);
  const periodExpenses = series.reduce((sum, row) => sum + row.expenses, 0);

  const items = [
    {
      label: "Total properties",
      value: metrics.properties,
      note: `${cities} cities · ${assetClasses} asset classes`,
    },
    {
      label: "Rentable units",
      value: metrics.units,
      note: `${metrics.occupancy.occupied} occupied`,
    },
    {
      label: "Occupancy",
      value: percent(metrics.occupancy.rate),
      note: `${metrics.occupancy.vacant} vacant · ${metrics.occupancy.maintenance} in maintenance`,
    },
    {
      label: "Monthly rental income",
      value: formatMoney(metrics.monthlyIncome, currency, { compact: true }),
      note: "Contracted on occupied units",
    },
    {
      label: "Rent collection",
      value: percent(metrics.collectionRate),
      note: `${formatMoney(metrics.collected, currency, { compact: true })} of ${formatMoney(metrics.billed, currency, { compact: true })} billed`,
    },
    {
      label: "Outstanding rent",
      value: formatMoney(metrics.outstanding, currency, { compact: true }),
      note: `${overdueCount} invoices overdue`,
      noteTone: "warning",
    },
  ];

  return (
    <div className="fs-fade space-y-8">
      <PageHeader
        eyebrow={`${settings.workspace} · Portfolio report`}
        title="Portfolio Overview"
        subtitle="Performance, occupancy and operations across your portfolio."
        actions={
          <div className="flex items-center gap-2">
            <span className="hidden text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:block">Period</span>
            <Segmented options={PERIOD_OPTIONS} value={period} onChange={(value) => updateSettings({ period: value })} />
          </div>
        }
        meta={
          <>
            <span>Reporting currency {currency}</span>
            <span className="text-[hsl(var(--stone))]">·</span>
            <span className="tnum">{formatMoney(periodIncome, currency)} collected over {period} months</span>
          </>
        }
      />

      <MetricStrip items={items} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-sm border border-border bg-card lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="serif text-[19px] leading-none">Portfolio performance</h2>
              <p className="mt-1.5 text-[11.5px] text-muted-foreground">
                Rental income against operating expenses, converted to {currency}
              </p>
            </div>
            <Segmented options={PERIOD_OPTIONS} value={period} onChange={(value) => updateSettings({ period: value })} />
          </div>
          <div className="px-2 pb-3 pt-5">
            <PerformanceChart series={series} currency={currency} />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border px-5 py-3 text-[11px] text-muted-foreground">
            <LegendItem color="#263B32" label="Rental income" />
            <LegendItem color="#D8D2C7" label="Operating expenses" />
            <LegendItem color="#35483A" label="Net operating income" dashed />
            <span className="tnum ml-auto text-foreground">
              NOI {formatMoney(periodIncome - periodExpenses, currency)} over {period} months
            </span>
          </div>
        </section>

        <div className="lg:col-span-4">
          <NeedsAttention items={attention} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <PortfolioMap className="lg:col-span-7" />
        <div className="lg:col-span-5">
          <UpcomingActivity events={events} />
        </div>
      </div>

      <PropertyPerformanceTable rows={rows} currency={currency} />

      <RecentActivity items={activity} currency={currency} />
    </div>
  );
}