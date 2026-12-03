import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Plus, Receipt, Wallet } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { DataTable } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { FilterBar, SearchField, SelectFilter } from "@/components/shared/FilterBar";
import { RecordDialog } from "@/components/shared/RecordDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/store";
import { incomeByProperty, portfolioMetrics } from "@/lib/calculations";
import { CURRENCIES, REFERENCE_NOTE, convert, formatMoney } from "@/lib/currency";
import { formatDate, percent, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/financials")({
  head: () => ({ meta: [{ title: "Financials — FIELDSTONE" }] }),
  validateSearch: (search) => ({ focus: search.focus || undefined }),
  component: FinancialsPage,
});

const TABS = [
  { key: "payments", label: "Payments" },
  { key: "expenses", label: "Expenses" },
  { key: "transactions", label: "Transactions" },
  { key: "byProperty", label: "Income by property" },
];

function FinancialsPage() {
  const { data, currency, settings, updateSettings, update, remove } = useData();
  const { focus } = Route.useSearch();

  const [tab, setTab] = useState("payments");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(focus === "overdue" ? "Overdue" : "");
  const [propertyId, setPropertyId] = useState("");
  const [dialog, setDialog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const metrics = portfolioMetrics(data, currency);
  const propertyIncome = useMemo(() => incomeByProperty(data, currency), [data, currency]);

  const income = data.payments.reduce((sum, p) => sum + convert(p.amountPaid || 0, p.currency, currency), 0);
  const spend = data.expenses.reduce((sum, e) => sum + convert(e.amount || 0, e.currency, currency), 0);

  const paymentRows = useMemo(
    () =>
      data.payments
        .map((payment) => ({
          ...payment,
          tenantName: data.tenants.find((t) => t.id === payment.tenantId)?.name || "—",
          propertyName: data.properties.find((p) => p.id === payment.propertyId)?.name || "—",
          unitNumber: data.units.find((u) => u.id === payment.unitId)?.unitNumber || "",
        }))
        .sort((a, b) => (a.dueDate < b.dueDate ? 1 : -1)),
    [data]
  );

  const expenseRows = useMemo(
    () =>
      data.expenses
        .map((expense) => ({
          ...expense,
          propertyName: data.properties.find((p) => p.id === expense.propertyId)?.name || "—",
        }))
        .sort((a, b) => (a.date < b.date ? 1 : -1)),
    [data]
  );

  const filteredPayments = paymentRows.filter((row) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${row.tenantName} ${row.propertyName} ${row.reference}`.toLowerCase().includes(term);
    return matchesTerm && (!status || row.status === status) && (!propertyId || row.propertyId === propertyId);
  });

  const filteredExpenses = expenseRows.filter((row) => {
    const term = query.trim().toLowerCase();
    const matchesTerm = !term || `${row.propertyName} ${row.category} ${row.vendor}`.toLowerCase().includes(term);
    return matchesTerm && (!propertyId || row.propertyId === propertyId);
  });

  const transactionRows = useMemo(() => {
    const payments = filteredPayments.map((p) => ({
      id: `pay-${p.id}`,
      rawId: p.id,
      kind: "Payment",
      date: p.paidDate || p.dueDate,
      description: `${p.tenantName} · ${p.unitNumber}`,
      propertyName: p.propertyName,
      amount: p.amountPaid || 0,
      currency: p.currency,
      status: p.status,
    }));
    const expenses = filteredExpenses.map((e) => ({
      id: `exp-${e.id}`,
      rawId: e.id,
      kind: "Expense",
      date: e.date,
      description: `${e.category}${e.vendor ? ` · ${e.vendor}` : ""}`,
      propertyName: e.propertyName,
      amount: -e.amount,
      currency: e.currency,
      status: "Recorded",
    }));
    return [...payments, ...expenses].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [filteredPayments, filteredExpenses]);

  const paymentColumns = [
    { key: "dueDate", header: "Due", render: (row) => formatDate(row.dueDate) },
    {
      key: "tenantName",
      header: "Tenant",
      render: (row) => (
        <div>
          <p className="text-[12.5px] font-medium">{row.tenantName}</p>
          <p className="text-[11px] text-muted-foreground">{row.propertyName}</p>
        </div>
      ),
    },
    { key: "reference", header: "Reference", render: (row) => <span className="tnum text-[11.5px] text-muted-foreground">{row.reference}</span> },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (row) => (
        <div>
          <p className="tnum">{formatMoney(row.amount, row.currency)}</p>
          {row.currency !== currency ? <p className="text-[10.5px] text-muted-foreground">{formatMoney(convert(row.amount, row.currency, currency), currency)}</p> : null}
        </div>
      ),
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      render: (row) => {
        const balance = Math.max(0, row.amount - (row.amountPaid || 0));
        return balance > 0 ? <span className="tnum text-[#8C4335]">{formatMoney(balance, row.currency)}</span> : <span className="tnum text-muted-foreground">—</span>;
      },
    },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
    {
      key: "actions",
      header: "",
      sortable: false,
      align: "right",
      width: 150,
      render: (row) => (
        <div className="flex justify-end gap-1">
          {row.status !== "Paid" ? (
            <button
              type="button"
              onClick={() => {
                update("payment", row.id, { amountPaid: row.amount, paidDate: todayISO() });
                toast.success("Payment marked as received");
              }}
              className="rounded-[3px] px-2 py-1 text-[11px] text-[hsl(var(--forest))] transition-colors hover:bg-[hsl(var(--sage)/0.25)]"
            >
              Mark paid
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setDialog({ kind: "payment", record: data.payments.find((p) => p.id === row.id) })}
            className="rounded-[3px] px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setPendingDelete({ kind: "payment", record: row })}
            className="rounded-[3px] px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-[#F3E4DF] hover:text-[#7C3A2B]"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const expenseColumns = [
    { key: "date", header: "Date", render: (row) => formatDate(row.date) },
    { key: "propertyName", header: "Property" },
    { key: "category", header: "Category" },
    { key: "vendor", header: "Vendor", render: (row) => row.vendor || "—" },
    { key: "note", header: "Description", sortable: false, render: (row) => <span className="text-[11.5px] text-muted-foreground">{row.note || "—"}</span> },
    { key: "amount", header: "Amount", align: "right", render: (row) => <span className="tnum">{formatMoney(row.amount, row.currency)}</span> },
    {
      key: "actions",
      header: "",
      sortable: false,
      align: "right",
      width: 96,
      render: (row) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setDialog({ kind: "expense", record: data.expenses.find((e) => e.id === row.id) })}
            className="rounded-[3px] px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setPendingDelete({ kind: "expense", record: row })}
            className="rounded-[3px] px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-[#F3E4DF] hover:text-[#7C3A2B]"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const transactionColumns = [
    { key: "date", header: "Date", render: (row) => formatDate(row.date) },
    { key: "kind", header: "Type", render: (row) => <span className="text-[11.5px] uppercase tracking-[0.08em] text-muted-foreground">{row.kind}</span> },
    { key: "description", header: "Detail" },
    { key: "propertyName", header: "Property" },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (row) => (
        <span className={cn("tnum", row.amount < 0 ? "text-[#8C4335]" : "text-foreground")}>{formatMoney(row.amount, row.currency)}</span>
      ),
    },
    { key: "status", header: "Status", render: (row) => <StatusPill value={row.status} /> },
  ];

  const propertyColumns = [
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
        title="Financials"
        subtitle="Rental income, operating expenses and collection position, with every transaction recorded in its original currency."
        actions={
          <>
            <div className="flex items-center gap-2">
              <Select value={currency} onValueChange={(value) => updateSettings({ currency: value })}>
                <SelectTrigger className="h-8 w-[132px] rounded-sm border-border bg-card text-[12px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.code} — {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              onClick={() => setDialog({ kind: "expense" })}
              className="h-8 gap-1.5 rounded-sm border-border bg-card px-3 text-[12px]"
            >
              <Receipt className="h-3.5 w-3.5" />
              Record expense
            </Button>
            <Button
              onClick={() => setDialog({ kind: "payment" })}
              className="h-8 gap-1.5 rounded-sm bg-[hsl(var(--forest))] px-3 text-[12px] text-[hsl(var(--ivory))] hover:bg-[hsl(var(--olive))]"
            >
              <Plus className="h-3.5 w-3.5" />
              Record payment
            </Button>
          </>
        }
        meta={<span>{REFERENCE_NOTE} Reporting currency {currency}.</span>}
      />

      <MetricStrip
        columns={5}
        items={[
          { label: "Rent collected", value: formatMoney(income, currency, { compact: true }), note: "Last 12 months" },
          { label: "Outstanding rent", value: formatMoney(metrics.outstanding, currency, { compact: true }), note: `${data.payments.filter((p) => p.status !== "Paid").length} unpaid invoices`, noteTone: "warning" },
          { label: "Operating expenses", value: formatMoney(spend, currency, { compact: true }), note: `${data.expenses.length} entries` },
          { label: "Net operating income", value: formatMoney(income - spend, currency, { compact: true }), note: "Collected less expenses" },
          { label: "Collection rate", value: percent(metrics.collectionRate), note: "Current billing cycle" },
        ]}
      />

      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[12.5px] transition-colors",
              tab === item.key
                ? "border-[hsl(var(--forest))] font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab !== "byProperty" ? (
        <FilterBar>
          <SearchField value={query} onChange={setQuery} placeholder="Search tenant, property or reference" className="w-full sm:w-[280px]" />
          <SelectFilter value={propertyId} onChange={setPropertyId} placeholder="All properties" options={data.properties.map((p) => ({ value: p.id, label: p.name }))} />
          {tab === "payments" ? (
            <SelectFilter
              value={status}
              onChange={setStatus}
              placeholder="All statuses"
              options={["Paid", "Partial", "Overdue", "Pending"].map((s) => ({ value: s, label: s }))}
            />
          ) : null}
          {status ? (
            <button
              type="button"
              onClick={() => setStatus("")}
              className="rounded-sm border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
            >
              Clear status filter
            </button>
          ) : null}
        </FilterBar>
      ) : null}

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        {tab === "payments" ? (
          <DataTable columns={paymentColumns} rows={filteredPayments} pageSize={10} emptyTitle="No payments match these filters" emptyDescription="Adjust the filters to review payments." />
        ) : null}
        {tab === "expenses" ? (
          <DataTable columns={expenseColumns} rows={filteredExpenses} pageSize={10} emptyTitle="No expenses match these filters" emptyDescription="Record an expense to start tracking outgoings." />
        ) : null}
        {tab === "transactions" ? (
          <DataTable columns={transactionColumns} rows={transactionRows} pageSize={12} emptyTitle="No transactions" emptyDescription="Payments and expenses appear here as they are recorded." />
        ) : null}
        {tab === "byProperty" ? (
          <DataTable columns={propertyColumns} rows={propertyIncome} pageSize={12} emptyTitle="No property income" />
        ) : null}
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {REFERENCE_NOTE} Totals convert each record at the illustrative rate for its currency; original amounts and currencies are preserved on every transaction.
      </p>

      <RecordDialog open={Boolean(dialog)} kind={dialog?.kind} record={dialog?.record} onClose={() => setDialog(null)} />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => (!next ? setPendingDelete(null) : null)}
        title={pendingDelete?.kind === "payment" ? "Delete this payment?" : "Delete this expense?"}
        description="The record will be removed from the ledger. This cannot be undone."
        onConfirm={() => {
          remove(pendingDelete.kind, pendingDelete.record.id);
          toast.success(pendingDelete.kind === "payment" ? "Payment deleted" : "Expense deleted");
          setPendingDelete(null);
        }}
      />
    </div>
  );
}