import type { Ledger, Settings, Split } from "./ledger";
import { type Currency, currencies } from "./money";
import {
  addMonths,
  changeStartDay,
  type DateKey,
  firstDateOf,
  monthOf,
  type StartDay,
} from "./month";
import { Refusal } from "./rules";

type Simple = Omit<Settings, "id" | "currency" | "monthStarts">;

export function updateSettings(ledger: Ledger, change: Partial<Simple>): Ledger {
  if (!ledger.settings) return ledger;
  return { ...ledger, settings: { ...ledger.settings, ...change } };
}

/** Keeps the numbers as typed: $2,400 becomes Rp 2,400. Not possible once there are records. */
export function changeCurrency(ledger: Ledger, currency: Currency): Ledger {
  const { settings } = ledger;
  if (!settings || settings.currency === currency) return ledger;
  if (ledger.records.length > 0) throw new Refusal({ code: "currency-locked" });

  const factor = 10 ** (currencies[currency].decimals - currencies[settings.currency].decimals);
  // Never rounds up, or the parts could end up larger than the balance they are in.
  const reserved = (amount: number) => Math.trunc(amount * factor);
  const split = (parts?: Split) =>
    parts &&
    Object.fromEntries(Object.entries(parts).map(([id, amount]) => [id, reserved(amount)]));

  return {
    ...ledger,
    settings: { ...settings, currency },
    wallets: ledger.wallets.map((wallet) => ({
      ...wallet,
      opening: Math.round(wallet.opening * factor),
    })),
    budgets: ledger.budgets.map((budget) => ({
      ...budget,
      amount: reserved(budget.amount),
      split: split(budget.split),
    })),
    fundings: ledger.fundings.map((row) => ({ ...row, amount: reserved(row.amount) })),
    goals: ledger.goals.map((goal) => ({
      ...goal,
      target: Math.max(1, reserved(goal.target)),
      monthly: split(goal.monthly),
    })),
    goalMoves: ledger.goalMoves.map((move) => ({ ...move, amount: reserved(move.amount) })),
  };
}

/**
 * Starts months on another day, from the next month on. Late in a month the next one could already
 * have begun with the new day. Then it waits one more month, so that today stays in its month.
 */
export function changeMonthStart(ledger: Ledger, day: StartDay, today: DateKey): Ledger {
  const { settings } = ledger;
  if (!settings) return ledger;
  const current = monthOf(today, settings.monthStarts);
  let monthStarts = changeStartDay(settings.monthStarts, current, day);
  if (monthOf(today, monthStarts) !== current) {
    monthStarts = changeStartDay(settings.monthStarts, addMonths(current, 1), day);
  }
  return { ...ledger, settings: { ...settings, monthStarts } };
}

/** The chosen start day, and the first date it applies when that is still to come. */
export function monthStartOf(
  settings: Settings,
  today: DateKey,
): { day: StartDay; from?: DateKey } {
  const last = settings.monthStarts.at(-1);
  if (!last) return { day: 1 };
  const from = firstDateOf(last.month, settings.monthStarts);
  return { day: last.day, from: from > today ? from : undefined };
}
