const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const NOW = new Date();
const TODAY = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());

function shiftDays(days) {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + days);
  return iso(d);
}

function monthStart(monthsAgo, day = 1) {
  const base = new Date(TODAY.getFullYear(), TODAY.getMonth() - monthsAgo, 1);
  return iso(new Date(base.getFullYear(), base.getMonth(), Math.min(day, 28)));
}

function addMonths(dateStr, months) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return iso(new Date(y, m - 1 + months, d));
}

const PROPERTY_DEFS = [
  {
    name: "Ashwood Residences",
    type: "Residential Apartment",
    address: "14 Turner Road, Bandra West",
    city: "Mumbai",
    region: "India",
    lat: 19.0596,
    lng: 72.8295,
    currency: "INR",
    status: "Active",
    acquired: "2019-03-12",
    note: "Four freehold apartments in a 1970s building, refurbished in 2021.",
    units: [
      ["A-201", "3 BHK", 3, 3, 1450, 145000, 1],
      ["A-202", "3 BHK", 3, 3, 1480, 152000, 1],
      ["A-301", "2 BHK", 2, 2, 1020, 110000, 1],
      ["B-401", "4 BHK", 4, 4, 2180, 240000, 1],
    ],
  },
  {
    name: "Meridian Court",
    type: "Commercial Office",
    address: "Plot C-62, Bandra Kurla Complex",
    city: "Mumbai",
    region: "India",
    lat: 19.0662,
    lng: 72.8693,
    currency: "INR",
    status: "Active",
    acquired: "2017-09-21",
    notes: "Grade B office building, anchored by two financial services tenants.",
    units: [
      ["1-01", "Office Suite", 0, 2, 2400, 95000, 1],
      ["1-02", "Office Suite", 0, 2, 2900, 120000, 1],
      ["2-01", "Office Suite", 0, 3, 3100, 135000, 1],
      ["2-02", "Office Suite", 0, 2, 2100, 88000, 0],
      ["3-01", "Office Suite", 0, 4, 3800, 160000, 1],
    ],
  },
  {
    name: "Sylvan Row",
    type: "Luxury Villa",
    address: "Survey 41/2, Assagao",
    city: "Goa",
    region: "India",
    lat: 15.5994,
    lng: 73.783,
    currency: "INR",
    status: "Active",
    acquired: "2020-02-04",
    notes: "Three detached villas with a shared courtyard and staff quarters.",
    units: [
      ["Villa I", "4 BHK Villa", 4, 4, 3200, 210000, 1],
      ["Villa II", "4 BHK Villa", 4, 4, 3050, 185000, 1],
      ["Villa III", "3 BHK Villa", 3, 3, 2600, 165000, 0],
    ],
  },
  {
    name: "Stonebridge Mews",
    type: "Residential Apartment",
    city: "Pune",
    address: "Lane 6, Koregaon Park",
    lat: 18.5362,
    lng: 73.894,
    region: "India",
    currency: "INR",
    status: "Active",
    acquired: "2020-07-18",
    notes: "Low-rise block of four apartments around a shared garden.",
    units: [
      ["M-101", "2 BHK", 2, 2, 980, 62000, 1],
      ["M-102", "2 BHK", 2, 2, 940, 58000, 1],
      ["M-201", "3 BHK", 3, 2, 1240, 71000, 1],
      ["M-202", "2 BHK", 2, 2, 900, 54000, 0],
    ],
  },
  {
    name: "The Ledger House",
    type: "Commercial Office",
    address: "18 MG Road",
    city: "Bengaluru",
    region: "India",
    lat: 12.9756,
    lng: 77.605,
    currency: "INR",
    status: "Active",
    acquired: "2017-11-02",
    notes: "Six-floor commercial building with anchor tenants on long leases.",
    units: [
      ["L-201", "Office Suite", 0, 2, 2200, 180000, 1],
      ["L-202", "Office Suite", 0, 2, 2000, 165000, 1],
      ["L-301", "Office Suite", 0, 3, 2600, 210000, 1],
      ["L-302", "Office Suite", 0, 2, 1800, 145000, 1],
      ["L-401", "Office Suite", 0, 3, 2400, 190000, 1],
      ["L-402", "Office Suite", 0, 4, 3000, 230000, 0],
    ],
  },
  {
    name: "Cedar & Vine",
    type: "Mixed-Use",
    address: "12th Main, Indiranagar",
    city: "Bengaluru",
    region: "India",
    lat: 12.9719,
    lng: 77.6412,
    currency: "INR",
    status: "Active",
    acquired: "2021-06-24",
    notes: "Retail at grade, offices on the first floor, a residence above.",
    units: [
      ["G-01", "Retail Unit", 0, 1, 1100, 165000, 1],
      ["1-01", "Office Suite", 0, 2, 1650, 125000, 1],
      ["2-01", "2 BHK", 2, 2, 1050, 78000, 1],
    ],
  },
  {
    name: "Kestrel Heights",
    type: "Residential Apartment",
    address: "Road No. 36, Jubilee Hills",
    city: "Hyderabad",
    region: "India",
    lat: 17.4239,
    lng: 78.4117,
    currency: "INR",
    status: "Active",
    acquired: "2020-01-15",
    notes: "Four premium apartments with covered parking and a shared terrace.",
    units: [
      ["K-501", "3 BHK", 3, 3, 1520, 72000, 1],
      ["K-502", "3 BHK", 3, 3, 1490, 68000, 1],
      ["K-601", "4 BHK", 4, 4, 2050, 84000, 1],
      ["K-602", "3 BHK", 3, 3, 1450, 65000, 0],
    ],
  },
  {
    name: "Willowbank Terraces",
    type: "Residential Apartment",
    address: "3rd Cross Street, Alwarpet",
    city: "Chennai",
    region: "India",
    lat: 13.033,
    lng: 80.25,
    currency: "INR",
    status: "Active",
    acquired: "2018-08-09",
    notes: "Two terraced blocks with a shared courtyard; long-standing tenancies.",
    units: [
      ["W-11", "2 BHK", 2, 2, 920, 56000, 1],
      ["W-12", "2 BHK", 2, 2, 880, 52000, 1],
      ["W-21", "3 BHK", 3, 2, 1180, 61000, 1],
      ["W-22", "2 BHK", 2, 2, 860, 48000, 0],
    ],
  },
  {
    name: "The Courtyard",
    type: "Mixed-Use",
    address: "Hauz Khas Village",
    city: "New Delhi",
    region: "India",
    lat: 28.5494,
    lng: 77.2001,
    currency: "INR",
    status: "Active",
    acquired: "2022-02-11",
    notes: "Heritage frontage with a restaurant unit and two apartments above.",
    units: [
      ["C-01", "Retail Unit", 0, 1, 1250, 145000, 1],
      ["C-11", "2 BHK", 2, 2, 1080, 98000, 1],
      ["C-12", "3 BHK", 3, 2, 1340, 118000, 0],
    ],
  },
  {
    name: "Oakline Studios",
    type: "Residential Apartment",
    address: "Chakala, Andheri East",
    region: "India",
    city: "Mumbai",
    lat: 19.1136,
    lng: 72.8697,
    currency: "INR",
    status: "Under Renovation",
    acquired: "2023-04-05",
    notes: "Serviced studio block; common areas and two units under renovation.",
    units: [
      ["S-101", "Studio", 1, 1, 420, 42000, 1],
      ["S-102", "Studio", 1, 1, 440, 45000, 1],
      ["S-201", "Studio", 1, 1, 400, 39000, 1],
      ["S-202", "Studio", 1, 1, 460, 48000, 0],
    ],
  },
  {
    name: "Marina Crescent Residences",
    type: "Residential Apartment",
    address: "Marina Promenade, Dubai Marina",
    city: "Dubai",
    region: "United Arab Emirates",
    lat: 25.0805,
    lng: 55.1403,
    currency: "AED",
    status: "Active",
    acquired: "2022-09-30",
    notes: "Two waterfront apartments held in the international portfolio.",
    units: [
      ["MC-1802", "2 BHK", 2, 2, 1180, 11500, 1],
      ["MC-1904", "3 BHK", 3, 3, 1620, 12800, 0],
    ],
  },
  {
    name: "Palm & Stone Villas",
    type: "Luxury Villa",
    address: "Revdanda Road, Alibaug",
    city: "Alibaug",
    region: "India",
    lat: 18.6414,
    lng: 72.8722,
    currency: "INR",
    status: "Active",
    acquired: "2021-12-08",
    notes: "Three weekend villas with private pools, let on annual terms.",
    units: [
      ["Villa Palm", "3 BHK Villa", 3, 3, 2400, 95000, 1],
      ["Villa Stone", "3 BHK Villa", 3, 3, 2350, 88000, 1],
      ["Villa Reef", "4 BHK Villa", 4, 4, 2900, 102000, 0],
    ],
  },
];

