import { byNewest, effectOn, recordsOf, recordTitle, walletName } from "@kaget/core/describe";
import {
  activeGoals,
  balancesOf,
  goalStatus,
  type LedgerRecord,
  reservedIn,
  sum,
  type Wallet,
  walletBalance,
} from "@kaget/core/ledger";
import { formatDate } from "@kaget/core/month";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { List, ListRow } from "@kaget/ui/list-row";
import { cn } from "@kaget/utils/cn";
import { useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Section } from "../../components/section";
import { TextLink } from "../../components/text-link";
import { useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import { useToday } from "../../lib/today";
import { SplitBar } from "./split-bar";

const LATEST = 5;

function Dot({ className }: { className: string }) {
  return <span aria-hidden="true" className={cn("size-12 shrink-0 rounded-full", className)} />;
}

export function WalletDetail({ wallet, action }: { wallet: Wallet; action: ReactNode }) {
  const ledger = useLedger();
  const { format } = useMoney();
  const today = useToday();
  const navigate = useNavigate();
  const balance = walletBalance(ledger, wallet.id);

  const budgets = ledger.budgets
    .map((budget) => ({
      budget,
      amount: sum(reservedIn(ledger, budget.id, wallet.id).map((row) => row.amount)),
      others: [...(balancesOf(ledger).wallets.keys() ?? [])].filter(
        (id) => id !== wallet.id && reservedIn(ledger, budget.id, id).length > 0,
      ),
    }))
    .filter(({ amount }) => amount > 0);
  const goals = activeGoals(ledger)
    .map((goal) => ({ goal, amount: goalStatus(ledger, goal).wallets.get(wallet.id) ?? 0 }))
    .filter(({ amount }) => amount > 0);
  const latest = recordsOf(ledger, wallet.id).sort(byNewest).slice(0, LATEST);

  const subtitle = (record: LedgerRecord) => {
    const date = record.date === today ? "Today" : formatDate(record.date, today);
    return record.type === "transfer" && record.fee > 0 && record.walletId === wallet.id
      ? `${date} · ${format(record.fee, { cents: "always" })} fee`
      : date;
  };

  return (
    <>
      <BalanceHero
        label={wallet.type === "bank" ? "Balance in the bank" : "Balance"}
        amount={format(balance.balance)}
        caption={wallet.type === "cash" ? "Matches your cash" : "Matches your real account"}
      >
        <div className="w-full">
          <SplitBar balance={balance} onPanel />
        </div>
      </BalanceHero>
      <Section title="Where this money belongs" action={action}>
        <List className="md:p-0">
          <ListRow
            leading={<Dot className="bg-lime-deep" />}
            title="Free to spend"
            subtitle="Not promised to anything"
            amount={format(balance.free)}
          />
          {budgets.map(({ budget, amount, others }) => (
            <ListRow
              key={budget.id}
              // A past one-time budget has no page, so this lands where its leftover is settled.
              onClick={() =>
                navigate({ to: "/app/budgets/$budgetId", params: { budgetId: budget.id } })
              }
              leading={<Dot className="bg-lavender" />}
              title={budget.name}
              subtitle={
                others.length > 0
                  ? `Budget · also in ${others.map((id) => walletName(ledger, id)).join(", ")}`
                  : "Budget"
              }
              amount={format(amount)}
            />
          ))}
          {goals.map(({ goal, amount }) => (
            <ListRow
              key={goal.id}
              onClick={() => navigate({ to: "/app/goals/$goalId", params: { goalId: goal.id } })}
              leading={<Dot className="bg-muted" />}
              title={goal.name}
              subtitle="Locked · withdraw any time"
              amount={format(amount)}
            />
          ))}
        </List>
      </Section>
      {latest.length > 0 && (
        <Section
          title="Latest"
          action={
            <TextLink to="/app/records" search={{ q: wallet.name }}>
              See all
            </TextLink>
          }
        >
          <List className="md:p-0">
            {latest.map((record) => {
              const effect = effectOn(record, wallet.id);
              return (
                <ListRow
                  key={record.id}
                  onClick={() =>
                    navigate({ to: "/app/records/$recordId", params: { recordId: record.id } })
                  }
                  title={
                    record.type !== "transfer"
                      ? recordTitle(ledger, record)
                      : record.walletId === wallet.id
                        ? `Transfer to ${walletName(ledger, record.toWalletId)}`
                        : `Transfer from ${walletName(ledger, record.walletId)}`
                  }
                  subtitle={subtitle(record)}
                  amount={format(effect, { cents: "always", sign: "always" })}
                  income={record.type === "income"}
                />
              );
            })}
          </List>
        </Section>
      )}
    </>
  );
}
