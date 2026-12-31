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
import { useIsDesktop } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { count } from "../../lib/text";
import { useMonth } from "../../lib/today";
import { OnBudget } from "../budgets/budgets-page";
import { MonthBanner } from "../month-start/month-banner";
import { useRecordText } from "../records/record-text";
import { ProgressRow } from "./progress-row";

const HeroLink = createLink(BalanceHeroPill);

const WALLETS = 4;
const RECORDS = 5;
const BUDGETS = 4;
const GOALS = 2;

/** From 1200px a section is one white card with its heading inside. */
const panel =
  "xl:gap-14 xl:rounded-card xl:bg-surface xl:px-20 xl:py-[18px] xl:[&_h2]:text-header-title";

/**
 * One column up to 1200px. From there, records sit under the wallets, with budgets and goals beside
 * them in a narrower column.
 */
export function HomePage() {
  const ledger = useLedger();
  const { month, daysLeft } = useMonth();
  const { format } = useMoney();
  const forms = useForms();

  const name = ledger.settings?.name;
  const title = name ? `Hello, ${name}` : "Hello";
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
  const budgets = budgetsIn(ledger, month).map((budget) => budgetStatus(ledger, budget.id, month));
  const onBudget = budgets.length > 0 && budgets.every((status) => status.left >= 0);

  return (
    <Page
      title={title}
      subtitle={
        <>
          {monthName(month)}
          <span className="max-md:hidden"> {month.slice(0, 4)}</span> · {count(daysLeft, "day")}{" "}
          left
        </>
      }
    >
      <div className="grid items-start gap-14 md:gap-16 xl:grid-cols-[minmax(0,1fr)_380px] xl:grid-rows-[auto_1fr] xl:gap-x-20">
        <div className="flex min-w-0 flex-col gap-14 md:gap-16">
          <MonthBanner />
          <BalanceHero
            elevated
            className="xl:px-[28px] xl:py-[24px] xl:shadow-none"
            label="Free to spend"
            amount={format(total.free)}
            caption={
              <>
                {format(total.balance)} total in {count(wallets.length, "wallet")}
                <span className="max-xl:hidden">
                  {" "}
                  · {format(total.budgeted)} budgeted · {format(total.locked)} locked
                </span>
              </>
            }
            badge={onBudget && <OnBudget />}
            pillsClassName="xl:hidden"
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
          <Wallets />
        </div>

        <div className="flex min-w-0 flex-col gap-14 md:gap-16 xl:col-start-2 xl:row-span-2 xl:row-start-1">
          <Budgets />
          <Goals />
        </div>
        <RecentRecords />
      </div>
    </Page>
  );
}

function Wallets() {
  const ledger = useLedger();
  const { format } = useMoney();
  const navigate = useNavigate();

  return (
    <Section
      title="My wallets"
      action={<TextLink to="/wallets">See all</TextLink>}
      className="xl:gap-16 xl:[&_h2]:text-header-title"
    >
      <div className="grid grid-cols-2 gap-10 xl:grid-cols-4 xl:gap-12">
        {activeWallets(ledger)
          .slice(0, WALLETS)
          .map((wallet) => {
            const { balance, free } = walletBalance(ledger, wallet.id);
            return (
              <WalletTile
                key={wallet.id}
                name={wallet.name}
                balance={format(balance)}
                free={format(free)}
                className="xl:px-16 xl:py-14"
                onClick={() =>
                  navigate({ to: "/wallets/$walletId", params: { walletId: wallet.id } })
                }
              />
            );
          })}
      </div>
    </Section>
  );
}

function Budgets() {
  const ledger = useLedger();
  const { month } = useMonth();
  const { format } = useMoney();
  const forms = useForms();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const budgets = budgetsIn(ledger, month).slice(0, BUDGETS);

  return (
    <Section title="Budgets" action={<TextLink to="/budgets">See all</TextLink>} className={panel}>
      {budgets.length === 0 && (
        <Button variant="add" onClick={() => forms.open("budget")}>
          New budget
        </Button>
      )}
      {budgets.map(({ id, name }) => {
        const { spent, setAside, left } = budgetStatus(ledger, id, month);
        const share = setAside > 0 ? spent / setAside : Math.sign(spent);
        const open = () => navigate({ to: "/budgets/$budgetId", params: { budgetId: id } });

        return isDesktop ? (
          <ProgressRow
            key={id}
            name={name}
            progressLabel={`${name} spent`}
            progress={share}
            tone={left < 0 ? "over" : "budget"}
            amount={left < 0 ? `${format(-left)} over` : format(left)}
            detail={left < 0 ? undefined : `left of ${format(setAside)}`}
            onClick={open}
          />
        ) : (
          <BudgetCard
            key={id}
            name={name}
            spent={share}
            left={format(left)}
            limit={format(setAside)}
            over={left < 0 ? format(-left) : undefined}
            onClick={open}
          />
        );
      })}
    </Section>
  );
}

function Goals() {
  const ledger = useLedger();
  const { format } = useMoney();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const goals = activeGoals(ledger).slice(0, GOALS);
  if (goals.length === 0) return null;

  return (
    <Section title="Goals" action={<TextLink to="/goals">See all</TextLink>} className={panel}>
      {goals.map((goal) => {
        const { held, remaining, reached, wallets } = goalStatus(ledger, goal);
        const [walletId] = wallets.keys();
        const from =
          wallets.size === 1 && walletId ? ` · from ${walletName(ledger, walletId)}` : "";
        const open = () => navigate({ to: "/goals/$goalId", params: { goalId: goal.id } });

        return isDesktop ? (
          <ProgressRow
            key={goal.id}
            name={goal.name}
            progressLabel={`${goal.name} saved`}
            progress={held / goal.target}
            tone="goal"
            amount={format(held)}
            detail={`of ${format(goal.target)}`}
            onClick={open}
          />
        ) : (
          <GoalCard
            key={goal.id}
            name={goal.name}
            progress={held / goal.target}
            saved={format(held)}
            target={format(goal.target)}
            remaining={reached ? "Goal reached" : `${format(remaining)} to go${from}`}
            locked={!reached}
            onClick={open}
          />
        );
      })}
    </Section>
  );
}

function RecentRecords() {
  const ledger = useLedger();
  const navigate = useNavigate();
  const text = useRecordText();
  const records = [...ledger.records].sort(byNewest).slice(0, RECORDS);
  if (records.length === 0) return null;

  return (
    <Section
      title="Recent records"
      action={<TextLink to="/records">See all</TextLink>}
      className={`min-w-0 ${panel} xl:gap-8`}
    >
      <List className="xl:rounded-none xl:border-t xl:border-divider xl:p-0">
        {records.map((record) => (
          <ListRow
            key={record.id}
            title={text.title(record)}
            subtitle={`${text.date(record)} · ${text.category(record)}`}
            amount={text.amount(record)}
            income={record.type === "income"}
            onClick={() => navigate({ to: "/records/$recordId", params: { recordId: record.id } })}
          />
        ))}
      </List>
    </Section>
  );
}
