import { walletName } from "@kaget/core/describe";
import { type Ledger, sum, walletBalance } from "@kaget/core/ledger";
import type { MonthKey } from "@kaget/core/month";
import { applyFill, planFill, shortfalls } from "@kaget/core/month-start";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { Facts } from "../../components/facts";
import { Form } from "../../components/form";
import { Question } from "../../components/question";
import { useChange, useLedger } from "../../data/queries";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";
import type { Received } from "../records/income-form";

/** Gaps that the free money in a wallet can now close. */
export const fillsFrom = (ledger: Ledger, month: MonthKey, walletId: string) =>
  planFill(
    ledger,
    shortfalls(ledger, month).filter((gap) => gap.walletId === walletId),
  );

export type FillGapProps = {
  /** What was just saved. */
  received: Received;
  onDone: () => void;
};

/** Offers to fill this month's gaps after money arrived in a short wallet. */
export function FillGap({ received, onDone }: FillGapProps) {
  const { what, walletId, amount } = received;
  const ledger = useLedger();
  const mobile = useIsMobile();
  const { month, today } = useMonth();
  const { formatOpen } = useMoney();
  const save = useChange();
  const fills = fillsFrom(ledger, month, walletId);
  const total = sum(fills.map((fill) => fill.amount));
  const { free } = walletBalance(ledger, walletId);
  const wallet = walletName(ledger, walletId);
  const only = fills.length === 1 ? fills[0] : undefined;
  const missing = sum(fills.map((fill) => fill.gap.short));

  return (
    <>
      {mobile ? (
        <BalanceHero
          label={`${what} saved`}
          amount={formatOpen(amount, { cents: "always", sign: "always" })}
          caption={`${wallet} now has ${formatOpen(free)} free`}
        />
      ) : (
        <p role="status" className="text-muted">
          {what} saved. {wallet} now has {formatOpen(free)} free.
        </p>
      )}
      <Question
        title={only ? `Fill the gap in ${only.gap.name}?` : `Fill ${fills.length} gaps?`}
        onClose={onDone}
      >
        <Form
          submit={`Set aside ${formatOpen(total)}`}
          pending={save.isPending}
          error={save.error}
          onSubmit={() =>
            save.mutate(
              (current) => applyFill(current, fillsFrom(current, month, walletId), month, today),
              { onSuccess: onDone },
            )
          }
          after={
            <>
              <Button variant="outline" onClick={onDone}>
                Not now
              </Button>
              <p className="text-center text-caption text-muted">
                No money moves. We ask again next time money arrives.
              </p>
            </>
          }
        >
          <p className="text-muted">
            {only ? only.gap.name : "Together they are"}
            {only && " is"} {formatOpen(missing)} short this month because {wallet} had too little
            free. It has {total < missing ? "some" : "enough"} now.
          </p>
          <Facts
            rows={[
              ...fills.map(({ gap }): [string, string] => [
                `Set aside for ${gap.name}`,
                `${formatOpen(gap.done)} of ${formatOpen(gap.wanted)}`,
              ]),
              [`Take from ${wallet}`, formatOpen(total)],
              ["Free there after", formatOpen(free - total)],
            ]}
          />
        </Form>
      </Question>
    </>
  );
}
