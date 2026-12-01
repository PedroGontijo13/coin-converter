const LOCALE = "pt-BR";

const names = new Intl.DisplayNames(LOCALE, { type: "currency" });

export function currencyName(code: string) {
  try {
    const name = names.of(code);
    if (!name || name === code) return code;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return code;
  }
}

/** 2 decimals for everyday values; more precision for values below 1. */
export function formatAmount(value: number) {
  if (!Number.isFinite(value)) return "";
  if (value !== 0 && Math.abs(value) < 1) {
    return new Intl.NumberFormat(LOCALE, { maximumSignificantDigits: 4 }).format(value);
  }
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** A unit rate, always with enough digits to compare day to day. */
export function formatRate(value: number) {
  if (!Number.isFinite(value)) return "";
  if (Math.abs(value) >= 1) {
    return new Intl.NumberFormat(LOCALE, {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    }).format(value);
  }
  return new Intl.NumberFormat(LOCALE, { maximumSignificantDigits: 4 }).format(value);
}

/**
 * Reads a number typed the Brazilian way ("1.234,56") and also accepts a dot
 * as the decimal mark ("1234.56"), which is what many numeric keypads type.
 */
export function parseAmount(text: string) {
  let clean = text.replace(/[^\d.,]/g, "");
  if (clean === "") return 0;
  if (clean.includes(",")) {
    clean = clean.replace(/\./g, "").replace(",", ".");
  } else {
    // "1.500" is one thousand five hundred; "0.125" can only be a decimal.
    const dots = clean.split(".").length - 1;
    const thousands = /^[1-9]\d{0,2}(\.\d{3})+$/.test(clean);
    if (dots > 1 || thousands) clean = clean.replace(/\./g, "");
  }
  const value = Number(clean);
  return Number.isFinite(value) ? value : 0;
}

export function formatDay(date: string | number, long = false) {
  const value = typeof date === "string" ? new Date(`${date}T12:00:00Z`) : new Date(date);
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: long ? "long" : "short",
    year: long ? "numeric" : undefined,
    // Rates are stamped in UTC; reading them in a western time zone would
    // show the previous day for a quote published just after midnight UTC.
    timeZone: "UTC",
  }).format(value);
}

export function formatPercent(value: number) {
  return new Intl.NumberFormat(LOCALE, {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  }).format(value);
}
