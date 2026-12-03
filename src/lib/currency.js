export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee", locale: "en-IN" },
  { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US" },
  { code: "GBP", symbol: "£", name: "Pound Sterling", locale: "en-GB" },
  { code: "EUR", symbol: "€", name: "Euro", locale: "de-DE" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham", locale: "en-AE" },
];

/**
 * Illustrative reference rates, expressed as units of currency per 1 INR.
 * Demo values only — surfaced in the interface as such.
 */
export const RATES = { INR: 1, USD: 0.012, GBP: 0.0094, EUR: 0.011, AED: 0.044 };

export const REFERENCE_NOTE =
  "Conversions use illustrative reference rates for this prototype, not live market rates.";

export function convert(amount, from = "INR", to = "INR") {
  if (!amount) return 0;
  if (from === to) return amount;
  const a = RATES[from] ?? 1;
  const b = RATES[to] ?? 1;
  return (amount / a) * b;
}

export function currencyMeta(code) {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
}

export function formatMoney(amount, code = "INR", options = {}) {
  const meta = currencyMeta(code);
  const { compact = false, decimals = 0 } = options;
  const value = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: compact ? 0 : decimals,
      maximumFractionDigits: compact ? 1 : decimals,
      notation: compact ? "compact" : "standard",
    }).format(value);
  } catch {
    return `${code} ${Math.round(value).toLocaleString("en-US")}`;
  }
}

export function rateLabel(code) {
  const rate = RATES[code];
  if (!rate) return code;
  return `1 INR = ${rate} ${code}`;
}