import { recordTitle, spendingOf, walletName } from "@kaget/core/describe";
import { type Budget, budgetStatus } from "@kaget/core/ledger";
import { currencies } from "@kaget/core/money";
import { formatDate, monthName } from "@kaget/core/month";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { Card } from "@kaget/ui/card";
import { List, ListRow } from "@kaget/ui/list-row";
import { Notice } from "@kaget/ui/notice";
import { ProgressBar } from "@kaget/ui/progress-bar";
import { useNavigate } from "@tanstack/react-router";
import { Section } from "../../components/section";
import { TextButton } from "../../components/text-button";
import { TextLink } from "../../components/text-link";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { joinNames } from "../../lib/text";
import { useMonth } from "../../lib/today";

const LATEST = 5;

export function BudgetDetail({ budget }: { budget: Budget }) {
  const ledger = useLedger();
  const { format, currency } = useMoney();
  const { month, today, daysLeft } = useMonth();
  const forms = useForms();
  const navigate = useNavigate();
  const mobile = useIsMobile();
  const status = budgetStatus(ledger, budget.id, month);
  const spending = spendingOf(ledger, budget.id, month);
  const over = Math.max(0, -status.left);
  const missing = Math.max(0, budget.amount - status.setAside);

  // Round down to a tidy amount, so spending it every day still fits.
  const tidy = currencies[currency].decimals > 0 ? 10 : 100;
  const daily = Math.floor(status.left / daysLeft / tidy) * tidy;
  const days = daysLeft === 1 ? "today" : `a day for ${daysLeft} days`;

  // What an expense used beyond the budget's own share in that wallet.
  const freeUsed = [...status.wallets]
    .filter(([, share]) => share.spent > share.setAside)
    .map(([walletId, share]) => ({
      name: walletName(ledger, walletId),
      amount: share.spent - share.setAside,
    }));

  const borrowed = ledger.fundings.some(
    (row) => row.kind === "cover" && spending.some(({ record }) => record.id === row.recordId),
  );
  const extra = freeUsed.length > 0 && (
    <Notice>
      The extra {joinNames(freeUsed.map(({ name, amount }) => `${format(amount)} in ${name}`))} came
      from {borrowed ? "other budgets and free money" : "free money"}. Nothing from your goals was
      used.
    </Notice>
  );

  const wallets = [...status.wallets].map(([walletId, { setAside, spent }]) => {
    const name = walletName(ledger, walletId);
    const short = spent - setAside;
    return {
      walletId,
      content: (
        <>
          <div className="flex justify-between gap-8 font-bold">
            <span className="min-w-0 truncate">{name}</span>
            {short > 0 ? (
              <span className="text-danger">{format(short)} over</span>
            ) : (
              <span>{format(-short)} left</span>
            )}
          </div>
          <ProgressBar
            label={`${name} spent`}
            value={setAside > 0 ? spent / setAside : 1}
            tone={short > 0 ? "over" : "share"}
          />
          <span className="text-caption text-muted">
            Set aside {format(setAside)} · spent {format(spent)}
          </span>
        </>
      ),
    };
  });

  // Over budget, a phone shows only what happened and what to do about it.
  if (mobile && over > 0) {
    return (
      <>
        <BalanceHero
          over
          label={`Over in ${monthName(month)}`}
          amount={format(over)}
          caption={`Spent ${format(status.spent)} of ${format(status.setAside)}`}
        />
        {wallets.map(({ walletId, content }) => (
          <Card key={walletId}>{content}</Card>
        ))}
        {extra}
        <div className="mt-auto flex flex-col gap-12">
          <Button onClick={() => forms.open("fund-budget", { id: budget.id })}>
            Add {format(over)} to this budget
          </Button>
          <Button
            variant="plain"
            onClick={() => navigate({ to: "/app/records", search: { q: budget.name } })}
          >
            See spending
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <BalanceHero
        over={over > 0}
        label={`${over > 0 ? "Over" : "Left"} in ${monthName(month)}`}
        amount={format(over || status.left)}
        caption={
          over > 0
            ? `Spent ${format(status.spent)} of ${format(status.setAside)}`
            : [`of ${format(status.setAside)}`, daily > 0 && `about ${format(daily)} ${days}`]
                .filter(Boolean)
                .join(" · ")
        }
      >
        {mobile && (
          <div className="flex-1">
            <ProgressBar
              tone="hero"
              label={`${budget.name} spent`}
              value={status.setAside > 0 ? status.spent / status.setAside : 0}
            />
          </div>
        )}
      </BalanceHero>
      {missing > 0 && (
        <p className="text-caption text-muted">
          {format(missing)} to go to reach your usual {format(budget.amount)}.
        </p>
      )}
      <Section
        title="Gathered from"
        action={
          <TextButton className="md:hidden" onClick={() => forms.open("budget", { id: budget.id })}>
            Edit budget
          </TextButton>
        }
      >
        {status.wallets.size === 0 ? (
          <p className="text-muted">No wallet has set money aside yet.</p>
        ) : (
          <List className="md:p-0">
            {wallets.map(({ walletId, content }) => (
              <div key={walletId} className="flex flex-col gap-6 py-12">
                {content}
              </div>
            ))}
          </List>
        )}
      </Section>
      {extra}
      {spending.length > 0 && (
        <Section
          title="Spending"
          action={
            <TextLink to="/app/records" search={{ q: budget.name }}>
              See all
            </TextLink>
          }
        >
          <List className="md:p-0">
            {spending.slice(0, LATEST).map(({ record, amount }) => (
              <ListRow
                key={record.id}
                onClick={() =>
                  navigate({ to: "/app/records/$recordId", params: { recordId: record.id } })
                }
                title={recordTitle(ledger, record)}
                subtitle={`${record.date === today ? "Today" : formatDate(record.date, today)} · ${walletName(ledger, record.walletId)}`}
                amount={format(-amount, { cents: "always" })}
              />
            ))}
          </List>
        </Section>
      )}
      {mobile ? (
        <div className="flex gap-10 *:flex-1 *:px-10">
          <Button
            variant="dark"
            onClick={() => forms.open("record", { type: "expense", budget: budget.id })}
          >
            Record expense
          </Button>
          <Button variant="plain" onClick={() => forms.open("fund-budget", { id: budget.id })}>
            Change funds
          </Button>
        </div>
      ) : (
        <div className="mt-auto flex flex-col gap-10 pt-14">
          <Button onClick={() => forms.open("fund-budget", { id: budget.id })}>
            {over > 0 ? `Add ${format(over)} to this budget` : "Change funds"}
          </Button>
          <Button variant="outline" onClick={() => forms.open("budget", { id: budget.id })}>
            Edit budget
          </Button>
        </div>
      )}
    </>
  );
}
