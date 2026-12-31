import { addToGoal } from "@kaget/core/goals";
import { type Goal, goalStatus, sum, walletBalance } from "@kaget/core/ledger";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Toggle } from "@kaget/ui/toggle";
import { useState } from "react";
import { Form } from "../../components/form";
import { useWalletAmounts, WalletAmounts } from "../../components/wallet-amounts";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useToday } from "../../lib/today";

export function AddToGoalForm() {
  const id = useForms().search.id;
  const goal = useLedger().goals.find((row) => row.id === id && !row.archivedAt);
  return goal ? <Add goal={goal} /> : <p>This goal no longer exists.</p>;
}

function Add({ goal }: { goal: Goal }) {
  const ledger = useLedger();
  const today = useToday();
  const { formatOpen } = useMoney();
  const { close } = useForms();
  const save = useChange();
  const [repeat, setRepeat] = useState(false);

  const free = (walletId: string) => walletBalance(ledger, walletId).free;
  const { amounts, total, field } = useWalletAmounts({}, (walletId) => ({ max: free(walletId) }));
  const remaining = goalStatus(ledger, goal).remaining - total;
  const monthly = sum(Object.values(goal.monthly ?? {}));

  return (
    <Form
      submit={`Lock ${formatOpen(total)}`}
      disabled={total === 0}
      pending={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate((current) => addToGoal(current, goal.id, amounts, { repeat, date: today }), {
          onSuccess: close,
        })
      }
    >
      <BalanceHero
        label="Adding now"
        amount={formatOpen(total)}
        caption={
          remaining > 0
            ? `${formatOpen(remaining)} left after this`
            : `Reaches your ${formatOpen(goal.target)} goal`
        }
      />
      <WalletAmounts
        {...field}
        freeAfter={(walletId) => free(walletId) - (amounts[walletId] ?? 0)}
      />
      <div>
        <Toggle
          label="Repeat every month"
          checked={repeat}
          onCheckedChange={(details) => setRepeat(details.checked)}
        />
        {monthly > 0 && (
          <p className="text-caption text-muted">
            Already adds {formatOpen(monthly)} each month. Turn this on to use the new amounts
            instead.
          </p>
        )}
      </div>
      <p className="text-caption text-muted">
        No money moves. It stays in each account, locked for this goal.
      </p>
    </Form>
  );
}
