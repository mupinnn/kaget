import { walletName } from "@kaget/core/describe";
import { activeWallets, sum, walletBalance } from "@kaget/core/ledger";
import { addMonths, monthName } from "@kaget/core/month";
import {
  planFill,
  resolveShortfalls,
  type Shortfall,
  type ShortfallChoice,
} from "@kaget/core/month-start";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Card } from "@kaget/ui/card";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { useState } from "react";
import { Facts } from "../../components/facts";
import { useChange, useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";
import { ChoicesLayout } from "./choices-layout";

const count = (amount: number, word: string) => `${amount} ${word}${amount === 1 ? "" : "s"}`;

export type ShortfallsStepProps = {
  gaps: Shortfall[];
  onBack: () => void;
  onDone: () => void;
};

export function ShortfallsStep({ gaps, onBack, onDone }: ShortfallsStepProps) {
  const ledger = useLedger();
  const { month, today } = useMonth();
  const { format } = useMoney();
  const save = useChange();
  // A wallet id, "skip" or "later".
  const [picked, setPicked] = useState<Record<string, string>>({});
  const choiceOf = (gap: Shortfall) => picked[gap.key] ?? "later";
  const usesWallet = (gap: Shortfall) => !["skip", "later"].includes(choiceOf(gap));

  const fills = planFill(ledger, gaps.filter(usesWallet), choiceOf);
  const filledFor = (gap: Shortfall) => fills.find((fill) => fill.gap.key === gap.key)?.amount ?? 0;
  const total = sum(gaps.map((gap) => gap.short));
  const filled = sum(fills.map((fill) => fill.amount));
  const ids = (kind: Shortfall["kind"]) =>
    new Set(gaps.filter((gap) => gap.kind === kind).map((gap) => gap.id)).size;
  const next = monthName(addMonths(month, 1));

  const result = (gap: Shortfall) => {
    const choice = choiceOf(gap);
    if (choice === "skip") return `Stays short this month. Nothing carries to ${next}.`;
    if (choice === "later") return "Stays on your list. We ask again when money arrives.";
    const amount = filledFor(gap);
    const rest = gap.short - amount;
    return `Takes ${format(amount)} from ${walletName(ledger, choice)}, which has ${format(walletBalance(ledger, choice).free)} free${rest > 0 ? `. ${format(rest)} stays short` : ""}.`;
  };

  const confirm = () => {
    const choices = Object.fromEntries(
      gaps.map((gap): [string, ShortfallChoice] => {
        const choice = choiceOf(gap);
        return [gap.key, choice === "skip" || choice === "later" ? choice : { walletId: choice }];
      }),
    );
    save.mutate((current) => resolveShortfalls(current, month, choices, today), {
      onSuccess: onDone,
    });
  };

  return (
    <ChoicesLayout
      title={`${monthName(month)} is short`}
      intro="We set aside what was free. No money moved between accounts."
      onBack={onBack}
      pending={save.isPending}
      error={save.error}
      onConfirm={confirm}
      summary={
        <>
          <BalanceHero
            label="Short this month"
            amount={format(total)}
            caption={`in ${[
              ids("budget") > 0 && count(ids("budget"), "budget"),
              ids("goal") > 0 && count(ids("goal"), "goal"),
            ]
              .filter(Boolean)
              .join(" and ")}`}
          />
          <Facts
            rows={[
              ["Filled now", format(filled)],
              ["Still short", format(total - filled)],
            ]}
          />
          <p className="text-caption text-muted">
            What stays short ends with {monthName(month)}. It is not added to {next}.
          </p>
        </>
      }
    >
      {gaps.map((gap) => (
        <Card key={gap.key} className="gap-10">
          <div className="flex items-start justify-between gap-12">
            <div>
              <h2 className="text-body-strong">
                {gap.name} {gap.kind}
              </h2>
              <p className="text-caption text-muted">
                {walletName(ledger, gap.walletId)}: {format(gap.done)} of {format(gap.wanted)} set
                aside
              </p>
            </div>
            <span className="font-bold text-warning-text">{format(gap.short)} short</span>
          </div>
          <ChoiceChips
            label={`What to do with ${gap.name}`}
            options={[
              ...activeWallets(ledger)
                .filter(({ id }) => walletBalance(ledger, id).free > 0)
                .map(({ id, name }) => ({ value: id, label: `Use ${name}` })),
              { value: "skip", label: "Skip month" },
              { value: "later", label: "Decide later" },
            ]}
            value={choiceOf(gap)}
            onValueChange={(details) => setPicked({ ...picked, [gap.key]: details.value })}
          />
          <p className="text-caption text-muted">{result(gap)}</p>
        </Card>
      ))}
    </ChoicesLayout>
  );
}
