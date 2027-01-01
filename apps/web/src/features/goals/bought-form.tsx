import { walletName } from "@kaget/core/describe";
import { buyGoal, withdrawPlan } from "@kaget/core/goals";
import { activeWallets, type Goal, goalStatus, walletBalance } from "@kaget/core/ledger";
import { moneyToText, parseMoney } from "@kaget/core/money";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { DateField } from "@kaget/ui/date-field";
import { Notice } from "@kaget/ui/notice";
import { TextField } from "@kaget/ui/text-field";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { FieldCard, Form, MoneyField } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { joinNames } from "../../lib/text";
import { useToday } from "../../lib/today";
import { MAX_NOTE_LENGTH } from "../records/record-draft";

export function BoughtForm() {
  const { search } = useForms();
  const ledger = useLedger();
  // Saving ends the goal, so keep it for as long as the form is open.
  const [goal] = useState(() =>
    ledger.goals.find((row) => row.id === search.id && !row.archivedAt),
  );
  return goal ? <Bought goal={goal} /> : <p>This goal no longer exists.</p>;
}

function Bought({ goal }: { goal: Goal }) {
  const ledger = useLedger();
  const today = useToday();
  const navigate = useNavigate();
  const save = useChange();
  const { currency, formatOpen } = useMoney();
  const { held, wallets: heldIn } = goalStatus(ledger, goal);
  const wallets = activeWallets(ledger);
  const most = [...heldIn].sort(([, a], [, b]) => b - a)[0]?.[0];

  const [text, setText] = useState(moneyToText(held, currency));
  const [walletId, setWalletId] = useState(most ?? wallets[0]?.id ?? "");
  const [note, setNote] = useState(goal.name);
  const [date, setDate] = useState(today);

  const amount = parseMoney(text, currency);
  const wallet = walletName(ledger, walletId);
  const extra = Math.max(0, amount - held);
  const free = walletBalance(ledger, walletId).free;
  const moves = withdrawPlan(ledger, goal, Math.min(amount, held), walletId).filter(
    (take) => take.walletId !== walletId,
  );

  return (
    <Form
      submit={`Record ${formatOpen(amount)}`}
      disabled={amount <= 0 || extra > free}
      pending={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate((current) => buyGoal(current, goal.id, { walletId, amount, date, note }), {
          // The goal's own page is gone too.
          onSuccess: () => navigate({ to: "/app/goals", search: {}, replace: true }),
        })
      }
    >
      <FieldCard>
        <MoneyField
          label="What it cost"
          value={text}
          onChange={setText}
          help={
            extra > 0
              ? `${formatOpen(extra)} more than the goal holds. It comes from free money in ${wallet}.`
              : amount > 0 && amount < held
                ? `The other ${formatOpen(held - amount)} becomes free money.`
                : undefined
          }
          error={extra > free && `${wallet} has only ${formatOpen(free)} free besides the goal`}
        />
      </FieldCard>
      <FieldCard>
        <ChoiceChips
          label="Paid with"
          options={wallets.map(({ id, name }) => ({ value: id, label: name }))}
          value={walletId}
          onValueChange={(details) => setWalletId(details.value)}
        />
      </FieldCard>
      <FieldCard>
        <TextField
          label="Note"
          maxLength={MAX_NOTE_LENGTH}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </FieldCard>
      <FieldCard>
        <DateField label="Date" max={today} value={date} onValueChange={setDate} />
      </FieldCard>
      {moves.length > 0 && (
        <Notice>
          Move{" "}
          {joinNames(
            moves.map(
              (take) => `${formatOpen(take.amount)} from ${walletName(ledger, take.walletId)}`,
            ),
          )}{" "}
          to {wallet} in real life. We record it as a transfer.
        </Notice>
      )}
    </Form>
  );
}
