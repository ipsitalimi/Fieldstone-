import { convert } from "@/lib/currency";
import { monthKeyOf } from "@/lib/format";

export function propertyById(data, id) {
  return data.properties.find((p) => p.id === id) || null;
}

export function unitLabel(data, unitId) {
  const unit = data.units.find((u) => u.id === unitId);
  if (!unit) return "—";
  const prop = propertyById(data, unit.propertyId);
  return prop ? `${prop.name} · ${unit.unitNumber}` : unit.unitNumber;
}

export function tenantName(data, id) {
  return data.tenants.find((t) => t.id === id)?.name || "—";
}

export function occupiedUnits(units) {
  return units.filter((u) => u.status === "Occupied");
}

export function occupancyOf(units) {
  const total = units.length;
  const occupied = occupiedUnits(units).length;
  return {
    total,
    occupied,
    vacant: units.filter((u) => u.status === "Vacant").length,
    notice: units.filter((u) => u.status === "Notice").length,
    maintenance: units.filter((u) => u.status === "Maintenance").length,
    rate: total ? occupied / total : 0,
  };
}

export function monthlyRentOf(units, reporting) {
  return occupiedUnits(units).reduce((sum, u) => sum + convert(u.rent || 0, u.currency || "INR", reporting), 0);
}

export function outstandingOf(payments, reporting) {
  return payments.reduce((sum, p) => {
    const balance = Math.max(0, (p.amount || 0) - (p.amountPaid || 0));
    return sum + convert(balance, p.currency, reporting);
  }, 0);
}

export function isOverdue(p) {
  return p.status === "Overdue" || (p.status === "Partial" && p.dueDate < new Date().toISOString().slice(0, 10));
}

export function currentMonthPayments(payments) {
  const key = monthKeyOf(new Date());
  return payments.filter((p) => p.period === key || monthKeyOf(p.dueDate) === key);
}

export function collectionStats(payments, reporting) {
  const current = payments.filter((p) => p.dueDate?.slice(0, 7) === monthKeyOf(new Date()));
  const billed = current.reduce((s, p) => s + convert(p.amount || 0, p.currency, reporting), 0);
  const collected = current.reduce((s, p) => s + convert(p.amountPaid || 0, p.currency, reporting), 0);
  return { billed, collected, rate: billed ? collected / billed : 0 };
}

export function portfolioMetrics(data, reporting) {
  const occ = occupancyOf(data.units);
  const currentMonth = monthKeyOf(new Date());
  const billed = data.payments.filter((p) => p.period === currentMonth || p.dueDate?.slice(0, 7) === currentMonth);
  const billedTotal = billed.reduce((s, p) => s + convert(p.amount || 0, p.currency, reporting), 0);
  const collectedTotal = billed.reduce((s, p) => s + convert(p.amountPaid || 0, p.currency, reporting), 0);

  return {
    properties: data.properties.length,
    units: occ.total,
    occupancy: occ,
    monthlyIncome: monthlyRentOf(data.units, reporting),
    collectionRate: billedTotal ? collectedTotal / billedTotal : 0,
    billed: billedTotal,
    collected: collectedTotal,
    outstanding: outstandingOf(data.payments, reporting),
  };
}

export function collectionRate(payments, months, reporting) {
  const keys = lastMonthKeys(months);
  const rows = keys.map((key) => {
    const forMonth = payments.filter((p) => (p.period || p.dueDate?.slice(0, 7)) === key);
    const billed = forMonth.reduce((s, p) => s + convert(p.amount || 0, p.currency, reporting), 0);
    const collected = forMonth.reduce((s, p) => s + convert(p.amountPaid || 0, p.currency, reporting), 0);
    return { key, billed, collected, rate: billed ? collected / billed : 0 };
  });
  return rows;
}

export function lastMonthKeys(months) {
  const now = new Date();
  const keys = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return keys;
}

