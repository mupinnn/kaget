import { walletName } from "@kaget/core/describe";
import { activeGoals, goalStatus, type WalletBalance } from "@kaget/core/ledger";
import { Button } from "@kaget/ui/button";
import { AlertIcon } from "@kaget/ui/icons";
import { useState } from "react";
import { Facts } from "../../components/facts";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { Withdraw } from "../goals/withdraw-form";

export type BlockedExpenseProps = {
  amount: number;
  walletId: string;
  short: number;
  /** The wallet without this expense. */
  before: WalletBalance;
  onBack: () => void;
};

/** Only goal money is left to pay with, or the wallet doesn't hold this much at all. */
export function BlockedExpense({ amount, walletId, short, before, onBack }: BlockedExpenseProps) {
  const ledger = useLedger();
  const forms = useForms();
  const { formatOpen } = useMoney();
  const [goalId, setGoalId] = useState<string>();
  const wallet = walletName(ledger, walletId);

  // With enough goal money right in this wallet, withdrawing solves it.
  const missing = amount - before.balance;
  const goals =
    missing > 0
      ? []
      : activeGoals(ledger).filter(
          (goal) => (goalStatus(ledger, goal).wallets.get(walletId) ?? 0) > 0,
        );
  const goal = goals.find(({ id }) => id === goalId);

  if (goal) {
    return (
      <>
        <h3 className="font-display text-sheet-title">Withdraw from {goal.name}?</h3>
        <Withdraw
          goal={goal}
          needed={short}
          to={walletId}
          onDone={onBack}
          onCancel={() => setGoalId(undefined)}
        />
      </>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-14">
      <AlertIcon className="mt-10 size-[40px] self-center text-warning-text" />
      <h3 className="text-center font-display text-sheet-title">
        {missing > 0 ? `More than ${wallet} holds` : "Not enough free money"}
      </h3>
      <p className="text-center text-muted">
        {missing > 0
          ? `This ${formatOpen(amount)} expense is ${formatOpen(missing)} more than ${wallet} has.`
          : `${wallet} has ${formatOpen(before.balance - before.locked)} outside your goals, so ${formatOpen(short)} of this ${formatOpen(amount)} expense would come from goal money.`}
      </p>
      <Facts
        rows={[
          ["Free", formatOpen(before.free)],
          ["Budgeted", formatOpen(before.budgeted)],
          ...(before.locked > 0
            ? [["Locked in goals", formatOpen(before.locked)] as [string, string]]
            : []),
          ...(missing > 0 ? [["Missing", formatOpen(missing)] as [string, string]] : []),
        ]}
      />
      <div className="mt-auto flex flex-col gap-10 pt-6">
        {goals.map(({ id, name }) => (
          <Button key={id} onClick={() => setGoalId(id)}>
            {goals.length === 1
              ? `Withdraw ${formatOpen(short)} from ${name}`
              : `Withdraw from ${name}`}
          </Button>
        ))}
        <Button variant="dark" onClick={onBack}>
          Change the expense
        </Button>
        {missing > 0 && (
          <Button variant="add" onClick={() => forms.open("wallet", { id: walletId })}>
            Correct the balance of {wallet}
          </Button>
        )}
      </div>
    </div>
  );
}
