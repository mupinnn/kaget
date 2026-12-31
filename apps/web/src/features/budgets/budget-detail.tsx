import { recordTitle, spendingOf, walletName } from "@kaget/core/describe";
import { type Budget, budgetStatus } from "@kaget/core/ledger";
import { currencies } from "@kaget/core/money";
import { formatDate, monthName } from "@kaget/core/month";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { List, ListRow } from "@kaget/ui/list-row";
import { ProgressBar } from "@kaget/ui/progress-bar";
import { useNavigate } from "@tanstack/react-router";
import { Section } from "../../components/section";
import { TextButton } from "../../components/text-button";
import { TextLink } from "../../components/text-link";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";

const LATEST = 5;

export function BudgetDetail({ budget }: { budget: Budget }) {
  const ledger = useLedger();
  const { format, currency } = useMoney();
  const { month, today, daysLeft } = useMonth();
  const forms = useForms();
  const navigate = useNavigate();
  const status = budgetStatus(ledger, budget.id, month);
  const spending = spendingOf(ledger, budget.id, month).slice(0, LATEST);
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

  return (
    <>
      <BalanceHero
        label={`${over > 0 ? "Over" : "Left"} in ${monthName(month)}`}
        amount={format(over || status.left)}
        caption={
          over > 0
            ? `Spent ${format(status.spent)} of ${format(status.setAside)}`
            : [`of ${format(status.setAside)}`, daily > 0 && `about ${format(daily)} ${days}`]
                .filter(Boolean)
                .join(" · ")
        }
      />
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
            {[...status.wallets].map(([walletId, { setAside, spent }]) => {
              const name = walletName(ledger, walletId);
              const short = spent - setAside;
              return (
                <div key={walletId} className="flex flex-col gap-6 py-12">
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
                    tone={short > 0 ? "over" : "budget"}
                  />
                  <span className="text-caption text-muted">
                    Set aside {format(setAside)} · spent {format(spent)}
                  </span>
                </div>
              );
            })}
          </List>
        )}
      </Section>
      {freeUsed.length > 0 && (
        <p className="text-caption text-muted">
          {freeUsed.map(({ name, amount }) => `${format(amount)} in ${name}`).join(" and ")} came
          from outside this budget. Nothing from your goals was used.
        </p>
      )}
      {spending.length > 0 && (
        <Section
          title="Spending"
          action={
            <TextLink to="/records" search={{ q: budget.name }}>
              See all
            </TextLink>
          }
        >
          <List className="md:p-0">
            {spending.map(({ record, amount }) => (
              <ListRow
                key={record.id}
                onClick={() =>
                  navigate({ to: "/records/$recordId", params: { recordId: record.id } })
                }
                title={recordTitle(ledger, record)}
                subtitle={`${record.date === today ? "Today" : formatDate(record.date, today)} · ${walletName(ledger, record.walletId)}`}
                amount={format(-amount, { cents: "always" })}
              />
            ))}
          </List>
        </Section>
      )}
      <div className="flex flex-col gap-10 md:mt-auto md:pt-14">
        <Button
          variant="dark"
          className="md:hidden"
          onClick={() => forms.open("record", { type: "expense", budget: budget.id })}
        >
          Record expense
        </Button>
        <Button onClick={() => forms.open("fund-budget", { id: budget.id })}>
          {over > 0 ? `Add ${format(over)} to this budget` : "Add funds"}
        </Button>
        <Button
          variant="dark"
          className="max-md:hidden"
          onClick={() => forms.open("budget", { id: budget.id })}
        >
          Edit budget
        </Button>
      </div>
    </>
  );
}