export function monthLabel(key, withYear = false) {
  const [y, m] = key.split("-").map(Number);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return withYear ? `${names[m - 1]} ${String(y).slice(2)}` : names[m - 1];
}

export function performanceSeries(payments, expenses, months, reporting) {
  return lastMonthKeys(months).map((key) => {
    const income = payments
      .filter((p) => (p.period || monthKeyOf(p.dueDate)) === key)
      .reduce((s, p) => s + convert(p.amountPaid || 0, p.currency, reporting), 0);
    const spend = expenses
      .filter((e) => monthKeyOf(e.date) === key)
      .reduce((s, e) => s + convert(e.amount || 0, e.currency, reporting), 0);
    return {
      key,
      month: monthLabel(key, months > 6),
      full: monthLabel(key, true),
      income: Math.round(income),
      expenses: Math.round(spend),
      noi: Math.round(income - spend),
    };
  });
}

export function propertyRows(data, reporting) {
  return data.properties.map((p) => {
    const units = data.units.filter((u) => u.propertyId === p.id);
    const pays = data.payments.filter((x) => x.propertyId === p.id);
    const occ = occupancyOf(units);
    return {
      ...p,
      units: occ.total,
      occupied: occ.occupied,
      occupancy: occ.rate,
      monthlyIncome: monthlyRentOf(units, reporting),
      outstanding: outstandingOf(pays, reporting),
    };
  });
}

export function needsAttention(data) {
  const today = new Date();
  const overdue = data.payments.filter((p) => p.status === "Overdue" || (p.status === "Partial" && p.dueDate < isoToday()));
  const expiring = data.leases.filter((l) => {
    if (l.status === "Expired" || l.status === "Expiring") return l.status === "Expiring";
    const end = new Date(l.endDate);
    const diff = (end - today) / 86400000;
    return diff >= 0 && diff <= 60;
  });
  const urgent = data.maintenance.filter(
    (m) => ["High", "Urgent"].includes(m.priority) && ["Open", "In Progress", "Pending"].includes(m.status)
  );
  const vacant = data.units.filter((u) => u.status === "Vacant");
  const openTasks = data.maintenance.filter((m) => ["Open", "In Progress"].includes(m.status));
  return [
    {
      key: "overdue",
      label: "Overdue rent",
      count: overdue.length,
      detail: "payments past their due date",
      href: "/financials",
      search: { focus: "overdue" },
    },
    {
      key: "leases",
      label: "Leases expiring",
      count: expiring.length,
      detail: "within the next 60 days",
      href: "/leases",
      search: { focus: "expiring" },
    },
    {
      key: "maintenance",
      label: "High-priority maintenance",
      count: urgent.length,
      detail: "requests needing action",
      href: "/maintenance",
      search: { focus: "high" },
    },
    {
      key: "vacant",
      label: "Vacant units",
      count: vacant.length,
      detail: "ready to let",
      href: "/units",
      search: { focus: "vacant" },
    },
    {
      key: "tasks",
      label: "Open tasks",
      count: openTasks.length,
      detail: "maintenance items in the queue",
      href: "/maintenance",
      search: {},
    },
  ];
}

export function isoToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function upcomingEvents(data, days = 60) {
  const events = [];
  const today = new Date();
  const horizon = new Date(today.getTime() + days * 86400000);

  data.leases
    .filter((l) => l.status !== "Expired")
    .forEach((l) => {
      const end = new Date(l.endDate);
      if (end >= today && end <= horizon) {
        events.push({
          id: `lease-${l.id}`,
          type: "Lease expiry",
          date: l.endDate,
          title: `${tenantName(data, l.tenantId)} · ${unitLabel(data, l.unitId)}`,
          propertyId: l.propertyId,
        });
      }
    });

  data.maintenance
    .filter((m) => !["Completed", "Cancelled"].includes(m.status))
    .forEach((m) => {
      const due = new Date(m.dueDate);
      if (due >= today && due <= horizon) {
        events.push({
          id: `mnt-${m.id}`,
          type: "Maintenance",
          date: m.dueDate,
          title: m.title,
          propertyId: m.propertyId,
        });
      }
    });

  data.schedule.forEach((s) => {
    const d = new Date(s.date);
    if (d >= today && d <= horizon) {
      events.push({
        id: `sch-${s.id}`,
        type: s.type,
        date: s.date,
        title: s.title,
        propertyId: s.propertyId,
      });
    }
  });

  const firstOfNext = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  events.push({
    id: "rent-next",
    type: "Rent due",
    date: firstOfNext.toISOString().slice(0, 10),
    title: `${data.leases.filter((l) => l.status !== "Expired").length} leases billed on the 1st`,
    propertyId: null,
  });

  return events.sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 7);
}

