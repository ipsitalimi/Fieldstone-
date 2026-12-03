import { CURRENCIES } from "@/lib/currency";
import { todayISO } from "@/lib/format";

export const PROPERTY_TYPES = ["Residential Apartment", "Luxury Villa", "Commercial Office", "Mixed-Use"];
export const PROPERTY_STATUSES = ["Active", "Under Renovation", "Off-Market"];
export const UNIT_TYPES = ["Studio", "1 BHK", "2 BHK", "3 BHK", "4 BHK", "Office Suite", "Retail Unit", "3 BHK Villa", "4 BHK Villa"];
export const UNIT_STATUSES = ["Occupied", "Vacant", "Notice", "Maintenance"];
export const LEASE_STATUSES = ["Active", "Expiring", "Pending Renewal", "Expired"];
export const PAYMENT_STATUSES = ["Paid", "Partial", "Overdue", "Pending"];
export const PAYMENT_METHODS = ["Bank Transfer", "UPI", "Cheque", "Card", "Cash"];
export const EXPENSE_CATEGORIES = [
  "Repairs & Maintenance",
  "Utilities",
  "Property Tax",
  "Insurance",
  "Management Fees",
  "Landscaping",
  "Security",
  "Marketing",
  "Professional Fees",
];
export const MAINTENANCE_CATEGORIES = ["Plumbing", "Electrical", "HVAC", "Structural", "Appliance", "Common Areas", "Security"];
export const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
export const MAINTENANCE_STATUSES = ["Open", "In Progress", "Pending", "Completed", "Cancelled"];
export const DOCUMENT_CATEGORIES = [
  "Lease Agreement",
  "Insurance",
  "Property Tax",
  "Compliance",
  "Floor Plan",
  "Inspection Report",
  "Vendor Contract",
];
export const DOCUMENT_STATUSES = ["Valid", "Expiring", "Expired"];
export const TEAM_ROLES = [
  "Portfolio Administrator",
  "Property Manager",
  "Finance Manager",
  "Leasing Associate",
  "Maintenance Coordinator",
  "Analyst",
];
export const ACCESS_LEVELS = ["Administrator", "Manager", "Editor", "Viewer"];