const TENANT_NAMES = [
  "Aditi Rao",
  "Rohan Mehta",
  "Priya Nair",
  "Kabir Shah",
  "Ananya Iyer",
  "Vikram Desai",
  "Meera Joshi",
  "Arjun Bhatia",
  "Nisha Reddy",
  "Imran Sheikh",
  "Kavya Pillai",
  "Rahul Saxena",
  "Ishita Bose",
  "Manav Chopra",
  "Ritu Agarwal",
  "Aakash Jain",
  "Sneha Kamath",
  "Yash Thakur",
  "Pooja Bhandari",
  "Dev Malhotra",
  "Ayesha Khan",
  "Suresh Iyengar",
  "Neha Trivedi",
  "Karan Sethi",
  "Lakshmi Subramanian",
  "Anil Wadhwa",
  "Zoya Merchant",
  "Harsh Vardhan",
  "Tanvi Bhatt",
  "Rohan Kulkarni",
  "Meghna Roy",
  "Arvind Rao",
  "Fatima Al Mansoori",
  "Sameer Kulkarni",
  "Divya Menon",
  "Nikhil Rangan",
  "Priyanka Salvi",
  "Ravi Menon",
  "Chloe Bennett",
];

const PAST_START = 35;

function emailFor(name) {
  return `${name.toLowerCase().replace(/[^a-z ]/g, "").split(" ").filter(Boolean).join(".")}@example.com`;
}

