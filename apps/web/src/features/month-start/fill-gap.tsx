import { walletName } from "@kaget/core/describe";
import { type Ledger, sum, walletBalance } from "@kaget/core/ledger";
import type { MonthKey } from "@kaget/core/month";
import { applyFill, planFill, shortfalls } from "@kaget/core/month-start";
import { Button } from "@kaget/ui/button";
import { Facts } from "../../components/facts";
import { Form } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";

/** Gaps that the free money in a wallet can now close. */
export const fillsFrom = (ledger: Ledger, month: MonthKey, walletId: string) =>
  planFill(
    ledger,
    shortfalls(ledger, month).filter((gap) => gap.walletId === walletId),
  );

/** Offers to fill this month's gaps after money arrived in a short wallet. */
export function FillGap({ walletId, onDone }: { walletId: string; onDone: () => void }) {
  const ledger = useLedger();
  const { month, today } = useMonth();
  const { formatOpen } = useMoney();
  const save = useChange();
  const fills = fillsFrom(ledger, month, walletId);
  const total = sum(fills.map((fill) => fill.amount));
  const { free } = walletBalance(ledger, walletId);
  const wallet = walletName(ledger, walletId);

  return (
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
      actions={
        <Button variant="dark" onClick={onDone}>
          Not now
        </Button>
      }
    >
      <p role="status" className="text-muted">
        Saved. {wallet} now has {formatOpen(free)} free.
      </p>
      <h3 className="font-display text-sheet-title">
        {fills.length === 1
          ? `Fill the gap in ${fills[0]?.gap.name}?`
          : `Fill ${fills.length} gaps?`}
      </h3>
      <p className="text-muted">
        {wallet} had too little free money when the month started. It has enough now.
      </p>
      <Facts
        rows={[
          ...fills.map((fill): [string, string] => [
            `${fill.gap.name}, ${formatOpen(fill.gap.short)} short`,
            formatOpen(fill.amount),
          ]),
          ["Free there after", formatOpen(free - total)],
        ]}
      />
      <p className="text-caption text-muted">
        No money moves. We ask again next time money arrives.
      </p>
    </Form>
  );
}