export function recentActivity(data, reporting) {
  const items = [];

  data.payments
    .filter((p) => p.paidDate && p.amountPaid > 0)
    .sort((a, b) => (a.paidDate < b.paidDate ? 1 : -1))
    .slice(0, 6)
    .forEach((p) => {
      items.push({
        id: `act-pay-${p.id}`,
        date: p.paidDate,
        kind: "Payment",
        title: `Rent received from ${tenantName(data, p.tenantId)}`,
        detail: `${unitLabel(data, p.unitId)} · ${p.method}`,
        amount: convert(p.amountPaid, p.currency, reporting),
        currency: reporting,
      });
    });

  data.tenants
    .filter((t) => t.status === "Active")
    .sort((a, b) => (a.moveInDate < b.moveInDate ? 1 : -1))
    .slice(0, 3)
    .forEach((t) => {
      items.push({
        id: `act-tenant-${t.id}`,
        date: t.moveInDate,
        kind: "Tenancy",
        title: `${t.name} commenced a tenancy`,
        detail: unitLabel(data, t.unitId),
      });
    });

  data.maintenance
    .slice()
    .sort((a, b) => (a.submittedDate < b.submittedDate ? 1 : -1))
    .slice(0, 3)
    .forEach((m) => {
      items.push({
        id: `act-mnt-${m.id}`,
        date: m.submittedDate,
        kind: "Maintenance",
        title: m.title,
        detail: `${propertyById(data, m.propertyId)?.name || "—"} · ${m.status}`,
      });
    });

  data.properties
    .slice()
    .sort((a, b) => (a.acquired < b.acquired ? 1 : -1))
    .slice(0, 2)
    .forEach((p) => {
      items.push({
        id: `act-prop-${p.id}`,
        date: p.acquired,
        kind: "Portfolio",
        title: `${p.name} added to the portfolio`,
        detail: `${p.city} · ${p.type}`,
      });
    });

  return items.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
}

export function occupancySeries(leases, months) {
  const keys = lastMonthKeys(months);
  return keys.map((key) => {
    const [y, m] = key.split("-").map(Number);
    const monthEnd = new Date(y, m, 0);
    const active = leases.filter((l) => {
      const start = new Date(l.startDate);
      const end = new Date(l.endDate);
      return start <= monthEnd && end >= new Date(y, m - 1, 1);
    });
    return { key, month: monthLabel(key, months > 6), leases: active.length };
  });
}

export function incomeByProperty(data, reporting, months = 12) {
  const keys = lastMonthKeys(months);
  return data.properties
    .map((p) => {
      const income = data.payments
        .filter((x) => x.propertyId === p.id && keys.includes((x.period || monthKeyOf(x.dueDate))))
        .reduce((s, x) => s + convert(x.amountPaid || 0, x.currency, reporting), 0);
      const spend = data.expenses
        .filter((x) => x.propertyId === p.id && keys.includes(monthKeyOf(x.date)))
        .reduce((s, x) => s + convert(x.amount || 0, x.currency, reporting), 0);
      return { id: p.id, name: p.name, city: p.city, income: Math.round(income), expenses: Math.round(spend), noi: Math.round(income - spend) };
    })
    .sort((a, b) => b.income - a.income);
}