function phoneFor(index) {
  if (index === 32) return "+971 50 447 2210";
  const block = 90000 + ((index * 137) % 9000);
  const line = 10000 + ((index * 7919) % 89999);
  return `+91 ${block} ${String(line).slice(0, 5)}`;
}

const EXPENSE_SEED = [
  [0, "Repairs & Maintenance", 48000, "INR", 1, "Kumar & Sons Contractors", "Bathroom re-grouting, A-301"],
  [0, "Utilities", 21600, "INR", 0, "Adani Electricity", "Common area electricity"],
  [1, "Management Fees", 92000, "INR", 0, "Northstar Operations", "Quarterly management fee"],
  [1, "Insurance", 148000, "INR", 3, "ICICI Lombard", "Property and liability renewal"],
  [2, "Landscaping", 38500, "INR", 2, "Greenline Gardens", "Courtyard and poolside upkeep"],
  [2, "Repairs & Maintenance", 76000, "INR", 5, "Goa Building Works", "Pool pump replacement, Villa II"],
  [3, "Property Tax", 64000, "INR", 2, "Pune Municipal Corporation", "Annual property tax"],
  [3, "Utilities", 18400, "INR", 1, "MSEDCL", "Common area electricity"],
  [4, "Security", 128000, "INR", 0, "Sentinel Facility Services", "Front desk and security staff"],
  [4, "Repairs & Maintenance", 210000, "INR", 4, "Bengaluru Interiors", "Lift servicing and lobby repaint"],
  [4, "Management Fees", 165000, "INR", 6, "Northstar Operations", "Quarterly management fee"],
  [5, "Marketing", 42000, "INR", 2, "Studio Nine", "Leasing campaign for G-01"],
  [5, "Utilities", 26800, "INR", 0, "BESCOM", "Common area electricity"],
  [6, "Repairs & Maintenance", 38500, "INR", 3, "Deccan Property Care", "Waterproofing, terrace"],
  [6, "Landscaping", 22000, "INR", 1, "Greenline Gardens", "Quarterly landscaping"],
  [7, "Property Tax", 51000, "INR", 7, "Greater Chennai Corporation", "Annual property tax"],
  [7, "Insurance", 96000, "INR", 8, "HDFC Ergo", "Property and contents insurance"],
  [8, "Repairs & Maintenance", 132000, "INR", 5, "Heritage Craft Studio", "Facade and woodwork restoration"],
  [8, "Utilities", 31500, "INR", 1, "BSES Rajdhani", "Common area electricity"],
  [9, "Repairs & Maintenance", 340000, "INR", 2, "Meridian Buildtech", "Studio renovation, S-202"],
  [9, "Marketing", 38000, "INR", 4, "Studio Nine", "Serviced studio listing campaign"],
  [10, "Management Fees", 18500, "AED", 1, "Crescent Property Care", "Building management fee"],
  [10, "Utilities", 7400, "AED", 0, "DEWA", "Common area utilities"],
  [11, "Landscaping", 46000, "INR", 2, "Greenline Gardens", "Villa gardens and pool care"],
  [11, "Insurance", 112000, "INR", 8, "ICICI Lombard", "Villa portfolio insurance"],
  [2, "Utilities", 34200, "INR", 9, "Goa Electricity Department", "Common area electricity"],
  [4, "Repairs & Maintenance", 12400, "USD", 10, "Facade Systems Asia", "Facade inspection and sealant works"],
  [1, "Professional Fees", 8600, "GBP", 11, "Harlow & Finch LLP", "Lease documentation review"],
  [8, "Repairs & Maintenance", 4200, "EUR", 7, "Atelier Bois", "Restaurant unit joinery repair"],
  [0, "Insurance", 132000, "INR", 10, "ICICI Lombard", "Property and building insurance"],
];

