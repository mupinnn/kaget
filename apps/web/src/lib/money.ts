import { type Currency, currencies, type FormatOptions, formatMoney } from "@kaget/core/money";
import { useLedger } from "../data/queries";

/** Formats amounts in the user's currency, or hides them if the user chose that in Settings. */
export function useMoney() {
  const settings = useLedger().settings;
  const currency: Currency = settings?.currency ?? "USD";
  const hidden = settings?.hideAmounts ?? false;

  return {
    currency,
    decimals: currencies[currency].decimals,
    format: (amount: number, options?: FormatOptions) =>
      hidden ? `${currencies[currency].symbol}••••` : formatMoney(amount, currency, options),
    /** For amounts the user is typing or has to match, which stay readable. */
    formatOpen: (amount: number, options?: FormatOptions) => formatMoney(amount, currency, options),
  };
}

/** Props for `CurrencyField`. `Intl` would give rupiah two decimals. */
export function currencyFieldProps(currency: Currency) {
  return {
    currency,
    formatOptions: {
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: currencies[currency].decimals,
    },
  } as const;
}
