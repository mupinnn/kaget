import { emptyLedger, type Ledger, type Settings } from "./ledger";
import type { Currency } from "./money";
import { type DateKey, monthOf } from "./month";

export const defaultIncomeSources = ["Salary", "Freelance", "Gift", "Other"];

export const MAX_NAME_LENGTH = 30;

/** Ids are random so that restored backups and other tabs can't clash. */
export const newId = (): string => crypto.randomUUID();

/** The next free place at the end of a list. */
export const nextOrder = (rows: { order: number }[]): number =>
  Math.max(-1, ...rows.map((row) => row.order)) + 1;

export type SetupInput = {
  name: string;
  currency: Currency;
  wallets: { name: string; opening: number }[];
  /** Follows the device without one. */
  theme?: Settings["theme"];
};

/** The first ledger, from what the user entered on the setup screen. */
export function startLedger(
  { name, currency, wallets, theme = "system" }: SetupInput,
  today: DateKey,
): Ledger {
  const month = monthOf(today, []);
  return {
    ...emptyLedger,
    settings: {
      id: "settings",
      name: name.trim(),
      currency,
      monthStarts: [{ month, day: 1 }],
      incomeSources: defaultIncomeSources,
      leftover: "return",
      theme,
      hideAmounts: false,
      remindMonthStart: false,
      remindDaily: false,
    },
    wallets: wallets.map((wallet, order) => ({
      id: newId(),
      name: wallet.name.trim(),
      type: "bank",
      opening: wallet.opening,
      order,
    })),
    months: [{ month, skipped: [] }],
  };
}
