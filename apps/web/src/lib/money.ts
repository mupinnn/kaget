import {
  type Currency,
  currencies,
  type FormatOptions,
  formatCompact,
  formatMoney,
} from "@kaget/core/money";
import { useLedger } from "../data/queries";

/** Formats amounts in the user's currency, or hides them if the user chose that in Settings. */
export function useMoney() {
  const settings = useLedger().settings;
  const currency: Currency = settings?.currency ?? "USD";
  const hidden = settings?.hideAmounts ?? false;

  const masked = `${currencies[currency].symbol}••••`;

  return {
    currency,
    decimals: currencies[currency].decimals,
    format: (amount: number, options?: FormatOptions) =>
      hidden ? masked : formatMoney(amount, currency, options),
    /** Short from a million up, for Home. The page behind each amount shows it in full. */
    formatShort: (amount: number) => (hidden ? masked : formatCompact(amount, currency)),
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
