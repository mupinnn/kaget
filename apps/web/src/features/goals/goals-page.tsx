import { walletName } from "@kaget/core/describe";
import { activeGoals, goalStatus, sum } from "@kaget/core/ledger";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { EmptyState } from "@kaget/ui/empty-state";
import { GoalCard } from "@kaget/ui/goal-card";
import { IconButton } from "@kaget/ui/icon-button";
import { EditIcon } from "@kaget/ui/icons";
import { NoGoalsIllustration } from "@kaget/ui/illustrations";
import { cn } from "@kaget/utils/cn";
import { useNavigate } from "@tanstack/react-router";
import { ListDetail, NothingSelected } from "../../components/list-detail";
import { Page } from "../../components/page";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { joinNames } from "../../lib/text";
import { GoalDetail } from "./goal-detail";

export function GoalsPage({ goalId }: { goalId?: string }) {
  const ledger = useLedger();
  const { format } = useMoney();
  const forms = useForms();
  const navigate = useNavigate();
  const rows = activeGoals(ledger).map((goal) => ({ goal, status: goalStatus(ledger, goal) }));
  const selected = rows.find(({ goal }) => goal.id === goalId);
  const reached = selected?.status.reached;

  if (rows.length === 0) {
    return (
      <Page title="Goals">
        <EmptyState
          illustration={<NoGoalsIllustration className="w-[300px]" />}
          title="No goals yet"
          description="Lock money away until you reach a target. You can withdraw any time."
          action={<Button onClick={() => forms.open("goal")}>New goal</Button>}
        />
      </Page>
    );
  }

  const count = `${rows.length} ${rows.length === 1 ? "goal" : "goals"}`;

  return (
    <ListDetail
      wide
      title={selected?.goal.name}
      page={{
        settings: !reached,
        bottomBar: false,
        extra: reached && (
          <IconButton
            label="Edit goal"
            onClick={() => forms.open("goal", { id: selected.goal.id })}
          >
            <EditIcon />
          </IconButton>
        ),
      }}
      onClose={() => navigate({ to: "/app/goals" })}
      idleTitle="Goals"
      idle={
        <>
          <h2 className="font-display text-header-title">All goals</h2>
          <BalanceHero
            label="Still to save"
            amount={format(sum(rows.map(({ status }) => status.remaining)))}
            caption={`for ${count}`}
          />
          <NothingSelected title="No goal selected">
            Pick a goal to see where its money is held.
          </NothingSelected>
        </>
      }
      list={
        <Page
          title="Goals"
          action={
            <Button className="h-touch" onClick={() => forms.open("goal")}>
              New goal
            </Button>
          }
        >
          <BalanceHero
            label="Locked away"
            amount={format(sum(rows.map(({ status }) => status.held)))}
            caption="Not counted as free money · withdraw any time"
          />
          <div className="grid gap-14 md:grid-cols-2 md:gap-16">
            {rows.map(({ goal, status }) => (
              <GoalCard
                key={goal.id}
                className={cn(goal.id === goalId && "md:ring-2 md:ring-ink")}
                name={goal.name}
                progress={status.held / goal.target}
                saved={format(status.held)}
                target={format(goal.target)}
                remaining={[
                  status.reached ? "Goal reached" : `${format(status.remaining)} to go`,
                  status.wallets.size > 0 &&
                    `from ${joinNames([...status.wallets.keys()].map((id) => walletName(ledger, id)))}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                locked={!status.reached}
                onClick={() => navigate({ to: "/app/goals/$goalId", params: { goalId: goal.id } })}
              />
            ))}
          </div>
          <Button className="md:hidden" onClick={() => forms.open("goal")}>
            New goal
          </Button>
        </Page>
      }
    >
      {selected && <GoalDetail goal={selected.goal} />}
    </ListDetail>
  );
}
