import { walletName } from "@kaget/core/describe";
import { type BudgetStatus, budgetStatus, budgetsIn, sum } from "@kaget/core/ledger";
import { monthName } from "@kaget/core/month";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { BudgetCard } from "@kaget/ui/budget-card";
import { Button } from "@kaget/ui/button";
import { EmptyState } from "@kaget/ui/empty-state";
import { IconButton } from "@kaget/ui/icon-button";
import { EditIcon } from "@kaget/ui/icons";
import { NoBudgetsIllustration } from "@kaget/ui/illustrations";
import { LogoMarkCalm } from "@kaget/ui/logo";
import { cn } from "@kaget/utils/cn";
import { useNavigate } from "@tanstack/react-router";
import { ListDetail, NothingSelected } from "../../components/list-detail";
import { Page } from "../../components/page";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";
import { MonthBanner } from "../month-start/month-banner";
import { NewMonth } from "../month-start/new-month";
import { useChoices } from "../month-start/use-choices";
import { BudgetDetail } from "./budget-detail";
import { PastMonthsLink } from "./past-months-link";

/** Si Kaget is calm while no budget is over. */
export function OnBudget({ small = false }: { small?: boolean }) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col items-center gap-4 font-bold text-lime",
        small ? "text-nav" : "text-caption",
      )}
    >
      <LogoMarkCalm aria-hidden="true" className={small ? "size-[48px]" : "size-[62px]"} />
      On budget
    </div>
  );
}

export function BudgetsPage({ budgetId }: { budgetId?: string }) {
  const ledger = useLedger();
  const { format } = useMoney();
  const { month } = useMonth();
  const forms = useForms();
  const navigate = useNavigate();
  const mobile = useIsMobile();
  const { rows: leftovers } = useChoices();
  const rows = budgetsIn(ledger, month).map((budget) => ({
    budget,
    status: budgetStatus(ledger, budget.id, month),
  }));
  const shown = rows.find(({ budget }) => budget.id === budgetId);
  const selected = shown?.budget;

  if (rows.length === 0) {
    return (
      <Page title="Budgets" extra={<PastMonthsLink />}>
        {/* A one-time budget is gone from the list before its leftover is settled. */}
        <MonthBanner />
        <EmptyState
          illustration={<NoBudgetsIllustration className="w-[300px]" />}
          title="No budgets yet"
          description="Set money aside for food, bills or fun, from one wallet or several."
          action={<Button onClick={() => forms.open("budget")}>New budget</Button>}
        />
      </Page>
    );
  }

  const total = (pick: (status: BudgetStatus) => number) =>
    sum(rows.map(({ status }) => pick(status)));
  const over = rows.filter(({ status }) => status.left < 0);

  if (mobile && !selected && leftovers.length > 0) {
    return (
      <Page title="Budgets" extra={<PastMonthsLink />}>
        <NewMonth budgets={rows.map(({ budget }) => budget)} rows={leftovers} />
      </Page>
    );
  }

  return (
    <ListDetail
      wide
      title={selected?.name}
      page={
        shown && shown.status.left < 0
          ? {
              settings: false,
              bottomBar: false,
              extra: (
                <IconButton
                  label="Edit budget"
                  onClick={() => forms.open("budget", { id: shown.budget.id })}
                >
                  <EditIcon />
                </IconButton>
              ),
            }
          : undefined
      }
      onClose={() => navigate({ to: "/app/budgets" })}
      idleTitle="Budgets"
      idle={
        <>
          <h2 className="font-display text-header-title">{monthName(month)}</h2>
          <BalanceHero
            label="Spent from budgets"
            amount={format(total((status) => status.spent))}
            caption={
              over.length > 0
                ? `Over: ${over.map(({ budget }) => budget.name).join(", ")}`
                : "No budget is over"
            }
          />
          <NothingSelected title="No budget selected">
            Pick a budget to see which wallets it uses.
          </NothingSelected>
        </>
      }
      list={
        <Page
          title="Budgets"
          extra={<PastMonthsLink />}
          action={
            <Button className="h-touch" onClick={() => forms.open("budget")}>
              New budget
            </Button>
          }
        >
          <MonthBanner />
          <BalanceHero
            label="Left to spend"
            // One budget going over doesn't use up what the others have left.
            amount={format(total((status) => Math.max(0, status.left)))}
            caption={`of ${format(total((status) => status.setAside))} budgeted · ${format(total((status) => status.spent))} spent`}
            badge={over.length === 0 && <OnBudget />}
          />
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            {rows.map(({ budget, status }) => {
              const missing = budget.amount - status.setAside;
              return (
                <BudgetCard
                  key={budget.id}
                  className={cn(budget.id === budgetId && "md:ring-2 md:ring-ink")}
                  name={budget.name}
                  spent={
                    status.setAside > 0 ? status.spent / status.setAside : Math.sign(status.spent)
                  }
                  left={format(status.left)}
                  limit={format(status.setAside)}
                  over={status.left < 0 ? format(-status.left) : undefined}
                  wallets={[...status.wallets]
                    .filter(([, share]) => share.setAside > 0)
                    .map(([walletId]) => walletName(ledger, walletId))}
                  note={missing > 0 ? `${format(missing)} to go` : undefined}
                  onClick={() =>
                    navigate({ to: "/app/budgets/$budgetId", params: { budgetId: budget.id } })
                  }
                />
              );
            })}
          </div>
          <Button className="md:hidden" onClick={() => forms.open("budget")}>
            New budget
          </Button>
        </Page>
      }
    >
      {selected && <BudgetDetail budget={selected} />}
    </ListDetail>
  );
}
