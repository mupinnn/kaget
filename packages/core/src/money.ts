/**
 * Money is a whole number of the currency's smallest unit: cents for USD and EUR, rupiah for IDR.
 */

export type Currency = "USD" | "EUR" | "IDR";

type CurrencyInfo = {
  label: string;
  symbol: string;
  /** Digits after the decimal point. `Intl` says 2 for IDR, but nobody uses sen. */
  decimals: number;
  /** How much one tap on a stepper adds. */
  step: number;
};

export const currencies: Record<Currency, CurrencyInfo> = {
  USD: { label: "USD ($)", symbol: "$", decimals: 2, step: 20_00 },
  EUR: { label: "EUR (€)", symbol: "€", decimals: 2, step: 20_00 },
  IDR: { label: "IDR (Rp)", symbol: "Rp ", decimals: 0, step: 50_000 },
};

/** "24.5" or "$24.50" becomes 2450 for USD. Empty or invalid text is 0. */
export function parseMoney(text: string | number, currency: Currency): number {
  const value =
    typeof text === "number" ? text : Number.parseFloat(text.replaceAll(/[^\d.-]/g, ""));
  return Number.isFinite(value) ? Math.round(value * 10 ** currencies[currency].decimals) : 0;
}

/** 2450 becomes "24.5" for USD, which is what amount inputs take. */
export function moneyToText(amount: number, currency: Currency): string {
  return String(amount / 10 ** currencies[currency].decimals);
}

/** What is typed so far, as an amount: "1234." becomes "$1,234." and nothing becomes "$0". */
export function formatTyped(text: string, currency: Currency): string {
  const [whole = "", fraction] = text.split(".");
  const number = Number(whole || 0).toLocaleString("en-US");
  return `${currencies[currency].symbol}${number}${fraction === undefined ? "" : `.${fraction}`}`;
}

export type FormatOptions = {
  /** "auto" leaves out ".00". Lists of records use "always" so the amounts line up. */
  cents?: "auto" | "always";
  /** "always" puts a plus before positive amounts. */
  sign?: "auto" | "always";
};

const units = [
  { size: 1e12, suffix: "T" },
  { size: 1e9, suffix: "B" },
  { size: 1e6, suffix: "M" },
];

/**
 * Short from a million up, for places with little room: 12345678 rupiah becomes "Rp 12.34M". Always
 * rounds down, so it never shows money that isn't there.
 */
export function formatCompact(amount: number, currency: Currency): string {
  const { symbol, decimals } = currencies[currency];
  const minor = 10 ** decimals;
  const unit = units.find(({ size }) => Math.abs(amount) >= size * minor);
  if (!unit) return formatMoney(amount, currency);
  const hundredths = Math.floor(Math.abs(amount) / ((unit.size * minor) / 100));
  const number = (hundredths / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${amount < 0 ? "−" : ""}${symbol}${number}${unit.suffix}`;
}

export function formatMoney(
  amount: number,
  currency: Currency,
  { cents = "auto", sign = "auto" }: FormatOptions = {},
): string {
  const { symbol, decimals } = currencies[currency];
  const value = Math.abs(amount) / 10 ** decimals;
  const digits = cents === "auto" && Number.isInteger(value) ? 0 : decimals;
  const number = value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const prefix = amount < 0 ? "−" : amount > 0 && sign === "always" ? "+" : "";
  return `${prefix}${symbol}${number}`;
}