const currencyOptions = CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} — ${c.name}` }));
const toOptions = (list) => list.map((v) => ({ value: v, label: v }));

export function getFormConfig(kind, data) {
  const propertyOptions = data.properties.map((p) => ({ value: p.id, label: p.name }));
  const unitsFor = (propertyId) =>
    data.units
      .filter((u) => !propertyId || u.propertyId === propertyId)
      .map((u) => ({ value: u.id, label: `${u.unitNumber} · ${data.properties.find((p) => p.id === u.propertyId)?.name || ""}` }));
  const leaseOptions = data.leases.map((l) => {
    const tenant = data.tenants.find((t) => t.id === l.tenantId);
    const unit = data.units.find((u) => u.id === l.unitId);
    return { value: l.id, label: `${tenant?.name || "Tenant"} · ${unit?.unitNumber || ""}` };
  });

  const configs = {
    property: {
      noun: "Property",
      fields: [
        { name: "name", label: "Property name", type: "text", required: true, span: 2, placeholder: "e.g. Ashwood Residences" },
        { name: "type", label: "Property type", type: "select", options: toOptions(PROPERTY_TYPES), required: true },
        { name: "status", label: "Status", type: "select", options: toOptions(PROPERTY_STATUSES), required: true },
        { name: "address", label: "Street address", type: "text", required: true, span: 2, placeholder: "Street, locality" },
        { name: "city", label: "City", type: "text", required: true, placeholder: "e.g. Mumbai" },
        { name: "region", label: "Region", type: "text", placeholder: "e.g. India" },
        { name: "currency", label: "Local currency", type: "select", options: currencyOptions, required: true },
        { name: "acquired", label: "Acquired", type: "date" },
        { name: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Brief description of the asset" },
      ],
      defaults: {
        type: "Residential Apartment",
        status: "Active",
        currency: "INR",
        region: "India",
        acquired: todayISO(),
        notes: "",
      },
    },
    unit: {
      noun: "Unit",
      fields: [
        { name: "propertyId", label: "Property", type: "select", options: propertyOptions, required: true, span: 2 },
        { name: "unitNumber", label: "Unit number", type: "text", required: true, placeholder: "e.g. A-201" },
        { name: "type", label: "Unit type", type: "select", options: toOptions(UNIT_TYPES), required: true },
        { name: "status", label: "Occupancy status", type: "select", options: toOptions(UNIT_STATUSES), required: true },
        { name: "rent", label: "Monthly rent", type: "number", required: true, min: 0 },
        { name: "bedrooms", label: "Bedrooms", type: "number", min: 0 },
        { name: "bathrooms", label: "Bathrooms", type: "number", min: 0 },
        { name: "area", label: "Area (sq ft)", type: "number", min: 0 },
        { name: "availableDate", label: "Available from", type: "date" },
      ],
      defaults: { type: "2 BHK", status: "Vacant", rent: 0, bedrooms: 2, bathrooms: 2, area: 0 },
    },
    tenant: {
      noun: "Tenant",
      fields: [
        { name: "name", label: "Full name", type: "text", required: true, span: 2, placeholder: "Tenant name" },
        { name: "email", label: "Email", type: "text", required: true, placeholder: "name@example.com" },
        { name: "phone", label: "Phone", type: "text", placeholder: "+91 00000 00000" },
        { name: "propertyId", label: "Property", type: "select", options: propertyOptions, required: true },
        { name: "unitId", label: "Unit", type: "select", optionsOf: (values) => unitsFor(values.propertyId), required: true },
        { name: "status", label: "Status", type: "select", options: toOptions(["Active", "Past"]), required: true },
        { name: "moveInDate", label: "Move-in date", type: "date" },
        { name: "notes", label: "Notes", type: "textarea", span: 2 },
      ],
      defaults: { status: "Active", moveInDate: todayISO(), notes: "" },
    },
    lease: {
      noun: "Lease",
      fields: [
        { name: "tenantId", label: "Tenant", type: "select", options: data.tenants.map((t) => ({ value: t.id, label: t.name })), required: true },
        { name: "propertyId", label: "Property", type: "select", options: propertyOptions, required: true },
        { name: "unitId", label: "Unit", type: "select", optionsOf: (values) => unitsFor(values.propertyId), required: true },
        { name: "frequency", label: "Payment frequency", type: "select", options: toOptions(["Monthly", "Quarterly", "Annually"]), required: true },
        { name: "startDate", label: "Start date", type: "date", required: true },
        { name: "endDate", label: "End date", type: "date", required: true },
        { name: "rent", label: "Monthly rent", type: "number", required: true, min: 0 },
        { name: "deposit", label: "Security deposit", type: "number", min: 0 },
        { name: "status", label: "Status", type: "select", options: toOptions(LEASE_STATUSES), required: true },
        { name: "notes", label: "Notes", type: "textarea", span: 2 },
      ],
      defaults: { frequency: "Monthly", status: "Active", rent: 0, deposit: 0, startDate: todayISO(), notes: "" },
    },
    payment: {
      noun: "Payment",
      fields: [
        { name: "leaseId", label: "Lease", type: "select", options: leaseOptions, required: true, span: 2 },
        { name: "amount", label: "Amount due", type: "number", required: true, min: 0 },
        { name: "amountPaid", label: "Amount received", type: "number", required: true, min: 0 },
        { name: "dueDate", label: "Due date", type: "date", required: true },
        { name: "paidDate", label: "Received on", type: "date" },
        { name: "method", label: "Method", type: "select", options: toOptions(PAYMENT_METHODS), required: true },
        { name: "currency", label: "Currency", type: "select", options: currencyOptions, required: true },
        { name: "reference", label: "Reference", type: "text", placeholder: "RCPT-2026-0000" },
      ],
      defaults: { method: "Bank Transfer", currency: "INR", amount: 0, amountPaid: 0, dueDate: todayISO() },
    },
    expense: {
      noun: "Expense",
      fields: [
        { name: "propertyId", label: "Property", type: "select", options: propertyOptions, required: true },
        { name: "category", label: "Category", type: "select", options: toOptions(EXPENSE_CATEGORIES), required: true },
        { name: "amount", label: "Amount", type: "number", required: true, min: 0 },
        { name: "currency", label: "Currency", type: "select", options: currencyOptions, required: true },
        { name: "date", label: "Date", type: "date", required: true },
        { name: "vendor", label: "Vendor", type: "text", placeholder: "Vendor or supplier" },
        { name: "note", label: "Description", type: "textarea", span: 2 },
      ],
      defaults: { category: "Repairs & Maintenance", currency: "INR", amount: 0, date: todayISO(), note: "" },
    },
    maintenance: {
      noun: "Request",
      fields: [
        { name: "propertyId", label: "Property", type: "select", options: propertyOptions, required: true },
        { name: "unitId", label: "Unit", type: "select", optionsOf: (values) => unitsFor(values.propertyId) },
        { name: "title", label: "Summary", type: "text", required: true, span: 2, placeholder: "Short description of the issue" },
        { name: "category", label: "Category", type: "select", options: toOptions(MAINTENANCE_CATEGORIES), required: true },
        { name: "priority", label: "Priority", type: "select", options: toOptions(PRIORITIES), required: true },
        { name: "status", label: "Status", type: "select", options: toOptions(MAINTENANCE_STATUSES), required: true },
        { name: "vendor", label: "Assigned vendor", type: "text" },
        { name: "submittedDate", label: "Submitted", type: "date", required: true },
        { name: "dueDate", label: "Due", type: "date" },
        { name: "estimatedCost", label: "Estimated cost", type: "number", min: 0 },
        { name: "actualCost", label: "Actual cost", type: "number", min: 0 },
        { name: "description", label: "Details", type: "textarea", span: 2 },
      ],
      defaults: {
        category: "Plumbing",
        priority: "Medium",
        status: "Open",
        submittedDate: todayISO(),
        estimatedCost: 0,
        actualCost: 0,
        description: "",
      },
    },
    team: {
      noun: "Team member",
      fields: [
        { name: "name", label: "Full name", type: "text", required: true, span: 2 },
        { name: "role", label: "Role", type: "select", options: toOptions(TEAM_ROLES), required: true },
        { name: "accessLevel", label: "Access level", type: "select", options: toOptions(ACCESS_LEVELS), required: true },
        { name: "email", label: "Email", type: "text", required: true },
        { name: "phone", label: "Phone", type: "text" },
        { name: "notes", label: "Responsibilities", type: "textarea", span: 2 },
      ],
      defaults: { role: "Property Manager", accessLevel: "Editor", notes: "" },
    },
    document: {
      noun: "Document",
      fields: [
        { name: "name", label: "Document name", type: "text", required: true, span: 2 },
        { name: "category", label: "Category", type: "select", options: toOptions(DOCUMENT_CATEGORIES), required: true },
        { name: "propertyId", label: "Related property", type: "select", options: propertyOptions, required: true },
        { name: "uploadDate", label: "Upload date", type: "date", required: true },
        { name: "expiryDate", label: "Expiry date", type: "date" },
        { name: "status", label: "Status", type: "select", options: toOptions(DOCUMENT_STATUSES), required: true },
      ],
      defaults: { category: "Lease Agreement", status: "Valid", uploadDate: todayISO(), fileType: "PDF" },
    },
  };

  const config = configs[kind];
  if (!config) return null;
  return { ...config, kind };
}