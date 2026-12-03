import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { buildSeed } from "@/lib/seed";
import { daysFromToday, todayISO } from "@/lib/format";

const STORAGE_KEY = "fieldstone.workspace.v1";

const COLLECTIONS = {
  property: "properties",
  unit: "units",
  tenant: "tenants",
  lease: "leases",
  payment: "payments",
  expense: "expenses",
  maintenance: "maintenance",
  team: "team",
  document: "documents",
  schedule: "schedule",
};

const DataContext = createContext(null);

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

function normalize(kind, values, state) {
  const v = { ...values };

  if (["unit", "lease", "expense", "maintenance"].includes(kind)) {
    const property = state.properties.find((p) => p.id === v.propertyId);
    if (!v.currency) v.currency = property?.currency || "INR";
  }

  if (kind === "payment") {
    const lease = state.leases.find((l) => l.id === v.leaseId);
    if (lease) {
      v.tenantId = lease.tenantId;
      v.propertyId = lease.propertyId;
      v.unitId = lease.unitId;
      if (!v.currency) v.currency = lease.currency;
    }
    const due = Number(v.amount || 0);
    const paid = Number(v.amountPaid || 0);
    v.amount = due;
    v.amountPaid = paid;
    v.status = due > 0 && paid >= due ? "Paid" : paid > 0 ? "Partial" : (v.dueDate || todayISO()) < todayISO() ? "Overdue" : "Pending";
    if (v.status === "Paid" && !v.paidDate) v.paidDate = todayISO();
    v.period = (v.dueDate || todayISO()).slice(0, 7);
    if (!v.reference) v.reference = `RCPT-${todayISO().slice(0, 4)}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  }

  if (kind === "lease") {
    v.rent = Number(v.rent || 0);
    v.deposit = Number(v.deposit || 0);
    if (v.status !== "Pending Renewal") {
      const remaining = daysFromToday(v.endDate);
      v.status = remaining < 0 ? "Expired" : remaining <= 60 ? "Expiring" : "Active";
    }
  }

  if (kind === "unit") {
    v.rent = Number(v.rent || 0);
    v.area = Number(v.area || 0);
    v.bedrooms = Number(v.bedrooms || 0);
    v.bathrooms = Number(v.bathrooms || 0);
  }

  return v;
}

export function DataProvider({ children }) {
  const [state, setState] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let next = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) next = JSON.parse(raw);
    } catch {
      next = null;
    }
    if (!next || !Array.isArray(next.properties)) next = buildSeed();
    const timer = window.setTimeout(() => setState(next), 320);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!state) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full — prototype keeps running in memory */
    }
  }, [state]);

  const create = useCallback((kind, values) => {
    const key = COLLECTIONS[kind];
    const record = { id: uid(kind), created_date: todayISO(), ...values };
    setState((prev) => {
      if (!prev) return prev;
      const normalized = normalize(kind, record, prev);
      const next = { ...prev, [key]: [normalized, ...prev[key]] };
      if (kind === "tenant" && normalized.unitId) {
        next.units = prev.units.map((u) =>
          u.id === normalized.unitId
            ? { ...u, tenantId: normalized.id, status: normalized.status === "Past" ? u.status : "Occupied", availableDate: null }
            : u
        );
      }
      if (kind === "unit" && normalized.tenantId) {
        next.units = next.units.map((u) => (u.id === normalized.id ? { ...u, status: "Occupied" } : u));
      }
      return next;
    });
    return record;
  }, []);

  const update = useCallback((kind, id, values) => {
    const key = COLLECTIONS[kind];
    setState((prev) => {
      if (!prev) return prev;
      const normalized = normalize(kind, { ...values, id }, prev);
      return {
        ...prev,
        [key]: prev[key].map((record) => (record.id === id ? { ...record, ...normalized } : record)),
      };
    });
  }, []);

  const remove = useCallback((kind, id) => {
    setState((prev) => {
      if (!prev) return prev;
      const key = COLLECTIONS[kind];
      const next = { ...prev, [key]: prev[key].filter((record) => record.id !== id) };

      if (kind === "property") {
        next.units = prev.units.filter((u) => u.propertyId !== id);
        next.leases = prev.leases.filter((l) => l.propertyId !== id);
        next.payments = prev.payments.filter((p) => p.propertyId !== id);
        next.expenses = prev.expenses.filter((e) => e.propertyId !== id);
        next.maintenance = prev.maintenance.filter((m) => m.propertyId !== id);
        next.documents = prev.documents.filter((d) => d.propertyId !== id);
        next.schedule = prev.schedule.filter((s) => s.propertyId !== id);
        next.tenants = prev.tenants.map((t) =>
          t.propertyId === id ? { ...t, status: "Past", unitId: null, leaseId: null } : t
        );
      }

      if (kind === "unit") {
        next.leases = prev.leases.filter((l) => l.unitId !== id);
        next.payments = prev.payments.filter((p) => p.unitId !== id);
        next.tenants = prev.tenants.map((t) => (t.unitId === id ? { ...t, unitId: null, leaseId: null } : t));
      }

      if (kind === "tenant") {
        next.leases = prev.leases.filter((l) => l.tenantId !== id);
        next.payments = prev.payments.filter((p) => p.tenantId !== id);
        next.units = prev.units.map((u) => (u.tenantId === id ? { ...u, tenantId: null, leaseId: null, status: "Vacant" } : u));
      }

      if (kind === "lease") {
        next.payments = prev.payments.filter((p) => p.leaseId !== id);
        next.units = prev.units.map((u) => (u.leaseId === id ? { ...u, leaseId: null } : u));
      }

      return next;
    });
  }, []);

  const updateSettings = useCallback((patch) => {
    setState((prev) => (prev ? { ...prev, settings: { ...prev.settings, ...patch } } : prev));
  }, []);

  const resetData = useCallback(() => {
    setState(buildSeed());
  }, []);

  const value = useMemo(
    () => ({
      ready: Boolean(state),
      data: state,
      settings: state?.settings,
      currency: state?.settings?.currency || "INR",
      period: state?.settings?.period || 6,
      saving,
      create,
      update,
      remove,
      updateSettings,
      resetData,
    }),
    [state, saving, create, update, remove, updateSettings, resetData]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}

export function useCollection(kind) {
  const { data } = useData();
  const key = COLLECTIONS[kind];
  return data?.[key] || [];
}