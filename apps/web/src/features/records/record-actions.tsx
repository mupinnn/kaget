import { budgetNames, walletName } from "@kaget/core/describe";
import type { LedgerRecord } from "@kaget/core/ledger";
import { removeRecord } from "@kaget/core/records";
import { Refusal } from "@kaget/core/rules";
import { Button } from "@kaget/ui/button";
import { ConfirmSheet } from "@kaget/ui/confirm-sheet";
import { ErrorMessage } from "@kaget/ui/error-message";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useExplain } from "../../lib/refusal";
import { joinNames } from "../../lib/text";

export function RecordActions({ record }: { record: LedgerRecord }) {
  const ledger = useLedger();
  const forms = useForms();
  const navigate = useNavigate();
  const explain = useExplain();
  const { formatOpen } = useMoney();
  const remove = useChange();
  const [asking, setAsking] = useState(false);

  const wallet = walletName(ledger, record.walletId);
  const amount = formatOpen(Math.abs(record.amount));
  const goal =
    (record.type === "expense" || record.type === "transfer") &&
    ledger.goals.find(({ id }) => id === record.goalId);
  const gone = ledger.wallets.filter(
    ({ id, deletedAt }) =>
      deletedAt &&
      (id === record.walletId || (record.type === "transfer" && id === record.toWalletId)),
  );

  const undo = () => {
    switch (record.type) {
      case "expense": {
        const budgets = budgetNames(ledger, record);
        const to = goal
          ? ` and to ${goal.name}, which opens again`
          : budgets.length > 0
            ? ` and to ${joinNames(budgets)}`
            : "";
        return `${amount} goes back to ${wallet}${to}.`;
      }
      case "income":
        return `${amount} is taken out of free money in ${wallet}.`;
      case "transfer": {
        const back = `${formatOpen(record.amount + record.fee)} returns to ${wallet} and ${amount} leaves ${walletName(ledger, record.toWalletId)}.`;
        return goal && !goal.archivedAt ? `${back} It is locked for ${goal.name} again.` : back;
      }
      case "adjustment":
        return `${wallet} goes ${record.amount < 0 ? "up" : "down"} by ${amount} and no longer matches the balance you typed.`;
    }
  };

  if (gone.length > 0) {
    return (
      <p className="text-caption text-muted">
        {joinNames(gone.map(({ name }) => name))} was deleted, so this record can’t change.
      </p>
    );
  }

  const editable = record.type !== "adjustment" && !goal;
  const reserved =
    remove.error instanceof Refusal && remove.error.reason.code === "reserved"
      ? remove.error.reason.walletId
      : undefined;

  return (
    <div className="flex flex-col gap-10 md:mt-auto md:pt-14">
      {goal && (
        <p className="text-caption text-muted">
          Made with money from {goal.name}, so it can only be deleted.
        </p>
      )}
      {remove.error && <ErrorMessage role="alert">{explain(remove.error)}</ErrorMessage>}
      {reserved && (
        <Button
          onClick={() => navigate({ to: "/wallets/$walletId", params: { walletId: reserved } })}
        >
          See what is set aside
        </Button>
      )}
      {editable && (
        <Button
          variant="dark"
          onClick={() => {
            const split = record.type === "expense" && record.items;
            forms.open(split ? "split" : "record", { id: record.id });
          }}
        >
          Edit record
        </Button>
      )}
      <Button variant="danger" onClick={() => setAsking(true)}>
        Delete
      </Button>
      <ConfirmSheet
        open={asking}
        onOpenChange={(details) => setAsking(details.open)}
        title="Delete this record?"
        description={undo()}
        confirmLabel="Delete record"
        onConfirm={() => {
          setAsking(false);
          // The page leaves by itself once the record is gone.
          remove.mutate((current) => removeRecord(current, record.id));
        }}
      />
    </div>
  );
}
