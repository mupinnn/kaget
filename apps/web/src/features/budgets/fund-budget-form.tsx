import { fundBudget } from "@kaget/core/budgets";
import { type Budget, budgetStatus, sum, walletBalance } from "@kaget/core/ledger";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { ProgressBar } from "@kaget/ui/progress-bar";
import { Toggle } from "@kaget/ui/toggle";
import { useState } from "react";
import { FieldCard, Form } from "../../components/form";
import { useWalletAmounts, WalletAmounts } from "../../components/wallet-amounts";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";

export function FundBudgetForm() {
  const ledger = useLedger();
  const id = useForms().search.id;
  const budget = ledger.budgets.find((row) => row.id === id && !row.deletedAt);
  return budget ? <Fund budget={budget} /> : <p>This budget no longer exists.</p>;
}

function Fund({ budget }: { budget: Budget }) {
  const ledger = useLedger();
  const { month } = useMonth();
  const { formatOpen } = useMoney();
  const { close } = useForms();
  const save = useChange();
  const monthly = sum(Object.values(budget.split ?? {}));
  // Only the first funding repeats by itself. Later ones may be for this month alone.
  const [repeat, setRepeat] = useState(
    budget.repeats && !ledger.fundings.some((row) => row.budgetId === budget.id),
  );

  const { wallets } = budgetStatus(ledger, budget.id, month);
  const shareOf = (walletId: string) => wallets.get(walletId) ?? { setAside: 0, spent: 0 };
  const free = (walletId: string) => walletBalance(ledger, walletId).free;

  const { amounts, total, field } = useWalletAmounts(
    Object.fromEntries([...wallets].map(([walletId, { setAside }]) => [walletId, setAside])),
    (walletId) => {
      const { setAside, spent } = shareOf(walletId);
      return { min: Math.min(setAside, spent), max: free(walletId) + Math.max(setAside, spent) };
    },
  );
  const reserve = (setAside: number, spent: number) => Math.max(0, setAside - spent);
  const status =
    total < budget.amount
      ? `${formatOpen(budget.amount - total)} to go`
      : total > budget.amount
        ? `${formatOpen(total - budget.amount)} over`
        : "fully funded";

  return (
    <Form
      submit={`Set aside ${formatOpen(total)}`}
      pending={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate((current) => fundBudget(current, budget.id, month, amounts, { repeat }), {
          onSuccess: close,
        })
      }
    >
      <BalanceHero
        label="Set aside so far"
        amount={formatOpen(total)}
        caption={`Target ${formatOpen(budget.amount)} · ${status}`}
      >
        <div className="flex-1">
          <ProgressBar
            tone="hero"
            label={`${budget.name} set aside`}
            value={budget.amount > 0 ? total / budget.amount : 1}
          />
        </div>
      </BalanceHero>
      <WalletAmounts
        {...field}
        freeAfter={(walletId) => {
          const { setAside, spent } = shareOf(walletId);
          const change = reserve(amounts[walletId] ?? 0, spent) - reserve(setAside, spent);
          return free(walletId) - change;
        }}
      />
      {budget.repeats && (
        <FieldCard className="py-0">
          <Toggle
            label={monthly > 0 ? "Use these amounts every month" : "Repeat this split every month"}
            checked={repeat}
            onCheckedChange={(details) => setRepeat(details.checked)}
          />
          {monthly > 0 && (
            <p className="pb-10 text-caption text-muted">
              Already repeats {formatOpen(monthly)} each month. Turn this on to use the new amounts
              instead.
            </p>
          )}
        </FieldCard>
      )}
      <p className="text-center text-label font-normal text-muted">
        No money moves. It stays in each account, reserved for {budget.name}.
      </p>
    </Form>
  );
}