const MAINTENANCE_SEED = [
  [1, 3, "HVAC", "High", "In Progress", "Chilled water pump vibration", "Chilled water pump in the 2-02 riser is vibrating and tripping the pressure switch.", "ClimaTech Services", 42000, 38000, 6, 4],
  [0, 2, "Plumbing", "Urgent", "Open", "Water ingress in A-301 ceiling", "Seepage from the terrace above A-301 has stained the living room ceiling.", "Kumar & Sons Contractors", 28000, 0, 2, 3],
  [3, 1, "Electrical", "Medium", "Open", "Kitchen circuit tripping", "The kitchen circuit trips when the oven and dishwasher run together.", "Deccan Property Care", 9500, 0, 4, 7],
  [4, 0, "Common Areas", "Medium", "Pending", "Lobby repaint sign-off", "Lobby repaint completed; awaiting final sign-off from the tenant committee.", "Bengaluru Interiors", 210000, 198000, 18, 10],
  [9, 3, "Structural", "High", "In Progress", "Studio renovation — phase two", "Second-floor studio renovation: flooring, kitchenette and bathroom.", "Meridian Buildtech", 340000, 212000, 32, 14],
  [6, 2, "HVAC", "Low", "Completed", "Split unit servicing", "Annual servicing of three split units in the apartment.", "ClimaTech Services", 7800, 7400, 40, -12],
  [2, 0, "Appliance", "Medium", "Completed", "Pool pump replacement", "Pool pump failed; replaced with a variable-speed unit.", "Goa Building Works", 76000, 76000, 52, -30],
  [7, 1, "Plumbing", "High", "Open", "Low water pressure in W-12", "Pressure drops below acceptable levels during morning hours.", "Chennai Plumbing Co.", 14500, 0, 5, 6],
  [5, 1, "Security", "Low", "Open", "CCTV camera offline", "Camera covering the rear service entrance is offline.", "Sentinel Facility Services", 6200, 0, 9, 12],
  [11, 2, "Common Areas", "Medium", "Pending", "Pool deck lighting", "Two deck lights at Villa Reef are not working.", "Greenline Gardens", 11800, 0, 12, 9],
  [10, 0, "HVAC", "Medium", "In Progress", "AC servicing, MC-1802", "Quarterly AC servicing and filter replacement.", "Crescent Property Care", 1800, 1500, 8, 5],
  [0, 1, "Appliance", "Low", "Cancelled", "Geyser replacement request", "Tenant requested a larger geyser; withdrawn after discussion.", "Kumar & Sons Contractors", 24000, 0, 22, -5],
  [4, 4, "Electrical", "High", "Open", "Emergency lighting failure", "Two emergency lights on the fourth floor fail the monthly test.", "Bengaluru Interiors", 16000, 0, 3, 8],
  [8, 1, "Common Areas", "Medium", "Completed", "Courtyard waterproofing", "Terrace waterproofing above the restaurant unit completed.", "Deccan Property Care", 38500, 38500, 45, -20],
];

