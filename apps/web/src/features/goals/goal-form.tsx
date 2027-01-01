import { walletName } from "@kaget/core/describe";
import { addGoal, archiveGoal, editGoal } from "@kaget/core/goals";
import { goalStatus, sum } from "@kaget/core/ledger";
import { moneyToText, parseMoney } from "@kaget/core/money";
import { MAX_NAME_LENGTH, newId } from "@kaget/core/setup";
import { Button } from "@kaget/ui/button";
import { ConfirmSheet } from "@kaget/ui/confirm-sheet";
import { DateField } from "@kaget/ui/date-field";
import { TextField } from "@kaget/ui/text-field";
import { Toggle } from "@kaget/ui/toggle";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { FieldCard, Form, MoneyField } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { joinNames } from "../../lib/text";
import { useToday } from "../../lib/today";

export function GoalForm() {
  const ledger = useLedger();
  const today = useToday();
  const { currency, formatOpen } = useMoney();
  const { search, open, close } = useForms();
  const navigate = useNavigate();
  const save = useChange();
  const remove = useChange();

  // The form starts from the goal as it was when it opened.
  const [goal] = useState(() => ledger.goals.find(({ id }) => id === search.id));
  const [name, setName] = useState(goal?.name ?? "");
  const [target, setTarget] = useState(goal ? moneyToText(goal.target, currency) : "");
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? "");
  const [monthly, setMonthly] = useState(true);
  const [asking, setAsking] = useState(false);

  const status = goal && goalStatus(ledger, goal);
  const held = formatOpen(status?.held ?? 0);
  const deleteLabel = status?.held ? `Delete goal and release ${held}` : "Delete goal";

  const input = {
    name,
    target: parseMoney(target, currency),
    targetDate: targetDate || undefined,
  };
  const submit = () => {
    if (goal) {
      save.mutate((current) => editGoal(current, goal.id, { ...input, stopMonthly: !monthly }), {
        onSuccess: close,
      });
    } else {
      const id = newId();
      save.mutate((current) => addGoal(current, id, input), {
        onSuccess: () => open("add-to-goal", { id }),
      });
    }
  };

  return (
    <Form
      submit={goal ? "Save changes" : "Add first money"}
      disabled={!name.trim() || input.target <= 0}
      pending={save.isPending}
      error={save.error ?? remove.error}
      onSubmit={submit}
      before={
        goal && (
          <>
            <Button variant="danger" onClick={() => setAsking(true)}>
              {deleteLabel}
            </Button>
            <ConfirmSheet
              open={asking}
              onOpenChange={(details) => setAsking(details.open)}
              title="Delete this goal?"
              description={
                status?.held
                  ? `${held} returns to free money in ${joinNames([...status.wallets.keys()].map((id) => walletName(ledger, id)))}.`
                  : "It holds no money."
              }
              confirmLabel="Delete goal"
              onConfirm={() =>
                remove.mutate((current) => archiveGoal(current, goal.id, today), {
                  // Its own page is gone too.
                  onSuccess: () => navigate({ to: "/app/goals", search: {}, replace: true }),
                  onError: () => setAsking(false),
                })
              }
            />
          </>
        )
      }
    >
      <FieldCard>
        <TextField
          label="Goal name"
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </FieldCard>
      <FieldCard>
        <MoneyField label="Target amount" value={target} onChange={setTarget} />
      </FieldCard>
      <FieldCard>
        <DateField
          label="Target date, optional"
          clearLabel="Remove date"
          min={today}
          value={targetDate}
          onValueChange={setTargetDate}
        />
      </FieldCard>
      {goal?.monthly && (
        <FieldCard className="py-0">
          <Toggle
            label={`Add ${formatOpen(sum(Object.values(goal.monthly)))} every month`}
            checked={monthly}
            onCheckedChange={(details) => setMonthly(details.checked)}
          />
        </FieldCard>
      )}
      {!goal && (
        <p className="text-label font-normal text-muted">
          Money you add is locked from spending. You can withdraw any time.
        </p>
      )}
    </Form>
  );
}
