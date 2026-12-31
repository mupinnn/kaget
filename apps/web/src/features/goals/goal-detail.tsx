import { walletName } from "@kaget/core/describe";
import { type Goal, goalStatus, sum } from "@kaget/core/ledger";
import { formatDate, monthName, monthOf } from "@kaget/core/month";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { List, ListRow } from "@kaget/ui/list-row";
import { ProgressBar } from "@kaget/ui/progress-bar";
import { Section } from "../../components/section";
import { TextButton } from "../../components/text-button";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useToday } from "../../lib/today";
import { ReachedActions } from "./reached-actions";

const LATEST = 6;

export function GoalDetail({ goal }: { goal: Goal }) {
  const ledger = useLedger();
  const today = useToday();
  const { format } = useMoney();
  const forms = useForms();
  const { held, wallets, remaining, reached } = goalStatus(ledger, goal);
  const starts = ledger.settings?.monthStarts ?? [];
  const monthly = sum(Object.values(goal.monthly ?? {}));

  const moves = ledger.goalMoves
    .filter((move) => move.goalId === goal.id)
    // Later entries come first within a day too.
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, LATEST);
  const plan = [
    monthly > 0 && `Adds ${format(monthly)} every month`,
    goal.targetDate && `Target date ${formatDate(goal.targetDate, today)}`,
  ].filter(Boolean);

  return (
    <>
      <BalanceHero
        label={reached ? "Goal reached" : "Locked for this goal"}
        amount={format(held)}
        caption={`of ${format(goal.target)}${reached ? "" : ` · ${format(remaining)} to go`}`}
      >
        <div className="flex-1">
          <ProgressBar label={`${goal.name} saved`} value={held / goal.target} tone="goal" />
        </div>
      </BalanceHero>
      <p className="text-caption text-muted">
        {reached
          ? "Your money is unlocked. What would you like to do?"
          : "Locked from spending. You can withdraw any time."}
        {plan.length > 0 && <span className="block">{plan.join(" · ")}</span>}
      </p>
      <Section
        title="Held in"
        action={
          <TextButton onClick={() => forms.open("goal", { id: goal.id })}>Edit goal</TextButton>
        }
      >
        {wallets.size === 0 ? (
          <p className="text-muted">No money added yet.</p>
        ) : (
          <List className="md:p-0">
            {[...wallets].map(([walletId, amount]) => (
              <ListRow
                key={walletId}
                title={walletName(ledger, walletId)}
                amount={format(amount)}
              />
            ))}
          </List>
        )}
      </Section>
      {moves.length > 0 && (
        <Section title="Contributions">
          <List className="md:p-0">
            {moves.map((move) => (
              <ListRow
                key={move.id}
                title={
                  move.amount < 0 ? "Withdrawn" : `${monthName(monthOf(move.date, starts))} top-up`
                }
                subtitle={`${move.date === today ? "Today" : formatDate(move.date, today)} · ${walletName(ledger, move.walletId)}`}
                amount={format(move.amount, { sign: "always" })}
              />
            ))}
          </List>
        </Section>
      )}
      <div className="flex flex-col gap-10 md:mt-auto md:pt-14">
        {reached && <ReachedActions goal={goal} />}
        {/* Finish or keep a reached goal first. */}
        {(!reached || goal.keep) && (
          <Button
            variant={reached ? "add" : "primary"}
            onClick={() => forms.open("add-to-goal", { id: goal.id })}
          >
            Add to goal
          </Button>
        )}
        {held > 0 && (!reached || goal.keep) && (
          <Button variant="dark" onClick={() => forms.open("withdraw", { id: goal.id })}>
            Withdraw
          </Button>
        )}
      </div>
    </>
  );
}