const DOCUMENT_SEED = [
  ["Ashwood Residences — Lease Agreement (A-201)", "Lease Agreement", 0, 8, 300, "Valid"],
  ["Meridian Court — Building Insurance 2026", "Insurance", 1, 40, 320, "Valid"],
  ["Sylvan Row — Property Tax Receipt", "Property Tax", 2, 95, 180, "Valid"],
  ["Ledger House — Fire Safety Compliance", "Compliance", 4, 12, 24, "Expiring"],
  ["Cedar & Vine — Floor Plan (Ground)", "Floor Plan", 5, 210, null, "Valid"],
  ["Kestrel Heights — Structural Inspection", "Inspection Report", 6, 60, 12, "Expiring"],
  ["Willowbank Terraces — Vendor Contract", "Vendor Contract", 7, 140, 200, "Valid"],
  ["The Courtyard — Heritage Compliance", "Compliance", 8, 210, -10, "Expired"],
  ["Oakline Studios — Renovation Scope", "Inspection Report", 9, 34, 400, "Valid"],
  ["Marina Crescent — Tenancy Contract", "Lease Agreement", 10, 60, 240, "Valid"],
  ["Palm & Stone — Villa Insurance", "Insurance", 11, 120, 60, "Valid"],
  ["Ashwood Residences — Lift Inspection", "Inspection Report", 0, 70, 18, "Expiring"],
  ["Northstar — Portfolio Valuation 2026", "Inspection Report", 0, 20, 365, "Valid"],
  ["Ledger House — Lease Agreement (L-301)", "Lease Agreement", 4, 15, 500, "Valid"],
];

const TEAM_SEED = [
  ["Alex Morgan", "Portfolio Administrator", "alex.morgan@northstarrealty.com", "+91 98200 11223", "Administrator", "Full access to portfolio, finance and workspace settings."],
  ["Priyanka Rao", "Property Manager", "priyanka.rao@northstarrealty.com", "+91 98670 44512", "Manager", "Properties, units, tenants, leases and maintenance."],
  ["Daniel Fernandes", "Finance Manager", "daniel.fernandes@northstarrealty.com", "+91 98210 77834", "Manager", "Payments, expenses and financial reporting."],
  ["Sana Qureshi", "Leasing Associate", "sana.qureshi@northstarrealty.com", "+91 99200 33418", "Editor", "Tenants, leases and leasing pipeline."],
  ["Ravi Shankar", "Maintenance Coordinator", "ravi.shankar@northstarrealty.com", "+91 98980 66120", "Editor", "Maintenance requests and vendor coordination."],
  ["Eleanor Whitfield", "Analyst", "eleanor.whitfield@northstarrealty.com", "+44 7700 900412", "Viewer", "Read-only access to reporting and analytics."],
];

const SCHEDULE_SEED = [
  ["Inspection", "Annual inspection — Ashwood Residences", 0, 4],
  ["Valuation", "Portfolio valuation review", 1, 11],
  ["Inspection", "Move-out inspection — L-402", 4, 16],
  ["Meeting", "Quarterly owner review", 0, 21],
  ["Inspection", "Fire safety audit — Ledger House", 4, 27],
  ["Meeting", "Vendor review — ClimaTech", 1, 34],
];

