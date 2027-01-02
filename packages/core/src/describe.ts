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

/** A wallet's balance right before and after one of its records, by date and then by time saved. */
export function balanceAround(
  ledger: Ledger,
  record: LedgerRecord,
): { before: number; after: number } {
  const { walletId } = record;
  const records = recordsOf(ledger, walletId).sort((a, b) => byNewest(b, a));
  const earlier = records.slice(
    0,
    records.findIndex(({ id }) => id === record.id),
  );
  const opening = ledger.wallets.find(({ id }) => id === walletId)?.opening ?? 0;
  const before = opening + sum(earlier.map((row) => effectOn(row, walletId)));
  return { before, after: before + effectOn(record, walletId) };
}

export type MonthTotals = {
  expenses: number;
  income: number;
  transfers: number;
  fees: number;
  adjustments: number;
};

/** What was recorded in one month. */
export function monthTotals(ledger: Ledger, month: MonthKey): MonthTotals {
  const starts = ledger.settings?.monthStarts ?? [];
  const totals = { expenses: 0, income: 0, transfers: 0, fees: 0, adjustments: 0 };
  for (const record of ledger.records) {
    if (monthOf(record.date, starts) !== month) continue;
    switch (record.type) {
      case "expense":
        totals.expenses += record.amount;
        break;
      case "income":
        totals.income += record.amount;
        break;
      case "transfer":
        totals.transfers += record.amount;
        totals.fees += record.fee;
        break;
      case "adjustment":
        totals.adjustments += record.amount;
    }
  }
  return totals;
}

/** Everything a search should find a record by, in lower case. */
export function searchText(ledger: Ledger, record: LedgerRecord): string {
  const wallets = [walletName(ledger, record.walletId)];
  const words = [recordTitle(ledger, record), record.note];
  if (record.type === "expense") {
    words.push(...budgetNames(ledger, record), ...(record.items ?? []).map((item) => item.name));
  } else if (record.type === "income") {
    words.push(record.source);
  } else if (record.type === "transfer") {
    wallets.push(walletName(ledger, record.toWalletId));
  }
  return [...words, ...wallets].join(" ").toLowerCase();
}
