import { type Expense, expenseLines, type Ledger, type LedgerRecord, sum } from "./ledger";
import { type MonthKey, monthOf } from "./month";

const nameOf = (rows: { id: string; name: string }[], id?: string) =>
  rows.find((row) => row.id === id)?.name;

export const walletName = (ledger: Ledger, id: string): string =>
  nameOf(ledger.wallets, id) ?? "Unknown wallet";

/** Names of the budgets an expense counts against, each once. */
export function budgetNames(ledger: Ledger, record: Expense): string[] {
  const names = expenseLines(record).map((line) => nameOf(ledger.budgets, line.budgetId));
  return [...new Set(names.filter((name) => name !== undefined))];
}

/** Expenses have no name of their own, so the note comes first and then the budget. */
export function recordTitle(ledger: Ledger, record: LedgerRecord): string {
  switch (record.type) {
    case "expense":
      return record.place || record.note || budgetNames(ledger, record)[0] || "Expense";
    case "income":
      return record.note || record.source;
    case "transfer":
      return `${walletName(ledger, record.walletId)} → ${walletName(ledger, record.toWalletId)}`;
    case "adjustment":
      return "Balance adjustment";
  }
}

/** What a record did to one wallet, with its sign. */
export function effectOn(record: LedgerRecord, walletId: string): number {
  switch (record.type) {
    case "expense":
      return -record.amount;
    case "transfer":
      return record.toWalletId === walletId ? record.amount : -record.amount - record.fee;
    default:
      return record.amount;
  }
}

/** Newest first. */
export function byNewest(a: LedgerRecord, b: LedgerRecord): number {
  return b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
}

/** Expenses that count against a budget in one month, with the part that does. */
export function spendingOf(
  ledger: Ledger,
  budgetId: string,
  month: MonthKey,
): { record: Expense; amount: number }[] {
  const starts = ledger.settings?.monthStarts ?? [];
  return ledger.records
    .filter((record) => record.type === "expense")
    .filter((record) => monthOf(record.date, starts) === month)
    .map((record) => {
      const lines = expenseLines(record).filter((line) => line.budgetId === budgetId);
      return { record, amount: sum(lines.map((line) => line.amount)) };
    })
    .filter(({ amount }) => amount > 0)
    .sort((a, b) => byNewest(a.record, b.record));
}

export function recordsOf(ledger: Ledger, walletId: string): LedgerRecord[] {
  return ledger.records
    .filter(
      (record) =>
        record.walletId === walletId ||
        (record.type === "transfer" && record.toWalletId === walletId),
    )
    .sort(byNewest);
}
