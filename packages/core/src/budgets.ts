import {
  type Budget,
  budgetStatus,
  type Ledger,
  type LeftoverChoice,
  type MonthState,
  type Split,
} from "./ledger";
import type { DateKey, MonthKey } from "./month";
import { newId, nextOrder } from "./setup";

export type BudgetInput = {
  name: string;
  amount: number;
  repeats: boolean;
  leftover: LeftoverChoice;
};

/** A one-time budget has no next month to roll over to. */
const withLeftover = (input: BudgetInput): BudgetInput =>
  input.repeats ? input : { ...input, leftover: "return" };

/** `id` comes from the caller, which opens the new budget afterwards. */
export function addBudget(ledger: Ledger, id: string, input: BudgetInput, month: MonthKey): Ledger {
  const budget: Budget = {
    ...withLeftover(input),
    id,
    name: input.name.trim(),
    month,
    order: nextOrder(ledger.budgets),
  };
  return { ...ledger, budgets: [...ledger.budgets, budget] };
}

/** Keeps the proportions when the monthly amount changes. The last wallet takes the rounding. */
export function scaleSplit(split: Split, from: number, to: number): Split {
  const entries = Object.entries(split);
  const total = entries.reduce((sum, [, amount]) => sum + amount, 0);
  let rest = Math.round((total * to) / from);
  return Object.fromEntries(
    entries.map(([walletId, amount], index) => {
      const scaled =
        index === entries.length - 1 ? rest : Math.min(rest, Math.round((amount * to) / from));
      rest -= scaled;
      return [walletId, scaled];
    }),
  );
}

/**
 * A new amount counts from the next month. This month's money only changes by funding. `stopFill`
 * forgets the split, so the next months start empty.
 */
export function editBudget(
  ledger: Ledger,
  id: string,
  { stopFill = false, ...input }: BudgetInput & { stopFill?: boolean },
  month: MonthKey,
): Ledger {
  return {
    ...ledger,
    budgets: ledger.budgets.map((budget) => {
      if (budget.id !== id) return budget;
      return {
        ...budget,
        ...withLeftover(input),
        name: input.name.trim(),
        split:
          stopFill || !budget.split
            ? undefined
            : scaleSplit(budget.split, budget.amount, input.amount),
        // Stopping the repeat makes this month its last.
        month: budget.repeats && !input.repeats ? month : budget.month,
      };
    }),
    // The new amount doesn't make this month short.
    months: decide(ledger.months, id, month),
  };
}

/** The user decided this month's amounts of a budget, so don't call it short. */
const decide = (months: MonthState[], id: string, month: MonthKey): MonthState[] =>
  months.map((state) =>
    state.month === month && !state.skipped.includes(id)
      ? { ...state, skipped: [...state.skipped, id] }
      : state,
  );

/** Frees its unspent money in every month. Past records keep its name. */
export function deleteBudget(ledger: Ledger, id: string, today: DateKey): Ledger {
  return {
    ...ledger,
    budgets: ledger.budgets.map((budget) =>
      budget.id === id ? { ...budget, deletedAt: today } : budget,
    ),
  };
}

/**
 * Sets what each wallet sets aside for a budget this month. Money already spent can't be taken back,
 * so amounts below that are raised to it.
 */
export function fundBudget(
  ledger: Ledger,
  id: string,
  month: MonthKey,
  amounts: Split,
  { repeat }: { repeat: boolean },
): Ledger {
  const shares = budgetStatus(ledger, id, month).wallets;
  const changes = Object.entries(amounts)
    .map(([walletId, amount]) => {
      const { setAside, spent } = shares.get(walletId) ?? { setAside: 0, spent: 0 };
      return { walletId, amount: Math.max(amount, Math.min(setAside, spent)) - setAside };
    })
    .filter(({ amount }) => amount !== 0);

  const split = Object.fromEntries(Object.entries(amounts).filter(([, value]) => value > 0));

  return {
    ...ledger,
    fundings: [
      ...ledger.fundings,
      ...changes.map((change) => ({
        ...change,
        id: newId(),
        budgetId: id,
        month,
        kind: "fund" as const,
      })),
    ],
    budgets: repeat
      ? ledger.budgets.map((budget) =>
          budget.id === id
            ? { ...budget, split: Object.keys(split).length > 0 ? split : undefined }
            : budget,
        )
      : ledger.budgets,
    months: decide(ledger.months, id, month),
  };
}
