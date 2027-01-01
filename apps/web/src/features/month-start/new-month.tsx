import { type Budget, budgetStatus, sum } from "@kaget/core/ledger";
import { addMonths, monthName } from "@kaget/core/month";
import type { Leftover } from "@kaget/core/month-start";
import { Card } from "@kaget/ui/card";
import { Link } from "@tanstack/react-router";
import { useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";
import { waitingText } from "./month-banner";

export type NewMonthProps = { budgets: Budget[]; rows: Leftover[] };

/** Budgets on a phone while last month's leftovers wait for a choice. */
export function NewMonth({ budgets, rows }: NewMonthProps) {
  const ledger = useLedger();
  const { month } = useMonth();
  const { format } = useMoney();
  const last = addMonths(month, -1);

  return (
    <>
      <section
        aria-label="New month"
        className="flex flex-col gap-6 rounded-hero bg-panel p-20 text-on-panel [--color-focus:var(--color-lime)]"
      >
        <p className="text-on-ink-muted">New month · action needed</p>
        <h2 className="font-display text-figure-md">
          {format(sum(rows.map((row) => row.total)))} left over
        </h2>
        <p className="text-label font-normal text-on-ink-muted">{waitingText(rows)}</p>
        <Link
          to="/app/month-start"
          className="mt-8 flex h-button items-center justify-center rounded-button bg-lime text-body-strong text-on-lime active:bg-lime-deep"
        >
          Review all
        </Link>
      </section>
      {budgets.map((budget) => {
        const row = rows.find((leftover) => leftover.budget.id === budget.id);
        if (!row) {
          return (
            <Card key={budget.id} className="flex-row justify-between">
              <h3 className="min-w-0 truncate text-body-strong">{budget.name}</h3>
              <span className="shrink-0 text-muted">Nothing left over</span>
            </Card>
          );
        }
        const from = row.parts.every((part) => part.month === last) ? monthName(last) : "earlier";
        return (
          <Link key={budget.id} to="/app/month-start" className="rounded-card">
            <Card className="gap-10">
              <div className="flex items-baseline justify-between gap-8">
                <h3 className="min-w-0 truncate text-body-strong">{budget.name}</h3>
                <span className="shrink-0 text-muted">
                  <b className="text-ink">
                    {format(budgetStatus(ledger, budget.id, month).setAside)}
                  </b>{" "}
                  for {monthName(month)}
                </span>
              </div>
              <div className="flex items-center gap-8 rounded-input bg-warning-bg px-12 py-8 text-label">
                <span aria-hidden="true" className="size-8 rounded-full bg-warning-text" />
                {format(row.total)} left from {from}
                <span className="ml-auto">Choose ›</span>
              </div>
            </Card>
          </Link>
        );
      })}
    </>
  );
}
