import { walletName } from "@kaget/core/describe";
import { budgetStatus, type LeftoverChoice, sum } from "@kaget/core/ledger";
import { addMonths, monthName } from "@kaget/core/month";
import { type Leftover, settleLeftovers } from "@kaget/core/month-start";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Card } from "@kaget/ui/card";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { useState } from "react";
import { useChange, useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import { count } from "../../lib/text";
import { useMonth } from "../../lib/today";
import { leftoverOptions } from "../budgets/budget-form";
import { ChoicesLayout } from "./choices-layout";

export function LeftoversStep({ rows, onBack }: { rows: Leftover[]; onBack: () => void }) {
  const ledger = useLedger();
  const { month, today } = useMonth();
  const { format } = useMoney();
  const save = useChange();
  const [picked, setPicked] = useState<Record<string, LeftoverChoice>>({});

  // A one-time budget has no next month to roll over to.
  const optionsOf = ({ budget }: Leftover) =>
    leftoverOptions.filter(({ value }) => budget.repeats || value === "return");
  const choiceOf = ({ budget }: Leftover) =>
    budget.repeats ? (picked[budget.id] ?? budget.leftover) : "return";
  const total = (choice: LeftoverChoice) =>
    sum(rows.filter((row) => choiceOf(row) === choice).map((row) => row.total));
  const from = [...new Set(rows.flatMap((row) => row.parts.map((part) => part.month)))];
  const name = monthName(month);
  // Usually last month. After a longer break it can be several.
  const past = from.length === 1 && from[0] === addMonths(month, -1) ? monthName(from[0]) : "Past";

  const choices = Object.fromEntries(rows.map((row) => [row.budget.id, choiceOf(row)]));
  // Returned money may also fill gaps, so show the real result.
  const settled = settleLeftovers(ledger, month, choices, today);

  const parts = ({ parts: list }: Leftover) =>
    [...new Set(list.map((part) => part.walletId))]
      .map((id) => {
        const amount = sum(list.filter((part) => part.walletId === id).map((part) => part.amount));
        return `${walletName(ledger, id)} ${format(amount)}`;
      })
      .join(" · ");

  return (
    <ChoicesLayout
      title={`${past} leftovers`}
      intro="Choose for each budget. No money moves between accounts."
      onBack={onBack}
      pending={save.isPending}
      error={save.error}
      onConfirm={() => save.mutate((current) => settleLeftovers(current, month, choices, today))}
      hero={
        <BalanceHero
          label={past === "Past" ? "Left over" : `Left over from ${past}`}
          amount={format(sum(rows.map((row) => row.total)))}
          caption={`in ${count(rows.length, "budget")}`}
        />
      }
      totals={[
        { label: "Returns to free money", short: "To free money", amount: format(total("return")) },
        { label: `Rolls over to ${name}`, short: "Rolled over", amount: format(total("roll")) },
      ]}
      note="Until you confirm, this money stays reserved for its budget."
    >
      {rows.map((row) => {
        const now = budgetStatus(ledger, row.budget.id, month).setAside;
        const after = budgetStatus(settled, row.budget.id, month).setAside;
        return (
          <Card key={row.budget.id} className="gap-10">
            <div className="flex items-center justify-between gap-12">
              <div>
                <h2 className="text-body-strong">{row.budget.name}</h2>
                <p className="text-caption text-muted">{parts(row)}</p>
              </div>
              <span className="text-tile-amount">{format(row.total)}</span>
            </div>
            <ChoiceChips
              even={row.budget.repeats}
              hideLabel
              label={`What to do with ${row.budget.name}`}
              options={optionsOf(row)}
              value={choiceOf(row)}
              onValueChange={(details) => setPicked({ ...picked, [row.budget.id]: details.value })}
            />
            <p className="text-caption text-muted">
              {name} {row.budget.name}{" "}
              {after === now ? `stays ${format(now)}` : `becomes ${format(after)}`}
            </p>
          </Card>
        );
      })}
    </ChoicesLayout>
  );
}