export function buildSeed() {
  const properties = [];
  const units = [];
  const tenants = [];
  const leases = [];
  const payments = [];
  const expenses = [];
  const maintenance = [];
  const documents = [];
  const schedule = [];
  const team = [];
  const created = iso(TODAY);

  PROPERTY_DEFS.forEach((def, pi) => {
    const pid = `prop-${pi + 1}`;
    properties.push({
      id: pid,
      name: def.name,
      type: def.type,
      address: def.address,
      city: def.city,
      region: def.region,
      lat: def.lat,
      lng: def.lng,
      currency: def.currency,
      status: def.status,
      acquired: def.acquired,
      notes: def.notes,
      created_date: created,
    });

    def.units.forEach((u, ui) => {
      const status = u[6] ? "Occupied" : def.status === "Under Renovation" && ui === 3 ? "Maintenance" : "Vacant";
      units.push({
        id: `unit-${pi + 1}-${ui + 1}`,
        propertyId: pid,
        unitNumber: u[0],
        type: u[1],
        bedrooms: u[2],
        bathrooms: u[3],
        area: u[4],
        rent: u[5],
        currency: def.currency,
        status,
        availableDate: status === "Vacant" ? shiftDays(12 + ui * 9) : null,
        tenantId: null,
        leaseId: null,
        created_date: created,
      });
    });
  });

  const occupied = units.filter((u) => u.status === "Occupied");

  occupied.forEach((unit, i) => {
    const name = TENANT_NAMES[i] || `Tenant ${i + 1}`;
    const tid = `tenant-${i + 1}`;
    const startMonths = 6 + ((i * 5) % 26);
    const start = monthStart(startMonths, 1 + (i % 20));
    const expiring = [3, 11, 19, 26, 32].includes(i);
    const end = expiring ? shiftDays(11 + i) : addMonths(start, startMonths > 18 ? 36 : 24);
    const lid = `lease-${i + 1}`;
    const rent = unit.rent;

    tenants.push({
      id: tid,
      name,
      email: emailFor(name),
      phone: phoneFor(i),
      propertyId: unit.propertyId,
      unitId: unit.id,
      leaseId: lid,
      status: "Active",
      moveInDate: start,
      notes: "",
      created_date: start,
    });

    leases.push({
      id: lid,
      tenantId: tid,
      propertyId: unit.propertyId,
      unitId: unit.id,
      startDate: start,
      endDate: end,
      rent,
      currency: unit.currency,
      deposit: rent * 2,
      frequency: "Monthly",
      status: expiring ? "Expiring" : "Active",
      notes: "",
      created_date: start,
    });

    unit.tenantId = tid;
    unit.leaseId = lid;

    for (let m = 0; m < 12; m += 1) {
      const dueDate = monthStart(m, 1);
      if (dueDate < start) break;
      let amountPaid = rent;
      let status = "Paid";
      let paidDate = shiftDays(-m * 30 + (2 + (i % 4)));
      if (dueDate > iso(TODAY)) paidDate = null;
      if (m === 0 && i % 9 === 4) {
        amountPaid = 0;
        status = "Overdue";
        paidDate = null;
      } else if (m === 0 && i % 7 === 2) {
        amountPaid = Math.round(rent * 0.5);
        status = "Partial";
        paidDate = shiftDays(-3);
      } else if (m === 1 && i % 13 === 6) {
        amountPaid = 0;
        status = "Overdue";
        paidDate = null;
      }
      payments.push({
        id: `pay-${i + 1}-${m}`,
        leaseId: lid,
        tenantId: tid,
        propertyId: unit.propertyId,
        unitId: unit.id,
        amount: rent,
        amountPaid,
        currency: unit.currency,
        dueDate,
        paidDate,
        status,
        method: ["Bank Transfer", "UPI", "Cheque", "Card"][(i + m) % 4],
        reference: `RCPT-${dueDate.slice(0, 4)}-${String(1000 + i * 12 + m).slice(-4)}`,
        period: dueDate.slice(0, 7),
        created_date: dueDate,
      });
    }
  });

  [35, 36, 37, 38].forEach((ti, k) => {
    const name = TENANT_NAMES[ti];
    const unit = units[(ti * 7) % units.length];
    const end = shiftDays(-70 - k * 45);
    const start = addMonths(end, -24);
    tenants.push({
      id: `tenant-${ti + 1}`,
      name,
      email: emailFor(name),
      phone: phoneFor(ti),
      propertyId: unit.propertyId,
      unitId: unit.id,
      leaseId: `lease-past-${k + 1}`,
      status: "Past",
      moveInDate: start,
      notes: "Tenancy ended; deposit settled in full.",
      created_date: start,
    });
    leases.push({
      id: `lease-past-${k + 1}`,
      tenantId: `tenant-${ti + 1}`,
      propertyId: unit.propertyId,
      unitId: unit.id,
      startDate: start,
      endDate: end,
      rent: unit.rent,
      currency: unit.currency,
      deposit: unit.rent * 2,
      frequency: "Monthly",
      status: "Expired",
      notes: "Closed tenancy.",
      created_date: start,
    });
  });

  EXPENSE_SEED.forEach((e, i) => {
    const prop = properties[e[0]];
    expenses.push({
      id: `exp-${i + 1}`,
      propertyId: prop.id,
      category: e[1],
      amount: e[2],
      currency: e[3],
      date: monthStart(e[4], 3 + (i % 22)),
      vendor: e[5],
      note: e[6],
      created_date: monthStart(e[4], 3 + (i % 22)),
    });
  });

  MAINTENANCE_SEED.forEach((m, i) => {
    const prop = properties[m[0]];
    const unitList = units.filter((u) => u.propertyId === prop.id);
    const target = unitList[m[1] % unitList.length];
    maintenance.push({
      id: `mnt-${i + 1}`,
      propertyId: prop.id,
      unitId: target ? target.id : null,
      category: m[2],
      priority: m[3],
      status: m[4],
      title: m[5],
      description: m[6],
      vendor: m[7],
      estimatedCost: m[8],
      actualCost: m[9],
      currency: prop.currency,
      submittedDate: shiftDays(-m[10]),
      dueDate: shiftDays(m[11]),
      created_date: shiftDays(-m[10]),
    });
  });

  DOCUMENT_SEED.forEach((d, i) => {
    const prop = properties[d[2]];
    documents.push({
      id: `doc-${i + 1}`,
      name: d[0],
      category: d[1],
      propertyId: prop.id,
      uploadDate: shiftDays(-d[3]),
      expiryDate: shiftDays(d[4]),
      status: d[5],
      size: `${(0.4 + ((i * 37) % 90) / 100).toFixed(1)} MB`,
      fileType: "PDF",
      created_date: shiftDays(-d[3]),
    });
  });

  SCHEDULE_SEED.forEach((s, i) => {
    schedule.push({
      id: `sch-${i + 1}`,
      type: s[0],
      title: s[1],
      propertyId: properties[s[2]].id,
      date: shiftDays(s[3]),
      created_date: created,
    });
  });

  TEAM_SEED.forEach((t, i) => {
    team.push({
      id: `team-${i + 1}`,
      name: t[0],
      role: t[1],
      email: t[2],
      phone: t[3],
      accessLevel: t[4],
      notes: t[5],
      created_date: created,
    });
  });

  return {
    properties,
    units,
    tenants,
    leases,
    payments,
    expenses,
    maintenance,
    documents,
    schedule,
    team,
    settings: {
      workspace: "Northstar Realty",
      currency: "INR",
      period: 6,
      dateFormat: "DD MMM YYYY",
      density: "Comfortable",
      notifications: {
        overdueRent: true,
        leaseExpiry: true,
        maintenance: true,
        weeklyDigest: false,
      },
      profile: {
        name: "Alex Morgan",
        email: "alex.morgan@northstarrealty.com",
        role: "Portfolio Administrator",
        phone: "+91 98200 11223",
      },
      seededAt: created,
    },
  };
}