import { byNewest, walletName } from "@kaget/core/describe";
import {
  activeGoals,
  activeWallets,
  balancesOf,
  budgetStatus,
  budgetsIn,
  goalStatus,
  walletBalance,
} from "@kaget/core/ledger";
import { monthName } from "@kaget/core/month";
import { BalanceHero, BalanceHeroPill } from "@kaget/ui/balance-hero";
import { BudgetCard } from "@kaget/ui/budget-card";
import { Button } from "@kaget/ui/button";
import { EmptyState } from "@kaget/ui/empty-state";
import { GoalCard } from "@kaget/ui/goal-card";
import { LockIcon } from "@kaget/ui/icons";
import { FirstWalletIllustration } from "@kaget/ui/illustrations";
import { List, ListRow } from "@kaget/ui/list-row";
import { WalletTile } from "@kaget/ui/wallet-tile";
import { createLink, useNavigate } from "@tanstack/react-router";
import { Page } from "../../components/page";
import { Section } from "../../components/section";
import { TextLink } from "../../components/text-link";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";
import { OnBudget } from "../budgets/budgets-page";
import { MonthBanner } from "../month-start/month-banner";
import { useRecordText } from "../records/record-text";

const HeroLink = createLink(BalanceHeroPill);

const RECORDS = 5;
const BUDGETS = 4;
const GOALS = 2;

export function HomePage() {
  const ledger = useLedger();
  const { month, daysLeft } = useMonth();
  const { format } = useMoney();
  const forms = useForms();
  const navigate = useNavigate();
  const text = useRecordText();

  const name = ledger.settings?.name;
  const title = name ? `Hello, ${name}` : "Hello";
  const subtitle = `${monthName(month)} · ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
  const wallets = activeWallets(ledger);

  if (wallets.length === 0) {
    return (
      <Page title={title}>
        <EmptyState
          illustration={<FirstWalletIllustration className="w-[300px]" />}
          title="Add your first wallet"
          description="A bank account, cash or an e-wallet. Everything starts from here."
          action={<Button onClick={() => forms.open("wallet")}>Add wallet</Button>}
        />
      </Page>
    );
  }

  const { total } = balancesOf(ledger);
  const budgets = budgetsIn(ledger, month).map((budget) => ({
    budget,
    status: budgetStatus(ledger, budget.id, month),
  }));
  const onBudget = budgets.length > 0 && budgets.every(({ status }) => status.left >= 0);
  const goals = activeGoals(ledger).slice(0, GOALS);
  const records = [...ledger.records].sort(byNewest).slice(0, RECORDS);

  return (
    <Page title={title} subtitle={subtitle}>
      <MonthBanner />
      <BalanceHero
        elevated
        label="Free to spend"
        amount={format(total.free)}
        caption={`${format(total.balance)} total in ${wallets.length} ${wallets.length === 1 ? "wallet" : "wallets"}`}
        badge={onBudget && <OnBudget />}
      >
        <HeroLink to="/budgets">
          <span className="size-8 rounded-full bg-lavender-mid" />
          {format(total.budgeted)} budgeted
        </HeroLink>
        <HeroLink to="/goals">
          <LockIcon width={14} height={14} className="text-lime" />
          {format(total.locked)} locked
        </HeroLink>
      </BalanceHero>

      <Section title="My wallets" action={<TextLink to="/wallets">See all</TextLink>}>
        <div className="grid grid-cols-2 gap-10 xl:grid-cols-4 xl:gap-12">
          {wallets.slice(0, 4).map((wallet) => {
            const { balance, free } = walletBalance(ledger, wallet.id);
            return (
              <WalletTile
                key={wallet.id}
                name={wallet.name}
                balance={format(balance)}
                free={format(free)}
                onClick={() =>
                  navigate({ to: "/wallets/$walletId", params: { walletId: wallet.id } })
                }
              />
            );
          })}
        </div>
      </Section>

      <div className="grid items-start gap-14 xl:grid-cols-2 xl:gap-20">
        <Section title="Budgets" action={<TextLink to="/budgets">See all</TextLink>}>
          {budgets.length === 0 && (
            <Button variant="add" onClick={() => forms.open("budget")}>
              New budget
            </Button>
          )}
          {budgets.slice(0, BUDGETS).map(({ budget, status }) => (
            <BudgetCard
              key={budget.id}
              name={budget.name}
              spent={status.setAside > 0 ? status.spent / status.setAside : Math.sign(status.spent)}
              left={format(status.left)}
              limit={format(status.setAside)}
              over={status.left < 0 ? format(-status.left) : undefined}
              onClick={() =>
                navigate({ to: "/budgets/$budgetId", params: { budgetId: budget.id } })
              }
            />
          ))}
        </Section>

        <div className="flex flex-col gap-14 xl:gap-20">
          {records.length > 0 && (
            <Section title="Recent records" action={<TextLink to="/records">See all</TextLink>}>
              <List>
                {records.map((record) => (
                  <ListRow
                    key={record.id}
                    title={text.title(record)}
                    subtitle={`${text.date(record)} · ${text.category(record)}`}
                    amount={text.amount(record)}
                    income={record.type === "income"}
                    onClick={() =>
                      navigate({ to: "/records/$recordId", params: { recordId: record.id } })
                    }
                  />
                ))}
              </List>
            </Section>
          )}
          {goals.length > 0 && (
            <Section title="Goals" action={<TextLink to="/goals">See all</TextLink>}>
              {goals.map((goal) => {
                const { held, remaining, reached, wallets: heldIn } = goalStatus(ledger, goal);
                return (
                  <GoalCard
                    key={goal.id}
                    name={goal.name}
                    progress={held / goal.target}
                    saved={format(held)}
                    target={format(goal.target)}
                    remaining={
                      reached
                        ? "Goal reached"
                        : [
                            `${format(remaining)} to go`,
                            heldIn.size === 1 &&
                              `from ${walletName(ledger, [...heldIn.keys()][0] ?? "")}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")
                    }
                    locked={!reached}
                    onClick={() => navigate({ to: "/goals/$goalId", params: { goalId: goal.id } })}
                  />
                );
              })}
            </Section>
          )}
        </div>
      </div>
    </Page>
  );
}
