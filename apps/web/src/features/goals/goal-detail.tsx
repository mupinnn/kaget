import { walletName } from "@kaget/core/describe";
import { type Goal, goalStatus, sum } from "@kaget/core/ledger";
import { formatDate, monthName, monthOf } from "@kaget/core/month";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { GoalRing } from "@kaget/ui/goal-ring";
import { List, ListRow } from "@kaget/ui/list-row";
import { ProgressBar } from "@kaget/ui/progress-bar";
import { cn } from "@kaget/utils/cn";
import { Facts } from "../../components/facts";
import { Section } from "../../components/section";
import { TextButton } from "../../components/text-button";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { useToday } from "../../lib/today";
import { ReachedActions } from "./reached-actions";

const LATEST = 6;

export function GoalDetail({ goal }: { goal: Goal }) {
  const ledger = useLedger();
  const today = useToday();
  const { format } = useMoney();
  const forms = useForms();
  const mobile = useIsMobile();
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

  const message = reached
    ? "Your money is unlocked. What would you like to do?"
    : "Locked from spending. You can withdraw any time.";

  return (
    <>
      {mobile ? (
        <>
          <GoalRing
            label={goal.name}
            progress={held / goal.target}
            saved={format(held)}
            target={format(goal.target)}
            locked={!reached}
          />
          {reached ? (
            <div className="text-center">
              <h2 className="font-display text-screen-title">Goal reached</h2>
              <p className="text-muted">{message}</p>
            </div>
          ) : (
            <div className="rounded-card bg-lime px-16 py-14 text-label font-normal text-on-lime">
              <p className="text-section">{format(remaining)} to go</p>
              <p>{message}</p>
              {plan.length > 0 && <p>{plan.join(" · ")}</p>}
            </div>
          )}
        </>
      ) : (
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
            {message}
            {plan.length > 0 && <span className="block">{plan.join(" · ")}</span>}
          </p>
        </>
      )}
      {mobile && reached ? (
        <Facts
          rows={[...wallets].map(([id, amount]) => [
            `In ${walletName(ledger, id)}`,
            format(amount),
          ])}
        />
      ) : (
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
                  subtitle={mobile && "Locked"}
                  amount={format(amount)}
                />
              ))}
            </List>
          )}
        </Section>
      )}
      {/* A reached goal on a phone is about what to do next. */}
      {moves.length > 0 && !(mobile && reached) && (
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
      <div
        className={cn(
          "flex flex-col gap-10 md:mt-auto md:pt-14",
          reached ? "max-md:mt-auto" : "max-md:flex-row max-md:*:w-auto max-md:*:flex-1",
        )}
      >
        {reached && <ReachedActions goal={goal} />}
        {/* Finish or keep a reached goal first. */}
        {(!reached || goal.keep) && (
          <Button
            variant={reached ? "outline" : "dark"}
            onClick={() => forms.open("add-to-goal", { id: goal.id })}
          >
            Add to goal
          </Button>
        )}
        {held > 0 && (!reached || goal.keep) && (
          <Button variant="outline" onClick={() => forms.open("withdraw", { id: goal.id })}>
            Withdraw
          </Button>
        )}
      </div>
    </>
  );
}
