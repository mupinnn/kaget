import { balanceAround, budgetNames, walletName } from "@kaget/core/describe";
import type { LedgerRecord } from "@kaget/core/ledger";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Facts } from "../../components/facts";
import { useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import { useRecordText } from "./record-text";

export const recordKinds: Record<LedgerRecord["type"], string> = {
  expense: "Expense",
  income: "Income",
  transfer: "Transfer",
  adjustment: "Adjustment",
};

export function RecordDetail({ record }: { record: LedgerRecord }) {
  const ledger = useLedger();
  const { format } = useMoney();
  const text = useRecordText();
  const goal =
    (record.type === "expense" || record.type === "transfer") &&
    ledger.goals.find(({ id }) => id === record.goalId);
  const items = record.type === "expense" ? (record.items ?? []) : [];
  const severalBudgets = new Set(items.map((item) => item.budgetId)).size > 1;
  const covers = ledger.fundings.filter((row) => row.recordId === record.id);
  const budgetName = (id?: string) => ledger.budgets.find((budget) => budget.id === id)?.name;

  const balance = record.type === "adjustment" && balanceAround(ledger, record);

  const facts: ([string, string] | false | undefined)[] = [
    ...(record.type === "expense"
      ? ([
          ["Paid with", text.wallet(record)],
          ["Budget", budgetNames(ledger, record).join(", ") || "None"],
          ...covers.map((row) => [
            `Taken from ${budgetName(row.budgetId) ?? "a budget"}`,
            format(-row.amount),
          ]),
        ] as [string, string][])
      : []),
    ...(record.type === "income"
      ? ([
          ["Into wallet", text.wallet(record)],
          ["Source", record.source],
        ] as [string, string][])
      : []),
    ...(record.type === "transfer"
      ? ([
          ["From", text.wallet(record)],
          ["To", walletName(ledger, record.toWalletId)],
          ["Fee", format(record.fee, { cents: "always" })],
        ] as [string, string][])
      : []),
    ...(balance
      ? ([
          ["Wallet", text.wallet(record)],
          ["Balance before", format(balance.before, { cents: "always" })],
          ["Balance after", format(balance.after, { cents: "always" })],
        ] as [string, string][])
      : []),
    goal && [record.type === "transfer" ? "Withdrawn from" : "Bought with", goal.name],
    text.extraNote(record) ? ["Note", text.extraNote(record) ?? ""] : undefined,
  ];

  return (
    <>
      <BalanceHero
        label={text.title(record)}
        amount={text.amount(record)}
        caption={[
          text.date(record),
          items.length > 0 && `${items.length} ${items.length === 1 ? "item" : "items"}`,
        ]
          .filter(Boolean)
          .join(" · ")}
      />
      <Facts rows={facts.filter((row): row is [string, string] => Boolean(row))} />
      {items.length > 0 && (
        <Facts
          rows={items.map((item) => [
            // With one budget for everything, it is named above.
            [item.name || "Item", severalBudgets && (budgetName(item.budgetId) ?? "No budget")]
              .filter(Boolean)
              .join(" · "),
            format(item.amount, { cents: "always" }),
          ])}
        />
      )}
      {record.type === "adjustment" && (
        <p className="text-caption text-muted">
          Saved when you corrected this wallet’s balance. To change it, correct the balance again.
        </p>
      )}
    </>
  );
}
