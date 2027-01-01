import {
  activeWallets,
  balancesOf,
  budgetStatus,
  type Expense,
  type Ledger,
  reservedIn,
  type Share,
  sum,
  type WalletBalance,
  walletBalance,
} from "./ledger";
import { type MonthKey, monthOf } from "./month";

/** A change the rules don't allow. Forms catch it and explain what to do instead. */
export class Refusal extends Error {
  override name = "Refusal";
  constructor(
    readonly reason:
      | { code: "reserved"; walletId: string; short: number }
      | { code: "deleted-wallet"; walletId: string }
      | { code: "in-use"; walletId: string }
      | { code: "currency-locked" }
      | { code: "invalid"; message: string },
  ) {
    super(reason.code === "invalid" ? reason.message : reason.code);
  }
}

/** Free money never goes below zero. Every change is checked with this before it is saved. */
export function assertSound(ledger: Ledger): void {
  const { wallets } = balancesOf(ledger);
  for (const { id } of activeWallets(ledger)) {
    const free = wallets.get(id)?.free ?? 0;
    if (free < 0) throw new Refusal({ code: "reserved", walletId: id, short: -free });
  }
}

/** A budget that could give up part of its money in one wallet. */
export type CoverOption = { budgetId: string; available: number };

export type ExpenseCheck =
  | {
      status: "ok";
      /** What the budget's own share in this wallet doesn't pay. Comes from free money. */
      over: number;
    }
  | { status: "cover"; short: number; options: CoverOption[] }
  | {
      status: "blocked";
      /** What would have to come out of goals, or isn't in the wallet at all. */
      short: number;
      before: WalletBalance;
    };

/**
 * An expense uses its budget's share in the wallet, then free money there, then other budgets the
 * user picks. Goal money is never used. `ledger` must not contain the expense yet.
 */
export function checkExpense(ledger: Ledger, expense: Expense): ExpenseCheck {
  const next: Ledger = { ...ledger, records: [...ledger.records, expense] };
  const before = walletBalance(ledger, expense.walletId);
  const after = walletBalance(next, expense.walletId);

  if (after.free >= 0) return { status: "ok", over: Math.max(0, before.free - after.free) };

  const short = -after.free;
  const options = next.budgets
    .map((budget) => ({
      budgetId: budget.id,
      available: sum(reservedIn(next, budget.id, expense.walletId).map(({ amount }) => amount)),
    }))
    .filter(({ available }) => available > 0);
  const coverable = sum(options.map(({ available }) => available));

  return coverable >= short
    ? { status: "cover", short, options }
    : { status: "blocked", short: short - coverable, before };
}

/** What a budget has in one wallet, in the month of a date. */
export function budgetShare(
  ledger: Ledger,
  budgetId: string,
  walletId: string,
  date: string,
): Share {
  const month: MonthKey = monthOf(date, ledger.settings?.monthStarts ?? []);
  return budgetStatus(ledger, budgetId, month).wallets.get(walletId) ?? { setAside: 0, spent: 0 };
}

/** Takes `amount` from the options in the order they were picked. */
export function takeFrom<T extends { available: number }>(
  options: T[],
  amount: number,
): { taken: { option: T; amount: number }[]; short: number } {
  let short = amount;
  const taken = options.map((option) => {
    const take = Math.min(option.available, short);
    short -= take;
    return { option, amount: take };
  });
  return { taken, short };
}
