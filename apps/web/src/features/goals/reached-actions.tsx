import { archiveGoal, keepGoal } from "@kaget/core/goals";
import { type Goal, goalStatus } from "@kaget/core/ledger";
import { Button } from "@kaget/ui/button";
import { ConfirmSheet } from "@kaget/ui/confirm-sheet";
import { ErrorMessage } from "@kaget/ui/error-message";
import { useState } from "react";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useToday } from "../../lib/today";

/** What to do with a goal that has its money. */
export function ReachedActions({ goal }: { goal: Goal }) {
  const today = useToday();
  const forms = useForms();
  const save = useChange();
  const { formatOpen } = useMoney();
  const { held } = goalStatus(useLedger(), goal);
  const [asking, setAsking] = useState(false);

  return (
    <>
      {save.error && <ErrorMessage role="alert">That could not be saved. Try again.</ErrorMessage>}
      <Button onClick={() => forms.open("goal-reached", { id: goal.id })}>
        I bought it: record the expense
      </Button>
      <Button variant="dark" onClick={() => setAsking(true)}>
        Release to free money
      </Button>
      {!goal.keep && (
        <Button
          variant="outline"
          onClick={() => save.mutate((current) => keepGoal(current, goal.id))}
        >
          Keep it set aside
        </Button>
      )}
      <ConfirmSheet
        open={asking}
        onOpenChange={(details) => setAsking(details.open)}
        title="Release this goal?"
        description={`${formatOpen(held)} becomes free money where it is now, and the goal leaves your list.`}
        confirmLabel="Release"
        onConfirm={() => {
          setAsking(false);
          save.mutate((current) => archiveGoal(current, goal.id, today));
        }}
      />
    </>
  );
}
