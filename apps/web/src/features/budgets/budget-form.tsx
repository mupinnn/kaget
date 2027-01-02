import { addBudget, deleteBudget, editBudget, scaleSplit } from "@kaget/core/budgets";
import { type LeftoverChoice, sum } from "@kaget/core/ledger";
import { moneyToText, parseMoney } from "@kaget/core/money";
import { MAX_NAME_LENGTH, newId } from "@kaget/core/setup";
import { Button } from "@kaget/ui/button";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { ConfirmSheet } from "@kaget/ui/confirm-sheet";
import { TextField } from "@kaget/ui/text-field";
import { Toggle } from "@kaget/ui/toggle";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { FieldCard, Form, MoneyField } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";

export const leftoverOptions: { value: LeftoverChoice; label: string }[] = [
  { value: "return", label: "Return to free" },
  { value: "roll", label: "Roll over" },
];

export function BudgetForm() {
  const ledger = useLedger();
  const { today, month } = useMonth();
  const { currency, formatOpen } = useMoney();
  const { search, open, close } = useForms();
  const navigate = useNavigate();
  const save = useChange();
  const remove = useChange();

  // The form starts from the budget as it was when it opened.
  const [budget] = useState(() => ledger.budgets.find(({ id }) => id === search.id));
  const [name, setName] = useState(budget?.name ?? "");
  const [amount, setAmount] = useState(budget ? moneyToText(budget.amount, currency) : "");
  const [repeats, setRepeats] = useState(budget?.repeats ?? true);
  const [leftover, setLeftover] = useState<LeftoverChoice>(
    budget?.leftover ?? ledger.settings?.leftover ?? "return",
  );
  const [fill, setFill] = useState(true);
  const [asking, setAsking] = useState(false);

  const input = { name, amount: parseMoney(amount, currency), repeats, leftover };
  // What the saved split becomes with the amount as typed.
  const monthly = budget?.split
    ? sum(Object.values(scaleSplit(budget.split, budget.amount, input.amount)))
    : 0;
  const submit = () => {
    if (budget) {
      save.mutate(
        (current) => editBudget(current, budget.id, { ...input, stopFill: !fill }, month),
        {
          onSuccess: close,
        },
      );
    } else {
      const id = newId();
      save.mutate((current) => addBudget(current, id, input, month), {
        onSuccess: () => open("fund-budget", { id }),
      });
    }
  };

  return (
    <Form
      submit={budget ? "Save changes" : "Choose wallets"}
      disabled={!name.trim() || input.amount <= 0}
      pending={save.isPending}
      error={save.error ?? remove.error}
      onSubmit={submit}
      before={
        budget && (
          <>
            <Button variant="danger" onClick={() => setAsking(true)}>
              Delete budget
            </Button>
            <ConfirmSheet
              open={asking}
              onOpenChange={(details) => setAsking(details.open)}
              title="Delete this budget?"
              description="Its unspent money returns to free in each wallet. Past records stay."
              confirmLabel="Delete budget"
              onConfirm={() =>
                remove.mutate((current) => deleteBudget(current, budget.id, today), {
                  // Its own page is gone too.
                  onSuccess: () => navigate({ to: "/app/budgets", search: {}, replace: true }),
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
          label="Budget name"
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </FieldCard>
      <FieldCard>
        <MoneyField
          label={repeats ? "Amount each month" : "Amount"}
          help={budget && "Counts from next month. For this month, use Change funds."}
          value={amount}
          onChange={setAmount}
        />
      </FieldCard>
      <FieldCard>
        <ChoiceChips
          label="Repeats"
          options={[
            { value: "month", label: "Every month" },
            { value: "once", label: "Just once" },
          ]}
          value={repeats ? "month" : "once"}
          onValueChange={(details) => setRepeats(details.value === "month")}
        />
      </FieldCard>
      {repeats && (
        <FieldCard>
          <ChoiceChips
            label="At month end, suggest"
            options={leftoverOptions}
            value={leftover}
            onValueChange={(details) => setLeftover(details.value)}
          />
        </FieldCard>
      )}
      {repeats && budget?.split && (
        <FieldCard className="py-0">
          <Toggle
            label={`Fill ${formatOpen(monthly)} every month`}
            checked={fill}
            onCheckedChange={(details) => setFill(details.checked)}
          />
        </FieldCard>
      )}
      {!budget && (
        <p className="text-caption text-muted">Next, choose which wallets the money comes from.</p>
      )}
    </Form>
  );
}
