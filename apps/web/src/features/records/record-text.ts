import { budgetNames, recordTitle, walletName } from "@kaget/core/describe";
import type { LedgerRecord } from "@kaget/core/ledger";
import { formatDate } from "@kaget/core/month";
import { useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import { useToday } from "../../lib/today";

/** How records read in lists. */
export function useRecordText() {
  const ledger = useLedger();
  const today = useToday();
  const { format } = useMoney();

  const category = (record: LedgerRecord): string => {
    switch (record.type) {
      case "expense": {
        const budgets = budgetNames(ledger, record).join(", ") || "No budget";
        const count = record.items?.length ?? 0;
        return count > 0 ? `${budgets}, ${count} ${count === 1 ? "item" : "items"}` : budgets;
      }
      case "income":
        return "Income";
      case "transfer":
        return record.fee > 0
          ? `Transfer, fee ${format(record.fee, { cents: "always" })}`
          : "Transfer";
      case "adjustment":
        return "Adjustment";
    }
  };

  return {
    category,
    /** Under the title on a phone, where the number of items has its own badge. */
    details: (record: LedgerRecord): string => {
      const wallet = walletName(ledger, record.walletId);
      switch (record.type) {
        case "expense":
          return `${budgetNames(ledger, record).join(", ") || "No budget"} · ${wallet}`;
        case "income":
          return `Income · ${wallet}`;
        case "transfer":
          return category(record).replace(", ", " · ");
        case "adjustment":
          return wallet;
      }
    },
    title: (record: LedgerRecord) => recordTitle(ledger, record),
    date: (record: LedgerRecord) => formatDate(record.date, today),
    wallet: (record: LedgerRecord) => walletName(ledger, record.walletId),
    /** Transfers have no sign: nothing was spent or earned. */
    amount: (record: LedgerRecord) =>
      format(record.type === "expense" ? -record.amount : record.amount, {
        cents: "always",
        sign: record.type === "transfer" ? "auto" : "always",
      }),
    /** The note, where the title doesn't already say it. */
    extraNote: (record: LedgerRecord) =>
      record.note && recordTitle(ledger, record) !== record.note ? record.note : undefined,
  };
}
