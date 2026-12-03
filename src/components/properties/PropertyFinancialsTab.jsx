import { MetricStrip } from "@/components/shared/MetricStrip";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { useData } from "@/lib/store";
import { outstandingOf } from "@/lib/calculations";
import { convert, formatMoney } from "@/lib/currency";
import { formatDate, monthKeyOf } from "@/lib/format";

export function PropertyFinancialsTab({ property }) {
  const { data, currency } = useData();
  const payments = data.payments.filter((p) => p.propertyId === property.id);
  const expenses = data.expenses.filter((e) => e.propertyId === property.id);

  const income = payments.reduce((sum, p) => sum + convert(p.amountPaid || 0, p.currency, currency), 0);
  const spend = expenses.reduce((sum, e) => sum + convert(e.amount || 0, e.currency, currency), 0);
  const outstanding = outstandingOf(payments, currency);

  const paymentRows = payments
    .slice()
    .sort((a, b) => (a.dueDate < b.dueDate ? 1 : -1))
    .slice(0, 12)
    .map((p) => ({ ...p, tenant: data.tenants.find((t) => t.id === p.tenantId) }));

  const expenseRows = expenses
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((e) => ({ ...e, id: e.id }));

  const paymentColumns = [
    { key: "dueDate", header: "Due", render: (row) => formatDate(row.dueDate) },
    { key: "tenant", header: "Tenant", sortable: false, render: (row) => row.tenant?.name || "—" },
    { key: "period", header: "Period", render: (row) => monthKeyOf(row.dueDate) },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (row) => <span className="tnum">{formatMoney(row.amount, row.currency)}</span>,
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      render: (row) => {
        const balance = Math.max(0, row.amount - row.amountPaid);
        return balance > 0 ? <span className="tnum text-[#8C4335]">{formatMoney(balance, row.currency)}</span> : <span className="tnum text-muted-foreground">—</span>;
      },
    },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
  ];

  const expenseColumns = [
    { key: "date", header: "Date", render: (row) => formatDate(row.date) },
    { key: "category", header: "Category" },
    { key: "vendor", header: "Vendor", render: (row) => row.vendor || "—" },
    { key: "note", header: "Description", sortable: false, render: (row) => <span className="text-[12px] text-muted-foreground">{row.note || "—"}</span> },
    { key: "amount", header: "Amount", align: "right", render: (row) => <span className="tnum">{formatMoney(row.amount, row.currency)}</span> },
  ];

  return (
    <div className="space-y-6">
      <MetricStrip
        items={[
          { label: "Rent collected", value: formatMoney(income, currency, { compact: true }), note: "Recorded payments" },
          { label: "Operating expenses", value: formatMoney(spend, currency, { compact: true }), note: `${expenses.length} entries` },
          { label: "Net operating income", value: formatMoney(income - spend, currency, { compact: true }), note: "Collected less expenses" },
          { label: "Outstanding rent", value: formatMoney(outstanding, currency, { compact: true }), note: "Unpaid balances" },
        ]}
        columns={4}
      />

      <div>
        <h3 className="serif text-[17px]">Payment history</h3>
        <div className="mt-3 overflow-hidden rounded-sm border border-border bg-card">
          <DataTable columns={paymentColumns} rows={paymentRows} pageSize={8} emptyTitle="No payments recorded" />
        </div>
      </div>

      <div>
        <h3 className="serif text-[17px]">Operating expenses</h3>
        <div className="mt-3 overflow-hidden rounded-sm border border-border bg-card">
          <DataTable columns={expenseColumns} rows={expenseRows} pageSize={8} emptyTitle="No expenses recorded" />
        </div>
      </div>
    </div>
  );
}

export default PropertyFinancialsTab;