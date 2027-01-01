import { monthReport, pastMonths } from "@kaget/core/history";
import { sum } from "@kaget/core/ledger";
import { monthName } from "@kaget/core/month";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Card } from "@kaget/ui/card";
import { IconButton } from "@kaget/ui/icon-button";
import { BackIcon } from "@kaget/ui/icons";
import { ProgressBar } from "@kaget/ui/progress-bar";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Facts } from "../../components/facts";
import { Page } from "../../components/page";
import { useLedger } from "../../data/queries";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";

export function HistoryPage() {
  const ledger = useLedger();
  const { month: current } = useMonth();
  const { format } = useMoney();
  const navigate = useNavigate();
  const mobile = useIsMobile();
  const months = pastMonths(ledger, current);
  const [picked, setPicked] = useState(months.length - 1);
  const month = months[picked];
  const back = () => navigate({ to: "/app/budgets" });

  if (!month) {
    return (
      <Page title="Past months" onBack={back} settings={false} bottomBar={false}>
        <p className="text-muted">Your first month isn’t over yet.</p>
      </Page>
    );
  }

  const rows = monthReport(ledger, month);
  const over = rows.filter((row) => row.spent > row.had).length;
  const hero = (
    <BalanceHero
      label="Spent from budgets"
      amount={format(sum(rows.map((row) => row.spent)))}
      caption={`of ${format(sum(rows.map((row) => row.had)))} budgeted`}
    />
  );

  const picker = (
    <div className="flex items-center justify-between rounded-button bg-surface p-4 md:w-[300px]">
      <IconButton
        className="bg-ground"
        label="Previous month"
        disabled={picked === 0}
        onClick={() => setPicked(picked - 1)}
      >
        <BackIcon />
      </IconButton>
      <h2 aria-live="polite" className="font-display text-section">
        {monthName(month, { year: true })}
      </h2>
      <IconButton
        className="bg-ground"
        label="Next month"
        disabled={picked === months.length - 1}
        onClick={() => setPicked(picked + 1)}
      >
        <BackIcon className="rotate-180" />
      </IconButton>
    </div>
  );

  return (
    <>
      <Page
        title="Past months"
        onBack={back}
        settings={false}
        bottomBar={false}
        action={!mobile && picker}
      >
        {mobile && picker}
        <div className="xl:hidden">{hero}</div>
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          {rows.map(({ budget, had, spent }) => (
            <Card key={budget.id}>
              <div className="flex justify-between gap-12">
                <h3 className="min-w-0 truncate text-body-strong">{budget.name}</h3>
                <span className={spent > had ? "font-bold text-danger" : "font-bold"}>
                  {spent > had ? `${format(spent - had)} over` : `${format(had - spent)} unspent`}
                </span>
              </div>
              <ProgressBar
                label={`${budget.name} spent`}
                value={had > 0 ? spent / had : 1}
                tone={spent > had ? "over" : "share"}
              />
              <p className="text-caption text-muted">
                Spent {format(spent)} of {format(had)}
              </p>
            </Card>
          ))}
        </div>
      </Page>
      <aside
        aria-label={monthName(month)}
        className="flex h-dvh w-[380px] shrink-0 flex-col gap-14 overflow-y-auto bg-surface p-[24px] max-xl:hidden"
      >
        <h2 className="font-display text-header-title">{monthName(month)}</h2>
        {hero}
        <Facts
          rows={[
            ["Budgets kept", String(rows.length - over)],
            ["Budgets over", String(over)],
          ]}
        />
      </aside>
    </>
  );
}
