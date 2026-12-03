import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { Segmented } from "@/components/shared/Segmented";
import { DataTable } from "@/components/shared/DataTable";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { OccupancyTrendChart } from "@/components/analytics/OccupancyTrendChart";
import { CollectionRateChart } from "@/components/analytics/CollectionRateChart";
import { OutstandingChart } from "@/components/analytics/OutstandingChart";
import { ExpenseBreakdownChart } from "@/components/analytics/ExpenseBreakdownChart";
import { useData } from "@/lib/store";
import {
  collectionRate,
  incomeByProperty,
  monthLabel,
  occupancySeries,
  performanceSeries,
  portfolioMetrics,
  propertyRows,
} from "@/lib/calculations";
import { convert, formatMoney } from "@/lib/currency";
import { percent } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/analytics")({
  head: () => ({ meta: [{ title: "Analytics — FIELDSTONE" }] }),
  component: AnalyticsPage,
});

const PERIOD_OPTIONS = [
  { value: 3, label: "3M" },
  { value: 6, label: "6M" },
  { value: 12, label: "12M" },
];

function ChartCard({ title, subtitle, children, className, action }) {
  return (
    <section className={cn("rounded-sm border border-border bg-card", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border px-5 py-4">
        <div>
          <h2 className="serif text-[17px] leading-none">{title}</h2>
          {subtitle ? <p className="mt-1.5 text-[11.5px] text-muted-foreground">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      <div className="px-2 pb-3 pt-4">{children}</div>
    </section>
  );
}

function AnalyticsPage() {
  const { data, currency, settings, updateSettings } = useData();
  const period = settings.period || 6;

  const metrics = portfolioMetrics(data, currency);
  const series = performanceSeries(data.payments, data.expenses, period, currency);

  const occupancy = occupancySeries(data.leases, period).map((row) => ({
    ...row,
    full: monthLabel(row.key, true),
    rate: data.units.length ? Math.round((row.leases / data.units.length) * 100) : 0,
  }));

  const collection = collectionRate(data.payments, period, currency).map((row) => ({
    key: row.key,
    full: monthLabel(row.key, true),
    month: monthLabel(row.key, period > 6),
    rate: Math.round(row.rate * 100),
  }));

  const outstanding = propertyRows(data, currency)
    .filter((row) => row.outstanding > 0)
    .sort((a, b) => b.outstanding - a.outstanding)
    .slice(0, 8)
    .map((row) => ({ id: row.id, name: row.name, outstanding: Math.round(row.outstanding) }));

  const months = series.map((row) => row.key);
  const byCategory = {};
  data.expenses
    .filter((expense) => months.includes((expense.date || "").slice(0, 7)))
    .forEach((expense) => {
      byCategory[expense.category] = (byCategory[expense.category] || 0) + convert(expense.amount, expense.currency, currency);
    });
  const expenseData = Object.entries(byCategory)
    .map(([category, amount]) => ({ category, amount: Math.round(amount) }))
    .sort((a, b) => b.amount - a.amount);

  const income = incomeByProperty(data, currency, period);
  const periodIncome = series.reduce((sum, row) => sum + row.income, 0);
  const periodExpenses = series.reduce((sum, row) => sum + row.expenses, 0);

  const revenueColumns = [
    { key: "name", header: "Property" },
    { key: "city", header: "City" },
    { key: "income", header: "Income", align: "right", render: (row) => <span className="tnum">{formatMoney(row.income, currency)}</span> },
    { key: "expenses", header: "Expenses", align: "right", render: (row) => <span className="tnum">{formatMoney(row.expenses, currency)}</span> },
    {
      key: "noi",
      header: "Net operating income",
      align: "right",
      render: (row) => <span className={cn("tnum", row.noi < 0 && "text-[#8C4335]")}>{formatMoney(row.noi, currency)}</span>,
    },
    {
      key: "margin",
      header: "Margin",
      align: "right",
      sortValue: (row) => (row.income ? row.noi / row.income : 0),
      render: (row) => <span className="tnum">{row.income ? percent(row.noi / row.income) : "—"}</span>,
    },
  ];

  return (
    <div className="fs-fade space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Analytics"
        subtitle="Occupancy, income and collection trends drawn from the records in this workspace."
        actions={<Segmented options={PERIOD_OPTIONS} value={period} onChange={(value) => updateSettings({ period: value })} />}
        meta={<span>Reporting currency {currency} · last {period} months</span>}
      />

      <MetricStrip
        columns={5}
        items={[
          { label: "Occupancy", value: percent(metrics.occupancy.rate), note: `${metrics.occupancy.occupied} of ${metrics.units} units` },
          { label: "Rent collected", value: formatMoney(periodIncome, currency, { compact: true }), note: `Last ${period} months` },
          { label: "Operating expenses", value: formatMoney(periodExpenses, currency, { compact: true }), note: `Last ${period} months` },
          { label: "Net operating income", value: formatMoney(periodIncome - periodExpenses, currency, { compact: true }), note: "Collected less expenses" },
          { label: "Outstanding rent", value: formatMoney(metrics.outstanding, currency, { compact: true }), note: "Across all invoices", noteTone: "warning" },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Rental income and operating expenses"
          subtitle={`Monthly, converted to ${currency}`}
          className="lg:col-span-2"
        >
          <PerformanceChart series={series} currency={currency} />
        </ChartCard>

        <ChartCard title="Occupancy trend" subtitle="Leases in force as a share of rentable units">
          <OccupancyTrendChart series={occupancy} />
        </ChartCard>

        <ChartCard title="Rent collection rate" subtitle="Collected against billed each month">
          <CollectionRateChart series={collection} />
        </ChartCard>

        <ChartCard title="Outstanding rent by property" subtitle="Unpaid balances at each asset">
          {outstanding.length ? (
            <OutstandingChart data={outstanding} currency={currency} />
          ) : (
            <p className="px-3 py-16 text-center text-[12px] text-muted-foreground">No outstanding balances in this period.</p>
          )}
        </ChartCard>

        <ChartCard title="Expense breakdown" subtitle={`Operating costs by category, last ${period} months`}>
          {expenseData.length ? (
            <ExpenseBreakdownChart data={expenseData} currency={currency} />
          ) : (
            <p className="px-3 py-16 text-center text-[12px] text-muted-foreground">No expenses recorded in this period.</p>
          )}
        </ChartCard>
      </div>

      <section className="rounded-sm border border-border bg-card">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <h2 className="serif text-[17px] leading-none">Revenue by property</h2>
            <p className="mt-1.5 text-[11.5px] text-muted-foreground">Income, costs and margin across the last {period} months</p>
          </div>
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{income.length} assets</span>
        </div>
        <DataTable columns={revenueColumns} rows={income} pageSize={12} emptyTitle="No revenue recorded" />
      </section>
    </div>
  );
}