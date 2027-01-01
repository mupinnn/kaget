import { type CoverOption, takeFrom } from "@kaget/core/rules";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { CheckCard } from "@kaget/ui/check-card";
import { useState } from "react";
import { Form } from "../../components/form";
import { Question } from "../../components/question";
import { Section } from "../../components/section";
import { useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";

export type ChooseBudgetsProps = {
  /** What free money can't pay. */
  short: number;
  options: CoverOption[];
  /** "$400 expense with no budget. Second Bank has $302 free." */
  why: string;
  pending: boolean;
  error: Error | null;
  /** Budget ids in the order they were picked. */
  onSave: (budgetIds: string[]) => void;
  onBack: () => void;
};

/** Asks which budgets give up money for an expense that free money can't pay. */
export function ChooseBudgets({
  short,
  options,
  why,
  pending,
  error,
  onSave,
  onBack,
}: ChooseBudgetsProps) {
  const ledger = useLedger();
  const { formatOpen } = useMoney();
  const [picked, setPicked] = useState<string[]>([]);

  const pickedOptions = picked.flatMap(
    (id) => options.find((option) => option.budgetId === id) ?? [],
  );
  const { taken, short: missing } = takeFrom(pickedOptions, short);

  return (
    <Question full title="Use budgeted money?" onClose={onBack}>
      <Form
        submit={missing > 0 ? "Pick enough to cover it" : "Save expense"}
        disabled={missing > 0}
        pending={pending}
        error={error}
        onSubmit={() => onSave(picked)}
        after={
          <Button variant="outline" onClick={onBack}>
            Change the expense
          </Button>
        }
      >
        <BalanceHero label="Still to cover" amount={formatOpen(missing)} caption={why} />
        <Section title={`Take the other ${formatOpen(short)} from`}>
          {options.map(({ budgetId, available }) => {
            const take = taken.find(({ option }) => option.budgetId === budgetId)?.amount ?? 0;
            const checked = picked.includes(budgetId);
            return (
              <CheckCard
                key={budgetId}
                className="md:bg-ground"
                label={ledger.budgets.find((budget) => budget.id === budgetId)?.name ?? "Budget"}
                detail={
                  take > 0
                    ? `${formatOpen(available)} now, ${formatOpen(available - take)} after`
                    : `${formatOpen(available)} left in this wallet`
                }
                amount={take > 0 && formatOpen(take)}
                checked={checked}
                // Another one adds nothing once the expense is covered.
                disabled={!checked && missing === 0}
                onCheckedChange={() =>
                  setPicked(
                    checked ? picked.filter((id) => id !== budgetId) : [...picked, budgetId],
                  )
                }
              />
            );
          })}
        </Section>
        <p className="text-caption text-muted">
          The budget you pick gets smaller by that amount. Goal money is not touched.
        </p>
      </Form>
    </Question>
  );
}
