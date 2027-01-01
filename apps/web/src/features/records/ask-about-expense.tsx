import type { ExpenseCheck } from "@kaget/core/rules";
import { BlockedExpense } from "./blocked-expense";
import { ChooseBudgets, type ChooseBudgetsProps } from "./choose-budgets";

export type AskAboutExpenseProps = Omit<ChooseBudgetsProps, "short" | "options"> & {
  asked: Exclude<ExpenseCheck, { status: "ok" }>;
  amount: number;
  walletId: string;
};

/** What to decide before an expense that free money can't pay is saved. */
export function AskAboutExpense({ asked, amount, walletId, ...props }: AskAboutExpenseProps) {
  return asked.status === "cover" ? (
    <ChooseBudgets {...props} short={asked.short} options={asked.options} />
  ) : (
    <BlockedExpense
      amount={amount}
      walletId={walletId}
      short={asked.short}
      before={asked.before}
      onBack={props.onBack}
    />
  );
}
