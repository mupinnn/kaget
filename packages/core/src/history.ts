import { type Budget, budgetStatus, type Ledger, sum } from "./ledger";
import { type MonthKey, monthOf } from "./month";

/** Earlier months in which a budget held or paid something, oldest first. */
export function pastMonths(ledger: Ledger, current: MonthKey): MonthKey[] {
  const starts = ledger.settings?.monthStarts ?? [];
  const months = new Set(ledger.fundings.map((row) => row.month));
  for (const record of ledger.records) {
    if (record.type === "expense" && (record.budgetId || record.items?.some((i) => i.budgetId))) {
      months.add(monthOf(record.date, starts));
    }
  }
  return [...months].filter((month) => month < current).sort();
}

export type PastBudget = {
  budget: Budget;
  /** What it had to spend. A leftover settled later doesn't change that. */
  had: number;
  spent: number;
};

/** How each budget did in one month, deleted ones included. */
export function monthReport(ledger: Ledger, month: MonthKey): PastBudget[] {
  return [...ledger.budgets]
    .sort((a, b) => a.order - b.order)
    .map((budget) => {
      const rows = ledger.fundings.filter(
        (row) =>
          row.budgetId === budget.id &&
          row.month === month &&
          row.kind !== "return" &&
          !(row.kind === "roll" && row.amount < 0),
      );
      return {
        budget,
        had: sum(rows.map((row) => row.amount)),
        spent: budgetStatus(ledger, budget.id, month).spent,
      };
    })
    .filter(({ had, spent }) => had > 0 || spent > 0);
}
